import type { Metadata } from 'next'
import { WelcomeFlow } from '@/features/onboarding/components/welcome-flow'
import { supabaseConfig } from '@/lib/supabase/config'

export const metadata: Metadata = { title: 'כניסה' }

export default function LoginPage() {
  return <WelcomeFlow enabled={supabaseConfig() !== null} />
}
