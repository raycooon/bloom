import type { Page } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

import type { LocalE2EConfig } from './local-supabase'

export interface RegistrationValues {
  email: string
  username: string
  displayName: string
  password: string
}

export interface AccountRows {
  profiles: { id: string; username: string; display_name: string }[]
  settings: { user_id: string }[]
}

/** Keeps each run's accounts unique so duplicate checks stay meaningful. */
function uniqueSuffix(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.slice(-10)
}

export function uniqueRegistration(config: LocalE2EConfig, prefix = 'e2e'): RegistrationValues {
  const suffix = uniqueSuffix()

  return {
    email: `${prefix}.${suffix}@bloom.local`,
    username: `${prefix}_${suffix}`,
    displayName: 'Registration Tester',
    password: config.password,
  }
}

export async function fillRegistrationForm(page: Page, values: RegistrationValues) {
  await page.getByLabel('Email').fill(values.email)
  await page.getByLabel('Username').fill(values.username)
  await page.getByLabel('Display name').fill(values.displayName)
  await page.getByLabel('Password', { exact: true }).fill(values.password)
  await page.getByLabel('Confirm password').fill(values.password)
}

function createLocalClient(config: LocalE2EConfig) {
  return createClient(config.url, config.publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
}

/** Creates an account without the UI, for tests that need a pre-existing address. */
export async function createLocalAccount(config: LocalE2EConfig, values: RegistrationValues) {
  const client = createLocalClient(config)

  return client.auth.signUp({
    email: values.email,
    password: values.password,
    options: {
      data: { username: values.username, display_name: values.displayName },
    },
  })
}

/**
 * Requests another recovery email without the UI. Needed for flows that start while the
 * browser is still signed in, where the reset-request screen redirects away.
 */
export async function requestRecoveryWithoutUi(
  config: LocalE2EConfig,
  email: string,
  redirectTo: string,
): Promise<void> {
  const client = createLocalClient(config)
  const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo })

  if (error) throw new Error(`Could not request a recovery email (${error.message}).`)
}

/** True when the credentials can open a session, which proves the user was created. */
export async function canSignIn(config: LocalE2EConfig, values: RegistrationValues) {
  const client = createLocalClient(config)
  const { error } = await client.auth.signInWithPassword({
    email: values.email,
    password: values.password,
  })

  return !error
}

/**
 * Reads the new account's own rows through the normal signed-in client. The RLS
 * policies expose only the owner's rows, so a length of one means the trigger created
 * exactly one profile and one settings row for this user.
 */
export async function readAccountRows(
  config: LocalE2EConfig,
  values: RegistrationValues,
): Promise<AccountRows> {
  const client = createLocalClient(config)

  const { error: signInError } = await client.auth.signInWithPassword({
    email: values.email,
    password: values.password,
  })

  if (signInError) {
    throw new Error(`Could not sign in as the new account (${signInError.message}).`)
  }

  const profiles = await client.from('profiles').select('id, username, display_name')
  const settings = await client.from('user_settings').select('user_id')

  if (profiles.error) throw new Error(`Could not read profiles (${profiles.error.message}).`)
  if (settings.error) throw new Error(`Could not read settings (${settings.error.message}).`)

  return {
    profiles: profiles.data ?? [],
    settings: settings.data ?? [],
  }
}
