'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  HeartHandshake,
  LayoutDashboard,
  MessageCircle,
  MoreHorizontal,
  Pause,
  Phone,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { api, timeAgo, waitMinOf, type ChatMsg, type QueueCase } from '@/lib/api'

const LISTENER_ID = 'listener-1'

function lsGet<T>(k: string, fb: T): T {
  try {
    const v = JSON.parse(localStorage.getItem(k) ?? 'null')
    return v ?? fb
  } catch {
    return fb
  }
}

// Demo directory entries (Phase 1: no backend for history — live-owned cases
// are prepended at runtime, see directory below).
const clients = [
  { alias: 'SunlitPine', lang: 'English', risk: 'Medium', time: 'Today, 7:12 PM', hop: 'You', diagnosis: 'Anxiety symptoms', lastSeen: 'Today, 7:12 PM', sessions: 8, summary: 'Working through exam pressure and sleep disruption.', history: ['Listener check-in completed', 'Breathing routine shared', 'Follow-up with Dr. Nisha scheduled'] },
  { alias: 'MangoRiver', lang: 'Hindi', risk: 'High', time: 'Yesterday, 9:18 PM', hop: 'You', diagnosis: 'Acute stress response', lastSeen: 'Yesterday, 9:18 PM', sessions: 12, summary: 'Feeling overwhelmed after a difficult week.', history: ['Safety check completed', 'High-risk handoff sent to Dr. Mehta', 'Supervision review pending'] },
  { alias: 'SoftCloud', lang: 'Hindi', risk: 'Low', time: 'Mon, 8:40 PM', hop: 'You → Dr. N', diagnosis: 'Low mood', lastSeen: 'Mon, 8:40 PM', sessions: 5, summary: 'Building a steady support routine with weekly listening.', history: ['First conversation completed', 'Resource brief shared', 'Case reviewed with Dr. N'] },
]

function RiskBadge({ risk }: { risk: string }) {
  const r = (risk || 'low').toLowerCase()
  const label = r === 'high' ? 'High' : r === 'medium' ? 'Medium' : 'Low'
  return <span className={`risk risk-${r === 'high' ? 'high' : r === 'medium' ? 'medium' : 'low'}`}>{label}</span>
}

interface Session {
  session_id: string
  alias: string
  lang: string
  risk: string
  kind: string
}

interface Owned {
  alias: string
  lang: string
  risk: string
  time: string
}

export function ListenerDesk() {
  const [availability, setAvailability] = useState<'Available' | 'Paused' | 'Full'>('Available')
  // live queue (Phase 1 API) — priority-sorted, no manual picking
  const [activeQueue, setActiveQueue] = useState<QueueCase[]>([])
  const [queueLen, setQueueLen] = useState(0)
  const [onlineCount, setOnlineCount] = useState(0)
  const [session, setSession] = useState<Session | null>(null)
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [draft, setDraft] = useState('')
  const [activeNav, setActiveNav] = useState('Desk')
  const [note, setNote] = useState('')
  const [ended, setEnded] = useState(false)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [owned, setOwned] = useState<Owned[]>([])
  const [seen, setSeen] = useState<string[]>([])
  const [err, setErr] = useState('')
  const [selectedClient, setSelectedClient] = useState<(typeof clients)[number] | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [notice, setNotice] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [showMore, setShowMore] = useState(false)

  const online = availability === 'Available'

  const announce = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2400)
  }

  const queueLabel = useMemo(() => availability === 'Available' ? 'You are visible in the queue' : 'New cases are paused', [availability])

  // live-owned clients (local only in Phase 1) feed the directory too
  const directory = useMemo(() => {
    const live = owned
      .filter((o) => !clients.some((c) => c.alias === o.alias))
      .map((o) => ({
        alias: o.alias,
        lang: o.lang,
        risk: o.risk,
        time: o.time,
        hop: 'You',
        diagnosis: 'Listening support',
        lastSeen: o.time,
        sessions: 1,
        summary: 'Accepted from the live queue.',
        history: ['Accepted from the live queue'],
      }))
    return [...live, ...clients]
  }, [owned])

  useEffect(() => {
    setSeen(lsGet<string[]>(`pb_seen_${LISTENER_ID}`, []))
    setOwned(lsGet<Owned[]>(`pb_clients_${LISTENER_ID}`, []))
  }, [])

  const refreshQueue = useCallback(async () => {
    try {
      const q = await api.queue()
      // priority auto-sort: high-risk first, then stuck (>15m), then oldest
      const cases = [...(q.cases || [])].sort((a, b) => {
        const rank = (c: QueueCase) =>
          (c.risk || '').toLowerCase() === 'high' ? 0 : waitMinOf(c.created_at) > 15 ? 1 : 2
        return rank(a) - rank(b) || +new Date(a.created_at) - +new Date(b.created_at)
      })
      setActiveQueue(cases)
      setQueueLen(q.queue_len ?? cases.length)
      setOnlineCount(q.online_listeners?.length ?? 0)
      setErr('')
    } catch (e) {
      setErr((e as Error).message)
    }
  }, [])

  // heartbeat while Available (backend prunes >90s) + queue poll
  useEffect(() => {
    if (!online) return
    api.availability(LISTENER_ID).catch(() => {})
    refreshQueue()
    const hb = setInterval(() => api.availability(LISTENER_ID).catch(() => {}), 30000)
    const q = setInterval(refreshQueue, 5000)
    return () => {
      clearInterval(hb)
      clearInterval(q)
    }
  }, [online, refreshQueue])

  // poll queue (no heartbeat) while Paused/Full so counts stay fresh
  useEffect(() => {
    if (online) return
    refreshQueue()
    const q = setInterval(refreshQueue, 8000)
    return () => clearInterval(q)
  }, [online, refreshQueue])

  // chat polling
  useEffect(() => {
    if (!session || ended) return
    let stop = false
    const tick = async () => {
      try {
        const j = await api.getMessages(session.session_id)
        if (!stop) setMessages(j.messages || [])
      } catch {
        /* ignore transient poll errors */
      }
    }
    tick()
    const t = setInterval(tick, 2000)
    return () => {
      stop = true
      clearInterval(t)
    }
  }, [session, ended])

  // session clock (10-min session, wrap nudge at 8)
  useEffect(() => {
    if (!session || ended) return
    const t = setInterval(() => setNow(Date.now()), 5000)
    return () => clearInterval(t)
  }, [session, ended])

  const minsLeft = startedAt ? Math.max(0, 10 - (now - startedAt) / 60000) : 10

  async function acceptCase(caseId: string) {
    setErr('')
    if (!online) {
      setErr('Go Available first — Full means hidden from routing.')
      return
    }
    try {
      const j = await api.accept({ case_id: caseId, listener_id: LISTENER_ID })
      const returning = lsGet<string[]>(`pb_seen_${LISTENER_ID}`, []).includes(j.alias)
      setSession({
        session_id: j.session_id,
        alias: j.alias,
        lang: j.lang,
        risk: j.risk,
        kind: returning ? 'Returning' : 'First time',
      })
      setMessages([])
      setEnded(false)
      setNote('')
      setStartedAt(Date.now())
      // own the client (alias + lang + risk, local only in Phase 1)
      const stamp = new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
      const prev = lsGet<Owned[]>(`pb_clients_${LISTENER_ID}`, [])
      if (!prev.some((c) => c.alias === j.alias)) {
        const next = [{ alias: j.alias, lang: j.lang, risk: j.risk, time: stamp }, ...prev].slice(0, 30)
        localStorage.setItem(`pb_clients_${LISTENER_ID}`, JSON.stringify(next))
        setOwned(next)
      }
      const s = [...lsGet<string[]>(`pb_seen_${LISTENER_ID}`, []), j.alias]
      localStorage.setItem(`pb_seen_${LISTENER_ID}`, JSON.stringify(s))
      setSeen(s)
      refreshQueue()
    } catch (e) {
      setErr((e as Error).message)
    }
  }

  function acceptNext() {
    const next = activeQueue[0]
    if (!next) return
    acceptCase(next.id)
  }

  async function send() {
    const body = draft.trim()
    if (!body || !session || ended) return
    setDraft('')
    try {
      await api.postMessage({ session_id: session.session_id, sender: 'listener', body })
      const j = await api.getMessages(session.session_id)
      setMessages(j.messages || [])
    } catch (e) {
      setErr((e as Error).message)
    }
  }

  async function endSession() {
    if (!session) return
    try {
      await api.endSession({ session_id: session.session_id })
      setEnded(true)
    } catch (e) {
      setErr((e as Error).message)
    }
  }

  function closeSession() {
    if (note.trim() && session) {
      const key = `pb_notes_${LISTENER_ID}`
      const prev = lsGet<{ at: string; alias: string; text: string }[]>(key, [])
      prev.push({ at: new Date().toISOString(), alias: session.alias, text: note.trim() })
      localStorage.setItem(key, JSON.stringify(prev))
    }
    setSession(null)
    setMessages([])
    setNote('')
  }

  const kindOf = (nickname: string) => (seen.includes(nickname) ? 'Returning' : 'First time')

  return (
    <main className="listener-shell">
      <aside className={`sidebar ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <div className="brand-row"><button className="brand-mark" onClick={() => setSidebarCollapsed((collapsed) => !collapsed)} aria-label={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'}><span>pb</span><div className="sidebar-label"><strong>PB Wellness</strong><small>Listener desk</small></div></button></div>
        <div className="profile-card"><div className="avatar avatar-lilac">AR</div><div className="sidebar-label"><strong>Aarav R.</strong><small>Supervised listener</small></div><span className="online-dot" /></div>
        <nav className="nav-list" aria-label="Main navigation">
          {[['Desk', LayoutDashboard], ['Analytics', BarChart3], ['My clients', Users], ['Schedule', Clock3], ['Briefs', BookOpen]].map(([label, Icon]) => (
            <button className={`nav-item ${activeNav === label ? 'nav-active' : ''}`} key={label as string} onClick={() => setActiveNav(label as string)} aria-label={label as string}><Icon /><span className="sidebar-label">{label as string}</span>{label === 'Briefs' && <b className="sidebar-label">2</b>}</button>
          ))}
        </nav>
        <div className="sidebar-spacer" />
        <div className="supervision-card"><div className="mini-icon"><ShieldCheck /></div><div className="sidebar-label"><strong>Supervision is on</strong><p>Ask for help anytime.</p></div><ChevronRight /></div>
        <button className={`nav-item ${activeNav === 'Settings' ? 'nav-active' : ''}`} aria-label="Settings" onClick={() => setActiveNav('Settings')}><Settings2 /><span className="sidebar-label">Settings</span></button>
        <div className="sidebar-footer"><span className="status-dot" /><span className="sidebar-label">All systems calm</span><span className="sidebar-label">v1 pilot</span></div>
      </aside>

      <section className="desk-content">
        <header className="topbar"><div className="mobile-brand">PB Wellness</div><div className="breadcrumbs"><span>Listener desk</span><ChevronRight /><strong>{activeNav}</strong></div><div className="top-actions">{showSearch && <input className="top-search" aria-label="Search listener desk" placeholder="Search" autoFocus onChange={(event) => event.target.value && announce(`Searching for ${event.target.value}`)} />}<button className="icon-button" aria-label="Search" onClick={() => setShowSearch((open) => !open)}><Search /></button><button className="icon-button notification" aria-label="Notifications" onClick={() => announce('No new notifications')}><Bell /><i /></button><button className="top-avatar" aria-label="Toggle navigation" onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}>AR</button></div></header>

        {activeNav === 'Desk' ? <>
          <div className="page-heading"><div><p className="eyebrow">WEDNESDAY, OCTOBER 15 <span className="live-pill"><i /> LIVE</span></p><h1>Your desk, at your pace.</h1><p className="subheading">A calm place to help someone feel a little less alone.</p></div><button className="help-button" onClick={() => announce('Help is available from your supervisor.') }><CircleHelp /> Need help?</button></div>

          <section className="availability-panel"><div className="availability-copy"><div className="pulse-icon"><Activity /></div><div><p className="eyebrow">YOUR STATUS</p><h2>{availability}</h2><span>{queueLabel}</span></div></div><div className="availability-options">{(['Available', 'Paused', 'Full'] as const).map((status) => <button key={status} className={availability === status ? `availability-option selected ${status.toLowerCase()}` : 'availability-option'} onClick={() => setAvailability(status)}>{status === 'Available' ? <span className="status-dot" /> : status === 'Paused' ? <Pause /> : <X />}{status}</button>)}</div></section>
          {err && <p className="seeker-error">{err}</p>}

          <div className="stats-row"><div className="stat-card"><div className="stat-icon purple"><Users /></div><div><span>Waiting now</span><strong>{queueLen}</strong><small>{onlineCount} listener(s) online</small></div></div><div className="stat-card"><div className="stat-icon green"><HeartHandshake /></div><div><span>Clients helped</span><strong>24</strong><small>this month</small></div></div><div className="stat-card"><div className="stat-icon gold"><Clock3 /></div><div><span>Active hours</span><strong>18h 40m</strong><small>this month</small></div></div><div className="stat-card"><div className="stat-icon blue"><Activity /></div><div><span>Current status</span><strong>{availability}</strong><small>{availability === 'Available' ? 'Visible to seekers' : 'Not taking cases'}</small></div></div></div>

          <div className="content-grid"><section className="queue-card"><div className="card-heading"><div><div className="title-with-live"><h2>People waiting</h2><span className="tiny-live"><i /> LIVE</span></div><p>Priority is sorted for you. No manual picking.</p></div><div className="more-wrap"><button className="more-button" aria-label="More options" onClick={() => setShowMore((open) => !open)}><MoreHorizontal /></button>{showMore && <div className="more-menu"><button onClick={() => { setShowMore(false); announce('Queue is sorted by priority.') }}>Sort by priority</button><button onClick={() => { setShowMore(false); refreshQueue(); announce('Queue refreshed') }}>Refresh queue</button></div>}</div></div><div className="queue-list">{activeQueue.length === 0 && <div className="empty-queue" style={{ padding: 20 }}>Nobody waiting. Stay Available.</div>}{activeQueue.map((person, index) => <article className={`queue-item ${index === 0 ? 'priority-item' : ''}`} key={person.id}><div className="queue-number">{String(index + 1).padStart(2, '0')}</div><div className="queue-main"><div className="queue-title"><strong>{person.nickname}</strong><RiskBadge risk={person.risk} /><span className="kind-label">{kindOf(person.nickname)}</span></div><p>Greet in {person.lang === 'hi' ? 'Hindi' : 'English'} · waiting {timeAgo(person.created_at)}</p><div className="queue-meta"><span><Clock3 /> {timeAgo(person.created_at)} waiting</span><span><MessageCircle /> {person.lang}</span></div></div><button className="queue-accept" onClick={() => acceptCase(person.id)}>Accept</button></article>)}</div><div className="queue-footer"><span><span className="status-dot" /> Queue updates automatically</span><button onClick={() => { refreshQueue(); announce('Queue refreshed') }}>Refresh list</button></div></section>

            <aside className="right-column"><section className="accept-card"><div className="accept-glow" /><div className="card-heading"><div><p className="eyebrow">NEXT UP</p><h2>{activeQueue[0]?.nickname ?? 'No one waiting'}</h2></div><span className="priority-label">Priority</span></div>{activeQueue[0] ? <><div className="greet-box"><Sparkles /><div><strong>Before you accept</strong><p>{kindOf(activeQueue[0].nickname)} · {activeQueue[0].lang} · {timeAgo(activeQueue[0].created_at)} wait</p></div></div><Button className="accept-button" onClick={acceptNext} disabled={!online}><HeartHandshake data-icon="inline-start" /> {online ? 'Accept next' : 'Go Available to accept'} <span>↵</span></Button><p className="accept-note">High-risk cases go to SOS flow — accept will refuse them by design.</p></> : <div className="empty-queue">You are all caught up.<br />Take a breather.</div>}</section><section className="clients-card"><div className="card-heading"><div><h2>My clients</h2><p>Your owned cases, kept private.</p></div><button className="text-button" onClick={() => setActiveNav('My clients')}>View all <ChevronRight /></button></div><div className="client-list">{directory.slice(0, 4).map((client) => <button className="client-row client-row-button" key={client.alias} onClick={() => setSelectedClient(client)} aria-label={`Open history for ${client.alias}`}><div className="avatar avatar-small">{client.alias.slice(0, 2)}</div><div className="client-info"><strong>{client.alias}</strong><span>{client.lang} · {client.time}</span></div><div className="client-risk"><RiskBadge risk={client.risk} /><small>{client.hop}</small></div></button>)}</div></section></aside>
          </div>
          <div className="bottom-note"><ShieldCheck /> <span><strong>Listener, not doctor.</strong> No diagnosis or medication advice here.</span><button onClick={() => announce('Boundaries: listen, do not diagnose, and escalate safety concerns.')}>Read boundaries</button></div>
        </> : activeNav === 'My clients' ? <section className="analytics-page clients-page"><div className="page-heading"><div><p className="eyebrow">YOUR CASELOAD</p><h1>My clients</h1><p className="subheading">Open a client to review their supervised listening history and current care context.</p></div><div className="period-chip">19 active cases <Users /></div></div><div className="client-directory">{directory.map((client) => <button className="directory-client" key={client.alias} onClick={() => setSelectedClient(client)}><div className="avatar avatar-small">{client.alias.slice(0, 2)}</div><div><strong>{client.alias}</strong><span>{client.lang} · Last seen {client.lastSeen}</span><small>{client.summary}</small></div><div className="directory-meta"><RiskBadge risk={client.risk} /><span>{client.sessions} sessions</span><ChevronRight /></div></button>)}</div></section> : activeNav === 'Analytics' ? <section className="analytics-page"><div className="page-heading"><div><p className="eyebrow">WEEKLY PULSE</p><h1>Your listening, in focus.</h1><p className="subheading">A quieter view of conversations, follow-through, and support signals.</p></div><div className="period-chip">Oct 9–15 <ChevronRight /></div></div><div className="stats-row"><div className="stat-card"><div className="stat-icon purple"><HeartHandshake /></div><div><span>Listening hours</span><strong>18.5</strong><small><span className="trend-up">+12%</span> from last week</small></div></div><div className="stat-card"><div className="stat-icon green"><Users /></div><div><span>Conversations held</span><strong>31</strong><small>9 returning listeners</small></div></div><div className="stat-card"><div className="stat-icon gold"><ShieldCheck /></div><div><span>Follow-ups closed</span><strong>11</strong><small>89% completed on time</small></div></div></div><div className="analytics-grid"><section className="queue-card impact-card"><div className="card-heading"><div><h2>Support activity</h2><p>Your completed listening sessions by week.</p></div><BarChart3 /></div><div className="bar-chart" aria-label="Support activity chart"><div className="bar-group"><span style={{ height: '42%' }} /><small>W1</small></div><div className="bar-group"><span style={{ height: '65%' }} /><small>W2</small></div><div className="bar-group"><span style={{ height: '53%' }} /><small>W3</small></div><div className="bar-group"><span style={{ height: '82%' }} /><small>W4</small></div></div></section><section className="queue-card handoff-card"><div className="card-heading"><div><h2>With psychologists</h2><p>Recent collaboration and next steps.</p></div></div><div className="handoff-row"><div className="avatar avatar-small">DN</div><div><strong>Dr. Nisha Mehta</strong><span>3 cases reviewed · Today</span></div><RiskBadge risk="High" /></div><div className="handoff-row"><div className="avatar avatar-small">DK</div><div><strong>Dr. Kabir Shah</strong><span>2 cases reviewed · Yesterday</span></div><RiskBadge risk="Medium" /></div><div className="handoff-row"><div className="avatar avatar-small">SC</div><div><strong>Supervision circle</strong><span>Weekly reflection · Monday</span></div><RiskBadge risk="Low" /></div></section></div><div className="bottom-note"><ShieldCheck /> <span><strong>Your notes stay private.</strong> Analytics show patterns, never conversation content.</span><button>Privacy details</button></div></section> : <div className="placeholder-page"><div className="placeholder-icon"><BookOpen /></div><h2>{activeNav}</h2><p>This part of the desk is ready for the next pilot step.</p><Button variant="outline" onClick={() => setActiveNav('Desk')}>Back to desk</Button></div>}
      {activeNav === 'Analytics' && <section className="queue-card analytics-detail-card"><div className="card-heading"><div><h2>Case health overview</h2><p>Support signals from this week&apos;s conversations and follow-up notes.</p></div><ShieldCheck /></div><div className="health-grid"><div><span className="health-number critical">2</span><strong>Escalated</strong><small>Needs psychologist review</small></div><div><span className="health-number watch">6</span><strong>Check-in due</strong><small>Follow-up within 48 hours</small></div><div><span className="health-number steady">12</span><strong>Steady</strong><small>Continuing listener support</small></div></div><div className="diagnosis-list"><div className="diagnosis-row"><span>Sleep disruption</span><b>8 cases</b><i><em style={{ width: '78%' }} /></i></div><div className="diagnosis-row"><span>Exam or work pressure</span><b>6 cases</b><i><em style={{ width: '61%' }} /></i></div><div className="diagnosis-row"><span>Loneliness and isolation</span><b>5 cases</b><i><em style={{ width: '49%' }} /></i></div></div></section>}

      {activeNav === 'Schedule' && <section className="analytics-page schedule-page"><div className="page-heading"><div><p className="eyebrow">YOUR WEEK</p><h1>Schedule</h1><p className="subheading">Keep listening balanced with supervision, breaks, and follow-ups.</p></div><div className="period-chip">Wednesday, Oct 15 <Clock3 /></div></div><div className="schedule-layout"><section className="queue-card"><div className="card-heading"><div><h2>Today</h2><p>Three moments on your desk.</p></div><span className="schedule-count">3 planned</span></div><div className="schedule-list"><div className="schedule-item schedule-active"><div className="schedule-time"><strong>09:30</strong><span>AM</span></div><div className="schedule-marker"><span /></div><div className="schedule-copy"><strong>Listener desk open</strong><p>Available for new conversations · 2 hours</p></div><span className="schedule-priority priority-low">Open</span></div><div className="schedule-item"><div className="schedule-time"><strong>12:30</strong><span>PM</span></div><div className="schedule-marker"><span /></div><div className="schedule-copy"><strong>Break and reset</strong><p>Step away, hydrate, and check your energy.</p></div><span className="schedule-priority priority-medium">Medium</span><span className="schedule-muted">30 min</span></div><div className="schedule-item"><div className="schedule-time"><strong>04:00</strong><span>PM</span></div><div className="schedule-marker"><span /></div><div className="schedule-copy"><strong>Supervision with Dr. Mehta</strong><p>Review 2 handoffs and MangoRiver&apos;s next step.</p></div><span className="schedule-priority priority-high">High</span><span className="schedule-muted">45 min</span></div></div></section><aside className="schedule-side"><section className="accept-card"><div className="card-heading"><div><p className="eyebrow">UP NEXT</p><h2>Supervision review</h2></div><ShieldCheck /></div><button className="text-button" onClick={() => announce('Supervision review added to your focus list')}>Add to focus list <ChevronRight /></button><p className="schedule-side-copy">Bring the critical case notes and any safety questions from this week.</p><button className="text-button">View preparation <ChevronRight /></button></section><section className="queue-card week-card"><div className="card-heading"><div><h2>This week</h2><p>A gentle pace is a safe pace.</p></div></div><div className="week-stats"><div><strong>14</strong><span>hours listening</span></div><div><strong>2</strong><span>supervisions</span></div></div></section></aside></div></section>}

      {activeNav === 'Settings' && <section className="analytics-page settings-page"><div className="page-heading"><div><p className="eyebrow">PREFERENCES</p><h1>Settings</h1><p className="subheading">Keep your listener desk comfortable and private.</p></div></div><div className="settings-grid"><button className="setting-card" onClick={() => announce('Notifications are turned on')}><Bell /><span><strong>Notifications</strong><small>Alerts are enabled for important handoffs.</small></span><b>On</b></button><button className="setting-card" onClick={() => announce('Privacy settings are already protected')}><ShieldCheck /><span><strong>Privacy</strong><small>Notes stay private to your supervised workspace.</small></span><b>Protected</b></button><button className="setting-card" onClick={() => announce('Appearance follows your device theme')}><Activity /><span><strong>Appearance</strong><small>Dark mode is active for this desk.</small></span><b>Dark</b></button></div></section>}

      {activeNav === 'Briefs' && <section className="analytics-page briefs-page"><div className="page-heading"><div><p className="eyebrow">SUPERVISION NOTES</p><h1>Briefs for safer listening.</h1><p className="subheading">Practical guidance for the moments that need a steadier response.</p></div><div className="period-chip">2 unread <BookOpen /></div></div><div className="brief-list"><article className="brief-card brief-urgent"><span className="brief-tag">URGENT · 2 UNREAD</span><h2>When a case feels critical</h2><p>Use the safety check, stay present, and request a psychologist handoff. Listeners do not diagnose or provide treatment plans.</p><div className="brief-footer"><span>Updated today · 4 min read</span><button className="text-button" onClick={() => announce('Brief opened: safety check and psychologist handoff')}>Read brief <ChevronRight /></button></div></article><article className="brief-card"><span className="brief-tag">NEW THIS WEEK</span><h2>Reflective listening prompts</h2><p>Simple prompts for slowing down, validating feelings, and helping someone name what they need next.</p><div className="brief-footer"><span>For every conversation</span><button className="text-button" onClick={() => announce('Brief opened for reading')}>Open brief <ChevronRight /></button></div></article><article className="brief-card"><span className="brief-tag">SUPERVISION TOOLKIT</span><h2>Handoff checklist</h2><p>Capture what was heard, what should change, and why a psychologist should review the case next.</p><div className="brief-footer"><span>Private workflow guide</span><button className="text-button" onClick={() => announce('Brief opened for reading')}>Open brief <ChevronRight /></button></div></article></div></section>}

        {notice && <div className="desk-notice" role="status">{notice}</div>}
      </section>

      {selectedClient && <div className="session-overlay" role="dialog" aria-modal="true" aria-label={`History for ${selectedClient.alias}`}><div className="client-history-panel"><button className="close-session" onClick={() => setSelectedClient(null)} aria-label="Close client history"><X /></button><div className="session-person"><div className="avatar avatar-large">{selectedClient.alias.slice(0, 2)}</div><div><p className="eyebrow">CLIENT HISTORY</p><h2>{selectedClient.alias}</h2><p>{selectedClient.lang} · <RiskBadge risk={selectedClient.risk} /></p></div></div><div className="history-summary"><div><span>Case health</span><strong>{selectedClient.risk}</strong></div><div><span>Sessions</span><strong>{selectedClient.sessions}</strong></div><div><span>Diagnosis context</span><strong>{selectedClient.diagnosis}</strong></div></div><p className="history-description">{selectedClient.summary}</p><div className="history-timeline">{selectedClient.history.map((item, index) => <div className="history-event" key={item}><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{item}</strong><small>{index === 0 ? selectedClient.lastSeen : 'Previous case note'}</small></div></div>)}</div><div className="bottom-note"><ShieldCheck /><span><strong>Confidential case view.</strong> Clinical decisions stay with the psychologist.</span></div></div></div>}

      {session && <div className="session-overlay" role="dialog" aria-modal="true" aria-label="Active listening session"><div className="session-panel"><div className="session-top"><button className="close-session" onClick={closeSession} aria-label="Close session"><X /></button><div className="session-state"><span className="status-dot" /> Session live</div><span className="session-timer">{minsLeft <= 2 ? 'Wrapping up…' : `${minsLeft.toFixed(0)}`} <small>{minsLeft <= 2 ? `${minsLeft.toFixed(0)} left` : 'min left'}</small></span></div><div className="session-person"><div className="avatar avatar-large">{session.alias.slice(0, 2)}</div><div><p className="eyebrow">ANONYMOUS SESSION</p><h2>{session.alias}</h2><p>{session.lang} · {session.kind} · <RiskBadge risk={session.risk} /></p></div></div><div className="session-safety"><ShieldCheck /><span>Private by default. No names, photos, or phone numbers.</span></div><div className="chat-area"><div className="chat-time">Live · poll every 2s</div>{messages.length === 0 && <div className="chat-time">No messages yet — greet gently.</div>}{minsLeft <= 2 && !ended && <div className="chat-time">Wrap: “We have 2 min left. One small step for tomorrow?”</div>}{messages.map((m) => <div key={m.id} className={`bubble ${m.sender === 'listener' ? 'bubble-me' : 'bubble-them'}`}>{m.body}</div>)}{ended && <div className="ended-note"><Check /> Session ended. Add a private note below.</div>}</div>{ended ? <div className="wrap-area"><label htmlFor="private-note">Private end-note <span>Only visible to you</span></label><textarea id="private-note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="What would be useful to remember?" /><div className="wrap-actions"><Button variant="outline" onClick={closeSession}>Close case</Button><Button onClick={closeSession}>Save & close</Button></div></div> : <form className="composer" onSubmit={(e) => { e.preventDefault(); send() }}><button type="button" aria-label="Voice message"><Phone /></button><input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a gentle reply..." maxLength={2000} /><button className="send-button" type="submit" aria-label="Send"><ChevronRight /></button></form>}<div className="session-footer"><span><ShieldCheck /> Listener, not doctor</span>{!ended && <Button variant="outline" onClick={endSession}>End session</Button>}</div></div></div>}
    </main>
  )
}

export default ListenerDesk
