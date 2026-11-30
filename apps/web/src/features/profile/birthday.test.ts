import { describe, expect, it } from 'vitest'
import { isBirthdayToday, todayMd } from './birthday'

describe('birthday badge', () => {
  it('formats the month-day in Israel time', () => {
    // 2026-03-14 10:00 UTC → still 14 March in Israel (UTC+2).
    expect(todayMd(new Date('2026-03-14T10:00:00Z'))).toBe('03-14')
  })

  it('uses the Israel calendar day, not UTC, near midnight', () => {
    // 2026-03-13 23:30 UTC is already 14 March 01:30 in Israel.
    expect(todayMd(new Date('2026-03-13T23:30:00Z'))).toBe('03-14')
  })

  it('matches only on the fan birthday', () => {
    const now = new Date('2026-03-14T10:00:00Z')
    expect(isBirthdayToday('03-14', now)).toBe(true)
    expect(isBirthdayToday('03-15', now)).toBe(false)
  })

  it('is false without a birth date', () => {
    expect(isBirthdayToday(null)).toBe(false)
    expect(isBirthdayToday(undefined)).toBe(false)
  })
})
