'use client'

import { AlertCircle, ArrowRight, Headphones, Loader2, Mail, Phone, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import OtpBoxes, { DEMO_OTP } from '@/components/professional-otp'
import { proMono, proSans } from '@/lib/pro-fonts'

export default function ProfessionalLoginPage() {
  const [phone, setPhone] = useState('')
  const [stage, setStage] = useState<'phone' | 'otp' | 'granted'>('phone')
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const [err, setErr] = useState('')
  const [resendIn, setResendIn] = useState(0)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (resendIn <= 0) return
    const t = setInterval(() => setResendIn((s) => s - 1), 1000)
    return () => clearInterval(t)
  }, [resendIn])

  function cleanPhone(v: string) {
    return v.replace(/\D/g, '').slice(0, 10)
  }

  function sendCode() {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setErr('Enter a valid 10-digit Indian mobile number.')
      return
    }
    setErr('')
    setStage('otp')
    setDigits(Array(6).fill(''))
    setResendIn(30)
  }

  function resend() {
    if (resendIn > 0) return
    setDigits(Array(6).fill(''))
    setErr('')
    setResendIn(30)
  }

  function verify() {
    setBusy(true)
    const entered = digits.join('')
    if (entered.length < 6) {
      setErr('Enter all 6 digits.')
      setBusy(false)
      return
    }
    if (entered !== DEMO_OTP.join('')) {
      setErr(`Wrong code. Demo code is ${DEMO_OTP.join('')}.`)
      setDigits(Array(6).fill(''))
      setBusy(false)
      return
    }
    localStorage.setItem('pb_professional_id', phone)
    setStage('granted')
    setBusy(false)
    setTimeout(() => {
      window.location.href = '/'
    }, 600)
  }

  return (
    <div className={`${proSans.className} min-h-screen bg-[#F6F8FA] text-[#0A2540] flex flex-col justify-center px-4 py-10`}>
      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="mb-7 flex items-center gap-2.5 text-[#0A2540] no-underline">
          <span className="grid size-8 place-items-center rounded-lg bg-[#0F5257] text-xs font-bold text-white">
            PB
          </span>
          <span>
            <strong className="block text-sm font-semibold leading-tight">psycBridge</strong>
            <span className="block text-[11px] text-[#64748B]">Practitioner Portal</span>
          </span>
        </Link>

        <main className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(10,37,64,0.06)]">
          <p className={`${proMono.className} text-[11px] font-medium uppercase tracking-wider text-[#0F5257]`}>
            Practitioner Sign-In
          </p>

          {stage === 'granted' ? (
            <div className="flex flex-col items-center py-8 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-[#ECFDF5] text-[#059669]">
                <ShieldCheck className="size-6" />
              </span>
              <h1 className="mt-4 text-xl font-semibold text-[#0A2540]">Welcome back</h1>
              <p className="mt-1 text-sm text-[#64748B]">Opening your workspace…</p>
              <Loader2 className="mt-4 size-4 animate-spin text-[#0F5257]" />
            </div>
          ) : stage === 'otp' ? (
            <>
              <h1 className="mt-1 text-xl font-semibold tracking-tight text-[#0A2540]">Verify your number</h1>
              <p className="mt-1 text-sm text-[#475569]">
                Code sent to <strong className="text-[#0A2540]">+91 {phone}</strong>{' '}
                <span className="text-xs text-[#64748B]">
                  (demo: <code className={`${proMono.className} font-semibold text-[#0A2540]`}>{DEMO_OTP.join('')}</code>)
                </span>
              </p>

              <div className="mt-5">
                <OtpBoxes digits={digits} setDigits={setDigits} invalid={!!err && digits.join('').length === 6} />
              </div>

              {err && (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{err}</span>
                </div>
              )}

              <button
                type="button"
                onClick={verify}
                disabled={busy || digits.join('').length < 6}
                className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F5257] px-5 text-sm font-medium text-white hover:bg-[#0B3F43] disabled:opacity-50"
              >
                {busy ? 'Verifying…' : 'Verify & continue'} <ArrowRight className="size-4" />
              </button>

              <div className="mt-4 flex items-center justify-between text-xs">
                <button type="button" className="text-[#64748B] hover:text-[#0A2540]" onClick={() => setStage('phone')}>
                  ← Change number
                </button>
                {resendIn > 0 ? (
                  <span className="text-[#64748B]">Resend in {resendIn}s</span>
                ) : (
                  <button type="button" className="font-semibold text-[#0F5257] hover:underline" onClick={resend}>
                    Resend code
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <h1 className="mt-1 text-xl font-semibold tracking-tight text-[#0A2540]">Sign in to your practice</h1>
              <p className="mt-1 text-sm text-[#475569]">
                Enter your registered mobile number to receive a 6-digit OTP.
              </p>

              <div className="mt-5">
                <label htmlFor="login-phone" className="mb-1.5 block text-[13px] font-medium text-[#1E293B]">
                  Mobile number
                </label>
                <div className="flex h-11 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3 focus-within:border-[#0F5257] focus-within:ring-3 focus-within:ring-[#0F5257]/12">
                  <Phone className="size-4 shrink-0 text-[#64748B]" />
                  <span className={`${proMono.className} text-sm text-[#64748B]`}>+91</span>
                  <span className="h-5 w-px bg-[#E2E8F0]" />
                  <input
                    id="login-phone"
                    value={phone}
                    onChange={(e) => setPhone(cleanPhone(e.target.value))}
                    inputMode="numeric"
                    placeholder="9876543210"
                    autoFocus
                    className={`${proMono.className} h-full w-full bg-transparent text-sm text-[#0A2540] outline-none placeholder:text-[#94A3B8]`}
                  />
                </div>
              </div>

              {err && (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{err}</span>
                </div>
              )}

              <button
                type="button"
                onClick={sendCode}
                className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F5257] px-5 text-sm font-medium text-white hover:bg-[#0B3F43]"
              >
                Send OTP <ArrowRight className="size-4" />
              </button>
            </>
          )}

          <div className="mt-6 border-t border-[#E2E8F0] pt-4 text-center text-xs text-[#475569]">
            New to psycBridge?{' '}
            <Link href="/professional/register" className="font-semibold text-[#0F5257] hover:underline no-underline">
              Register your practice
            </Link>
          </div>
        </main>

        <div className="mt-5 flex items-center justify-center gap-4 text-xs text-[#64748B]">
          <Link href="/login" className="flex items-center gap-1.5 hover:text-[#0A2540] no-underline text-[#64748B]">
            <Headphones className="size-3.5" /> Listener / coordinator desk
          </Link>
          <span>•</span>
          <span className="flex items-center gap-1.5">
            <Mail className="size-3.5" /> support@psycbridge.in
          </span>
        </div>
      </div>
    </div>
  )
}
