'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Lock,
  ShieldCheck,
  Users,
  Video,
  Wallet,
} from 'lucide-react'

type PractitionerMode = 'provisional' | 'verified'

const APPOINTMENTS = [
  { time: '04:00 PM', name: 'Aarav K.', detail: 'Video Consultation · Confirmed', status: 'Ready' },
  { time: '05:30 PM', name: 'Sneha M.', detail: 'Audio Follow-Up · Confirmed', status: 'Scheduled' },
]

export default function ProfessionalDashboard() {
  const [mode, setMode] = useState<PractitionerMode>('provisional')
  const [availability, setAvailability] = useState<'scheduled' | 'walkin' | 'offduty'>('scheduled')
  const [provisionalId, setProvisionalId] = useState('#PB-PROV-8492')
  const [soapNote, setSoapNote] = useState(
    'S: Client reports improved sleep latency (4 nights/wk).\nO: Calm affect, good insight.\nA: Responding well to CBT sleep hygiene routine.\nP: Continue stimulus control + review in 7 days.',
  )
  const [statusMsg, setStatusMsg] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem('pb_provisional_id')
      if (saved) setProvisionalId(saved)
    } catch {
      /* ignore */
    }
  }, [])

  const provisional = mode === 'provisional'

  function handleAvailabilityChange(value: 'scheduled' | 'walkin' | 'offduty') {
    if (provisional && value === 'walkin') {
      setStatusMsg('Walk-in pool is locked in Provisional Mode. Switch to Verified to simulate live matching.')
      setAvailability('scheduled')
      return
    }
    setAvailability(value)
    setStatusMsg('')
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-[#0A2540]">
      {/* Mode Preview Switcher */}
      <div className="border-b border-[#E2E8F0] bg-[#0A2540] px-4 py-2 text-xs text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <span className="font-pro-mono text-[11px] text-[#CBD5E1]">
            Workspace Preview Mode · Switch between Provisional &amp; Verified state:
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('provisional')
                if (availability === 'walkin') setAvailability('scheduled')
                setStatusMsg('')
              }}
              className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                provisional ? 'bg-[#F59E0B] text-[#0A2540] font-semibold' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              Provisional ({provisionalId})
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('verified')
                setStatusMsg('')
              }}
              className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                !provisional ? 'bg-[#10B981] text-[#0A2540] font-semibold' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              Verified (Live Active)
            </button>
          </div>
        </div>
      </div>

      {/* Top Header */}
      <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white px-4 sm:px-6">
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 text-[#0A2540] no-underline">
            <span className="grid size-8 place-items-center rounded-lg bg-[#0F5257] text-xs font-bold text-white">
              PB
            </span>
            <span>
              <strong className="block text-sm font-semibold leading-tight">psycBridge</strong>
              <span className="block text-[11px] text-[#64748B]">Clinician Workspace</span>
            </span>
          </Link>

          <div className="flex items-center gap-3 text-xs">
            <select
              value={availability}
              onChange={(e) => handleAvailabilityChange(e.target.value as 'scheduled' | 'walkin' | 'offduty')}
              className="h-8.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#0A2540] outline-none"
            >
              <option value="scheduled">Scheduled Only</option>
              <option value="walkin">Available for Walk-Ins</option>
              <option value="offduty">Off Duty</option>
            </select>
            <Link href="/professional/register" className="text-[#475569] hover:text-[#0A2540] no-underline hidden sm:inline-block">
              Registration
            </Link>
            <Link href="/" className="font-semibold text-[#0F5257] hover:underline no-underline">
              Listener Desk
            </Link>
          </div>
        </div>
      </header>

      {/* Provisional / Verified Status Banner */}
      {provisional ? (
        <div className="border-b border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs text-[#92400E]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Provisional Setup Mode ({provisionalId}):</strong> Credentials are queued for Primary Source Verification (24–48h). You can configure hours and sandbox notes below; live clients and payouts stay locked until verified.
            </span>
            <Link href="/professional/register" className="font-semibold underline text-[#92400E]">
              View Application →
            </Link>
          </div>
        </div>
      ) : (
        <div className="border-b border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-xs text-[#065F46]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Verified Clinician (RCI #A58921):</strong> Your profile is live in public search, Talk Now walk-in matching, and payouts.
            </span>
            <span className="font-pro-mono font-semibold text-[#059669]">STATUS: LIVE</span>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 space-y-6">
        {statusMsg && (
          <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E]">
            {statusMsg}
          </div>
        )}

        {/* Header Card */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-6">
          <div>
            <h1 className="text-xl font-semibold text-[#0A2540]">Practitioner Workspace</h1>
            <p className="mt-1 text-sm text-[#475569]">
              M.Phil Clinical Psychology · Languages: English, Hindi, Kannada
            </p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-center">
              <span className="block text-[11px] text-[#64748B]">Next Slot</span>
              <strong className="font-pro-mono text-sm font-semibold text-[#0F5257]">04:00 PM</strong>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-center">
              <span className="block text-[11px] text-[#64748B]">Scheduled Today</span>
              <strong className="font-pro-mono text-sm font-semibold text-[#0A2540]">2</strong>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Left Column: Schedule & Matching */}
          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
                <div className="flex items-center gap-2">
                  <Calendar className="size-4 text-[#0F5257]" />
                  <h2 className="text-sm font-semibold text-[#0A2540]">Today&apos;s Consultations</h2>
                </div>
                <span className="text-xs text-[#64748B]">45-min slots</span>
              </div>

              <div className="divide-y divide-[#E2E8F0]">
                {APPOINTMENTS.map((a) => (
                  <div key={a.time} className="flex items-center justify-between px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="font-pro-mono rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#0A2540]">
                        {a.time}
                      </span>
                      <div>
                        <strong className="block text-sm font-medium text-[#0A2540]">{a.name}</strong>
                        <span className="text-xs text-[#64748B]">{a.detail}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={provisional}
                      onClick={() => setStatusMsg(`Launching encrypted video room with ${a.name}…`)}
                      className="inline-flex h-8.5 items-center gap-1.5 rounded-lg bg-[#0F5257] px-3 text-xs font-medium text-white hover:bg-[#0B3F43] disabled:bg-[#E2E8F0] disabled:text-[#64748B]"
                    >
                      <Video className="size-3.5" />
                      {provisional ? 'Sandbox Only' : 'Join Room'}
                    </button>
                  </div>
                ))}

                <div className="flex items-center justify-between bg-[#F8FAFC] px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="font-pro-mono rounded border border-[#CBD5E1] bg-white px-2 py-1 text-[11px] font-semibold text-[#0A2540]">
                      TALK NOW
                    </span>
                    <div>
                      <strong className="block text-sm font-medium text-[#0A2540]">Walk-in distress matching pool</strong>
                      <span className="text-xs text-[#64748B]">
                        {provisional ? 'Locked until credential verification clears' : 'Active — ready for incoming seekers'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={provisional}
                    onClick={() => setStatusMsg('Routing next queued seeker to your consultation room…')}
                    className="h-8.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#0A2540] hover:bg-[#F1F5F9] disabled:opacity-50"
                  >
                    {provisional ? 'Locked' : 'Accept Next'}
                  </button>
                </div>
              </div>
            </section>

            {/* Sandbox SOAP Notes */}
            <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ClipboardList className="size-4 text-[#0F5257]" />
                  <h2 className="text-sm font-semibold text-[#0A2540]">
                    Clinical SOAP Note {provisional ? '(Sandbox Template)' : '(Encrypted)'}
                  </h2>
                </div>
                <span className="text-xs text-[#64748B]">Auto-saved locally</span>
              </div>
              <textarea
                rows={4}
                value={soapNote}
                onChange={(e) => setSoapNote(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#0A2540] outline-none focus:border-[#0F5257] focus:bg-white"
              />
            </section>
          </div>

          {/* Right Column: Checklist & Feature Matrix */}
          <aside className="lg:col-span-5 space-y-6">
            <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <h2 className="text-sm font-semibold text-[#0A2540]">Verification Checklist</h2>
                <span className="font-pro-mono text-xs font-semibold text-[#0F5257]">
                  {provisional ? '3 / 4' : '4 / 4'}
                </span>
              </div>
              <ul className="space-y-2.5 text-xs text-[#334155]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-[#059669]" /> Personal identity &amp; Mobile OTP verified
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-[#059669]" /> Degree &amp; signature uploaded
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-[#059669]" /> MHCA 2017 &amp; DPDP 2023 accepted
                </li>
                <li className="flex items-center gap-2">
                  {provisional ? (
                    <Lock className="size-4 text-[#B45309]" />
                  ) : (
                    <ShieldCheck className="size-4 text-[#059669]" />
                  )}
                  Primary Source Verification ({provisional ? 'Pending audit' : 'Approved'})
                </li>
              </ul>
            </section>

            <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
              <h2 className="text-sm font-semibold text-[#0A2540]">Modules</h2>
              <div className="divide-y divide-[#E2E8F0] text-xs">
                <div className="flex items-center justify-between py-2.5">
                  <span className="flex items-center gap-2 text-[#334155]">
                    <Users className="size-4 text-[#0F5257]" /> Circle Referrals (Max 3 Hops)
                  </span>
                  <span className={provisional ? 'text-[#B45309] font-medium' : 'text-[#059669] font-semibold'}>
                    {provisional ? 'Locked' : 'Active'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="flex items-center gap-2 text-[#334155]">
                    <Wallet className="size-4 text-[#0F5257]" /> UPI / Bank Payouts
                  </span>
                  <span className={provisional ? 'text-[#B45309] font-medium' : 'text-[#059669] font-semibold'}>
                    {provisional ? 'Locked' : 'Enabled'}
                  </span>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  )
}
