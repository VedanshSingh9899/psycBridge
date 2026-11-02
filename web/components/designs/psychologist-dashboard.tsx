'use client'

import { useState } from 'react'

type PractitionerMode = 'provisional' | 'verified'

const AVAILABILITY_OPTIONS = [
  { value: 'walkin', label: '🟢 Available for Walk-Ins' },
  { value: 'scheduled', label: '🔵 Scheduled Only' },
  { value: 'offduty', label: '⚪ Off Duty / Away' },
]

const NAV_ITEMS = [
  {
    label: 'Appointments',
    active: true,
    path: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
    iconColor: 'text-teal-600',
  },
  {
    label: 'Availability & Fees',
    active: false,
    path: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    iconColor: 'text-slate-400',
  },
  {
    label: 'Client Roster',
    active: false,
    path: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
    iconColor: 'text-slate-400',
  },
  {
    label: 'Clinical SOAP Notes',
    active: false,
    path: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    iconColor: 'text-slate-400',
  },
  {
    label: 'Payouts & Balance',
    active: false,
    path: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
    iconColor: 'text-slate-400',
  },
]

const APPOINTMENTS = [
  { time: '04:00 PM', name: 'Aarav K.', detail: 'Video Call · Confirmed', badge: 'Ready', badgeClass: 'bg-emerald-100 text-emerald-800' },
  { time: '05:30 PM', name: 'Sneha M.', detail: 'Voice Call · Confirmed', badge: 'Scheduled', badgeClass: 'bg-slate-200 text-slate-700 text-[10px]' },
]

export default function PsychologistDashboardDesign() {
  const [mode, setMode] = useState<PractitionerMode>('provisional')
  const [availability, setAvailability] = useState('scheduled')
  const [showPreFlight, setShowPreFlight] = useState(false)

  function handleAvailabilityChange(value: string) {
    if (mode === 'provisional' && value === 'walkin') {
      alert("Walk-in on-demand pool is locked while in Provisional Mode. Switch the top toggle to 'Verified' to simulate active matching!")
      setAvailability('scheduled')
      return
    }
    setAvailability(value)
    const opt = AVAILABILITY_OPTIONS.find((o) => o.value === value)
    if (opt) alert(`Status updated to: ${opt.label}`)
  }

  function launchTelehealthRoom() {
    alert('Launching WebRTC tele-health consultation room for Aarav K. (Session #4). Audio, video & chat channels initialized!')
  }

  const provisional = mode === 'provisional'

  const navPath = (active: boolean) =>
    `flex items-center gap-2.5 px-3 py-2 ${active ? 'bg-white text-teal-800 font-semibold shadow-xs border border-slate-200' : 'text-slate-600 hover:bg-white hover:text-slate-900 font-medium'} text-xs rounded-xl transition-all`

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 antialiased flex flex-col selection:bg-teal-100">
      <div className="bg-slate-900 text-slate-200 px-4 py-2 border-b border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-bold text-teal-400">⚡ Prototype Mode Switcher:</span>
          <span>Simulate Practitioner Status:</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('provisional')}
            className={`px-3 py-1 rounded-md transition-all ${provisional ? 'bg-amber-500 text-slate-950 font-bold shadow-sm' : 'bg-slate-800 text-slate-300 hover:text-white font-medium'}`}
          >
            🟡 Provisional (Makeshift ID)
          </button>
          <button
            type="button"
            onClick={() => setMode('verified')}
            className={`px-3 py-1 rounded-md transition-all ${!provisional ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm' : 'bg-slate-800 text-slate-300 hover:text-white font-medium'}`}
          >
            🟢 Verified (Live Active)
          </button>
        </div>
      </div>

      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-3 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center text-white font-bold text-base shadow-sm">
              Ψ
            </div>
            <div className="leading-tight">
              <span className="font-bold text-slate-900 text-base tracking-tight">
                psyc<span className="text-teal-600">Bridge</span>
              </span>
              <span className="text-[10px] block uppercase font-semibold text-slate-400 tracking-wider">Clinician OS</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1.5 pl-4 border-l border-slate-200">
            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Status:</label>
            <select
              value={availability}
              onChange={(e) => handleAvailabilityChange(e.target.value)}
              className="text-xs font-semibold py-1 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500"
            >
              {AVAILABILITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowPreFlight(true)}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-all"
          >
            <svg className="w-3.5 h-3.5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
              />
            </svg>
            <span>Test Mic & Cam</span>
          </button>

          <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-teal-100 border border-teal-300 flex items-center justify-center font-bold text-teal-800 text-xs">
              MS
            </div>
            <div className="hidden sm:block text-left text-xs leading-none">
              <span className="font-bold text-slate-900 block">Dr. Maya Sen</span>
              <span className={`text-[11px] font-mono ${provisional ? 'text-amber-600' : 'text-emerald-600 font-bold'}`}>
                {provisional ? '#PB-PROV-8492' : '#RCI-A58921 (Verified)'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {provisional ? (
        <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2.5 text-xs text-amber-900 flex items-center justify-between transition-all">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0"></span>
            <span>
              <strong>Provisional Sandbox Mode (#PB-PROV-8492):</strong> Your credentials & license are under board review
              (24-48 hrs). Real client matching is paused until verified. You can configure your profile, set weekly
              hours, and test your tele-health equipment below.
            </span>
          </div>
          <span className="text-[11px] font-semibold text-amber-700 hidden lg:inline-block">Est. Approval: Tomorrow, 02:00 PM</span>
        </div>
      ) : (
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 sm:px-6 py-2.5 text-xs text-emerald-900 flex items-center justify-between transition-all">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
            <span>
              <strong>✓ Verified Practitioner (RCI #A58921):</strong> Your account is fully active. You are visible in
              client search and receiving on-demand walk-ins.
            </span>
          </div>
          <span className="text-[11px] font-bold text-emerald-700 hidden lg:inline-block">Status: Live in Matching Pool</span>
        </div>
      )}

      <div className="flex-1 flex max-w-7xl w-full mx-auto p-4 sm:p-6 gap-6">
        <aside className="w-56 shrink-0 hidden md:flex flex-col justify-between">
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <a key={item.label} href="#" onClick={(e) => e.preventDefault()} className={navPath(item.active)}>
                <svg className={`w-4 h-4 ${item.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.path} />
                </svg>
                <span>{item.label}</span>
              </a>
            ))}
          </div>

          <div className="p-3 bg-white border border-slate-200 rounded-xl text-[11px] text-slate-500 space-y-1">
            <div className="font-bold text-slate-800">Tele-Health Protocol</div>
            <div>All video streams are end-to-end encrypted. Notes auto-encrypt with AES-256 on save.</div>
          </div>
        </aside>

        <main className="flex-1 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Good evening, Dr. Maya</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Clinical Specialization: M.Phil Clinical Psychology (Anxiety & CBT)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-center">
                <span className="block text-[10px] uppercase font-bold text-slate-400">Next Slot</span>
                <span className="text-xs font-bold text-teal-800">04:00 PM</span>
              </div>
              <div className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-center">
                <span className="block text-[10px] uppercase font-bold text-slate-400">Today&apos;s Sessions</span>
                <span className="text-xs font-bold text-slate-900">2 Scheduled</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-teal-950 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-teal-500/10 rounded-full blur-2xl"></div>

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[11px] font-medium border border-teal-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping"></span>
                  <span>Next Tele-Health Appointment</span>
                </div>
                <h3 className="text-xl font-bold text-white tracking-tight">Aarav K. (Session #4: CBT Restructuring)</h3>
                <p className="text-xs text-slate-300">
                  Today at 04:00 PM (Starting in 18 minutes) · 45-min Secure Video Consultation
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => alert("Opening Aarav K.'s encrypted case history & past SOAP notes...")}
                  className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-xl transition-all border border-white/10"
                >
                  View Case History
                </button>
                <button
                  type="button"
                  onClick={launchTelehealthRoom}
                  className="px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-teal-500/30 transition-all flex items-center gap-1.5"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                  <span>Launch Consultation Room</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Today&apos;s Appointment Queue</h3>
                  <p className="text-[11px] text-slate-500">Syncs with your connected calendar</p>
                </div>
                <button
                  type="button"
                  onClick={() => alert('Calendar sync active with Google Calendar / Apple Cal.')}
                  className="text-xs text-teal-600 hover:text-teal-700 font-semibold"
                >
                  + Add Slot
                </button>
              </div>

              <div className="space-y-2.5 text-xs">
                {APPOINTMENTS.map((a) => (
                  <div key={a.time} className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-slate-800 bg-white px-2 py-1 rounded border border-slate-200">
                        {a.time}
                      </span>
                      <div>
                        <span className="font-bold text-slate-900 block">{a.name}</span>
                        <span className="text-[11px] text-slate-500">{a.detail}</span>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 font-semibold rounded-lg text-[10px] ${a.badgeClass}`}>{a.badge}</span>
                  </div>
                ))}

                <div
                  className={`p-3 rounded-xl flex items-center justify-between ${
                    provisional
                      ? 'bg-amber-50/60 border border-amber-200/70'
                      : 'bg-emerald-50/60 border border-emerald-200/70'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono font-bold bg-white px-2 py-1 rounded border ${
                        provisional ? 'text-amber-800 border-amber-300' : 'text-emerald-800 border-emerald-300'
                      }`}
                    >
                      WALK-IN
                    </span>
                    <div>
                      <span className="font-bold text-slate-900 block">Instant Distress Seeker Matching</span>
                      <span className={`text-[11px] ${provisional ? 'text-amber-700' : 'text-emerald-700'}`}>
                        {provisional ? '🔒 Locked in Provisional Mode' : '🟢 Active (Ready to receive distressed seekers)'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={provisional}
                    onClick={() => provisional || alert('Matching first distressed seeker to Dr. Maya Sen…')}
                    className={`px-2.5 py-1 font-semibold rounded-lg text-[10px] ${
                      provisional
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-sm'
                    }`}
                  >
                    {provisional ? 'Pending Approval' : 'Accept Walk-in Call'}
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900">Setup & Verification Checklist</h3>
                  <span className="text-xs font-bold text-teal-600">3 of 4</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-700">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Clinical Degree & Documents Uploaded</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Consultation Rate Set (₹1,500 / 45-min)</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Weekly Working Hours Configured</span>
                  </div>
                  <div className="flex items-center gap-2 text-amber-600 font-medium">
                    <span className="text-amber-500 font-bold">○</span>
                    <span>
                      Pre-flight Video & Mic Test (
                      <button
                        type="button"
                        onClick={() => setShowPreFlight(true)}
                        className="underline font-bold cursor-pointer"
                      >
                        Run test now
                      </button>
                      )
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900">Encrypted SOAP Note (Preview)</h3>
                  <span className="text-[10px] uppercase font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">AES-256</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <label className="font-bold text-slate-700">S (Subjective):</label>
                    <textarea
                      rows={2}
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                      placeholder="Client reports increased panic triggers in office meetings..."
                      defaultValue="Client reports improved sleep hygiene after progressive muscle relaxation practice."
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700">P (Plan):</label>
                    <textarea
                      rows={2}
                      className="w-full mt-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                      placeholder="Interventions for next week..."
                      defaultValue="Maintain daily 10-minute mindfulness; review automatic thought journal in Session #5."
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      alert('SOAP Note signed with Dr. Maya Sen cryptographic key & saved to encrypted store!')
                    }
                    className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white font-medium text-xs rounded-lg transition-all"
                  >
                    Sign & Encrypt Case Note
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {showPreFlight && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Pre-Flight Tele-Health Diagnostic</h3>
              <button
                type="button"
                onClick={() => setShowPreFlight(false)}
                className="text-slate-400 hover:text-slate-600 text-lg"
              >
                ×
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold text-sm">✓</span>
                  <span className="font-semibold text-slate-800">HD Web Camera:</span>
                </div>
                <span className="text-slate-600">Integrated Camera (1080p)</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">Microphone Input Level:</span>
                  <span className="text-emerald-600 font-bold">Good</span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className="w-4/5 h-full bg-emerald-500 rounded-full animate-pulse"></div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <span className="font-semibold text-slate-800">Network Latency (RTT):</span>
                <span className="text-emerald-700 font-mono font-bold">38 ms (Optimal)</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPreFlight(false)}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium text-xs rounded-xl shadow transition-all"
              >
                Everything Looks Great
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
