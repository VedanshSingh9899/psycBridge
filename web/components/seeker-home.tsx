'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Check,
  Headphones,
  HeartHandshake,
  LockKeyhole,
  MessageCircle,
  Play,
  ShieldCheck,
  Sparkles,
  Wind,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { api, friendlyJoinError, getDeviceUuid } from '@/lib/api'

type PortalView = 'home' | 'sessions' | 'resources'
type Step = 'idle' | 'joining' | 'triage' | 'queued' | 'sos' | 'chat' | 'done'

interface Msg {
  id?: string
  sender: string
  body: string
  created_at?: string
}

const SOS_FALLBACK = [{ name: 'Partner Helpline', phone: '1800-XXX-XXXX' }]

const resources = [
  { title: 'A softer way back to sleep', meta: 'Audio · 8 min', tone: 'violet' },
  { title: 'When everything feels like too much', meta: 'Guided pause · 4 min', tone: 'green' },
  { title: 'You are allowed to take up space', meta: 'Reflection · 3 min', tone: 'gold' },
]

export default function SeekerHome() {
  const [view, setView] = useState<PortalView>('home')
  // live Talk Now flow (Phase 1 API)
  const [step, setStep] = useState<Step>('idle')
  const [err, setErr] = useState('')
  const [lang, setLang] = useState<'hi' | 'en'>('hi')
  const [caseId, setCaseId] = useState<string | null>(null)
  const [alias, setAlias] = useState('QuietPine')
  const [position, setPosition] = useState(0)
  const [etaMin, setEtaMin] = useState(0)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [helplines, setHelplines] = useState<{ name: string; phone: string }[]>([])
  const [messages, setMessages] = useState<Msg[]>([])
  const [draft, setDraft] = useState('')
  const [voteMsg, setVoteMsg] = useState('')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const chatRef = useRef<HTMLDivElement>(null)

  const inFlow = step !== 'idle'

  useEffect(() => {
    chatRef.current?.scrollTo(0, chatRef.current.scrollHeight)
  }, [messages, step])

  // poll queue → wait for session_id
  useEffect(() => {
    if (step !== 'queued' || !caseId) return
    let stop = false
    const tick = async () => {
      try {
        const s = await api.status(caseId)
        if (stop) return
        setPosition(s.position ?? 0)
        setEtaMin(s.eta_min ?? 0)
        if (s.session_id) {
          setSessionId(s.session_id)
          setStartedAt(Date.now())
          setStep('chat')
        }
      } catch (e) {
        if (!stop) setErr((e as Error).message)
      }
    }
    tick()
    const t = setInterval(tick, 3000)
    return () => {
      stop = true
      clearInterval(t)
    }
  }, [step, caseId])

  // poll chat messages
  useEffect(() => {
    if (step !== 'chat' || !sessionId) return
    let stop = false
    const tick = async () => {
      try {
        const j = await api.getMessages(sessionId)
        if (!stop) setMessages(j.messages || [])
      } catch {
        /* polling — ignore transient errors */
      }
    }
    tick()
    const t = setInterval(tick, 2000)
    return () => {
      stop = true
      clearInterval(t)
    }
  }, [step, sessionId])

  // session clock (8-min wrap nudge, 10-min close — matches backend config)
  useEffect(() => {
    if (step !== 'chat') return
    const t = setInterval(() => setNow(Date.now()), 5000)
    return () => clearInterval(t)
  }, [step])

  const minsLeft = startedAt ? Math.max(0, 10 - (now - startedAt) / 60000) : 10

  async function talkNow() {
    setErr('')
    setVoteMsg('')
    setMessages([])
    setStep('joining')
    try {
      const j = await api.join({ device_uuid: getDeviceUuid(), lang })
      setCaseId(j.case_id)
      if (j.nickname) setAlias(j.nickname)
      setPosition(j.position ?? 1)
      setEtaMin(j.eta_min ?? 0)
      setStep('triage')
    } catch (e) {
      setErr(friendlyJoinError(e as { code?: string; message: string }))
      setStep('idle')
    }
  }

  async function answerTriage(v: 'yes' | 'no' | 'skip') {
    if (!caseId) return
    setErr('')
    try {
      const j = await api.triage({ case_id: caseId, unsafe_self: v })
      if (j.action === 'sos') {
        setHelplines(j.helplines || [])
        setStep('sos')
      } else setStep('queued')
    } catch (e) {
      setErr((e as Error).message)
    }
  }

  async function send() {
    const body = draft.trim()
    if (!body || !sessionId) return
    setDraft('')
    try {
      await api.postMessage({ session_id: sessionId, sender: 'seeker', body })
      const j = await api.getMessages(sessionId)
      setMessages(j.messages || [])
    } catch (e) {
      setErr((e as Error).message)
    }
  }

  async function endChat(helped_vote?: boolean) {
    if (!sessionId) return
    try {
      await api.endSession({ session_id: sessionId, helped_vote })
      if (helped_vote !== undefined) {
        setVoteMsg(
          helped_vote
            ? 'Glad it helped a little. Come back anytime 7–11pm.'
            : 'Thanks for telling us. Try a follow-up chat tomorrow.',
        )
      }
      setStep('done')
    } catch (e) {
      setErr((e as Error).message)
    }
  }

  function leaveFlow() {
    setStep('idle')
    setCaseId(null)
    setSessionId(null)
    setStartedAt(null)
  }

  return (
    <main className="portal-shell">
      <header className="portal-header">
        <Link href="/" className="brand-mark"><span>pb</span><div><strong>PB Wellness</strong><small>A quiet place to begin</small></div></Link>
        <nav className="portal-nav" aria-label="Seeker portal navigation">
          {([['home', 'My space'], ['sessions', 'Sessions'], ['resources', 'Resources']] as const).map(([id, label]) => (
            <button key={id} className={view === id ? 'portal-nav-active' : ''} onClick={() => { setView(id); if (inFlow) leaveFlow() }}>{label}</button>
          ))}
        </nav>
        <Link href="/login" className="seeker-login">Sign out <ArrowRight /></Link>
      </header>

      <div className="portal-content">
        {inFlow ? (
          <section className="portal-page">
            {step === 'joining' && <article className="next-talk-card"><div className="card-kicker"><span className="live-dot" /> CONNECTING</div><h2>Finding your quiet match…</h2><p>You can use an alias. We’ll keep your first step simple.</p></article>}
            {step === 'triage' && <article className="next-talk-card"><div className="card-kicker">A QUICK CHECK · YOU CAN SKIP</div><h2>Are you feeling unsafe with yourself right now?</h2><div className="triage-row"><Button variant="outline" onClick={() => answerTriage('yes')}>Yes</Button><Button variant="outline" onClick={() => answerTriage('no')}>No</Button><Button onClick={() => answerTriage('skip')}>Skip →</Button></div></article>}
            {step === 'queued' && <article className="next-talk-card"><div className="card-kicker"><span className="live-dot" /> IN QUEUE{position > 0 ? ` · #${position}` : ''}</div><h2>We’re keeping your place, {alias}.</h2><p>Keep this tab open. We’ll be with you soon{etaMin > 0 ? ` (~${etaMin} min)` : ''}.</p><div className="triage-row"><Button variant="outline" onClick={leaveFlow}>Leave queue</Button></div></article>}
            {step === 'sos' && <article className="next-talk-card"><div className="card-kicker">YOU MATTER · GET HUMAN HELP NOW</div><h2>A supervised listener has been paged.</h2>{(helplines.length > 0 ? helplines : SOS_FALLBACK).map((h) => <p key={h.phone}>📞 {h.name}: <strong>{h.phone}</strong> (24×7)</p>)}<p>Stay on this screen.</p><div className="triage-row"><Button variant="outline" onClick={leaveFlow}>Back to start</Button></div></article>}
            {step === 'chat' && <article className="next-talk-card"><div className="card-kicker">{minsLeft <= 2 ? `WRAPPING UP… ${minsLeft.toFixed(0)} MIN LEFT` : `${minsLeft.toFixed(0)} MIN LEFT OF YOUR FREE CHAT`}</div><h2>Talking now — take your time.</h2><div className="chat-area seeker-chat" ref={chatRef}>{messages.length === 0 && <div className="chat-time">No messages yet. Say hi — take your time.</div>}{messages.map((m, i) => <div key={m.id ?? i} className={`bubble ${m.sender === 'seeker' ? 'bubble-me' : 'bubble-them'}`}>{m.body}</div>)}</div><form className="composer" onSubmit={(e) => { e.preventDefault(); send() }}><input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type here…" maxLength={2000} /><button className="send-button" type="submit" aria-label="Send"><ArrowRight /></button></form><div className="triage-row"><Button variant="outline" onClick={() => endChat(undefined)}>End chat</Button></div></article>}
            {step === 'done' && <article className="next-talk-card"><div className="card-kicker">THANK YOU FOR TRUSTING US</div><h2>Did this help a little?</h2><p>{voteMsg || 'Your chat has ended.'}</p><div className="triage-row"><Button onClick={() => endChat(true)}>👍 Yes</Button><Button variant="outline" onClick={() => endChat(false)}>👎 Not really</Button></div><div className="triage-row"><Button variant="outline" onClick={leaveFlow}>Back to my space</Button></div></article>}
            {err && <p className="seeker-error">{err}</p>}
          </section>
        ) : (
        <>
        <section className="account-summary" aria-label="Your wellbeing overview">
          <div className="summary-stat"><span className="summary-label">TALKS COMPLETED</span><strong>8</strong><small>this month</small></div>
          <div className="summary-stat"><span className="summary-label">TIME HELD</span><strong>3h 42m</strong><small>with listeners</small></div>
          <div className="summary-stat"><span className="summary-label">YOUR LISTENER</span><strong>Willow</strong><small>available today</small></div>
          <div className="summary-stat summary-status"><span className="summary-label">PRIVATE SPACE</span><strong><span className="status-dot" /> Protected</strong><small>only you can see this</small></div>
        </section>
        {view === 'home' && <>
          <section className="portal-welcome">
            <div><p className="eyebrow">THURSDAY · OCTOBER 15</p><h1>Good to see you, QuietPine.</h1><p>There is no right way to feel today. We can start exactly where you are.</p></div>
            <div className="streak-card"><Sparkles /><strong>3 days</strong><span>of showing up for yourself</span></div>
          </section>

          <section className="portal-grid">
            <article className="next-talk-card">
              <div className="card-kicker"><span className="live-dot" /> LISTENERS ARE HERE</div>
              <h2>How are you arriving today?</h2>
              <p>Choose a quiet conversation with a trained listener. You can leave whenever you need.</p>
              <div className="talk-options"><Button className="talk-now-button" onClick={talkNow}><MessageCircle data-icon="inline-start" /> Talk now</Button><button className="audio-option"><Headphones /> Audio</button><button className={`audio-option${lang === 'hi' ? ' lang-on' : ''}`} onClick={() => setLang('hi')}>हिंदी</button><button className={`audio-option${lang === 'en' ? ' lang-on' : ''}`} onClick={() => setLang('en')}>EN</button></div>
              {err && <p className="seeker-error">{err}</p>}
            </article>
            <article className="checkin-card"><div className="card-icon"><Wind /></div><p className="eyebrow">A SMALL CHECK-IN</p><h2>What would feel supportive?</h2><p>Noticing is enough. You don&apos;t have to solve anything here.</p><div className="checkin-choices"><button>To be heard</button><button>To feel calmer</button><button>Not sure yet</button></div></article>
          </section>

          <section className="portal-section"><div className="section-heading"><div><p className="eyebrow">FOR YOUR NEXT MOMENT</p><h2>Gentle resources</h2></div><button onClick={() => setView('resources')}>See all <ArrowRight /></button></div><div className="resource-grid">{resources.map((resource) => <article className={`resource-card ${resource.tone}`} key={resource.title}><div className="resource-play"><Play fill="currentColor" /></div><div><h3>{resource.title}</h3><p>{resource.meta}</p></div></article>)}</div></section>
        </>}

        {view === 'sessions' && <section className="portal-page"><p className="eyebrow">YOUR JOURNEY</p><h1>Sessions</h1><p className="portal-intro">A private record of the moments you chose yourself.</p><div className="session-history"><div className="history-item"><div className="history-icon"><HeartHandshake /></div><div><strong>Talk with Willow</strong><span>Tuesday, October 13 · 24 minutes</span></div><Check /></div><div className="history-item"><div className="history-icon"><MessageCircle /></div><div><strong>Talk with River</strong><span>Sunday, October 11 · 18 minutes</span></div><Check /></div></div></section>}

        {view === 'resources' && <section className="portal-page"><p className="eyebrow">A LITTLE ROOM TO BREATHE</p><h1>Resources</h1><p className="portal-intro">Short, gentle things for the in-between moments.</p><div className="resource-list">{resources.concat([{ title: 'A note for the hard mornings', meta: 'Reflection · 5 min', tone: 'blue' }]).map((resource) => <article className={`resource-card ${resource.tone}`} key={resource.title}><div className="resource-play"><Play fill="currentColor" /></div><div><h3>{resource.title}</h3><p>{resource.meta}</p></div><ArrowRight /></article>)}</div></section>}
        </>
        )}
      </div>

      <footer className="portal-footer"><span><LockKeyhole /> Your space is private by default</span><span><ShieldCheck /> No diagnosis. No pressure.</span><Link href="/">Need a different kind of help? <ArrowRight /></Link></footer>
    </main>
  )
}
