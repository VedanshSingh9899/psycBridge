import type { Metadata } from 'next'
import ProfessionalDashboard from '@/components/professional-dashboard'

export const metadata: Metadata = {
  title: 'psycBridge — Practitioner Workspace',
  description: 'Provisional and verified clinician dashboard.',
}

export default function ProfessionalDashboardPage() {
  return <ProfessionalDashboard />
}
