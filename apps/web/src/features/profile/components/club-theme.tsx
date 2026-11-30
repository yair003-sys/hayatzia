import { getSessionProfile } from '@/features/profile/server/queries'
import { teamAccent } from '@/features/stand-home/schema'

/**
 * Supplies the fan's club colour to the club areas only (owner decision 2026-11-29: purple on general screens, club
 * colour in the wall, group chat, team card and lineup). The session read is dynamic (cookies), so this must live
 * inside a <Suspense> in the layout — Next 16 Cache Components treats a dynamic read outside a boundary as a build
 * error. It emits a <style> that sets --t-* on every `.club-area` wrapper; globals.css maps those onto the accent
 * tokens inside those wrappers, while the rest of the app keeps the purple brand accent (the --t-* fallbacks).
 * Values come from teamAccent() — hex/rgb from our own palette, so they are safe to inline.
 */
export async function ClubTheme() {
  const s = await getSessionProfile()
  if (s.status !== 'ready') return null
  const a = teamAccent(s.team.bar)
  const css = `.club-area{--t-acc:${a.accent};--t-acc2:${a.accent2};--t-rgb:${a.rgb};--t-text:${a.text};--t-on:${a.on}}`
  return <style>{css}</style>
}
