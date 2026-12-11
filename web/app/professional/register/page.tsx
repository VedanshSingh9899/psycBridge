import type { Metadata } from 'next'
import ProfessionalRegister from '@/components/professional-register'

export const metadata: Metadata = {
  title: 'psycBridge — Practitioner Registration',
  description: 'Apply to join the psycBridge clinical practitioner network in India.',
}

export default function Page() {
  return <ProfessionalRegister />
}
