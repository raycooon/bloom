import {
  mapProfileRow,
  mapSettingsRow,
} from '@/features/profile/lib/map-profile'
import type { Profile, ProfileVisibility, UserSettings } from '@/features/profile/types'
import type { BloomSupabaseClient } from '@/lib/supabase/client'

interface PostgrestErrorLike {
  message?: string
  code?: string
  details?: string
}

export class ProfileError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ProfileError'
  }
}

function describeProfileError(error: PostgrestErrorLike | null): ProfileError {
  if (!error) return new ProfileError('Could not load your Bloom profile. Try again.')

  const message = error.message?.toLowerCase() ?? ''

  if (
    message.includes('failed to fetch') ||
    message.includes('network') ||
    message.includes('load failed')
  ) {
    return new ProfileError('We could not reach Bloom’s server. Check your connection and retry.')
  }

  if (error.code === '42501') {
    return new ProfileError('You do not have permission to make that change.')
  }

  if (error.code === 'PGRST116') {
    return new ProfileError('Your profile could not be found. Sign out and in again.')
  }

  if (error.code === '23514' || error.code === '22001') {
    return new ProfileError('That value is not allowed. Check it and try again.')
  }

  return new ProfileError('Something went wrong while saving your profile. Try again.')
}

export async function fetchProfile(
  client: BloomSupabaseClient,
  userId: string,
): Promise<Profile> {
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw describeProfileError(error)
  return mapProfileRow(data)
}

export async function fetchSettings(
  client: BloomSupabaseClient,
  userId: string,
): Promise<UserSettings> {
  const { data, error } = await client
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error) throw describeProfileError(error)
  return mapSettingsRow(data)
}

export interface ProfileUpdateInput {
  displayName: string
  avatarPreset: string
}

export async function updateProfileDetails(
  client: BloomSupabaseClient,
  userId: string,
  input: ProfileUpdateInput,
): Promise<Profile> {
  const { data, error } = await client
    .from('profiles')
    .update({ display_name: input.displayName, avatar_preset: input.avatarPreset })
    .eq('id', userId)
    .select('*')
    .single()

  if (error) throw describeProfileError(error)
  return mapProfileRow(data)
}

export interface PreferencesUpdateInput {
  timezone?: string
  profileVisibility?: ProfileVisibility
  showFocusActivity?: boolean
}

export async function updatePreferences(
  client: BloomSupabaseClient,
  userId: string,
  input: PreferencesUpdateInput,
): Promise<UserSettings> {
  const { data, error } = await client
    .from('user_settings')
    .update({
      ...(input.timezone === undefined ? {} : { timezone: input.timezone }),
      ...(input.profileVisibility === undefined
        ? {}
        : { profile_visibility: input.profileVisibility }),
      ...(input.showFocusActivity === undefined
        ? {}
        : { show_focus_activity: input.showFocusActivity }),
    })
    .eq('user_id', userId)
    .select('*')
    .single()

  if (error) throw describeProfileError(error)
  return mapSettingsRow(data)
}
