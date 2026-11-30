import { connection } from 'next/server'
import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

// Production health probe (added after the 2026-11-30 birth_md incident, where code deployed to production read a
// column a migration had not yet added there, so getSessionProfile errored and every authenticated screen went blank).
// It runs the app's core reads against the REAL production schema (service-role client) and fails loudly if any error.
// It returns only check names + ok flags — never row data or raw SQL errors — so it is safe to expose unauthenticated.
// The prod-health workflow curls it after every deploy and on a schedule; a non-200 means production is broken.
export const runtime = 'nodejs'

type Check = { name: string; ok: boolean }

export async function GET() {
  // Opt out of caching (Cache Components): always hit the live database so the probe reflects production right now.
  await connection()
  const admin = createAdminClient()
  if (!admin) {
    // No service key in this environment (e.g. CI without Supabase) — we cannot judge production health here.
    return NextResponse.json({ ok: false, reason: 'no-admin-client' }, { status: 503 })
  }

  const checks: Check[] = []
  const run = async (name: string, q: PromiseLike<{ error: unknown }>) => {
    const { error } = await q
    checks.push({ name, ok: !error })
  }

  // The read that gates every authenticated screen (mirror getSessionProfile's SELECT). When a core query starts
  // reading a new column, add that column here too: this probe then catches a production schema that is behind.
  await run('profiles.core', admin.from('profiles').select('nick, team_id').limit(1))

  const ok = checks.every((c) => c.ok)
  return NextResponse.json({ ok, checks }, { status: ok ? 200 : 500 })
}
