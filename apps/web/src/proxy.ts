import type { NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

export async function proxy(request: NextRequest) {
  return updateSession(request)
}

// /api/alerts and /api/health read no session: skipping the proxy keeps those responses free of Set-Cookie (so the
// CDN can share them) and spares a session refresh. /api/health is the production uptime probe (prod-health workflow).
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|api/alerts|api/health|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
}
