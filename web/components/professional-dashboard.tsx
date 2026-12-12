'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileText,
  Lock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  UploadCloud,
  Users,
  Video,
  Wallet,
  XCircle,
} from 'lucide-react'
import {
  professionalRegistrationApi,
  type PractitionerMeResponse,
} from '@/lib/professional-registration-api'

const SAMPLE_SLOTS = [
  { time: '04:00 PM', name: 'Consultation Slot 1', detail: 'Video Consultation · Ready when live' },
  { time: '05:30 PM', name: 'Consultation Slot 2', detail: 'Audio Follow-Up · Ready when live' },
]

export default function ProfessionalDashboard() {
  const [me, setMe] = useState<PractitionerMeResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  const [availability, setAvailability] = useState<'scheduled' | 'walkin' | 'offduty'>('scheduled')
  const [soapNote, setSoapNote] = useState(
    'S: Client reports improved sleep latency (4 nights/wk).\nO: Calm affect, good insight.\nA: Responding well to CBT sleep hygiene routine.\nP: Continue stimulus control + review in 7 days.',
  )
  const [statusMsg, setStatusMsg] = useState('')
  const [reuploadingKind, setReuploadingKind] = useState<string | null>(null)

  const loadProfile = useCallback(async () => {
    setLoading(true)
    setAuthError('')
    try {
      const data = await professionalRegistrationApi.getMe()
      setMe(data)
    } catch (e) {
      setMe(null)
      setAuthError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadProfile()
  }, [loadProfile])

  async function handleLogout() {
    try {
      await professionalRegistrationApi.logout()
    } catch {
      /* ignore */
    }
    window.location.href = '/professional/login'
  }

  async function handleReuploadDoc(
    kind: 'govt_id' | 'degree' | 'license' | 'signature' | 'clinic_proof' | 'supporting_doc',
    file: File | null,
  ) {
    if (!file) return
    setReuploadingKind(kind)
    setStatusMsg('')
    try {
      await professionalRegistrationApi.uploadDocument(kind, file)
      setStatusMsg(`Replacement file uploaded for "${kind}" and queued for admin re-review.`)
      await loadProfile()
    } catch (e) {
      setStatusMsg((e as Error).message)
    } finally {
      setReuploadingKind(null)
    }
  }

  if (loading && !me) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] text-[#0A2540] grid place-items-center px-4">
        <p className="text-sm text-[#475569]">Loading your clinician workspace…</p>
      </div>
    )
  }

  if (!me) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] text-[#0A2540] flex flex-col justify-center px-4">
        <div className="mx-auto w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(10,37,64,0.06)] space-y-4">
          <div className="flex items-center gap-2 text-[#0F5257]">
            <Lock className="size-5" />
            <span className="font-pro-mono text-xs font-semibold uppercase tracking-wider">Practitioner Session Required</span>
          </div>
          <h1 className="text-xl font-semibold text-[#0A2540]">Sign in to open your workspace</h1>
          <p className="text-sm text-[#475569]">
            {authError || 'Sign in using your Temporary Login ID (PB-PROV-XXXXXX), email, or mobile number.'}
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link href="/professional/login" className="no-underline">
              <button
                type="button"
                className="h-10 rounded-lg bg-[#0F5257] px-4 text-sm font-medium text-white hover:bg-[#0B3F43]"
              >
                Sign in with OTP →
              </button>
            </Link>
            <Link href="/professional/register" className="no-underline">
              <button
                type="button"
                className="h-10 rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#0A2540] hover:bg-[#F8FAFC]"
              >
                Register Practice
              </button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const isVerified = me.verificationStage === 'verified' && me.accountStatus === 'active'
  const isRejected = me.verificationStage === 'rejected'
  const isChangesRequested = me.verificationStage === 'changes_requested'
  const provisional = !isVerified
  const latestFeedback = me.reviews.find((r) => r.applicant_feedback)?.applicant_feedback || null

  function handleAvailabilityChange(value: 'scheduled' | 'walkin' | 'offduty') {
    if (provisional && value === 'walkin') {
      setStatusMsg('Walk-in pool is locked until an Admin approves your verification in /admin.')
      setAvailability('scheduled')
      return
    }
    setAvailability(value)
    setStatusMsg('')
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-[#0A2540]">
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

          <div className="flex items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={() => void loadProfile()}
              className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 font-medium text-[#0A2540] hover:bg-[#F8FAFC]"
            >
              <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh status
            </button>
            <select
              value={availability}
              onChange={(e) => handleAvailabilityChange(e.target.value as 'scheduled' | 'walkin' | 'offduty')}
              className="h-8.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#0A2540] outline-none"
            >
              <option value="scheduled">Scheduled Only</option>
              <option value="walkin">Available for Walk-Ins</option>
              <option value="offduty">Off Duty</option>
            </select>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex h-8.5 items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 font-medium text-[#475569] hover:text-[#0A2540]"
            >
              <LogOut className="size-3.5" /> Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Live Status Banner from PostgreSQL */}
      {isVerified ? (
        <div className="border-b border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-xs text-[#065F46]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <ShieldCheck className="size-4 shrink-0 text-[#059669]" />
              <span>
                <strong>Verified &amp; Active Clinician ({me.temporaryLoginId || me.applicationId}):</strong> Admin approved your verification. Live consultations, Talk Now matching, public directory listing, referrals, and payouts are now unlocked.
              </span>
            </span>
            <span className="font-pro-mono font-semibold text-[#059669]">STATUS: LIVE VERIFIED</span>
          </div>
        </div>
      ) : isRejected ? (
        <div className="border-b border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-xs text-[#B91C1C]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <XCircle className="size-4 shrink-0" />
              <span>
                <strong>Application Declined ({me.applicationId}):</strong>{' '}
                {latestFeedback || 'Contact support@psycbridge.in for details.'}
              </span>
            </span>
            <span className="font-pro-mono font-semibold">STATUS: REJECTED</span>
          </div>
        </div>
      ) : isChangesRequested ? (
        <div className="border-b border-[#FED7AA] bg-[#FFF7ED] px-4 py-2.5 text-xs text-[#C2410C]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <AlertTriangle className="size-4 shrink-0" />
              <span>
                <strong>Changes Requested ({me.applicationId}):</strong>{' '}
                {latestFeedback || 'Please update your documents or credentials and resubmit.'}
              </span>
            </span>
            <Link href="/professional/register" className="font-semibold underline text-[#C2410C]">
              Update Application →
            </Link>
          </div>
        </div>
      ) : (
        <div className="border-b border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs text-[#92400E]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Provisional Setup Mode ({me.temporaryLoginId || 'Pending'}):</strong> Stage is{' '}
              <code className="font-pro-mono font-semibold">{me.verificationStage}</code>. Once accepted by an Admin in{' '}
              <code className="font-pro-mono">/admin</code>, click <strong>Refresh status</strong> above to unlock live clients and payouts.
            </span>
            <span className="font-pro-mono font-semibold uppercase">{me.verificationStage}</span>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 space-y-6">
        {statusMsg && (
          <div className="flex items-center gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E]">
            <AlertCircle className="size-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Header Card */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-6">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-semibold text-[#0A2540]">{me.profile.fullLegalName}</h1>
              {me.temporaryLoginId && (
                <span className="font-pro-mono rounded bg-[#F0FDFA] border border-[#99F6E4] px-2 py-0.5 text-xs font-medium text-[#0F5257]">
                  {me.temporaryLoginId}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[#475569]">
              {me.profile.category || 'Practitioner'}
              {me.credentials?.highestQualification ? ` · ${me.credentials.highestQualification}` : ''}
              {me.credentials?.licenseNumber ? ` · ${me.credentials.statutoryGroup} #${me.credentials.licenseNumber}` : ''}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {me.profile.city}, {me.profile.state} · Languages: {me.profile.languages.join(', ') || '—'} · Email:{' '}
              {me.contact.maskedEmail} {me.contact.emailVerified ? '(Verified ✓)' : '(Unverified)'}
            </p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-center">
              <span className="block text-[11px] text-[#64748B]">Session Fee</span>
              <strong className="font-pro-mono text-sm font-semibold text-[#0F5257]">
                ₹{me.profile.sessionFeeInr ?? 0}
              </strong>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-center">
              <span className="block text-[11px] text-[#64748B]">KYC Docs</span>
              <strong className="font-pro-mono text-sm font-semibold text-[#0A2540]">{me.documents.length}</strong>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
                <div className="flex items-center gap-2">
                  <Calendar className="size-4 text-[#0F5257]" />
                  <h2 className="text-sm font-semibold text-[#0A2540]">Consultations &amp; Live Routing</h2>
                </div>
                <span className="text-xs text-[#64748B]">{isVerified ? 'Live enabled' : 'Sandbox mode'}</span>
              </div>

              <div className="divide-y divide-[#E2E8F0]">
                {SAMPLE_SLOTS.map((a) => (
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
                      onClick={() => setStatusMsg(`Encrypted consultation room ready for ${a.time}.`)}
                      className="inline-flex h-8.5 items-center gap-1.5 rounded-lg bg-[#0F5257] px-3 text-xs font-medium text-white hover:bg-[#0B3F43] disabled:bg-[#E2E8F0] disabled:text-[#64748B]"
                    >
                      <Video className="size-3.5" />
                      {provisional ? 'Locked' : 'Open Room'}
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
                        {provisional ? 'Locked until Admin verification approves your account' : 'Active — ready for incoming seekers'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={provisional}
                    onClick={() => setStatusMsg('Walk-in matching pool enabled for your verified profile.')}
                    className="h-8.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#0A2540] hover:bg-[#F1F5F9] disabled:opacity-50"
                  >
                    {provisional ? 'Locked' : 'Go Online'}
                  </button>
                </div>
              </div>
            </section>

            {/* Sandbox / Encrypted SOAP Notes */}
            <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ClipboardList className="size-4 text-[#0F5257]" />
                  <h2 className="text-sm font-semibold text-[#0A2540]">
                    Clinical SOAP Note {provisional ? '(Sandbox Template)' : '(Active Workspace)'}
                  </h2>
                </div>
              </div>
              <textarea
                rows={4}
                value={soapNote}
                onChange={(e) => setSoapNote(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#0A2540] outline-none focus:border-[#0F5257] focus:bg-white"
              />
            </section>
          </div>

          {/* Right Column */}
          <aside className="lg:col-span-5 space-y-6">
            <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <h2 className="text-sm font-semibold text-[#0A2540]">Verification Checklist</h2>
                <span className="font-pro-mono text-xs font-semibold text-[#0F5257]">
                  {isVerified ? '4 / 4' : '3 / 4'}
                </span>
              </div>
              <ul className="space-y-2.5 text-xs text-[#334155]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-[#059669]" /> Email verified via live OTP / link
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-[#059669]" /> {me.documents.length} KYC document(s) stored in private vault
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-[#059669]" /> MHCA 2017 &amp; DPDP 2023 declarations signed
                </li>
                <li className="flex items-center gap-2">
                  {isVerified ? (
                    <ShieldCheck className="size-4 text-[#059669]" />
                  ) : (
                    <Lock className="size-4 text-[#B45309]" />
                  )}
                  Admin Verification ({isVerified ? 'Approved ✓' : me.verificationStage})
                </li>
              </ul>
            </section>

            <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
              <h2 className="text-sm font-semibold text-[#0A2540]">Stored KYC Documents</h2>
              <div className="divide-y divide-[#E2E8F0] text-xs">
                {me.documents.map((d) => (
                  <div key={d.id} className="py-2.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 min-w-0">
                        <FileText className="size-3.5 shrink-0 text-[#0F5257]" />
                        <span className="truncate text-[#334155]">
                          <strong className="uppercase font-pro-mono text-[11px]">{d.kind}</strong> · {d.originalFilename}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          d.reviewStatus === 'approved'
                            ? 'bg-[#ECFDF5] text-[#047857]'
                            : d.reviewStatus === 'rejected'
                              ? 'bg-[#FEF2F2] text-[#B91C1C]'
                              : 'bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        {d.reviewStatus}
                      </span>
                    </div>
                    {d.reviewStatus === 'rejected' && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1.5 text-[11px] text-[#991B1B]">
                        <span>{d.rejectionNote || 'Document rejected — upload a clearer replacement.'}</span>
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#CBD5E1] bg-white px-2 py-0.5 font-medium text-[#0A2540] hover:bg-[#F8FAFC]">
                          <UploadCloud className="size-3 text-[#0F5257]" />
                          {reuploadingKind === d.kind ? 'Uploading…' : 'Re-upload'}
                          <input
                            type="file"
                            accept={d.kind === 'signature' ? 'image/png,image/jpeg' : '.pdf,image/png,image/jpeg'}
                            className="hidden"
                            onChange={(e) => {
                              void handleReuploadDoc(d.kind, e.target.files?.[0] ?? null)
                              e.target.value = ''
                            }}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
              <h2 className="text-sm font-semibold text-[#0A2540]">Unlocked Capabilities</h2>
              <div className="divide-y divide-[#E2E8F0] text-xs">
                <div className="flex items-center justify-between py-2.5">
                  <span className="flex items-center gap-2 text-[#334155]">
                    <Users className="size-4 text-[#0F5257]" /> Public Directory &amp; Circle Referrals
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
