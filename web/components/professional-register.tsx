'use client'

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ClipboardList,
  FileCheck2,
  Globe,
  GraduationCap,
  Home,
  Loader2,
  Mail,
  MapPin,
  Navigation,
  PenTool,
  Phone,
  ScanLine,
  Sparkles,
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import OtpBoxes, { DEMO_OTP } from '@/components/professional-otp'

const STEPS = ['Personal details', 'Verify OTP', 'Professional details', 'Addresses', 'Documents']

const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi (NCT)', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman & Nicobar Islands', 'Chandigarh', 'Dadra & Nagar Haveli and Daman & Diu', 'Lakshadweep',
]

const CATEGORIES = [
  'Clinical Psychologist',
  'Counselling Psychologist',
  'Psychiatrist (MD / DNB)',
  'Child & Adolescent Psychologist',
  'Neuropsychologist',
  'Rehabilitation Psychologist',
  'Forensic Psychologist',
  'Health / Behavioural Medicine Psychologist',
  'Organisational / Industrial Psychologist',
  'Educational / School Psychologist',
  'Couple & Family Therapist',
  'Addiction / De-addiction Counsellor',
  'Art / Music / Dance-Movement Therapist',
  'Mental Health Social Worker',
  'Peer Listener (supervised)',
  'Other — specify below',
]

const QUALIFICATIONS = [
  'M.Phil Clinical Psychology (RCI)',
  'M.A. / M.Sc. Psychology',
  'PG Diploma (Counselling / Clinical / Applied)',
  'M.D. / DNB Psychiatry',
  'Ph.D. / Psy.D.',
  'B.A. / B.Sc. Psychology (fresher / intern)',
  'MSW (Mental Health)',
  'Other — specify below',
]

const LANGUAGES = [
  'English', 'Hindi', 'Bengali', 'Marathi', 'Telugu', 'Tamil', 'Gujarati', 'Urdu', 'Kannada', 'Malayalam',
  'Odia', 'Punjabi', 'Assamese', 'Maithili', 'Nepali', 'Konkani', 'Tulu', 'Kashmiri', 'Sindhi', 'Meitei',
]

const GENDERS = ['Female', 'Male', 'Other', 'Prefer not to say']
const MODALITIES = [
  { key: 'online', label: 'Online (chat / audio)' },
  { key: 'in_person', label: 'In-person' },
  { key: 'both', label: 'Both' },
] as const

const INPUT =
  'h-11 w-full rounded-xl border border-input bg-input/40 px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/30'
const LABEL = 'mb-1.5 block text-[11px] font-semibold text-muted-foreground'

type DocKind = 'degree' | 'license' | 'signature'
type DocFile = { name: string; size: number; kind: DocKind } | null

function ageFromDob(v: string): number {
  const d = new Date(v)
  if (isNaN(d.getTime())) return -1
  const now = new Date()
  let a = now.getFullYear() - d.getFullYear()
  const m = now.getMonth() - d.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--
  return a
}

export default function ProfessionalRegisterPage() {
  const [step, setStep] = useState(0)
  const [err, setErr] = useState('')

  const [name, setName] = useState('')
  const [dob, setDob] = useState('')
  const [gender, setGender] = useState('')
  const [stateName, setStateName] = useState('')
  const [city, setCity] = useState('')
  const [geoBusy, setGeoBusy] = useState(false)
  const [geoNote, setGeoNote] = useState('')
  const [geoChip, setGeoChip] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  const [channel, setChannel] = useState<'phone' | 'email'>('phone')
  const [codeSent, setCodeSent] = useState(false)
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const [resendIn, setResendIn] = useState(0)

  const [isStudent, setIsStudent] = useState(false)
  const [college, setCollege] = useState('')
  const [gradYear, setGradYear] = useState('')
  const [category, setCategory] = useState('')
  const [otherCategory, setOtherCategory] = useState('')
  const [qualification, setQualification] = useState('')
  const [otherQualification, setOtherQualification] = useState('')
  const [experience, setExperience] = useState('')
  const [licenseNo, setLicenseNo] = useState('')
  const [languages, setLanguages] = useState<string[]>([])
  const [fee, setFee] = useState('')
  const [modality, setModality] = useState<'online' | 'in_person' | 'both'>('online')
  const [bio, setBio] = useState('')

  const [sameAddress, setSameAddress] = useState(false)
  const [profAddr, setProfAddr] = useState({ line1: '', line2: '', city: '', pincode: '' })
  const [resAddr, setResAddr] = useState({ line1: '', line2: '', city: '', pincode: '' })

  const [docs, setDocs] = useState<Record<DocKind, DocFile>>({ degree: null, license: null, signature: null })
  const [docErr, setDocErr] = useState('')

  useEffect(() => {
    if (resendIn <= 0) return
    const t = setInterval(() => setResendIn((s) => s - 1), 1000)
    return () => clearInterval(t)
  }, [resendIn])

  function detectLocation() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoNote('Location not supported on this device — type it instead (optional).')
      return
    }
    setGeoBusy(true)
    setGeoNote('')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoBusy(false)
        setGeoChip(`Nearby: ${pos.coords.latitude.toFixed(3)}°, ${pos.coords.longitude.toFixed(3)}°`)
        setGeoNote('Location detected. You can edit or clear it below — it is optional.')
      },
      () => {
        setGeoBusy(false)
        setGeoNote('Could not fetch location. Type it instead — it is optional.')
      },
      { enableHighAccuracy: false, timeout: 8000 },
    )
  }

  function savePersonal() {
    if (name.trim().length < 3 || !/^[a-zA-Z][a-zA-Z\s.']*$/.test(name.trim())) {
      setErr('Enter your full name (letters only, 3+ characters).')
      return
    }
    const a = ageFromDob(dob)
    if (!dob || a < 18 || a > 85) {
      setErr('Enter a valid date of birth — you must be 18 years or older.')
      return
    }
    if (!gender) return setErr('Select your gender.')
    if (!stateName) return setErr('Select your state.')
    if (city.trim().length < 2) return setErr('Enter your city / location.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setErr('Enter a valid email address.')
    if (!/^[6-9]\d{9}$/.test(phone)) return setErr('Enter a valid 10-digit Indian mobile number.')
    setErr('')
    setStep(1)
  }

  function sendCode() {
    setCodeSent(true)
    setDigits(Array(6).fill(''))
    setErr('')
    setResendIn(30)
  }

  function verifyCode() {
    const entered = digits.join('')
    if (entered.length < 6) return setErr('Enter all 6 digits — one per box.')
    if (entered !== DEMO_OTP.join('')) {
      setDigits(Array(6).fill(''))
      return setErr(`Wrong code. Demo code is ${DEMO_OTP.join('')}.`)
    }
    setErr('')
    setStep(2)
    setCodeSent(false)
    setDigits(Array(6).fill(''))
  }

  function toggleLanguage(l: string) {
    setLanguages((prev) => (prev.includes(l) ? prev.filter((x) => x !== l) : [...prev, l]))
  }

  function saveDetails() {
    if (!category) return setErr('Select the type of professional you are.')
    if (category === 'Other — specify below' && otherCategory.trim().length < 3)
      return setErr('Type your professional category under "Other".')
    if (isStudent) {
      if (college.trim().length < 3) return setErr('Enter your college / institute name.')
      const y = parseInt(gradYear, 10)
      if (!gradYear || isNaN(y) || y < 2024 || y > 2035) return setErr('Enter a valid expected completion year.')
    }
    if (!qualification) return setErr('Select your highest qualification.')
    if (qualification === 'Other — specify below' && otherQualification.trim().length < 3)
      return setErr('Type your qualification under "Other".')
    const yrs = parseInt(experience || '0', 10)
    if (experience === '' || isNaN(yrs) || yrs < 0 || yrs > 60) return setErr('Years of practice must be between 0 and 60.')
    if (!isStudent && yrs === 0) return setErr('Only students / interns can continue without experience years — tick the student toggle instead.')
    if (licenseNo.trim() && licenseNo.trim().length < 4)
      return setErr('Registration number looks too short — check it or leave it blank.')
    if (languages.length < 1) return setErr('Select at least one language you can consult in.')
    const f = parseInt(fee, 10)
    if (!fee || isNaN(f) || f < 0 || f > 20000) return setErr('Session fee must be between ₹0 and ₹20,000 (0 = pro-bono slot).')
    setErr('')
    setStep(3)
  }

  function saveAddresses() {
    const validPin = (v: string) => /^[1-9]\d{5}$/.test(v)
    const r = resAddr
    if (r.line1.trim().length < 6) return setErr('Residential address line 1 looks too short.')
    if (r.city.trim().length < 2) return setErr('Enter the city for your residential address.')
    if (!validPin(r.pincode)) return setErr('Residential pincode must be 6 digits starting 1-9 (e.g. 560001).')
    if (!sameAddress) {
      const p = profAddr
      if (p.line1.trim().length < 6) return setErr('Professional address line 1 looks too short.')
      if (p.city.trim().length < 2) return setErr('Enter the city for your professional address.')
      if (!validPin(p.pincode)) return setErr('Professional pincode must be 6 digits starting 1-9 (e.g. 560001).')
    }
    setErr('')
    setStep(4)
  }

  function pickDoc(kind: DocKind, file: File | null) {
    if (!file) {
      setDocs((prev) => ({ ...prev, [kind]: null }))
      setDocErr('')
      return
    }
    const isImageOnly = kind === 'signature'
    if (isImageOnly && !['image/jpeg', 'image/png'].includes(file.type)) {
      setDocErr('Signature must be a JPG or PNG image.')
      return
    }
    if (!isImageOnly && !['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
      setDocErr('Document must be a PDF, JPG or PNG.')
      return
    }
    const cap = isImageOnly ? 2 * 1024 * 1024 : 5 * 1024 * 1024
    if (file.size > cap) {
      setDocErr(isImageOnly ? 'Signature must be under 2 MB.' : 'Document must be under 5 MB.')
      return
    }
    setDocErr('')
    setDocs((prev) => ({ ...prev, [kind]: { name: file.name, size: file.size, kind } }))
  }

  function submitApplication() {
    if (!docs.degree) return setDocErr('Upload your highest degree certificate to continue.')
    if (!docs.signature) return setDocErr('Upload your signature image to continue.')
    setDocErr('')
    setErr('')
    setStep(5)
  }

  function continueStep() {
    setDocErr('')
    if (step === 0) savePersonal()
    else if (step === 2) saveDetails()
    else if (step === 3) saveAddresses()
    else submitApplication()
  }

  function back() {
    setErr('')
    setDocErr('')
    setStep((s) => Math.max(0, s - 1))
  }

  const contact = channel === 'phone' ? `+91 ${phone}` : email
  const dobMax = new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().slice(0, 10)

  if (step === 5) {
    return (
      <main className="mx-auto min-h-screen w-full bg-background text-foreground">
        <div className="mx-auto grid min-h-screen max-w-lg content-center px-5 py-10 text-center">
          <div>
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-gradient-to-br from-[#a394ff] to-[#7468df] text-white shadow-lg shadow-[#8c7cf3]/30">
              <Check className="size-8" />
            </span>
            <p className="eyebrow mt-5">APPLICATION RECEIVED</p>
            <h1 className="text-3xl font-bold tracking-tight">We will notify you shortly</h1>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Thanks, {name.split(' ')[0]}! Our team is reviewing your details and documents. You&apos;ll hear from us on{' '}
              <strong className="text-foreground">+91 {phone}</strong> and <strong className="text-foreground">{email}</strong> within 24–48 hours.
            </p>
            <div className="mt-7 rounded-2xl border border-border bg-card p-5 text-left">
              <p className="mb-3 text-[10px] font-bold tracking-[0.16em] text-muted-foreground">WHAT HAPPENS NEXT</p>
              {[
                { icon: <FileCheck2 className="size-4" />, title: 'Document verification', sub: 'Degree, licence and signature checks' },
                { icon: <ClipboardList className="size-4" />, title: 'Onboarding call (15 min)', sub: "Set up fees, slots and supervision if you're an intern" },
                { icon: <Sparkles className="size-4" />, title: 'Go live in the network', sub: 'Seekers start seeing your verified profile' },
              ].map((r) => (
                <div key={r.title} className="flex items-center gap-3 py-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#29243d] text-[#a89cff]">{r.icon}</span>
                  <span className="min-w-0">
                    <strong className="block text-xs">{r.title}</strong>
                    <small className="text-[10px] text-muted-foreground">{r.sub}</small>
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-col gap-2">
              <Link href="/professional/login" style={{ textDecoration: 'none' }}>
                <Button className="h-11 w-full rounded-xl text-sm">Go to sign-in</Button>
              </Link>
              <Link href="/" style={{ textDecoration: 'none' }}>
                <Button variant="outline" className="h-11 w-full rounded-xl text-sm">Back to home</Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    )
  }

  const footerAction =
    step === 0 ? 'Continue' : step === 2 || step === 3 ? 'Continue' : 'Submit application'

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-5 py-8">
        <Link href="/" className="mb-6 flex items-center gap-2.5" style={{ textDecoration: 'none' }}>
          <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-[#a394ff] to-[#7468df] text-sm font-extrabold tracking-tight text-white">pb</span>
          <span className="block text-sm font-bold">
            PB Wellness
            <small className="mt-0.5 block text-[10px] font-normal text-muted-foreground">Join as a practitioner</small>
          </span>
        </Link>

        <ol className="mb-7 flex items-center gap-1.5" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-1 items-center gap-1.5" title={s}>
              <span
                className={`grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold transition-colors ${
                  i < step ? 'bg-[#253f36] text-[#6ad39f]' : i === step ? 'bg-primary text-primary-foreground' : 'bg-input text-muted-foreground'
                }`}
              >
                {i < step ? <Check className="size-3" /> : i + 1}
              </span>
              {i < STEPS.length - 1 && <span className={`h-0.5 flex-1 rounded-full ${i < step ? 'bg-[#3f5a4f]' : 'bg-input'}`} />}
            </li>
          ))}
        </ol>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xl shadow-black/20">
          {step === 0 && (
            <>
              <p className="mb-1 text-[10px] font-bold tracking-[0.16em] text-muted-foreground">STEP 1 OF 5</p>
              <h1 className="text-2xl font-bold tracking-tight">Personal details</h1>
              <p className="mt-1 text-xs text-muted-foreground">Like filling a chamber&apos;s intake card — takes under 2 minutes.</p>
            </>
          )}

          {step === 0 && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={LABEL} htmlFor="pf-name">Full name *</label>
                <input id="pf-name" className={INPUT} placeholder="As printed on your degree" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className={LABEL} htmlFor="pf-dob">Date of birth *</label>
                <input id="pf-dob" type="date" className={INPUT} max={dobMax} value={dob} onChange={(e) => setDob(e.target.value)} />
                {dob && ageFromDob(dob) >= 0 && <p className="mt-1 text-[10px] text-muted-foreground">Age: {ageFromDob(dob)} years</p>}
              </div>
              <div>
                <label className={LABEL} htmlFor="pf-gender">Gender *</label>
                <select id="pf-gender" className={INPUT} value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option value="">Select</option>
                  {GENDERS.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL} htmlFor="pf-state">State *</label>
                <select id="pf-state" className={INPUT} value={stateName} onChange={(e) => setStateName(e.target.value)}>
                  <option value="">Select state</option>
                  {STATES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL} htmlFor="pf-city">City / Location</label>
                <input id="pf-city" className={INPUT} placeholder="e.g. Indore, Ward 12" value={city} onChange={(e) => setCity(e.target.value)} />
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={detectLocation}
                    className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[10px] text-muted-foreground hover:border-ring hover:text-foreground"
                  >
                    {geoBusy ? <Loader2 className="size-3 animate-spin" /> : <Navigation className="size-3" />}
                    {geoBusy ? 'Detecting…' : 'Use my location'}
                  </button>
                  {geoChip && (
                    <span className="flex items-center gap-1 rounded-lg bg-[#232b3f] px-2 py-1 text-[10px] text-[#7db7e9]">
                      <MapPin className="size-3" /> {geoChip}
                    </span>
                  )}
                </div>
                {geoNote && <p className="mt-1 text-[10px] text-muted-foreground">{geoNote}</p>}
              </div>
              <div>
                <label className={LABEL} htmlFor="pf-email">Email *</label>
                <input id="pf-email" type="email" className={INPUT} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label className={LABEL} htmlFor="pf-phone">Mobile number *</label>
                <div className="flex items-center gap-2 rounded-xl border border-input bg-input/40 px-3 focus-within:border-ring">
                  <Phone className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">+91</span>
                  <input
                    id="pf-phone"
                    inputMode="numeric"
                    maxLength={10}
                    className="h-11 w-full min-w-0 bg-transparent text-sm tracking-wide outline-none"
                    placeholder="98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  />
                </div>
              </div>
              <p className="text-[10px] leading-relaxed text-muted-foreground sm:col-span-2">
                Used only for verification and your practice profile. Seekers only ever see your alias and public profile — not your number, address or documents.
              </p>
            </div>
          )}

          {step === 1 && (
            <>
              <p className="mb-1 text-[10px] font-bold tracking-[0.16em] text-muted-foreground">STEP 2 OF 5</p>
              <h1 className="text-2xl font-bold tracking-tight">Confirm it&apos;s really you</h1>
              <p className="mt-1 text-xs text-muted-foreground">Choose how you want the 6-digit verification code.</p>

              <div className="mt-5 grid grid-cols-2 gap-2" role="tablist" aria-label="Verification channel">
                <button
                  type="button"
                  disabled={codeSent}
                  onClick={() => { setChannel('phone'); setCodeSent(false); setDigits(Array(6).fill('')) }}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs transition-colors disabled:cursor-not-allowed ${
                    channel === 'phone' ? 'border-primary bg-accent text-accent-foreground' : 'border-border text-muted-foreground hover:border-ring'
                  }`}
                >
                  <Phone className="size-4 shrink-0" />
                  <span className="min-w-0">
                    <strong className="block text-[11px] text-foreground">Mobile</strong>
                    <span className="block truncate">+91 {phone.slice(0, 2)}•••••{phone.slice(-2)}</span>
                  </span>
                </button>
                <button
                  type="button"
                  disabled={codeSent}
                  onClick={() => { setChannel('email'); setCodeSent(false); setDigits(Array(6).fill('')) }}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs transition-colors disabled:cursor-not-allowed ${
                    channel === 'email' ? 'border-primary bg-accent text-accent-foreground' : 'border-border text-muted-foreground hover:border-ring'
                  }`}
                >
                  <Mail className="size-4 shrink-0" />
                  <span className="min-w-0">
                    <strong className="block text-[11px] text-foreground">Email</strong>
                    <span className="block truncate">{email.replace(/^(.{3}).+(@.*)$/, '$1•••$2')}</span>
                  </span>
                </button>
              </div>

              {!codeSent ? (
                <>
                  <p className="mt-4 rounded-xl border border-border bg-muted/40 px-3.5 py-3 text-[11px] text-muted-foreground">
                    We&apos;ll send a one-time code to <strong className="text-foreground">{contact}</strong> so no one else can register with your number or inbox.
                  </p>
                  <Button className="mt-4 h-11 w-full rounded-xl text-sm" onClick={sendCode}>
                    Send code <ArrowRight data-icon="inline-end" />
                  </Button>
                </>
              ) : (
                <>
                  <p className="mt-4 text-[11px] text-muted-foreground">
                    6-digit code sent to <strong className="text-foreground">{contact}</strong> (demo code:{' '}
                    <strong className="text-foreground">{DEMO_OTP.join('')}</strong>). One digit per box.
                  </p>
                  <div className="mt-3">
                    <OtpBoxes digits={digits} setDigits={setDigits} invalid={!!err && digits.join('').length === 6} />
                  </div>
                  {err && <p className="seeker-error">{err}</p>}
                  <Button className="mt-5 h-11 w-full rounded-xl text-sm" onClick={verifyCode} disabled={digits.join('').length < 6}>
                    Verify <ArrowRight data-icon="inline-end" />
                  </Button>
                  <div className="mt-4 flex items-center justify-between text-[11px]">
                    <button
                      type="button"
                      className="text-muted-foreground hover:text-foreground"
                      onClick={() => { setCodeSent(false); setDigits(Array(6).fill('')); setErr('') }}
                    >
                      ← change channel
                    </button>
                    {resendIn > 0 ? (
                      <span className="text-muted-foreground">Resend in {resendIn}s</span>
                    ) : (
                      <button type="button" className="font-semibold text-primary" onClick={sendCode}>Resend code</button>
                    )}
                  </div>
                </>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <p className="mb-1 text-[10px] font-bold tracking-[0.16em] text-muted-foreground">STEP 3 OF 5</p>
              <h1 className="text-2xl font-bold tracking-tight">Your practice</h1>
              <p className="mt-1 text-xs text-muted-foreground">Tell seekers what kind of help you offer.</p>

              <div className="mt-5 rounded-xl border border-border bg-muted/30 p-4">
                <button type="button" onClick={() => setIsStudent((v) => !v)} className="flex w-full items-center justify-between text-left" aria-pressed={isStudent}>
                  <span className="flex items-center gap-2.5">
                    <GraduationCap className="size-4.5 text-primary" />
                    <span>
                      <strong className="block text-xs">I&apos;m a student / intern</strong>
                      <small className="text-[10px] text-muted-foreground">Supervised practice · zero experience OK</small>
                    </span>
                  </span>
                  <span className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${isStudent ? 'bg-primary' : 'bg-input'}`}>
                    <span className={`absolute top-0.5 size-4 rounded-full bg-white transition-all ${isStudent ? 'left-4.5' : 'left-0.5'}`} />
                  </span>
                </button>
                {isStudent && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className={LABEL} htmlFor="pf-college">College / institute *</label>
                      <input id="pf-college" className={INPUT} placeholder="e.g. NIMHANS" value={college} onChange={(e) => setCollege(e.target.value)} />
                    </div>
                    <div>
                      <label className={LABEL} htmlFor="pf-gradyr">Expected completion year *</label>
                      <input
                        id="pf-gradyr"
                        inputMode="numeric"
                        maxLength={4}
                        className={INPUT}
                        placeholder="2027"
                        value={gradYear}
                        onChange={(e) => setGradYear(e.target.value.replace(/\D/g, ''))}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 grid gap-4">
                <div>
                  <label className={LABEL} htmlFor="pf-category">Type of professional *</label>
                  <select id="pf-category" className={INPUT} value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="">Select type</option>
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  {category === 'Other — specify below' && (
                    <input
                      className={`${INPUT} mt-2`}
                      placeholder="Type your category, e.g. Animal-assisted therapist"
                      value={otherCategory}
                      onChange={(e) => setOtherCategory(e.target.value)}
                    />
                  )}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={LABEL} htmlFor="pf-qual">Highest qualification *</label>
                    <select id="pf-qual" className={INPUT} value={qualification} onChange={(e) => setQualification(e.target.value)}>
                      <option value="">Select qualification</option>
                      {QUALIFICATIONS.map((q) => (
                        <option key={q}>{q}</option>
                      ))}
                    </select>
                    {qualification === 'Other — specify below' && (
                      <input
                        className={`${INPUT} mt-2`}
                        placeholder="Type your qualification"
                        value={otherQualification}
                        onChange={(e) => setOtherQualification(e.target.value)}
                      />
                    )}
                  </div>
                  <div>
                    <label className={LABEL} htmlFor="pf-exp">Years of practice *</label>
                    <input
                      id="pf-exp"
                      inputMode="numeric"
                      maxLength={2}
                      className={INPUT}
                      placeholder={isStudent ? '0' : 'e.g. 4'}
                      value={experience}
                      onChange={(e) => setExperience(e.target.value.replace(/\D/g, ''))}
                    />
                  </div>
                </div>
                <div>
                  <label className={LABEL} htmlFor="pf-reg">Registration / licence number (optional)</label>
                  <input
                    id="pf-reg"
                    className={INPUT}
                    placeholder="RCI / state council ID — verified in step 5"
                    value={licenseNo}
                    onChange={(e) => setLicenseNo(e.target.value)}
                  />
                </div>
                <div>
                  <span className={LABEL}>
                    Languages you can consult in * <span className="font-normal text-muted-foreground">(locked list — pick one or more)</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {LANGUAGES.map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => toggleLanguage(l)}
                        className={`rounded-full border px-3 py-1.5 text-[11px] transition-colors ${
                          languages.includes(l) ? 'border-primary bg-accent text-accent-foreground' : 'border-border text-muted-foreground hover:border-ring'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={LABEL} htmlFor="pf-fee">Session fee (₹ per 45 min) *</label>
                    <input
                      id="pf-fee"
                      inputMode="numeric"
                      maxLength={5}
                      className={INPUT}
                      placeholder="e.g. 800 · 0 = pro-bono"
                      value={fee}
                      onChange={(e) => setFee(e.target.value.replace(/\D/g, ''))}
                    />
                  </div>
                  <div>
                    <span className={LABEL}>Consultation mode *</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {MODALITIES.map((m) => (
                        <button
                          key={m.key}
                          type="button"
                          onClick={() => setModality(m.key)}
                          className={`rounded-xl border px-2 py-2.5 text-[10px] transition-colors ${
                            modality === m.key ? 'border-primary bg-accent text-accent-foreground' : 'border-border text-muted-foreground hover:border-ring'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <label className={LABEL} htmlFor="pf-bio">Short bio (optional)</label>
                  <textarea
                    id="pf-bio"
                    rows={3}
                    maxLength={400}
                    className={`${INPUT} py-2.5`}
                    placeholder="Two lines about your approach. Shown on your public profile after verification."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                  />
                  <p className="mt-1 text-right text-[10px] text-muted-foreground">{400 - bio.length} characters left</p>
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <p className="mb-1 text-[10px] font-bold tracking-[0.16em] text-muted-foreground">STEP 4 OF 5</p>
              <h1 className="text-2xl font-bold tracking-tight">Addresses</h1>
              <p className="mt-1 text-xs text-muted-foreground">Only your professional address (or city) is ever shown to seekers — never the residential one.</p>

              <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-muted/30 p-4">
                <input
                  type="checkbox"
                  className="mt-0.5 size-4 shrink-0 accent-[#8c7cf3]"
                  checked={sameAddress}
                  onChange={(e) => setSameAddress(e.target.checked)}
                />
                <span>
                  <strong className="block text-xs">My professional address is the same as my residence</strong>
                  <small className="text-[10px] text-muted-foreground">Tick this if you consult from home. Residential address is never published.</small>
                </span>
              </label>

              {!sameAddress && (
                <div className="mt-4 rounded-xl border border-border bg-muted/30 p-4">
                  <p className="mb-3 flex items-center gap-2 text-xs font-bold">
                    <Building2 className="size-4 text-primary" /> Professional address
                  </p>
                  <div className="grid gap-3">
                    <input className={INPUT} placeholder="Address line 1 — clinic / building *" value={profAddr.line1} onChange={(e) => setProfAddr({ ...profAddr, line1: e.target.value })} />
                    <input className={INPUT} placeholder="Address line 2 — area, landmark (optional)" value={profAddr.line2} onChange={(e) => setProfAddr({ ...profAddr, line2: e.target.value })} />
                    <div className="grid grid-cols-[1fr_130px] gap-3">
                      <input className={INPUT} placeholder="City *" value={profAddr.city} onChange={(e) => setProfAddr({ ...profAddr, city: e.target.value })} />
                      <input
                        className={INPUT}
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="Pincode *"
                        value={profAddr.pincode}
                        onChange={(e) => setProfAddr({ ...profAddr, pincode: e.target.value.replace(/\D/g, '') })}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-4 rounded-xl border border-border bg-muted/30 p-4">
                <p className="mb-3 flex items-center gap-2 text-xs font-bold">
                  <Home className="size-4 text-primary" /> Residential address {sameAddress ? '(used for both)' : ''}
                </p>
                <div className="grid gap-3">
                  <input className={INPUT} placeholder="Address line 1 — house / street *" value={resAddr.line1} onChange={(e) => setResAddr({ ...resAddr, line1: e.target.value })} />
                  <input className={INPUT} placeholder="Address line 2 — area, landmark (optional)" value={resAddr.line2} onChange={(e) => setResAddr({ ...resAddr, line2: e.target.value })} />
                  <div className="grid grid-cols-[1fr_130px] gap-3">
                    <input className={INPUT} placeholder="City *" value={resAddr.city} onChange={(e) => setResAddr({ ...resAddr, city: e.target.value })} />
                    <input
                      className={INPUT}
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Pincode *"
                      value={resAddr.pincode}
                      onChange={(e) => setResAddr({ ...resAddr, pincode: e.target.value.replace(/\D/g, '') })}
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <p className="mb-1 text-[10px] font-bold tracking-[0.16em] text-muted-foreground">STEP 5 OF 5</p>
              <h1 className="text-2xl font-bold tracking-tight">Verification documents</h1>
              <p className="mt-1 text-xs text-muted-foreground">Going live is gated on manual review. Formats: PDF / JPG / PNG, max 5 MB each.</p>

              <div className="mt-5 grid gap-3">
                <DocBlock
                  icon={<GraduationCap className="size-5" />}
                  title="Highest degree certificate"
                  tag="REQUIRED"
                  hint="Final semester marksheet accepted for interns"
                  file={docs.degree}
                  onPick={(f) => pickDoc('degree', f)}
                />
                <DocBlock
                  icon={<ScanLine className="size-5" />}
                  title="Licence / registration card"
                  tag="OPTIONAL"
                  hint="RCI, state council or association card — skip if you'll register later"
                  file={docs.license}
                  onPick={(f) => pickDoc('license', f)}
                />
                <DocBlock
                  icon={<PenTool className="size-5" />}
                  title="Signature"
                  tag="REQUIRED"
                  hint="JPG or PNG only, under 2 MB, plain background"
                  file={docs.signature}
                  onPick={(f) => pickDoc('signature', f)}
                />
              </div>
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-border bg-muted/30 px-3.5 py-3 text-[10px] leading-relaxed text-muted-foreground">
                <Globe className="mt-0.5 size-3.5 shrink-0 text-[#6ad39f]" />
                Documents are stored encrypted in India (DPDP 2023) and deleted if you withdraw your application. We never share your KYC paperwork with seekers.
              </p>
            </>
          )}

          {err && <p className="seeker-error">{err}</p>}
          {docErr && <p className="seeker-error">{docErr}</p>}

          {step !== 1 && (
            <div className="mt-6 flex items-center justify-between gap-3">
              {step > 0 ? (
                <button type="button" onClick={back} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="size-3.5" /> Back
                </button>
              ) : (
                <Link href="/professional/login" className="text-xs text-muted-foreground hover:text-foreground" style={{ textDecoration: 'none' }}>
                  Already registered? Sign in
                </Link>
              )}
              <Button className="h-11 min-w-40 rounded-xl text-sm" onClick={continueStep}>
                {footerAction} <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
          )}
        </div>

        <p className="mt-4 text-center text-[10px] leading-relaxed text-muted-foreground">
          Privacy-first: alias chats, masked previews, DPDP-compliant storage. Questions? support@psycbridge.in
        </p>
      </div>
    </main>
  )
}

function DocBlock({
  icon,
  title,
  hint,
  tag,
  file,
  onPick,
}: {
  icon: React.ReactNode
  title: string
  hint: string
  tag: 'REQUIRED' | 'OPTIONAL'
  file: DocFile
  onPick: (f: File | null) => void
}) {
  return (
    <div className={`flex items-center gap-3.5 rounded-xl border p-4 transition-colors ${file ? 'border-[#2f4a41] bg-[#182420]' : 'border-border bg-muted/30'}`}>
      <span className={`grid size-11 shrink-0 place-items-center rounded-full ${file ? 'bg-[#253f36] text-[#6ad39f]' : 'bg-[#29243d] text-[#a89cff]'}`}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-xs font-bold">
          {title}
          <i className={`text-[9px] font-semibold not-italic ${tag === 'REQUIRED' ? 'text-[#e2b66a]' : 'text-muted-foreground'}`}>{tag}</i>
        </span>
        <small className="mt-0.5 block truncate text-[10px] text-muted-foreground">
          {file ? `${file.name} · ${(file.size / 1024).toFixed(0)} KB` : hint}
        </small>
      </span>
      {file ? (
        <button type="button" onClick={() => onPick(null)} className="shrink-0 rounded-lg px-2 py-1 text-[10px] font-semibold text-muted-foreground hover:text-foreground">
          remove
        </button>
      ) : (
        <label className="shrink-0 cursor-pointer rounded-lg border border-input px-3 py-1.5 text-[10px] font-semibold text-foreground hover:border-ring">
          Upload
          <input
            type="file"
            className="hidden"
            onChange={(e) => {
              onPick(e.target.files?.[0] ?? null)
              e.target.value = ''
            }}
          />
        </label>
      )}
    </div>
  )
}
