'use client'

import { useEffect, useState } from 'react'
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  Lock,
  MessageSquare,
  ShieldCheck,
  Users,
} from 'lucide-react'
import Link from 'next/link'
import { api, timeAgo, waitMinOf, type QueueCase } from '@/lib/api'

export default function AdminDashboard() {
  const [unlocked, setUnlocked] = useState(false)
  const [pass, setPass] = useState('')
  const [gateErr, setGateErr] = useState('')
  const [cases, setCases] = useState<QueueCase[]>([])
  const [queueLen, setQueueLen] = useState(0)
  const [online, setOnline] = useState<string[]>([])
  const [err, setErr] = useState('')

  useEffect(() => {
    try {
      setUnlocked(localStorage.getItem('pb_admin_ok') === '1')
    } catch {
      /* private mode */
    }
  }, [])

  function unlock(e: React.FormEvent) {
    e.preventDefault()
    if (pass.trim() === 'admin-123') {
      localStorage.setItem('pb_admin_ok', '1')
      setUnlocked(true)
      setGateErr('')
    } else {
      setGateErr('Wrong passcode (demo: admin-123).')
    }
  }

  useEffect(() => {
    if (!unlocked) return
    let stop = false
    const tick = async () => {
      try {
        const q = await api.queue()
        if (stop) return
        const sorted = [...(q.cases || [])].sort(
          (a, b) => +new Date(a.created_at) - +new Date(b.created_at),
        )
        setCases(sorted)
        setQueueLen(q.queue_len ?? sorted.length)
        setOnline(q.online_listeners || [])
        setErr('')
      } catch (e) {
        if (!stop) setErr((e as Error).message)
      }
    }
    tick()
    const t = setInterval(tick, 8000)
    return () => {
      stop = true
      clearInterval(t)
    }
  }, [unlocked])

  const oldest = cases[0]?.created_at
  const attention = cases.slice(0, 8)
  const rowKind = (c: QueueCase) => {
    const high = (c.risk || '').toLowerCase() === 'high'
    const stuck = waitMinOf(c.created_at) > 15
    return {
      danger: high,
      issue: high
        ? 'High-risk flag · awaiting warm handoff'
        : stuck
          ? 'Queue wait above 15 minutes'
          : `Waiting for a listener · ${c.lang}`,
      status: high ? 'Needs attention' : stuck ? 'Stuck' : 'Monitor',
    }
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] text-[#0A2540] flex flex-col justify-center px-4">
        <div className="mx-auto w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(10,37,64,0.06)]">
          <div className="flex items-center gap-2.5 text-[#0F5257]">
            <ShieldCheck className="size-5" />
            <span className="font-pro-mono text-xs font-medium uppercase tracking-wider">Coordinator Access</span>
          </div>
          <h1 className="mt-2 text-xl font-semibold text-[#0A2540]">Coordinator console</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Internal metadata view only. Conversation message content is never exposed here.
          </p>

          {gateErr && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
              <AlertCircle className="size-4 shrink-0" />
              <span>{gateErr}</span>
            </div>
          )}

          <form className="mt-5 space-y-3" onSubmit={unlock}>
            <input
              className="h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0A2540] outline-none focus:border-[#0F5257] focus:ring-3 focus:ring-[#0F5257]/12"
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              placeholder="Enter passcode (demo: admin-123)"
              aria-label="passcode"
            />
            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#0F5257] px-5 text-sm font-medium text-white hover:bg-[#0B3F43]"
            >
              Unlock Console →
            </button>
          </form>

          <div className="mt-5 border-t border-[#E2E8F0] pt-4 text-xs">
            <Link href="/login" className="font-medium text-[#0F5257] hover:underline no-underline">
              ← Back to sign in
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-[#0A2540]">
      <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 text-[#0A2540] no-underline">
              <span className="grid size-8 place-items-center rounded-lg bg-[#0F5257] text-xs font-bold text-white">
                PB
              </span>
              <span>
                <strong className="block text-sm font-semibold leading-tight">psycBridge</strong>
                <span className="block text-[11px] text-[#64748B]">Coordinator Console</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1 ml-4 border-l border-[#E2E8F0] pl-4 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F0FDFA] px-2.5 py-1.5 text-[#0F5257]">
                <LayoutDashboard className="size-3.5" /> Overview
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[#475569]">
                <Users className="size-3.5" /> Queue ({queueLen})
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[#475569]">
                <MessageSquare className="size-3.5" /> Listeners ({online.length})
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <Link href="/" className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 font-medium text-[#334155] hover:bg-[#F8FAFC] no-underline">
              Listener Desk
            </Link>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem('pb_admin_ok')
                setUnlocked(false)
              }}
              className="inline-flex items-center gap-1 text-[#64748B] hover:text-[#0A2540]"
            >
              <Lock className="size-3.5" /> Lock
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 font-pro-mono text-[11px] font-medium uppercase tracking-wider text-[#059669]">
              <span className="size-2 rounded-full bg-[#059669]" /> Live Queue Monitor
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0A2540]">Queue &amp; Safety Operations</h1>
            <p className="mt-1 text-sm text-[#475569]">
              Routing health, wait durations, and safety flags. Message contents are excluded by policy.
            </p>
          </div>
          <Link href="/professional/register" className="no-underline">
            <button
              type="button"
              className="inline-flex h-9.5 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-medium text-[#0A2540] hover:bg-[#F8FAFC]"
            >
              <Activity className="size-3.5 text-[#0F5257]" /> Practitioner Onboarding
            </button>
          </Link>
        </div>

        {err && (
          <div className="flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#B91C1C]">
            <AlertCircle className="size-4 shrink-0" />
            <span>{err} — ensure backend API is running on port 3000.</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>Waiting now</span>
              <Users className="size-4 text-[#0F5257]" />
            </div>
            <p className="font-pro-mono mt-2 text-2xl font-semibold text-[#0A2540]">{queueLen}</p>
            <p className="mt-1 text-xs text-[#64748B]">{online.length} listener(s) active</p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>Listeners online</span>
              <CheckCircle2 className="size-4 text-[#059669]" />
            </div>
            <p className="font-pro-mono mt-2 text-2xl font-semibold text-[#0A2540]">{online.length}</p>
            <p className="mt-1 text-xs text-[#64748B]">{online.slice(0, 3).join(', ') || 'None yet'}</p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>Oldest wait</span>
              <Clock3 className="size-4 text-[#B45309]" />
            </div>
            <p className="font-pro-mono mt-2 text-2xl font-semibold text-[#0A2540]">{oldest ? timeAgo(oldest) : '—'}</p>
            <p className="mt-1 text-xs text-[#64748B]">{queueLen === 0 ? 'Queue empty' : 'Flagged after 15 min'}</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px] items-start">
          <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-[#0A2540]">Cases needing attention ({attention.length})</h2>
                <p className="text-xs text-[#64748B]">Only anonymized aliases are visible unless escalated.</p>
              </div>
              <Link href="/" className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5257] hover:underline no-underline">
                Desk <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            {attention.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-[#64748B]">
                Queue empty. No cases waiting or stuck.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {attention.map((item) => {
                  const k = rowKind(item)
                  return (
                    <article key={item.id} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#F8FAFC]">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                            k.danger ? 'bg-[#FEF2F2] text-[#DC2626]' : 'bg-[#FFFBEB] text-[#B45309]'
                          }`}
                        >
                          {k.danger ? <AlertTriangle className="size-4" /> : <Clock3 className="size-4" />}
                        </span>
                        <div className="min-w-0">
                          <strong className="block text-sm font-semibold text-[#0A2540]">{item.nickname}</strong>
                          <p className="truncate text-xs text-[#64748B]">{k.issue}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-pro-mono block text-xs font-medium text-[#0A2540]">{timeAgo(item.created_at)}</span>
                        <span
                          className={`inline-block mt-1 rounded px-2 py-0.5 text-[10px] font-semibold ${
                            k.danger ? 'bg-[#FEF2F2] text-[#DC2626]' : 'bg-[#F1F5F9] text-[#475569]'
                          }`}
                        >
                          {k.status}
                        </span>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          <aside className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#0A2540]">Listener coverage</h2>
                <p className="text-xs text-[#64748B]">Talk Hours · 7–11 PM IST</p>
              </div>
              <span className="size-2.5 rounded-full bg-[#059669]" />
            </div>

            <div className="flex items-baseline gap-2">
              <strong className="font-pro-mono text-3xl font-semibold text-[#0A2540]">{online.length}</strong>
              <span className="text-xs text-[#64748B]">online right now</span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="h-full rounded-full bg-[#059669] transition-all"
                style={{ width: `${Math.min(100, online.length * 20)}%` }}
              />
            </div>

            <div className="divide-y divide-[#E2E8F0] text-xs">
              <div className="flex justify-between py-2.5 text-[#475569]">
                <span>Cases waiting</span>
                <strong className="font-pro-mono text-[#0A2540]">{queueLen}</strong>
              </div>
              <div className="flex justify-between py-2.5 text-[#475569]">
                <span>Oldest wait</span>
                <strong className="font-pro-mono text-[#0A2540]">{oldest ? timeAgo(oldest) : '—'}</strong>
              </div>
              <div className="flex justify-between py-2.5 text-[#475569]">
                <span>Online listeners</span>
                <strong className="font-pro-mono text-[#0A2540]">{online.length}</strong>
              </div>
            </div>

            <Link href="/" className="block no-underline">
              <button
                type="button"
                className="h-10 w-full rounded-lg bg-[#0F5257] text-xs font-medium text-white hover:bg-[#0B3F43]"
              >
                Open Listener Desk
              </button>
            </Link>
          </aside>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/60 px-4 py-3 text-xs text-[#065F46]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="size-4 shrink-0 text-[#059669]" />
            <span>
              <strong>Privacy guardrail active:</strong> Chat bodies stay encrypted and are never exposed in Coordinator metadata views.
            </span>
          </div>
          <CheckCircle2 className="size-4 shrink-0 text-[#059669]" />
        </div>
      </main>
    </div>
  )
}
