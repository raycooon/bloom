import { describe, expect, it } from 'vitest'

import {
  isLeaderboardPeriod,
  rankForUsername,
  sortByXp,
} from '@/features/leaderboard/lib/leaderboard'
import type { LeaderboardEntry } from '@/features/leaderboard/types'

const look = {
  skin: '#f2d3b3',
  hair: '#2f2a26',
  hairStyle: 'short' as const,
  top: '#a7c7a1',
  bottom: '#5c6f80',
  shoes: '#4a3b32',
  background: '#f0f1ea',
}

function entry(username: string, xp: number, previousRank = 1): LeaderboardEntry {
  return {
    id: username,
    username,
    displayName: username,
    level: 1,
    xp,
    previousRank,
    look,
  }
}

describe('sortByXp', () => {
  it('sorts by descending XP without mutating the input', () => {
    const input = [entry('a', 120), entry('b', 480), entry('c', 240)]
    const sorted = sortByXp(input)

    expect(sorted.map((item) => item.username)).toEqual(['b', 'c', 'a'])
    expect(input.map((item) => item.username)).toEqual(['a', 'b', 'c'])
  })

  it('breaks ties by display name', () => {
    const sorted = sortByXp([entry('zoe', 100), entry('ada', 100)])
    expect(sorted.map((item) => item.username)).toEqual(['ada', 'zoe'])
  })
})

describe('rankForUsername', () => {
  it('returns a one-based rank and zero for absent users', () => {
    const entries = [entry('a', 300), entry('maya', 200), entry('c', 100)]

    expect(rankForUsername(entries, 'maya')).toBe(2)
    expect(rankForUsername(entries, 'nobody')).toBe(0)
  })
})

describe('isLeaderboardPeriod', () => {
  it('accepts only supported periods', () => {
    expect(isLeaderboardPeriod('weekly')).toBe(true)
    expect(isLeaderboardPeriod('daily')).toBe(true)
    expect(isLeaderboardPeriod('friends')).toBe(true)
    expect(isLeaderboardPeriod('monthly')).toBe(false)
  })
})
