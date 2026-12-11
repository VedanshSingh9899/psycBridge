'use client'

import { AlertCircle, ArrowRight, Headphones, LockKeyhole, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

const DEMO_OTP = '123456'
const ADMIN_PASSCODE = 'admin-123'

const INPUT =
  'h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0A2540] outline-none transition-all placeholder:text-[#94A3B8] hover:border-[#94A3B8] focus:border-[#0F5257] focus:ring-3 focus:ring-[#0F5257]/12'

export default function LoginPage() {
  const [role, setRole] = useState<'listener' | 'coordinator'>('listener')
  const [phone, setPhone] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [passcode, setPasscode] = useState('')
  const [err, setErr] = useState('')

  function sendOtp() {
    if (phone.replace(/\D/g, '').length < 10) {
      setErr('Enter a valid 10-digit phone number.')
      return
    }
    setErr('')
    setOtpSent(true)
  }

  function verifyOtp() {
    if (otp.trim() === DEMO_OTP) {
      localStorage.setItem('pb_listener_id', 'listener-1')
      localStorage.setItem('pb_listener_phone', phone)
      window.location.href = '/'
    } else {
      setErr(`Wrong code. Demo code is ${DEMO_OTP}.`)
    }
  }

  function unlockAdmin() {
    if (passcode.trim() === ADMIN_PASSCODE) {
      localStorage.setItem('pb_admin_ok', '1')
      window.location.href = '/admin'
    } else {
      setErr(`Wrong passcode (demo: ${ADMIN_PASSCODE}).`)
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-[#0A2540] flex flex-col">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-15 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 text-[#0A2540] no-underline">
            <span className="grid size-8 place-items-center rounded-lg bg-[#0F5257] text-xs font-bold text-white">
              PB
            </span>
            <span>
              <strong className="block text-sm font-semibold leading-tight">psycBridge</strong>
              <span className="block text-[11px] text-[#64748B]">Clinical &amp; Listener Network</span>
            </span>
          </Link>

          <div className="flex items-center gap-4 text-xs">
            <Link href="/seeker" className="text-[#475569] hover:text-[#0A2540] no-underline">
              Talk Now (Seeker)
            </Link>
            <Link href="/professional/register" className="font-semibold text-[#0F5257] hover:underline no-underline">
              Join as Practitioner
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(10,37,64,0.06)]">
          <p className="font-pro-mono text-[11px] font-medium uppercase tracking-wider text-[#0F5257]">
            Workspace Sign-In
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-[#0A2540]">
            Sign in to continue
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            For supervised listeners and coordinators. Seekers can{' '}
            <Link href="/seeker" className="font-medium text-[#0F5257] underline">
              start a talk without an account
            </Link>
            .
          </p>

          <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1" role="tablist" aria-label="Workspace type">
            <button
              type="button"
              onClick={() => {
                setRole('listener')
                setErr('')
              }}
              className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-all ${
                role === 'listener'
                  ? 'bg-white text-[#0A2540] shadow-xs border border-[#E2E8F0]'
                  : 'text-[#64748B] hover:text-[#0A2540]'
              }`}
            >
              <Headphones className="size-3.5" /> Listener
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('coordinator')
                setErr('')
              }}
              className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-all ${
                role === 'coordinator'
                  ? 'bg-white text-[#0A2540] shadow-xs border border-[#E2E8F0]'
                  : 'text-[#64748B] hover:text-[#0A2540]'
              }`}
            >
              <ShieldCheck className="size-3.5" /> Coordinator
            </button>
          </div>

          {err && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
              <AlertCircle className="size-4 shrink-0" />
              <span>{err}</span>
            </div>
          )}

          {role === 'listener' ? (
            !otpSent ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  sendOtp()
                }}
                className="mt-5 space-y-4"
              >
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[#1E293B]" htmlFor="phone">
                    Phone (10-digit)
                  </label>
                  <input
                    className={`${INPUT} font-pro-mono`}
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={13}
                    placeholder="98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-[#475569]">
                  <input type="checkbox" className="size-4 rounded accent-[#0F5257]" />
                  Remember this device
                </label>
                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F5257] px-5 text-sm font-medium text-white hover:bg-[#0B3F43]"
                >
                  Send OTP <ArrowRight className="size-4" />
                </button>
              </form>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  verifyOtp()
                }}
                className="mt-5 space-y-4"
              >
                <p className="text-sm text-[#475569]">
                  Code sent to <strong className="text-[#0A2540]">{phone}</strong>{' '}
                  <span className="text-xs text-[#64748B]">
                    (demo: <code className="font-pro-mono font-semibold text-[#0A2540]">{DEMO_OTP}</code>)
                  </span>
                  .
                </p>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[#1E293B]" htmlFor="otp">
                    6-digit code
                  </label>
                  <input
                    className={`${INPUT} font-pro-mono tracking-widest`}
                    id="otp"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="••••••"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F5257] px-5 text-sm font-medium text-white hover:bg-[#0B3F43]"
                >
                  Verify <ArrowRight className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false)
                    setOtp('')
                  }}
                  className="text-xs text-[#64748B] hover:text-[#0A2540]"
                >
                  ← Wrong number? Go back
                </button>
              </form>
            )
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                unlockAdmin()
              }}
              className="mt-5 space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1E293B]" htmlFor="passcode">
                  Coordinator passcode
                </label>
                <input
                  className={INPUT}
                  id="passcode"
                  name="passcode"
                  type="password"
                  placeholder="Internal passcode"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F5257] px-5 text-sm font-medium text-white hover:bg-[#0B3F43]"
              >
                Unlock console <ArrowRight className="size-4" />
              </button>
            </form>
          )}

          <div className="my-5 flex items-center gap-3 text-xs text-[#94A3B8]">
            <span className="h-px flex-1 bg-[#E2E8F0]" />
            <span>or</span>
            <span className="h-px flex-1 bg-[#E2E8F0]" />
          </div>

          <Link href="/seeker" className="no-underline">
            <button
              type="button"
              className="inline-flex h-10.5 w-full items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#0A2540] hover:bg-[#F8FAFC]"
            >
              <LockKeyhole className="size-4 text-[#0F5257]" /> Continue anonymously as seeker
            </button>
          </Link>

          <div className="mt-5 border-t border-[#E2E8F0] pt-4 text-center text-xs text-[#475569] space-y-1">
            <p>
              Psychologist or Psychiatrist?{' '}
              <Link href="/professional/register" className="font-semibold text-[#0F5257] hover:underline no-underline">
                Register your practice
              </Link>{' '}
              or{' '}
              <Link href="/professional/login" className="font-semibold text-[#0F5257] hover:underline no-underline">
                Practitioner Sign-In
              </Link>
              .
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
