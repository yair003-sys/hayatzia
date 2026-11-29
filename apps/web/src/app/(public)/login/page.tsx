import type { Metadata } from 'next'
import { WelcomeFlow } from '@/features/onboarding/components/welcome-flow'
import { supabaseConfig } from '@/lib/supabase/config'

export const metadata: Metadata = { title: 'כניסה' }

// Premium onboarding funnel (owner spec, 2026-11-29): welcome → intro → account (Google only).
export default function LoginPage() {
  return <WelcomeFlow enabled={supabaseConfig() !== null} />
}
