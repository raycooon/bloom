import type { AvatarLook } from '@/features/avatar/types'

export type LeaderboardPeriod = 'weekly' | 'daily' | 'friends'

export interface LeaderboardEntry {
  id: string
  username: string
  displayName: string
  level: number
  xp: number
  previousRank: number
  look: AvatarLook
}

export interface League {
  name: string
  weekLabel: string
  rulesLabel: string
  endsLabel: string
}
