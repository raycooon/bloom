import { describe, expect, it } from 'vitest'

import { buildHeatmapWeeks, levelForMinutes, sumMinutes } from '@/features/analytics/lib/heatmap'
import type { FocusDay } from '@/features/analytics/types'

function day(date: string, minutes: number, sessions = 1): FocusDay {
  return { date, minutes, sessions }
}

describe('levelForMinutes', () => {
  it('maps focus minutes to the documented intensity buckets', () => {
    expect(levelForMinutes(0)).toBe(0)
    expect(levelForMinutes(1)).toBe(1)
    expect(levelForMinutes(29)).toBe(1)
    expect(levelForMinutes(30)).toBe(2)
    expect(levelForMinutes(59)).toBe(2)
    expect(levelForMinutes(60)).toBe(3)
    expect(levelForMinutes(119)).toBe(3)
    expect(levelForMinutes(120)).toBe(4)
    expect(levelForMinutes(239)).toBe(4)
    expect(levelForMinutes(240)).toBe(5)
  })
})

describe('buildHeatmapWeeks', () => {
  it('pads missing days and groups Monday to Sunday', () => {
    const weeks = buildHeatmapWeeks([
      day('2026-11-30', 30),
      day('2026-12-01', 60, 2),
      day('2026-12-06', 90, 3),
    ])

    expect(weeks).toHaveLength(1)
    expect(weeks[0]).toHaveLength(7)
    expect(weeks[0]?.[0]?.dateKey).toBe('2026-11-30')
    expect(weeks[0]?.[1]?.day?.minutes).toBe(60)
    expect(weeks[0]?.[2]?.day).toBeNull()
    expect(weeks[0]?.[6]?.day?.minutes).toBe(90)
  })

  it('returns no weeks for no data', () => {
    expect(buildHeatmapWeeks([])).toEqual([])
  })
})

describe('sumMinutes', () => {
  it('adds minutes across days', () => {
    expect(sumMinutes([day('2026-12-01', 25), day('2026-12-02', 60)])).toBe(85)
    expect(sumMinutes([])).toBe(0)
  })
})
