export type AchievementIcon = 'sprout' | 'clock' | 'flame' | 'stack' | 'trophy' | 'sunrise' | 'moon'

export type ProfileVisibility = 'private' | 'friends' | 'public'

/** The authenticated user's own identity, mapped from public.profiles. */
export interface Profile {
  id: string
  username: string
  displayName: string
  avatarPreset: string
  level: number
  totalXp: number
  createdAt: string
  updatedAt: string
}

/** Private preferences from public.user_settings. */
export interface UserSettings {
  timezone: string
  profileVisibility: ProfileVisibility
  showFocusActivity: boolean
}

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
