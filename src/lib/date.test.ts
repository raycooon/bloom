import { describe, expect, it } from 'vitest'

import {
  addDays,
  formatMinutes,
  formatWeekRange,
  parseDateKey,
  startOfWeekMonday,
  toDateKey,
} from '@/lib/date'

describe('formatMinutes', () => {
  it('formats hours and minutes', () => {
    expect(formatMinutes(0)).toBe('0m')
    expect(formatMinutes(25)).toBe('25m')
    expect(formatMinutes(60)).toBe('1h')
    expect(formatMinutes(100)).toBe('1h 40m')
    expect(formatMinutes(305)).toBe('5h 5m')
  })

  it('rounds fractional minutes and clamps negatives', () => {
    expect(formatMinutes(59.6)).toBe('1h')
    expect(formatMinutes(-20)).toBe('0m')
  })
})

describe('local date helpers', () => {
  it('round-trips a local date key', () => {
    const date = new Date(2026, 11, 6)
    const key = toDateKey(date)

    expect(key).toBe('2026-12-06')
    expect(toDateKey(parseDateKey(key))).toBe(key)
  })

  it('crosses month boundaries when adding days', () => {
    expect(toDateKey(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01')
  })

  it('starts weeks on Monday', () => {
    expect(toDateKey(startOfWeekMonday(new Date(2026, 11, 6)))).toBe('2026-11-30')
    expect(toDateKey(startOfWeekMonday(new Date(2026, 11, 7)))).toBe('2026-12-07')
  })

  it('shortens week ranges inside one month', () => {
    expect(formatWeekRange(new Date(2026, 11, 7))).toBe('7–13 Dec')
    expect(formatWeekRange(new Date(2026, 10, 30))).toBe('30 Nov – 6 Dec')
  })
})
