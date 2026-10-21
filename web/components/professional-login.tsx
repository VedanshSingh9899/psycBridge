'use client'

import { ArrowRight, Headphones, Loader2, Mail, Phone, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import OtpBoxes, { DEMO_OTP } from '@/components/professional-otp'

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
    <main className="mx-auto min-h-screen w-full bg-background text-foreground">
      <div className="mx-auto grid min-h-screen max-w-5xl content-center px-5 py-10">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-8 flex items-center gap-2.5" style={{ textDecoration: 'none' }}>
            <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-[#a394ff] to-[#7468df] text-sm font-extrabold tracking-tight text-white">
              pb
            </span>
            <span className="block text-sm font-bold">
              PB Wellness
              <small className="mt-0.5 block text-[10px] font-normal text-muted-foreground">Practitioner network</small>
            </span>
          </Link>

          <div className="rounded-2xl border border-border bg-card p-7 shadow-2xl shadow-black/30">
            <p className="mb-2 text-[10px] font-bold tracking-[0.18em] text-muted-foreground">PRACTITIONER SIGN-IN</p>
            {stage === 'granted' ? (
              <div className="flex flex-col items-center py-8 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-[#253f36] text-[#6ad39f]">
                  <ShieldCheck className="size-7" />
                </span>
                <h1 className="mt-4 text-xl font-bold">Welcome back</h1>
                <p className="mt-1 text-xs text-muted-foreground">Opening your workspace…</p>
                <Loader2 className="mt-4 size-4 animate-spin text-primary" />
              </div>
            ) : stage === 'otp' ? (
              <>
                <h1 className="text-xl font-bold tracking-tight">Verify your number</h1>
                <p className="mt-1 text-xs text-muted-foreground">
                  Code sent to <strong className="text-foreground">+91 {phone}</strong> (demo code:{' '}
                  <strong className="text-foreground">{DEMO_OTP.join('')}</strong>)
                </p>
                <div className="mt-5">
                  <OtpBoxes digits={digits} setDigits={setDigits} invalid={!!err && digits.join('').length === 6} />
                </div>
                {err && <p className="seeker-error">{err}</p>}
                <Button className="mt-5 h-11 w-full rounded-xl text-sm" onClick={verify} disabled={busy || digits.join('').length < 6}>
                  {busy ? 'Verifying…' : 'Verify & continue'} <ArrowRight data-icon="inline-end" />
                </Button>
                <div className="mt-4 flex items-center justify-between text-[11px]">
                  <button type="button" className="text-muted-foreground hover:text-foreground" onClick={() => setStage('phone')}>
                    ← wrong number?
                  </button>
                  {resendIn > 0 ? (
                    <span className="text-muted-foreground">Resend code in {resendIn}s</span>
                  ) : (
                    <button type="button" className="font-semibold text-primary" onClick={resend}>
                      Resend code
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <h1 className="text-xl font-bold tracking-tight">Sign in to your practice</h1>
                <p className="mt-1 text-xs text-muted-foreground">Enter your registered mobile number — we&apos;ll text you a 6-digit code.</p>
                <div className="mt-6 flex items-center gap-2 rounded-xl border border-input bg-input/40 px-3 focus-within:border-ring">
                  <Phone className="size-4 shrink-0 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">+91</span>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(cleanPhone(e.target.value))}
                    inputMode="numeric"
                    placeholder="98765 43210"
                    autoFocus
                    className="h-11 w-full bg-transparent text-sm tracking-wide outline-none"
                  />
                </div>
                {err && <p className="seeker-error">{err}</p>}
                <Button className="mt-5 h-11 w-full rounded-xl text-sm" onClick={sendCode}>
                  Send OTP <ArrowRight data-icon="inline-end" />
                </Button>
              </>
            )}

            <div className="mt-6 border-t border-border pt-5 text-center text-xs text-muted-foreground">
              New to psycBridge?{' '}
              <Link href="/professional/register" className="font-semibold text-primary" style={{ textDecoration: 'none' }}>
                Register your practice
              </Link>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-4 text-[11px] text-muted-foreground">
            <Link href="/login" className="flex items-center gap-1.5 hover:text-foreground" style={{ textDecoration: 'none' }}>
              <Headphones className="size-3.5" /> Listener / coordinator desk
            </Link>
            <span className="opacity-40">|</span>
            <span className="flex items-center gap-1.5">
              <Mail className="size-3.5" /> Reach us at support@psycbridge.in
            </span>
          </div>
          <p className="mt-3 text-center text-[10px] leading-relaxed text-muted-foreground">
            By continuing you agree to our privacy-first care guidelines. Your number stays private — it is never shown to seekers.
          </p>
        </div>
      </div>
    </main>
  )
}
