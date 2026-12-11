import type { Metadata } from 'next'
import ProfessionalLogin from '@/components/professional-login'

export const metadata: Metadata = {
  title: 'psycBridge — Practitioner Sign In',
  description: 'Sign in to your psycBridge clinical workspace.',
}

export default function Page() {
  return <ProfessionalLogin />
}
