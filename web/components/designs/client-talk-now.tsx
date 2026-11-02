'use client'

import { useState } from 'react'

const ALIASES = ['QuietFox', 'SereneRiver', 'SilentOak', 'KindBreeze', 'PeacefulCloud', 'DawnWalker', 'BraveSparrow']

type ViewKey = 'landing' | 'queue' | 'postHelp'

export default function ClientTalkNowDesign() {
  const [view, setView] = useState<ViewKey>('landing')
  const [alias, setAlias] = useState('QuietFox')
  const [modality, setModality] = useState<'chat' | 'audio'>('chat')
  const [showReturningModal, setShowReturningModal] = useState(false)

  function rerollAlias() {
    const pick = ALIASES[Math.floor(Math.random() * ALIASES.length)]
    setAlias(pick)
  }

  function leaveWithNoTrace() {
    alert('All ephemeral tokens destroyed. Zero footprint left.')
    setView('landing')
  }

  const containerClass = 'w-full max-w-lg mx-auto my-auto text-center space-y-6'

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-teal-950 to-slate-900 text-slate-100 antialiased flex flex-col justify-between p-4 sm:p-6 selection:bg-teal-500/30">
      <style>{`@keyframes pb-breathe { 0%, 100% { transform: scale(1); opacity: 0.8; } 50% { transform: scale(1.15); opacity: 1; } } .pb-breathing-circle { animation: pb-breathe 8s ease-in-out infinite; }`}</style>

      <header className="w-full max-w-2xl mx-auto flex items-center justify-between pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-teal-300 font-bold text-base shadow-inner">
            Ψ
          </div>
          <span className="text-lg font-bold text-white tracking-tight">
            psyc<span className="text-teal-400">Bridge</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowReturningModal(true)}
            className="text-xs text-slate-400 hover:text-teal-300 transition-all font-medium"
          >
            Returning user? Sign in
          </button>

          <a
            href="https://www.weather.com"
            title="Quickly exit this site"
            className="flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 text-xs font-semibold rounded-lg border border-white/10 hover:border-rose-500/30 transition-all"
          >
            <span>Exit (Esc)</span>
          </a>
        </div>
      </header>

      {view === 'landing' && (
        <main className="w-full max-w-xl mx-auto my-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping"></span>
            <span>4 psychologists & trained listeners online now · ~2 min wait</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-serif font-light text-white leading-tight">
              You don&apos;t have to carry this alone tonight.
            </h1>
            <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
              No email. No phone number. No forms. Just an immediate, confidential human connection when you need it most.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl text-left">
            <div className="flex items-center justify-between p-3 bg-black/30 border border-white/10 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-600/30 border border-teal-400/40 flex items-center justify-center text-xl">
                  🦊
                </div>
                <div>
                  <span className="text-[11px] block uppercase font-bold text-slate-400">Anonymous Identity</span>
                  <span className="text-sm font-bold text-teal-300">{alias}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={rerollAlias}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
              >
                <span>🎲 Change</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                How would you like to connect? (Free 10-min Vent)
              </label>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setModality('chat')}
                  className={`p-3 rounded-xl text-left font-medium flex items-center gap-2.5 cursor-pointer transition-all ${
                    modality === 'chat'
                      ? 'border border-teal-400 bg-teal-500/20 text-white'
                      : 'border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300'
                  }`}
                >
                  <div>
                    <span className="font-bold block">💬 Text Chat</span>
                    <span className="text-[11px] text-slate-300">Fast, silent, typing only</span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setModality('audio')}
                  className={`p-3 rounded-xl text-left font-medium flex items-center gap-2.5 cursor-pointer transition-all ${
                    modality === 'audio'
                      ? 'border border-teal-400 bg-teal-500/20 text-white'
                      : 'border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300'
                  }`}
                >
                  <div>
                    <span className={`font-bold block ${modality === 'audio' ? '' : 'text-white'}`}>🎙️ Voice Call</span>
                    <span className="text-[11px] text-slate-300">Audio only (No camera)</span>
                  </div>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setView('queue')}
              className="w-full py-4 px-6 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 active:scale-[0.99] text-slate-950 font-bold text-base rounded-2xl shadow-lg shadow-teal-500/30 transition-all flex items-center justify-center gap-2"
            >
              <span>Talk to Someone Now</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>

            <div className="text-center text-[11px] text-slate-400">
              ✓ 100% Free first connection · ✓ No sign-up required · ✓ Encrypted & auto-purged
            </div>
          </div>
        </main>
      )}

      {view === 'queue' && (
        <main className={containerClass}>
          <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
            <div className="pb-breathing-circle absolute inset-0 rounded-full bg-teal-500/20 border border-teal-400/40"></div>
            <div className="relative z-10 text-center">
              <span className="text-3xl block">🌿</span>
              <span className="text-xs text-teal-300 font-semibold mt-1 block">Breathe In...</span>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-serif text-white">Connecting with a compassionate listener...</h2>
            <p className="text-xs text-slate-300 max-w-sm mx-auto">
              You are #1 in line. Dr. Maya or a trained peer listener is reviewing your connection request right now.
            </p>
          </div>

          <div className="p-4 bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl text-left text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Connected as:</span>
              <span className="font-bold text-teal-300 font-mono">{alias}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Estimated wait:</span>
              <span className="font-bold text-white">~45 seconds</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Session format:</span>
              <span className="text-teal-300 font-medium">10-min Anonymous Vent</span>
            </div>
          </div>

          <div className="pt-2 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setView('landing')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-medium rounded-xl"
            >
              Cancel Queue
            </button>
            <button
              type="button"
              onClick={() => setView('postHelp')}
              className="px-5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg animate-pulse"
            >
              ⚡ Simulate Match Accepted →
            </button>
          </div>
        </main>
      )}

      {view === 'postHelp' && (
        <main className={containerClass}>
          <div className="w-14 h-14 bg-teal-500/20 border border-teal-400/40 text-teal-300 rounded-full flex items-center justify-center mx-auto text-2xl shadow-inner">
            🌱
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-serif text-white">We hope this gave you a little room to breathe.</h2>
            <p className="text-xs text-slate-300 max-w-sm mx-auto">
              Your 10-minute session with Dr. Maya has concluded. How are you feeling right now?
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 text-left space-y-4 shadow-xl">
            <div>
              <h3 className="text-sm font-bold text-white">Save this connection for later?</h3>
              <p className="text-xs text-slate-300 mt-0.5">
                If you&apos;d like to book a full 45-min session with Dr. Maya or receive your follow-up reflection notes,
                drop an optional phone or email below.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">WhatsApp Mobile or Email (Optional)</label>
                <input
                  type="text"
                  placeholder="+91 98765 43210 or name@email.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-black/40 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 text-white placeholder:text-slate-500"
                />
              </div>

              <button
                type="button"
                onClick={() => alert('Profile saved! You can now resume your therapy journey anytime with Dr. Maya.')}
                className="w-full py-3 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl shadow transition-all"
              >
                Save My Session & Keep {alias} Profile
              </button>

              <div className="text-center pt-1">
                <button type="button" onClick={leaveWithNoTrace} className="text-xs text-slate-400 hover:text-white underline">
                  No thanks — leave with zero saved trace
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {showReturningModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 space-y-4 text-left shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">Returning Seeker Sign In</h3>
              <button
                type="button"
                onClick={() => setShowReturningModal(false)}
                className="text-slate-400 hover:text-white text-base"
              >
                ×
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Saved Mobile or Email</label>
                <input
                  type="text"
                  placeholder="name@email.com or +91..."
                  className="w-full p-2.5 bg-black/40 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  alert('Magic login link sent to your phone/email!')
                  setShowReturningModal(false)
                }}
                className="w-full py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl"
              >
                Send 1-Click Login Link
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="w-full max-w-xl mx-auto pt-4 text-center text-[11px] text-slate-400 space-y-0.5">
        <div>
          In immediate crisis? Call National Helpline: <strong className="text-teal-400">112</strong> · Tele-MANAS:{' '}
          <strong className="text-teal-400">14416</strong>
        </div>
      </footer>
    </div>
  )
}
