/**
 * Birthday badge helpers (owner 2026-11-29). A fan's birthday is a calendar day in Israel, so "today" is the month-day
 * in Asia/Jerusalem — the badge flips at Israeli midnight, not UTC. We only ever compare month-day (MM-DD); the birth
 * year is never exposed (see the birth_md column: it carries no year).
 */
export function todayMd(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jerusalem',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const mm = parts.find((p) => p.type === 'month')?.value ?? '00'
  const dd = parts.find((p) => p.type === 'day')?.value ?? '00'
  return `${mm}-${dd}`
}

/** True when the given MM-DD (the profiles.birth_md column) is today's month-day in Israel. */
export function isBirthdayToday(birthMd: string | null | undefined, now: Date = new Date()): boolean {
  return !!birthMd && birthMd === todayMd(now)
}
