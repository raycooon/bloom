export type AchievementIcon = 'sprout' | 'clock' | 'flame' | 'stack' | 'trophy' | 'sunrise' | 'moon'

export interface Achievement {
  id: string
  name: string
  description: string
  icon: AchievementIcon
  unlocked: boolean
  unlockedLabel?: string
}

export interface SessionPreview {
  id: string
  subject: string
  minutes: number
  whenLabel: string
}
