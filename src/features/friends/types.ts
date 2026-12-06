import type { AvatarLook } from '@/features/avatar/types'

export interface PreviewFriend {
  id: string
  displayName: string
  username: string
  level: number
  weeklyMinutes: number
  streak: number
  look: AvatarLook
}

export interface FriendActivity {
  id: string
  displayName: string
  username: string
  summary: string
  timeLabel: string
  look: AvatarLook
}
