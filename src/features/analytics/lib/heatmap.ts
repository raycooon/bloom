import type { FocusDay } from '@/features/analytics/types'
import { addDays, parseDateKey, startOfWeekMonday, toDateKey } from '@/lib/date'

export type HeatLevel = 0 | 1 | 2 | 3 | 4 | 5

export interface HeatmapCell {
  dateKey: string
  day: FocusDay | null
}

export type HeatmapWeek = HeatmapCell[]

/**
 * Intensity buckets from design.md:
 * none, <30m, 30–60m, 1–2h, 2–4h, 4h+.
 */
export function levelForMinutes(minutes: number): HeatLevel {
  if (minutes <= 0) return 0
  if (minutes < 30) return 1
  if (minutes < 60) return 2
  if (minutes < 120) return 3
  if (minutes < 240) return 4
  return 5
}

/** Sums focus minutes across the supplied days. */
export function sumMinutes(days: FocusDay[]): number {
  return days.reduce((total, day) => total + day.minutes, 0)
}

/**
 * Groups days into Monday-start weeks for a GitHub-style grid. Missing dates become
 * empty cells so month alignment stays correct.
 */
export function buildHeatmapWeeks(days: FocusDay[]): HeatmapWeek[] {
  if (days.length === 0) return []

  const sorted = [...days].sort((left, right) => left.date.localeCompare(right.date))
  const first = sorted[0]
  const last = sorted[sorted.length - 1]
  if (!first || !last) return []

  const firstDate = parseDateKey(first.date)
  const lastDate = parseDateKey(last.date)
  const gridStart = startOfWeekMonday(firstDate)
  const lastWeekdayOffset = (lastDate.getDay() + 6) % 7
  const gridEnd = addDays(lastDate, 6 - lastWeekdayOffset)

  const byDate = new Map(sorted.map((day) => [day.date, day]))
  const weeks: HeatmapWeek[] = []
  let week: HeatmapCell[] = []
  let cursor = gridStart

  while (cursor <= gridEnd) {
    const dateKey = toDateKey(cursor)
    week.push({ dateKey, day: byDate.get(dateKey) ?? null })

    if (week.length === 7) {
      weeks.push(week)
      week = []
    }

    cursor = addDays(cursor, 1)
  }

  if (week.length > 0) weeks.push(week)
  return weeks
}
