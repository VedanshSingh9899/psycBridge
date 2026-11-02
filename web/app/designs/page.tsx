import Link from 'next/link'

const DESIGN_ROUTES = [
  {
    href: '/designs/client-talk-now',
    title: 'Client / Seeker · Talk Now Portal',
    file: 'client_talk_now.html',
    desc: 'Zero-friction anonymous entry, waiting room with breathing grounding, post-help account claim.',
    accent: 'from-slate-900 via-teal-950 to-slate-900',
  },
  {
    href: '/designs/client-auth',
    title: 'Client / Seeker · Sanctuary Auth',
    file: 'client_auth.html',
    desc: 'Register / sign-in with pseudonym generator, intake chips, WhatsApp/SMS magic link, quick exit.',
    accent: 'bg-slate-900',
  },
  {
    href: '/designs/psychologist-registration',
    title: 'Practitioner · Registration Wizard',
    file: 'psychologist_registration.html',
    desc: '5-step onboarding (Personal → Verify → Practice → Address → Docs) + submitted review timeline.',
    accent: 'bg-slate-900',
  },
  {
    href: '/designs/psychologist-login',
    title: 'Practitioner · Gateway Login',
    file: 'psychologist_login.html',
    desc: 'Split-panel clinician sign-in with Password / Quick-OTP mode switcher and trust panel.',
    accent: 'bg-slate-900',
  },
  {
    href: '/designs/psychologist-dashboard',
    title: 'Practitioner · Clinician OS Dashboard',
    file: 'psychologist_dashboard.html',
    desc: 'Workspace with provisional/verified mode switcher, schedule queue, walk-in pool, SOAP notes, pre-flight diagnostic.',
    accent: 'bg-amber-500',
  },
]

export default function DesignsIndexPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 antialiased p-6 sm:p-10">
      <div className="max-w-3xl mx-auto space-y-8">
        <header className="space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-teal-600/20">
              Ψ
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              psyc<span className="text-teal-600">Bridge</span>
            </span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Design Mockup Ports</h1>
          <p className="text-sm text-slate-500">
            React / Tailwind ports of every HTML mockup from{' '}
            <code className="text-teal-700 font-mono text-xs">step1_design/02_DESIGNS/mockups/</code>. Each entry is
            self-contained under <code className="text-teal-700 font-mono text-xs">components/designs/</code>.
          </p>
        </header>

        <div className="grid gap-4">
          {DESIGN_ROUTES.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              style={{ textDecoration: 'none' }}
              className="group block bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-teal-300 transition-all p-5"
            >
              <div className="flex items-start gap-4">
                <span className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${route.accent} shrink-0 mt-2`} />
                <div>
                  <h2 className="text-base font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
                    {route.title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">{route.desc}</p>
                  <p className="text-[11px] text-slate-400 font-mono mt-2">← {route.file}</p>
                </div>
                <span className="ml-auto text-teal-600 font-semibold text-sm shrink-0 mt-1">View →</span>
              </div>
            </Link>
          ))}
        </div>

        <footer className="pt-2 text-center text-xs text-slate-400">
          Emergency: Tele-MANAS <strong className="text-teal-700">14416</strong> · Vandrevala{' '}
          <strong className="text-teal-700">+91 9999 666 555</strong>
        </footer>
      </div>
    </main>
  )
}
