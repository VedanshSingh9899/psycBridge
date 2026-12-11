import Link from 'next/link'
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react'
import { proMono, proSans } from '@/lib/pro-fonts'

export const metadata = {
  title: 'psycBridge — Required vs Optional Registration Guide',
  description: 'What is mandatory vs optional when registering as a mental health practitioner on psycBridge.',
}

const STATUTORY_ROWS = [
  {
    role: 'Psychiatrist (MD / DNB / DPM)',
    regulator: 'NMC / State Medical Council',
    mandatory: 'SMC / NMC Registration No. + Council Name + Registration Year + Certificate scan',
    check: 'Indian Medical Register (IMR / NMR) + State Council verification',
  },
  {
    role: 'Clinical / Rehabilitation Psychologist',
    regulator: 'RCI (Rehabilitation Council of India)',
    mandatory: 'RCI CRR Number + Active Valid-Until Year + RCI Certificate scan',
    check: 'Central Rehabilitation Register (rehabcouncil.nic.in)',
  },
  {
    role: 'Counselling / Applied Psychologist & Therapist',
    regulator: 'NCAHP / UGC University Check',
    mandatory: 'Regular/Full-time PG Degree & University check (NCAHP UID is optional during rollout)',
    check: 'UGC university degree audit + NCAHP HPR UID if issued',
  },
  {
    role: 'Student / Supervised Clinical Intern',
    regulator: 'University + Clinical Supervisor',
    mandatory: 'College / University + Expected Grad Year + Clinical Supervisor Name & RCI/NMC ID',
    check: 'Bonafide / marksheet + Supervisor credential verification',
  },
]

const STEP_TABLES = [
  {
    step: 'Step 1 · Personal & Identity',
    required: [
      'Full legal name (must match degree & council registry)',
      'Date of birth (18+ years)',
      'Gender',
      'State / UT & City',
      'Work / primary email',
      '10-digit Indian mobile number (+91)',
    ],
    optional: [
      'Public display alias (used in anonymous 8–10 min Talk Now chats)',
      'LinkedIn or institutional profile URL',
      'GPS proximity coordinates',
    ],
  },
  {
    step: 'Step 2 · Contact Verification',
    required: ['6-digit Mobile OTP verification'],
    optional: ['6-digit Work Email OTP (can also verify later in dashboard)'],
  },
  {
    step: 'Step 3 · Credentials & Practice Scope',
    required: [
      'Student/Intern status, Professional Category & Highest Qualification',
      'Awarding University, Passing Year, Degree Study Mode (Regular vs Distance), Years of Experience',
      'Conditional License: NMC/SMC (Psychiatrists), RCI CRR (Clinical/Rehab), or Supervisor (Interns)',
      'Languages spoken (1+), Primary clinical focus areas (1–8), Consultation mode & Session fee (₹0+)',
    ],
    optional: [
      'NCAHP UID / Allied Council ID (for Counselling Psychologists)',
      'Therapeutic approaches (CBT, DBT, ACT, REBT, etc.)',
      'Opt-in for free 8–10 min nightly Talk Now slots',
      'Association membership (IPS / IACP / APA), Malpractice insurance & Short bio',
    ],
  },
  {
    step: 'Step 4 · Practice Setting & KYC Addresses',
    required: [
      'Primary practice setting (Online-only / Private Clinic / Hospital OPD / NGO)',
      'Private residential KYC address (never published to seekers)',
      'Clinic name & address (required only if seeing in-person clients at a separate venue)',
    ],
    optional: [
      'Separate clinic address when consulting online from home',
      'Payout UPI ID / bank note (withdrawals unlock after audit clears)',
    ],
  },
  {
    step: 'Step 5 · Documents & Declarations',
    required: [
      'Government-issued photo ID (masked Aadhaar / PAN / Passport / Voter ID)',
      'Highest qualifying degree certificate (or bonafide/marksheet for interns)',
      'Council certificate (mandatory for NMC Psychiatrists & RCI Clinical Psychologists)',
      'Digital signature image (JPG/PNG under 2 MB)',
      'Good Standing & MHCA 2017 / Telemedicine / DPDP 2023 declarations',
    ],
    optional: [
      'Council/Association scan (for Counselling Psychologists & Interns)',
      'Clinic / OPD establishment proof',
      'Malpractice insurance / supervisor endorsement / work experience certificate',
    ],
  },
]

export default function ProfessionalFieldGuidePage() {
  return (
    <div className={`${proSans.className} min-h-screen bg-[#F6F8FA] text-[#0A2540]`}>
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-15 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/professional/register" className="flex items-center gap-2 text-xs font-semibold text-[#0F5257] hover:underline no-underline">
            <ArrowLeft className="size-4" /> Back to Registration
          </Link>
          <div className="flex items-center gap-4 text-xs">
            <Link href="/professional/terms" className="text-[#475569] hover:text-[#0A2540] no-underline">
              Terms &amp; Compliance
            </Link>
            <Link href="/professional/login" className="font-semibold text-[#0F5257] hover:underline no-underline">
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 space-y-6">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(10,37,64,0.06)]">
          <p className={`${proMono.className} text-[11px] font-medium uppercase tracking-wider text-[#0F5257]`}>
            Practitioner Onboarding Guide
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0A2540]">
            Required vs. Optional Information
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            psycBridge follows Indian statutory rules (NMC, RCI Act 1992, NCAHP Act 2021) and KYC best practices so clinical practitioners can onboard with minimal friction while keeping seekers safe.
          </p>

          <div className="mt-6 overflow-x-auto rounded-lg border border-[#E2E8F0]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#334155]">
                <tr className="border-b border-[#E2E8F0]">
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Regulator</th>
                  <th className="px-4 py-3 font-semibold">Mandatory License Rule</th>
                  <th className="px-4 py-3 font-semibold">Verification Check</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[#475569]">
                {STATUTORY_ROWS.map((row) => (
                  <tr key={row.role}>
                    <td className="px-4 py-3 font-medium text-[#0A2540]">{row.role}</td>
                    <td className="px-4 py-3">{row.regulator}</td>
                    <td className="px-4 py-3">{row.mandatory}</td>
                    <td className="px-4 py-3">{row.check}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          {STEP_TABLES.map((item) => (
            <section key={item.step} className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(10,37,64,0.04)]">
              <h2 className="text-base font-semibold text-[#0A2540]">{item.step}</h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0A2540]">
                    <ShieldCheck className="size-4 text-[#0F5257]" /> Required
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#334155]">
                    {item.required.map((r) => (
                      <li key={r}>• {r}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5]/45 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#065F46]">
                    <CheckCircle2 className="size-4 text-[#059669]" /> Optional
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#047857]">
                    {item.optional.map((o) => (
                      <li key={o}>• {o}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  )
}
