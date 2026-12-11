'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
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
import { api, friendlyJoinError, getDeviceUuid } from '@/lib/api'

type PortalView = 'home' | 'sessions' | 'resources'
type Step = 'idle' | 'joining' | 'triage' | 'queued' | 'sos' | 'chat' | 'done'

interface Msg {
  id?: string
  sender: string
  body: string
  created_at?: string
}

const SOS_FALLBACK = [
  { name: 'Tele-MANAS (24x7 National Helpline)', phone: '14416' },
  { name: 'Partner Crisis Helpline', phone: '1800-XXX-XXXX' },
]

const resources = [
  { title: '4-7-8 breathing grounding routine', meta: 'Guided pause · 4 min' },
  { title: 'Settling racing thoughts at night', meta: 'Audio · 8 min' },
  { title: 'Preparing for your first conversation', meta: 'Reflection · 3 min' },
]

export default function SeekerHome() {
  const [view, setView] = useState<PortalView>('home')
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
  const [checkinNote, setCheckinNote] = useState('')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const chatRef = useRef<HTMLDivElement>(null)

  const inFlow = step !== 'idle'

  useEffect(() => {
    chatRef.current?.scrollTo(0, chatRef.current.scrollHeight)
  }, [messages, step])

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
            ? 'Glad it helped a little. Come back anytime 7–11 PM IST.'
            : 'Thanks for telling us. You can try a follow-up session anytime.',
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
    <div className="min-h-screen bg-[#F6F8FA] text-[#0A2540] flex flex-col">
      <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-15 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 text-[#0A2540] no-underline">
            <span className="grid size-8 place-items-center rounded-lg bg-[#0F5257] text-xs font-bold text-white">
              PB
            </span>
            <span>
              <strong className="block text-sm font-semibold leading-tight">psycBridge</strong>
              <span className="block text-[11px] text-[#64748B]">Confidential Talk Now · India</span>
            </span>
          </Link>

          <nav className="flex items-center gap-1 text-xs font-medium" aria-label="Seeker portal navigation">
            {([
              ['home', 'Talk Now'],
              ['sessions', 'Sessions'],
              ['resources', 'Resources'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setView(id)
                  if (inFlow) leaveFlow()
                }}
                className={`rounded-md px-3 py-1.5 transition-colors ${
                  view === id
                    ? 'bg-[#F0FDFA] text-[#0F5257] font-semibold'
                    : 'text-[#475569] hover:text-[#0A2540] hover:bg-[#F8FAFC]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 text-xs">
            <Link href="/professional/register" className="hidden sm:inline-block text-[#475569] hover:text-[#0A2540] no-underline">
              For Practitioners
            </Link>
            <Link href="/login" className="font-semibold text-[#0F5257] hover:underline no-underline">
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        {inFlow ? (
          <section className="mx-auto max-w-2xl">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(10,37,64,0.06)]">
              {step === 'joining' && (
                <div>
                  <p className="font-pro-mono text-xs font-medium uppercase tracking-wider text-[#0F5257]">
                    Connecting
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-[#0A2540]">Finding your quiet match…</h2>
                  <p className="mt-1 text-sm text-[#475569]">
                    No login or real name required. We assign an alias automatically.
                  </p>
                </div>
              )}

              {step === 'triage' && (
                <div>
                  <p className="font-pro-mono text-xs font-medium uppercase tracking-wider text-[#0F5257]">
                    Quick safety check · Optional
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-[#0A2540]">
                    Are you feeling unsafe with yourself right now?
                  </h2>
                  <p className="mt-1 text-sm text-[#475569]">
                    This helps us connect you directly to 24×7 crisis helplines if needed.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => answerTriage('yes')}
                      className="h-10 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 text-sm font-medium text-[#B91C1C] hover:bg-[#FEE2E2]"
                    >
                      Yes, need urgent help
                    </button>
                    <button
                      type="button"
                      onClick={() => answerTriage('no')}
                      className="h-10 rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#0A2540] hover:bg-[#F8FAFC]"
                    >
                      No
                    </button>
                    <button
                      type="button"
                      onClick={() => answerTriage('skip')}
                      className="h-10 rounded-lg bg-[#0F5257] px-5 text-sm font-medium text-white hover:bg-[#0B3F43]"
                    >
                      Skip →
                    </button>
                  </div>
                </div>
              )}

              {step === 'queued' && (
                <div>
                  <p className="inline-flex items-center gap-1.5 font-pro-mono text-xs font-semibold text-[#059669]">
                    <span className="size-2 rounded-full bg-[#059669]" /> In Queue{position > 0 ? ` · #${position}` : ''}
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-[#0A2540]">We are keeping your place, {alias}.</h2>
                  <p className="mt-1 text-sm text-[#475569]">
                    Keep this tab open — a supervised listener will connect shortly
                    {etaMin > 0 ? ` (~${etaMin} min)` : ''}.
                  </p>
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={leaveFlow}
                      className="h-10 rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#F8FAFC]"
                    >
                      Leave queue
                    </button>
                  </div>
                </div>
              )}

              {step === 'sos' && (
                <div className="space-y-4">
                  <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
                      Immediate Human Support
                    </p>
                    <h2 className="mt-1 text-xl font-semibold text-[#0A2540]">
                      A supervised listener has been paged.
                    </h2>
                    <div className="mt-3 space-y-2 text-sm text-[#334155]">
                      {(helplines.length > 0 ? helplines : SOS_FALLBACK).map((h) => (
                        <p key={h.phone} className="font-medium">
                          📞 {h.name}: <strong className="font-pro-mono text-[#0A2540]">{h.phone}</strong>
                        </p>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={leaveFlow}
                    className="h-10 rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#F8FAFC]"
                  >
                    Back to start
                  </button>
                </div>
              )}

              {step === 'chat' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                    <div>
                      <p className="font-pro-mono text-xs font-semibold text-[#0F5257]">
                        {minsLeft <= 2 ? `WRAPPING UP · ${minsLeft.toFixed(0)} MIN LEFT` : `${minsLeft.toFixed(0)} MIN LEFT · FREE SESSION`}
                      </p>
                      <h2 className="text-lg font-semibold text-[#0A2540]">Private anonymous chat ({alias})</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => endChat(undefined)}
                      className="h-9 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC]"
                    >
                      End chat
                    </button>
                  </div>

                  <div
                    className="flex h-72 flex-col gap-2.5 overflow-y-auto rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                    ref={chatRef}
                  >
                    {messages.length === 0 && (
                      <p className="my-auto text-center text-xs text-[#64748B]">
                        No messages yet. Say hello whenever you are ready.
                      </p>
                    )}
                    {messages.map((m, i) => (
                      <div
                        key={m.id ?? i}
                        className={`max-w-[78%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                          m.sender === 'seeker'
                            ? 'self-end bg-[#0F5257] text-white'
                            : 'self-start border border-[#E2E8F0] bg-white text-[#0A2540]'
                        }`}
                      >
                        {m.body}
                      </div>
                    ))}
                  </div>

                  <form
                    className="flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault()
                      send()
                    }}
                  >
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Write how you're feeling…"
                      maxLength={2000}
                      className="h-11 flex-1 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0A2540] outline-none focus:border-[#0F5257]"
                    />
                    <button
                      type="submit"
                      className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-[#0F5257] px-4 text-sm font-medium text-white hover:bg-[#0B3F43]"
                    >
                      Send <ArrowRight className="size-4" />
                    </button>
                  </form>
                </div>
              )}

              {step === 'done' && (
                <div className="space-y-4">
                  <p className="font-pro-mono text-xs font-semibold uppercase tracking-wider text-[#059669]">
                    Session Complete
                  </p>
                  <h2 className="text-xl font-semibold text-[#0A2540]">Did this conversation help a little?</h2>
                  <p className="text-sm text-[#475569]">{voteMsg || 'Your anonymous chat has closed.'}</p>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => endChat(true)}
                      className="h-10 rounded-lg bg-[#0F5257] px-4 text-sm font-medium text-white hover:bg-[#0B3F43]"
                    >
                      👍 Yes, it helped
                    </button>
                    <button
                      type="button"
                      onClick={() => endChat(false)}
                      className="h-10 rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#F8FAFC]"
                    >
                      👎 Not really
                    </button>
                    <button
                      type="button"
                      onClick={leaveFlow}
                      className="h-10 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-4 text-sm font-medium text-[#0A2540]"
                    >
                      Back to my space
                    </button>
                  </div>
                </div>
              )}

              {err && (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{err}</span>
                </div>
              )}
            </div>
          </section>
        ) : (
          <div className="space-y-6">
            {/* Summary Strip */}
            <section className="grid grid-cols-2 gap-4 sm:grid-cols-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
              <div className="border-r border-[#E2E8F0] pr-3 last:border-0">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Alias Mode</span>
                <strong className="mt-1 block text-base font-semibold text-[#0A2540]">{alias}</strong>
                <span className="text-xs text-[#64748B]">Zero-PII session</span>
              </div>
              <div className="sm:border-r border-[#E2E8F0] pr-3">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Talk Hours</span>
                <strong className="font-pro-mono mt-1 block text-base font-semibold text-[#0A2540]">7–11 PM IST</strong>
                <span className="text-xs text-[#64748B]">Free 8–10 min support</span>
              </div>
              <div className="border-r border-[#E2E8F0] pr-3">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Auto-Purge</span>
                <strong className="font-pro-mono mt-1 block text-base font-semibold text-[#0A2540]">48 hours</strong>
                <span className="text-xs text-[#64748B]">Nothing saved unless you ask</span>
              </div>
              <div>
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">Privacy Status</span>
                <strong className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#059669]">
                  <span className="size-2 rounded-full bg-[#059669]" /> Protected
                </strong>
                <span className="text-xs text-[#64748B]">No OTP or phone required</span>
              </div>
            </section>

            {view === 'home' && (
              <>
                <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                  <article className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(10,37,64,0.06)]">
                    <p className="inline-flex items-center gap-1.5 font-pro-mono text-[11px] font-semibold uppercase tracking-wider text-[#059669]">
                      <span className="size-2 rounded-full bg-[#059669]" /> Supervised Listeners Available
                    </p>
                    <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#0A2540]">
                      Someone is here to listen, privately.
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      Start a free 8–10 minute text conversation with a trained listener. No signup, no real name, and you can leave anytime.
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={talkNow}
                        className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#0F5257] px-5 text-sm font-medium text-white hover:bg-[#0B3F43]"
                      >
                        <MessageCircle className="size-4" /> Talk now · Free
                      </button>
                      <button
                        type="button"
                        onClick={() => setLang('hi')}
                        className={`h-11 rounded-lg border px-3.5 text-sm font-medium transition-colors ${
                          lang === 'hi'
                            ? 'border-2 border-[#0F5257] bg-[#F0FDFA] text-[#0F5257]'
                            : 'border-[#CBD5E1] bg-white text-[#475569]'
                        }`}
                      >
                        हिंदी
                      </button>
                      <button
                        type="button"
                        onClick={() => setLang('en')}
                        className={`h-11 rounded-lg border px-3.5 text-sm font-medium transition-colors ${
                          lang === 'en'
                            ? 'border-2 border-[#0F5257] bg-[#F0FDFA] text-[#0F5257]'
                            : 'border-[#CBD5E1] bg-white text-[#475569]'
                        }`}
                      >
                        English
                      </button>
                      <span className="inline-flex items-center gap-1 text-xs text-[#64748B] ml-1">
                        <Headphones className="size-3.5" /> Text / Audio ready
                      </span>
                    </div>

                    {err && (
                      <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
                        <AlertCircle className="size-4 shrink-0" />
                        <span>{err}</span>
                      </div>
                    )}
                  </article>

                  <article className="rounded-xl border border-[#E2E8F0] bg-white p-6 flex flex-col justify-between">
                    <div>
                      <div className="inline-flex size-9 items-center justify-center rounded-lg bg-[#F0FDFA] text-[#0F5257]">
                        <Wind className="size-4.5" />
                      </div>
                      <p className="mt-3 font-pro-mono text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                        Quick Check-In
                      </p>
                      <h2 className="mt-1 text-lg font-semibold text-[#0A2540]">What would feel supportive?</h2>
                      <p className="mt-1 text-xs text-[#475569]">Pick one or simply tap Talk now directly.</p>
                    </div>
                    <div className="mt-4 space-y-2">
                      {['Just to be heard without advice', 'Help calming down right now', 'Not sure where to start'].map((choice) => (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => setCheckinNote(choice)}
                          className={`w-full rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-all ${
                            checkinNote === choice
                              ? 'border-[#0F5257] bg-[#F0FDFA] text-[#0F5257]'
                              : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1]'
                          }`}
                        >
                          {choice}
                        </button>
                      ))}
                    </div>
                  </article>
                </div>

                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[#0A2540]">Gentle Grounding Resources</h2>
                    <button
                      type="button"
                      onClick={() => setView('resources')}
                      className="text-xs font-semibold text-[#0F5257] hover:underline"
                    >
                      View all →
                    </button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    {resources.map((r) => (
                      <article key={r.title} className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#F0FDFA] text-[#0F5257]">
                          <Play className="size-3.5" fill="currentColor" />
                        </span>
                        <div>
                          <h3 className="text-xs font-semibold text-[#0A2540]">{r.title}</h3>
                          <p className="mt-0.5 text-[11px] text-[#64748B]">{r.meta}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </>
            )}

            {view === 'sessions' && (
              <section className="mx-auto max-w-2xl rounded-xl border border-[#E2E8F0] bg-white p-6">
                <h1 className="text-xl font-semibold text-[#0A2540]">Recent Support Sessions</h1>
                <p className="mt-1 text-sm text-[#475569]">Anonymous summaries stored only on your browser.</p>
                <div className="mt-4 divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0]">
                  <div className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <HeartHandshake className="size-5 text-[#0F5257]" />
                      <div>
                        <strong className="block text-sm font-semibold text-[#0A2540]">Talk with Supervised Listener</strong>
                        <span className="text-xs text-[#64748B]">Previous session · 8–10 min</span>
                      </div>
                    </div>
                    <Check className="size-4 text-[#059669]" />
                  </div>
                </div>
              </section>
            )}

            {view === 'resources' && (
              <section className="mx-auto max-w-2xl rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
                <h1 className="text-xl font-semibold text-[#0A2540]">Grounding &amp; Self-Help Guides</h1>
                <div className="divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0]">
                  {resources.map((r) => (
                    <div key={r.title} className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-3">
                        <Sparkles className="size-4 text-[#0F5257]" />
                        <div>
                          <strong className="block text-sm font-medium text-[#0A2540]">{r.title}</strong>
                          <span className="text-xs text-[#64748B]">{r.meta}</span>
                        </div>
                      </div>
                      <ArrowRight className="size-4 text-[#64748B]" />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white py-4">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 text-xs text-[#64748B]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <LockKeyhole className="size-3.5 text-[#059669]" /> Private by default · No diagnosis
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-[#0F5257]" /> Crisis SOS: Tele-MANAS <strong className="font-pro-mono text-[#0A2540]">14416</strong>
            </span>
          </div>
          <Link href="/" className="font-medium text-[#0F5257] hover:underline no-underline">
            Listener Desk →
          </Link>
        </div>
      </footer>
    </div>
  )
}
