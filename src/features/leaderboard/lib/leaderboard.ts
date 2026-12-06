import type { LeaderboardEntry, LeaderboardPeriod } from '@/features/leaderboard/types'

const PERIODS: LeaderboardPeriod[] = ['weekly', 'daily', 'friends']

export function isLeaderboardPeriod(value: string): value is LeaderboardPeriod {
  return PERIODS.some((period) => period === value)
}

export function sortByXp(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((left, right) => {
    if (right.xp !== left.xp) return right.xp - left.xp
    return left.displayName.localeCompare(right.displayName)
  })
}

/** Returns the 1-based position of a username, or 0 when they are not ranked. */
export function rankForUsername(entries: LeaderboardEntry[], username: string): number {
  const index = entries.findIndex((entry) => entry.username === username)
  return index === -1 ? 0 : index + 1
}
