'use client'

import { useState } from 'react'

const ALIASES = ['River', 'BlueSky', 'KindBreeze', 'SilentOak', 'SereneCloud', 'HopeSeeker', 'DawnWalker']

const TOPIC_CHIPS = [
  '🌿 Anxiety & Overwhelm',
  '💔 Relationship Issues',
  '💼 Burnout / College Stress',
  '🌧️ Low Mood / Sadness',
  '🗣️ Just need to vent',
]

export default function ClientAuthDesign() {
  const [mode, setMode] = useState<'register' | 'login'>('register')
  const [alias, setAlias] = useState('River')
  const [contact, setContact] = useState('alex.seeker@email.com')
  const [password, setPassword] = useState('SecurePeace2026!')
  const [selectedChips, setSelectedChips] = useState<string[]>([TOPIC_CHIPS[0]])
  const [toast, setToast] = useState('')
  const [loginContact, setLoginContact] = useState('alex.seeker@email.com')
  const [loginPassword, setLoginPassword] = useState('SecurePeace2026!')

  function generateRandomAlias() {
    const pick = ALIASES[Math.floor(Math.random() * ALIASES.length)]
    setAlias(pick === alias ? ALIASES[(ALIASES.indexOf(pick) + 1) % ALIASES.length] : pick)
  }

  function toggleChip(chip: string) {
    setSelectedChips((prev) => (prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]))
  }

  function handleClientRegister(e: React.FormEvent) {
    e.preventDefault()
    setToast('✓ Account created! Matching you with certified psychologists and entering Client Dashboard…')
  }

  function handleClientLogin(e: React.FormEvent) {
    e.preventDefault()
    setToast('✓ Authenticated! Entering your private sanctuary…')
  }

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white text-slate-900'
  const labelClass = 'font-semibold text-slate-700 uppercase tracking-wider'
  const tabClass = (active: boolean) =>
    `flex-1 py-2 rounded-xl transition-all ${active ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`

  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-800 antialiased flex flex-col justify-between p-4 sm:p-6 selection:bg-teal-100"
      style={{
        backgroundImage: 'radial-gradient(circle at 50% 20%, rgba(20, 184, 166, 0.15), transparent 70%)',
      }}
    >
      <header className="w-full max-w-xl mx-auto flex items-center justify-between pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-teal-600 flex items-center justify-center text-white font-bold text-base shadow-sm">
            🌿
          </div>
          <span className="text-lg font-bold text-slate-900 tracking-tight">
            psyc<span className="text-teal-600">Bridge</span>
          </span>
        </div>

        <a
          href="https://www.google.com"
          title="Quickly exit this site to Google"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-lg border border-rose-200 transition-all"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
          <span>Quick Exit (Esc)</span>
        </a>
      </header>

      <main className="w-full max-w-xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-200/90 overflow-hidden p-6 sm:p-8 space-y-6">
        <div className="flex p-1 bg-slate-100 rounded-2xl text-xs font-semibold text-slate-600">
          <button type="button" onClick={() => setMode('register')} className={tabClass(mode === 'register')}>
            Create Sanctuary Account (New)
          </button>
          <button type="button" onClick={() => setMode('login')} className={tabClass(mode === 'login')}>
            Sign In (Welcome Back)
          </button>
        </div>

        {mode === 'register' ? (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-serif text-slate-900 tracking-tight">Begin your healing journey</h2>
              <p className="text-xs text-slate-500 mt-1">
                100% confidential. No medical history demanded upfront. Real licensed psychologists.
              </p>
            </div>

            <form onSubmit={handleClientRegister} className="space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className={labelClass}>
                    Display Name or Alias <span className="text-teal-600 font-normal">(Keep it private or real)</span>
                  </label>
                  <button
                    type="button"
                    onClick={generateRandomAlias}
                    className="text-teal-600 font-semibold hover:underline flex items-center gap-1 text-[11px]"
                  >
                    <span>🎲 Generate Pseudonym</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="e.g. River, BlueSky, or your first name"
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={`block ${labelClass} mb-1.5`}>Email or WhatsApp Mobile</label>
                <input
                  type="text"
                  placeholder="you@email.com or +91 9876543210"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  required
                  className={inputClass}
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Used only for appointment links & session reminders. Never sold or shared.
                </span>
              </div>

              <div>
                <label className={`block ${labelClass} mb-1.5`}>Create Password</label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <label className={`block ${labelClass}`}>
                  What brings you here today? <span className="text-slate-400 font-normal">(Optional — tap any)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {TOPIC_CHIPS.map((chip) => {
                    const active = selectedChips.includes(chip)
                    return (
                      <span
                        key={chip}
                        onClick={() => toggleChip(chip)}
                        className={`px-3 py-1.5 rounded-full font-medium cursor-pointer transition-all ${
                          active
                            ? 'border border-teal-500 bg-teal-50 text-teal-800'
                            : 'border border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {chip}
                      </span>
                    )
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-3.5 px-4 bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-semibold text-sm rounded-xl shadow-md shadow-teal-600/25 transition-all flex items-center justify-center gap-2"
              >
                <span>Create Account & Find My Psychologist</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </form>

            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-[11px] text-slate-500 flex items-center gap-2">
              <svg className="w-4 h-4 text-teal-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
              <span>End-to-end encrypted · Anonymous nicknames welcomed · Cancel anytime</span>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-serif text-slate-900 tracking-tight">Welcome back</h2>
              <p className="text-xs text-slate-500 mt-1">
                Sign in to your private therapy sanctuary and upcoming sessions.
              </p>
            </div>

            <form onSubmit={handleClientLogin} className="space-y-4 text-xs">
              <div>
                <label className={`block ${labelClass} mb-1.5`}>Email or Registered Mobile</label>
                <input
                  type="text"
                  placeholder="you@email.com or +91 9876543210"
                  value={loginContact}
                  onChange={(e) => setLoginContact(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className={labelClass}>Password</label>
                  <button
                    type="button"
                    onClick={() => setToast('Password reset link sent to your registered email or phone!')}
                    className="text-teal-600 hover:underline"
                  >
                    Forgot?
                  </button>
                </div>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-semibold text-sm rounded-xl shadow-md shadow-teal-600/25 transition-all flex items-center justify-center gap-2"
              >
                <span>Sign In to Sanctuary</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>

              <div className="relative py-2 flex items-center justify-center">
                <div className="border-t border-slate-200 w-full"></div>
                <span className="bg-white px-2 text-[11px] text-slate-400 absolute">OR QUICK SIGN IN</span>
              </div>

              <button
                type="button"
                onClick={() => setToast('Sent a 1-click login link to your WhatsApp/SMS! Click that link to enter instantly with 0 typing.')}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <span>💬 Sign in with 1-Click WhatsApp / SMS Link</span>
              </button>
            </form>
          </div>
        )}

        {toast && (
          <div className="p-3 rounded-xl text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-2">
            <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
            <span>{toast}</span>
          </div>
        )}
      </main>

      <footer className="w-full max-w-xl mx-auto pt-6 text-center text-xs text-slate-400 space-y-1">
        <div>In immediate crisis or danger? Please call emergency hotlines:</div>
        <div className="font-medium text-slate-600">
          Tele-MANAS: <strong className="text-teal-700">14416</strong> · Vandrevala Foundation:{' '}
          <strong className="text-teal-700">+91 9999 666 555</strong>
        </div>
      </footer>
    </div>
  )
}
