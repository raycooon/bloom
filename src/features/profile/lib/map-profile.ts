import type { Profile, ProfileVisibility, UserSettings } from '@/features/profile/types'
import type { Database } from '@/types/database'

export type ProfileRow = Database['public']['Tables']['profiles']['Row']
export type SettingsRow = Database['public']['Tables']['user_settings']['Row']

const VISIBILITIES: ProfileVisibility[] = ['private', 'friends', 'public']

function asVisibility(value: string): ProfileVisibility {
  return VISIBILITIES.includes(value as ProfileVisibility)
    ? (value as ProfileVisibility)
    : 'private'
}

export function mapProfileRow(row: ProfileRow): Profile {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    avatarPreset: row.avatar_preset,
    level: row.current_level,
    totalXp: row.total_xp,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function mapSettingsRow(row: SettingsRow): UserSettings {
  return {
    timezone: row.timezone,
    profileVisibility: asVisibility(row.profile_visibility),
    showFocusActivity: row.show_focus_activity,
  }
}
