import { supabaseConfig } from '@/lib/supabase/config'
import { WelcomeFlow } from '@/features/onboarding/components/welcome-flow'

export default function WelcomePage() {
  return <WelcomeFlow enabled={supabaseConfig() !== null} />
}
