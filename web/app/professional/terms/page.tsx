import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { proMono, proSans } from '@/lib/pro-fonts'

export const metadata = {
  title: 'psycBridge — Practitioner Terms, Privacy & Clinical Compliance',
  description: 'Practitioner terms, MHCA 2017, Telemedicine Practice Guidelines, and DPDP Act 2023 compliance.',
}

export default function ProfessionalTermsPage() {
  return (
    <div className={`${proSans.className} min-h-screen bg-[#F6F8FA] text-[#0A2540]`}>
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-15 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link href="/professional/register" className="flex items-center gap-2 text-xs font-semibold text-[#0F5257] hover:underline no-underline">
            <ArrowLeft className="size-4" /> Back to Registration
          </Link>
          <div className="flex items-center gap-4 text-xs">
            <Link href="/professional/field-guide" className="text-[#475569] hover:text-[#0A2540] no-underline">
              Required vs Optional
            </Link>
            <Link href="/professional/login" className="font-semibold text-[#0F5257] hover:underline no-underline">
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <article className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_1px_3px_rgba(10,37,64,0.06)] space-y-6">
          <div className="border-b border-[#E2E8F0] pb-4">
            <p className={`${proMono.className} text-[11px] font-medium uppercase tracking-wider text-[#0F5257]`}>
              Legal &amp; Clinical Governance
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0A2540]">
              Practitioner Terms, Privacy &amp; Compliance
            </h1>
            <p className="mt-1 text-xs text-[#64748B]">Applicable to all practitioners onboarding onto psycBridge (India)</p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed text-[#334155]">
            <h2 className="text-base font-semibold text-[#0A2540]">1. Credential Truthfulness &amp; Primary Source Verification</h2>
            <p>
              Practitioners must submit accurate legal names, university qualifications, and active statutory registration numbers (NMC / State Medical Council for Psychiatrists; RCI CRR for Clinical and Rehabilitation Psychologists). Submitting forged documents or practicing under an expired or suspended license results in immediate account termination.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[#334155]">
            <h2 className="text-base font-semibold text-[#0A2540]">2. Provisional Workspace vs. Verified Status</h2>
            <p>
              Upon submission, applicants receive a Provisional Workspace ID (<code className={proMono.className}>#PB-PROV-XXXX</code>) to configure schedules, bio, and test tele-health tools. Live seeker routing, public directory listing, Circle handoffs, and payouts remain locked until document verification and the 15-minute clinical onboarding call are completed (typically 24–48 business hours).
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[#334155]">
            <h2 className="text-base font-semibold text-[#0A2540]">3. Mental Healthcare Act (MHCA), 2017 &amp; Telemedicine Rules</h2>
            <p>
              Only NMC/SMC-registered Psychiatrists may prescribe psychiatric medications, strictly adhering to India&apos;s Telemedicine Practice Guidelines (including prohibitions on Schedule X / NDPS restricted drugs via tele-consultation). Psychologists, counsellors, and interns must uphold client confidentiality, informed consent, and acute self-harm escalation protocols.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[#334155]">
            <h2 className="text-base font-semibold text-[#0A2540]">4. DPDP Act, 2023 &amp; KYC Document Privacy</h2>
            <p>
              Identity documents, residential KYC addresses, and license certificates are used solely for regulatory verification and are never displayed to seekers. Public profiles display only your verified qualification title, languages, focus areas, clinic city (if applicable), and session fee.
            </p>
          </section>
        </article>
      </main>
    </div>
  )
}
