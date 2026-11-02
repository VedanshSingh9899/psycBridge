'use client'

import { useState } from 'react'

export default function PsychologistLoginDesign() {
  const [tab, setTab] = useState<'password' | 'otp'>('password')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [keepActive, setKeepActive] = useState(true)
  const [otpPhone, setOtpPhone] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [toast, setToast] = useState('')

  function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setToast('Authenticating practitioner credentials & checking active clinical session…')
    setTimeout(() => setToast('✓ Verified! Redirecting to Psychologist Dashboard…'), 1200)
  }

  function sendOtp() {
    setOtpSent(true)
  }

  function handleOtpSubmit(e: React.FormEvent) {
    e.preventDefault()
    setToast('✓ OTP Verified! Launching clinician portal…')
  }

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all text-slate-900 placeholder:text-slate-400'
  const labelClass = 'block text-xs font-semibold text-slate-700 uppercase tracking-wider'
  const trustItem = (path: string, text: string) => (
    <div className="flex items-center gap-2">
      <svg className="w-4 h-4 text-teal-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={path} />
      </svg>
      <span>{text}</span>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased flex items-center justify-center p-4 selection:bg-teal-100">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[580px]">
        <div className="md:col-span-5 bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 text-white p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-teal-500/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300 font-bold text-lg shadow-inner">
                Ψ
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                psyc<span className="text-teal-400">Bridge</span>
              </span>
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse"></span>
              <span>Practitioner Gateway</span>
            </div>
          </div>

          <div className="my-8 relative z-10">
            <h3 className="text-2xl font-serif font-light text-slate-100 leading-snug">
              &quot;Your clinical space, free from administrative weight.&quot;
            </h3>
            <p className="text-sm text-slate-400 mt-3 leading-relaxed">
              Secure tele-health sessions, encrypted SOAP case notes, and instant client coordination in one unified
              workspace.
            </p>

            <div className="mt-6 space-y-2.5 text-xs text-slate-300">
              {trustItem(
                'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
                'End-to-End Encrypted & HIPAA Compliant',
              )}
              {trustItem(
                'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
                'Client-Isolated Zero Knowledge Storage',
              )}
              {trustItem(
                'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
                'Verified Practitioner Network Only',
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 relative z-10 flex items-center justify-between">
            <span>Practitioner Helpline:</span>
            <span className="text-teal-400 font-medium">clinicians@psycbridge.com</span>
          </div>
        </div>

        <div className="md:col-span-7 p-8 md:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-6 border-b border-slate-100">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Practitioner Sign In</h2>
                <p className="text-xs text-slate-500 mt-1">Access your client sessions, schedule, and case records.</p>
              </div>

              <div className="flex p-0.5 bg-slate-100 rounded-lg text-xs font-medium text-slate-600">
                <button
                  type="button"
                  onClick={() => setTab('password')}
                  className={`px-3 py-1.5 rounded-md transition-all ${tab === 'password' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  Password
                </button>
                <button
                  type="button"
                  onClick={() => setTab('otp')}
                  className={`px-3 py-1.5 rounded-md transition-all ${tab === 'otp' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  Quick OTP
                </button>
              </div>
            </div>

            {tab === 'password' ? (
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label className={`${labelClass} mb-1.5`}>Work Email / License ID</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="dr.sen@clinic.org or RCI-1082"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className={inputClass}
                    />
                    <span className="absolute right-3 top-2.5 text-slate-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.8"
                          d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                        />
                      </svg>
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className={labelClass}>Password</label>
                    <button
                      type="button"
                      onClick={() => setToast('Password reset link sent to registered email.')}
                      className="text-xs text-teal-600 hover:text-teal-700 font-medium"
                    >
                      Forgot?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.8"
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={keepActive}
                      onChange={(e) => setKeepActive(e.target.checked)}
                      className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 w-4 h-4"
                    />
                    <span>Keep workspace session active (8 hrs)</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-3 px-4 bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-medium text-sm rounded-xl shadow-md shadow-teal-600/20 transition-all flex items-center justify-center gap-2"
                >
                  <span>Sign In to Clinical Workspace</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </form>
            ) : (
              <form onSubmit={handleOtpSubmit} className="mt-6 space-y-4">
                <div>
                  <label className={`${labelClass} mb-1.5`}>Registered Practitioner Mobile</label>
                  <div className="flex gap-2">
                    <div className="w-20 px-3 py-2.5 text-sm bg-slate-100 border border-slate-300 rounded-xl text-slate-600 font-medium text-center">
                      +91
                    </div>
                    <input
                      type="tel"
                      placeholder="98765 43210"
                      value={otpPhone}
                      onChange={(e) => setOtpPhone(e.target.value)}
                      className={`flex-1 ${inputClass}`}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={sendOtp}
                  disabled={otpSent}
                  className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all"
                >
                  {otpSent ? '✓ Code sent to +91 ******4321' : 'Request 6-Digit Verification Code'}
                </button>

                {otpSent && (
                  <div>
                    <label className={`${labelClass} mb-1.5`}>Enter 6-Digit Code</label>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-3.5 py-2.5 text-center tracking-widest text-lg font-mono bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white text-slate-900"
                    />
                    <button
                      type="submit"
                      className="w-full mt-3 py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm rounded-xl shadow-md transition-all"
                    >
                      Verify & Enter Workspace
                    </button>
                  </div>
                )}
              </form>
            )}

            {toast && (
              <div className="mt-4 p-3 rounded-xl text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                <span>{toast}</span>
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-slate-100 mt-6 text-center text-xs text-slate-500">
            <span>Are you a licensed psychologist or therapist?</span>
            <button
              type="button"
              onClick={() => setToast('Routing to Psychologist Registration Flow…')}
              className="text-teal-600 font-semibold hover:text-teal-700 ml-1"
            >
              Apply for Practitioner Credentials →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
