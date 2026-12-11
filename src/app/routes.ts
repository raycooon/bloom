/**
 * Single source of truth for application paths.
 *
 * Only `home` is served in Phase 0. The remaining destinations are declared here so
 * later phases add screens without scattering path strings through components.
 */
export const paths = {
  home: '/',
  focus: '/focus',
  leaderboard: '/leaderboard',
  friends: '/friends',
  avatar: '/avatar',
  profile: '/profile',
  analytics: '/analytics',
  achievements: '/achievements',
  settings: '/settings',
  notifications: '/notifications',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  userProfile: '/u/:username',
} as const

export type AppPath = (typeof paths)[keyof typeof paths]

export function userProfilePath(username: string): string {
  return `/u/${encodeURIComponent(username)}`
}
