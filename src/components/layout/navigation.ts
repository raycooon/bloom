import { CircleUser, House, PersonStanding, Trophy, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { paths } from '@/app/routes'

export interface NavigationItem {
  label: string
  to: string
  icon: LucideIcon
}

export const PRIMARY_NAVIGATION: NavigationItem[] = [
  { label: 'Home', to: paths.home, icon: House },
  { label: 'Leaderboard', to: paths.leaderboard, icon: Trophy },
  { label: 'Friends', to: paths.friends, icon: Users },
  { label: 'Avatar', to: paths.avatar, icon: PersonStanding },
  { label: 'Profile', to: paths.profile, icon: CircleUser },
]
