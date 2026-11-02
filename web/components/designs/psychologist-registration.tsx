'use client'

import { useRef, useState } from 'react'

const STEP_NAMES = ['', 'Personal', 'Verify', 'Practice', 'Address', 'Docs', 'Submitted']

const GENDERS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
]

const PSY_TYPES = [
  { value: 'clinical', label: 'Clinical Psychologist' },
  { value: 'counseling', label: 'Counseling Psychologist' },
  { value: 'child', label: 'Child & Adolescent Psychologist' },
  { value: 'neuro', label: 'Neuropsychologist' },
  { value: 'couples', label: 'Couple & Family Therapist' },
  { value: 'cbt', label: 'Behavioral & CBT Specialist' },
  { value: 'other', label: 'Other' },
]

const LANGUAGES = ['English', 'Hindi', 'Kannada', 'Tamil', 'Telugu', 'Marathi']

const FOCUS_AREAS = ['Anxiety', 'Depression', 'Workplace Burnout', 'Relationships', 'Trauma / PTSD', 'LGBTQ+ Affirming']

const DOCS = [
  { badge: 'Required', title: 'Qualification Degree', hint: 'M.Phil or Master\u2019s certificate scan', file: 'Maya_MPhil_Degree.pdf' },
  { badge: 'Mandatory (RCI)', title: 'RCI License Card', hint: 'Valid registration certificate', file: 'RCI_Registration_2026.pdf' },
  { badge: 'Required', title: 'Digital Signature', hint: 'For signing tele-health SOAP notes', file: 'DrMaya_Sign.png' },
]

function StepIndicatorIcon({ step, current }: { step: number; current: number }) {
  if (step < current) {
    return (
      <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-xs">✓</span>
    )
  }
  if (step === current) {
    return (
      <span className="w-6 h-6 rounded-full bg-teal-500 text-slate-950 flex items-center justify-center font-bold text-xs">
        {step}
      </span>
    )
  }
  return (
    <span className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs">
      {step}
    </span>
  )
}

function OtpBoxes({ digits, setDigits }: { digits: string[]; setDigits: (d: string[]) => void }) {
  const refs = useRef<(HTMLInputElement | null)[]>([])

  function handleInput(value: string, index: number) {
    const next = [...digits]
    next[index] = value.replace(/\D/g, '').slice(-1)
    setDigits(next)
    if (value && index < 5) refs.current[index + 1]?.focus()
  }

  return (
    <div className="flex justify-center gap-2.5 sm:gap-4">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => handleInput(e.target.value, i)}
          className="w-12 h-14 text-center text-xl font-bold font-mono bg-slate-50 border border-slate-300 rounded-xl text-slate-900 outline-none transition-all focus:border-teal-600 focus:ring-3 focus:ring-teal-500/20"
        />
      ))}
    </div>
  )
}

export default function PsychologistRegistrationDesign() {
  const [step, setStep] = useState(1)
  const [gender, setGender] = useState('female')
  const [fullName, setFullName] = useState('Dr. Maya Sen')
  const [city, setCity] = useState('Bengaluru')
  const [otpDigits, setOtpDigits] = useState(['4', '9', '2', '7', '8', '3'])
  const [practiceType, setPracticeType] = useState('clinical')
  const [practiceStatus, setPracticeStatus] = useState('professional')
  const [languages, setLanguages] = useState<string[]>(['English', 'Hindi', 'Kannada'])
  const [focusAreas, setFocusAreas] = useState<string[]>(['Anxiety', 'Depression', 'Workplace Burnout'])
  const [sameAddress, setSameAddress] = useState(false)
  const [clinicKind, setClinicKind] = useState('Private Clinic')

  function goToStep(s: number) {
    setStep(s)
  }

  function goPrev() {
    setStep((s) => Math.max(1, s - 1))
  }

  const inputBase =
    'w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white text-slate-900'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased py-8 px-4 flex flex-col items-center justify-start selection:bg-teal-100">
      <header className="w-full max-w-3xl flex items-center justify-between pb-6 mb-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-teal-600/20">
            Ψ
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              psyc<span className="text-teal-600">Bridge</span>
            </span>
            <span className="text-[11px] block font-medium uppercase tracking-wider text-teal-700">Practitioner Network</span>
          </div>
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-2">
          <span>Already have an account?</span>
          <span className="text-teal-600 font-semibold hover:text-teal-700 underline">Sign In</span>
        </div>
      </header>

      <main className="w-full max-w-3xl bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden">
        <div className="bg-slate-900 text-white px-6 py-4 border-b border-slate-800">
          <div className="flex items-center justify-between overflow-x-auto text-xs font-medium gap-2 pb-0.5">
            {STEP_NAMES.slice(1, 6).map((name, i) => {
              const stepNo = i + 1
              return (
                <div key={name} className="contents">
                  <button
                    type="button"
                    onClick={() => goToStep(stepNo)}
                    className={`flex items-center gap-2 shrink-0 ${
                      stepNo < step
                        ? 'text-emerald-400 font-medium cursor-pointer'
                        : stepNo === step
                          ? 'text-teal-400 font-semibold cursor-pointer'
                          : 'text-slate-400 cursor-pointer'
                    }`}
                  >
                    <StepIndicatorIcon step={stepNo} current={step} />
                    <span>{name}</span>
                  </button>
                  {stepNo < 5 && <span className="text-slate-600">›</span>}
                </div>
              )
            })}
          </div>
        </div>

        <div className="p-6 md:p-8">
          {step === 1 && (
            <section className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Tell us about you</h2>
                <p className="text-xs text-slate-500 mt-1">We need accurate details to verify your clinical credentials.</p>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Full Legal Name <span className="text-red-500">*</span>
                  </label>
                  <input type="text" placeholder="Dr. Maya Sen" value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputBase} />
                  <span className="text-[11px] text-slate-400 mt-0.5 block">As it appears on your clinical degree / license</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Date of Birth <span className="text-red-500">*</span>
                    </label>
                    <input type="date" defaultValue="1992-06-15" className={inputBase} />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-2 pt-1">
                      {GENDERS.map((g) => (
                        <label
                          key={g.value}
                          className="flex-1 text-center py-2 px-3 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 text-xs font-medium has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50 has-[:checked]:text-teal-800 transition-all"
                        >
                          <input type="radio" name="gender" value={g.value} checked={gender === g.value} onChange={() => setGender(g.value)} className="hidden" />{' '}
                          {g.label}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      State <span className="text-red-500">*</span>
                    </label>
                    <select defaultValue="KA" className={inputBase}>
                      <option value="KA">Karnataka</option>
                      <option value="MH">Maharashtra</option>
                      <option value="DL">Delhi NCR</option>
                      <option value="TN">Tamil Nadu</option>
                      <option value="WB">West Bengal</option>
                      <option value="TG">Telangana</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                        City / Location <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setCity('Bengaluru, Karnataka (Auto-detected 📍)')}
                        className="text-[11px] text-teal-700 font-semibold hover:underline flex items-center gap-1"
                      >
                        <span>📍 Use my location</span>
                      </button>
                    </div>
                    <input type="text" placeholder="Bengaluru" value={city} onChange={(e) => setCity(e.target.value)} className={inputBase} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Work Email <span className="text-red-500">*</span>
                    </label>
                    <input type="email" placeholder="dr.sen@clinic.org" defaultValue="dr.sen@clinic.org" className={inputBase} />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-2">
                      <div className="w-16 px-2.5 py-2.5 text-center bg-slate-100 border border-slate-300 rounded-xl text-slate-600 font-medium">+91</div>
                      <input type="tel" maxLength={10} placeholder="9876543210" defaultValue="9876543210" className={`flex-1 ${inputBase} font-mono`} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm rounded-xl shadow-md shadow-teal-600/20 transition-all flex items-center gap-2"
                >
                  <span>Continue to Mobile Verification</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="space-y-6">
              <div>
                <button type="button" onClick={goPrev} className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-2">
                  <span>← Back to Personal Details</span>
                </button>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Verify your mobile</h2>
                <p className="text-xs text-slate-500 mt-1">
                  We sent a 6-digit code to <strong className="text-slate-800">+91 98765 43210</strong>. Code expires in{' '}
                  <span className="text-teal-600 font-mono font-semibold">09:48</span>.
                </p>
              </div>

              <div className="py-4 space-y-4">
                <OtpBoxes digits={otpDigits} setDigits={setOtpDigits} />

                <div className="flex items-center justify-between text-xs text-slate-500 mt-4 max-w-sm mx-auto">
                  <span>Didn&apos;t receive code?</span>
                  <button type="button" className="text-teal-600 font-semibold hover:underline">
                    Resend in 0:24
                  </button>
                </div>
              </div>

              <div className="bg-teal-50 border border-teal-200/60 rounded-xl p-3 text-xs text-teal-900 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>Also verify your work email for clinical notices?</span>
                </div>
                <button type="button" className="px-2.5 py-1 bg-white border border-teal-300 text-teal-800 rounded-lg font-medium hover:bg-teal-100/50">
                  Verify Email
                </button>
              </div>

              <div className="pt-4 flex justify-between items-center">
                <button type="button" onClick={() => setStep(1)} className="px-4 py-2.5 text-xs text-slate-600 font-medium hover:text-slate-900">
                  Change Mobile
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm rounded-xl shadow-md shadow-teal-600/20 transition-all flex items-center gap-2"
                >
                  <span>Verify & Continue</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            </section>
          )}

          {step === 3 && (
            <section className="space-y-6">
              <div>
                <button type="button" onClick={goPrev} className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-2">
                  <span>← Back to Verification</span>
                </button>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Your practice & credentials</h2>
                <p className="text-xs text-slate-500 mt-1">Specify your clinical focus and licensing details.</p>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                    Practice Status <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPracticeStatus('professional')}
                      className={`p-3 rounded-xl cursor-pointer flex items-center gap-2.5 text-left transition-all ${
                        practiceStatus === 'professional' ? 'border-2 border-teal-600 bg-teal-50/50' : 'border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <span className="block text-xs font-bold text-slate-900">Practicing Professional</span>
                        <span className="text-[11px] text-slate-500">Independent or clinic therapist</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPracticeStatus('student')}
                      className={`p-3 rounded-xl cursor-pointer flex items-center gap-2.5 text-left transition-all ${
                        practiceStatus === 'student' ? 'border-2 border-teal-600 bg-teal-50/50' : 'border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <span className="block text-xs font-bold text-slate-900">Student / Intern</span>
                        <span className="text-[11px] text-slate-500">Under supervised clinical hours</span>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Type of Psychologist <span className="text-red-500">*</span>
                    </label>
                    <select value={practiceType} onChange={(e) => setPracticeType(e.target.value)} className={inputBase}>
                      {PSY_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Highest Qualification <span className="text-red-500">*</span>
                    </label>
                    <select defaultValue="M.Phil Clinical Psychology" className={inputBase}>
                      <option>M.Phil Clinical Psychology</option>
                      <option>Psy.D / Ph.D</option>
                      <option>M.A. / M.Sc Psychology</option>
                      <option>PG Diploma in Guidance & Counseling</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Institute / University <span className="text-red-500">*</span>
                    </label>
                    <input type="text" defaultValue="NIMHANS, Bengaluru" className={inputBase} />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Qualifying Year <span className="text-red-500">*</span>
                    </label>
                    <select defaultValue="2020" className={inputBase}>
                      <option>2024</option>
                      <option>2023</option>
                      <option>2022</option>
                      <option>2021</option>
                      <option>2020</option>
                      <option>Earlier</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className={practiceType === 'clinical' ? '' : 'opacity-70'}>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      RCI Registration No. <span className="text-red-500">* (Mandatory for Clinical)</span>
                    </label>
                    <input type="text" placeholder="e.g. A12345" defaultValue="A58921" className={`${inputBase} font-mono`} />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Years of Clinical Experience <span className="text-red-500">*</span>
                    </label>
                    <select defaultValue="5-9 years" className={inputBase}>
                      <option>0-1 years</option>
                      <option>2-4 years</option>
                      <option>5-9 years</option>
                      <option>10+ years</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Languages You Can Consult In (Min 1) <span className="text-red-500">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {languages.map((lang) => (
                      <span
                        key={lang}
                        onClick={() => setLanguages((prev) => prev.filter((l) => l !== lang))}
                        className="px-3 py-1 bg-teal-100 text-teal-800 border border-teal-300 rounded-full text-xs font-medium flex items-center gap-1 cursor-pointer hover:bg-teal-200"
                      >
                        <span>{lang}</span>
                        <span>×</span>
                      </span>
                    ))}
                    {languages.length < LANGUAGES.length &&
                      LANGUAGES.filter((l) => !languages.includes(l)).map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => setLanguages((prev) => [...prev, lang])}
                          className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full text-xs font-medium"
                        >
                          + {lang}
                        </button>
                      ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Primary Focus Areas (Up to 8 chips)
                  </label>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {FOCUS_AREAS.map((area) => {
                      const active = focusAreas.includes(area)
                      return (
                        <button
                          key={area}
                          type="button"
                          onClick={() =>
                            setFocusAreas((prev) =>
                              active ? prev.filter((a) => a !== area) : prev.length < 8 ? [...prev, area] : prev,
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                            active ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                        >
                          {active ? '' : '+ '}
                          {area}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-between items-center">
                <button type="button" onClick={() => setStep(2)} className="px-4 py-2.5 text-xs text-slate-600 font-medium hover:text-slate-900">
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm rounded-xl shadow-md shadow-teal-600/20 transition-all flex items-center gap-2"
                >
                  <span>Continue to Address</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            </section>
          )}

          {step === 4 && (
            <section className="space-y-6">
              <div>
                <button type="button" onClick={goPrev} className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-2">
                  <span>← Back to Practice Details</span>
                </button>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Practice & Residential Address</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Required for statutory tele-mental health compliance and regional licensing.
                </p>
              </div>

              <div className="p-3.5 bg-slate-100 border border-slate-200 rounded-xl">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sameAddress}
                    onChange={(e) => setSameAddress(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span className="text-xs font-semibold text-slate-800">
                    Professional/practice address is SAME as my residential address
                  </span>
                </label>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Residential Address</h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Address Line 1 <span className="text-red-500">*</span>
                  </label>
                  <input type="text" placeholder="Flat / House No., Building Name, Street" defaultValue="402, Green Glen Layout, Bellandur" className={`${inputBase} text-sm`} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      City <span className="text-red-500">*</span>
                    </label>
                    <input type="text" defaultValue="Bengaluru" className={inputBase} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      PIN Code (6 digits) <span className="text-red-500">*</span>
                    </label>
                    <input type="text" maxLength={6} defaultValue="560103" className={`${inputBase} font-mono`} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      State <span className="text-red-500">*</span>
                    </label>
                    <select defaultValue="Karnataka" className={inputBase}>
                      <option>Karnataka</option>
                      <option>Delhi</option>
                      <option>Maharashtra</option>
                    </select>
                  </div>
                </div>
              </div>

              {!sameAddress && (
                <div className="space-y-4 pt-4 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Practice / Clinic Address</h3>
                    <span className="text-[11px] text-slate-400">Where you see offline patients</span>
                  </div>

                  <div className="flex gap-2">
                    {['Private Clinic', 'Hospital OPD', 'Online Only'].map((kind) => (
                      <span
                        key={kind}
                        onClick={() => setClinicKind(kind)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                          clinicKind === kind
                            ? 'bg-teal-50 border border-teal-300 text-teal-800'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        {kind}
                      </span>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Clinic Name & Address</label>
                    <input
                      type="text"
                      placeholder="MindSpace Wellness Centre, 80ft Road, Indiranagar"
                      className={`${inputBase} text-sm`}
                    />
                  </div>
                </div>
              )}

              <div className="pt-4 flex justify-between items-center">
                <button type="button" onClick={goPrev} className="px-4 py-2.5 text-xs text-slate-600 font-medium hover:text-slate-900">
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm rounded-xl shadow-md shadow-teal-600/20 transition-all flex items-center gap-2"
                >
                  <span>Continue to Document Uploads</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            </section>
          )}

          {step === 5 && (
            <section className="space-y-6">
              <div>
                <button type="button" onClick={goPrev} className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-2">
                  <span>← Back to Address</span>
                </button>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Upload credential documents</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Accepted formats: PDF, JPG, PNG (Max 10MB per file). Recommended naming:{' '}
                  <code className="text-teal-700 font-mono">Name_DocType_2026.pdf</code>
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {DOCS.map((doc) => (
                  <div
                    key={doc.title}
                    className="border-2 border-dashed border-teal-400 bg-teal-50/30 rounded-2xl p-4 flex flex-col justify-between text-center relative"
                  >
                    <div>
                      <span className="inline-block px-2 py-0.5 bg-teal-600 text-white text-[10px] font-bold rounded-md uppercase tracking-wider mb-2">
                        {doc.badge}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900">{doc.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-1">{doc.hint}</p>
                    </div>
                    <div className="my-4">
                      <span className="text-xs font-medium text-teal-700 bg-teal-100/80 px-2.5 py-1 rounded-md block truncate">
                        ✓ {doc.file}
                      </span>
                    </div>
                    <button type="button" className="w-full py-1.5 px-3 bg-white border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50">
                      Change File
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 space-y-1">
                <div className="font-semibold text-slate-800">🛡️ Zero-Spam / Regulatory Compliance Notice:</div>
                <div>
                  No PAN or Aadhaar card is required in Step 1 (Decision D4). Human verification is completed by our
                  Clinical Quality Board within 24-48 business hours.
                </div>
              </div>

              <div className="pt-4 flex justify-between items-center">
                <button type="button" onClick={goPrev} className="px-4 py-2.5 text-xs text-slate-600 font-medium hover:text-slate-900">
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(6)}
                  className="px-7 py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm rounded-xl shadow-lg shadow-teal-600/30 transition-all flex items-center gap-2"
                >
                  <span>Submit Application for Review</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </button>
              </div>
            </section>
          )}

          {step === 6 && (
            <section className="space-y-6 text-center py-6">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-3xl shadow-inner">
                ✓
              </div>

              <div>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Application Submitted for Clinical Review</h2>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Thank you, {fullName || 'Doctor'}. Your clinical credentials have been securely registered under
                  application ID:
                </p>
                <div className="mt-3 inline-block px-3 py-1 bg-slate-100 border border-slate-300 rounded-lg font-mono text-xs font-bold text-slate-800">
                  #PB-2026-01342
                </div>
              </div>

              <div className="max-w-md mx-auto bg-slate-50 border border-slate-200 rounded-2xl p-5 text-left text-xs space-y-3.5">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">✓</span>
                  <div>
                    <span className="font-bold text-slate-900">Application Submitted</span>
                    <span className="text-slate-400 block text-[11px]">Today, 08:45 PM</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">✓</span>
                  <div>
                    <span className="font-bold text-slate-900">Documents Received & Hashed</span>
                    <span className="text-slate-400 block text-[11px]">Degree, RCI License & Signature securely stored</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] animate-pulse">●</span>
                  <div>
                    <span className="font-bold text-slate-900">Clinical Verification Board Review</span>
                    <span className="text-slate-500 block text-[11px]">
                      Usually 24–48 working hours. We&apos;ll update you via SMS & email.
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 opacity-50">
                  <span className="w-5 h-5 rounded-full bg-slate-300 text-slate-600 flex items-center justify-center text-[10px]">4</span>
                  <div>
                    <span className="font-bold text-slate-700">Practitioner Dashboard Activation</span>
                    <span className="text-slate-400 block text-[11px]">
                      Instant access to client appointments & tele-health room
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all"
                >
                  Return to Login
                </button>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-xl shadow transition-all"
                >
                  Review Submitted Answers
                </button>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
