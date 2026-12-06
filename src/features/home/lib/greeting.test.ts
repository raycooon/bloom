import { describe, expect, it } from 'vitest'

import { greetingForHour } from '@/features/home/lib/greeting'

describe('greetingForHour', () => {
  it('changes greeting at the documented boundaries', () => {
    expect(greetingForHour(0)).toBe('Still up')
    expect(greetingForHour(4)).toBe('Still up')
    expect(greetingForHour(5)).toBe('Good morning')
    expect(greetingForHour(11)).toBe('Good morning')
    expect(greetingForHour(12)).toBe('Good afternoon')
    expect(greetingForHour(17)).toBe('Good afternoon')
    expect(greetingForHour(18)).toBe('Good evening')
    expect(greetingForHour(23)).toBe('Good evening')
  })
})
