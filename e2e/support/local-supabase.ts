import { readFileSync } from 'node:fs'

import { createClient } from '@supabase/supabase-js'

/**
 * Playwright runs against a local Supabase stack only. Nothing in this file may point at
 * a hosted project: tests create accounts, which must never happen in production.
 */
export interface LocalE2EConfig {
  url: string
  publishableKey: string
  email: string
  password: string
}

export const STORAGE_STATE = 'playwright/.cache/e2e-student.json'

const ENV_PATH = '.env.e2e.local'
const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]'])

function readValues(): Record<string, string> {
  let raw: string

  try {
    raw = readFileSync(ENV_PATH, 'utf8')
  } catch {
    throw new Error(
      `Missing ${ENV_PATH}. Run "npx supabase start", then add VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, E2E_USER_EMAIL and E2E_USER_PASSWORD.`,
    )
  }

  const values: Record<string, string> = {}

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const separator = trimmed.indexOf('=')
    if (separator === -1) continue

    const key = trimmed.slice(0, separator).trim()
    const value = trimmed
      .slice(separator + 1)
      .trim()
      .replace(/^(['"])(.*)\1$/, '$2')

    values[key] = value
  }

  return values
}

export function readLocalE2EConfig(): LocalE2EConfig {
  const values = readValues()

  const url = values.VITE_SUPABASE_URL
  const publishableKey = values.VITE_SUPABASE_PUBLISHABLE_KEY
  const email = values.E2E_USER_EMAIL
  const password = values.E2E_USER_PASSWORD

  if (!url || !publishableKey || !email || !password) {
    throw new Error(
      `${ENV_PATH} must define VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, E2E_USER_EMAIL and E2E_USER_PASSWORD.`,
    )
  }

  const hostname = new URL(url).hostname
  if (!LOCAL_HOSTS.has(hostname)) {
    throw new Error(
      `Refusing to run E2E against ${hostname}: only the local Supabase stack is allowed.`,
    )
  }

  return { url, publishableKey, email, password }
}

/**
 * Signs in when the account already exists, otherwise creates it. Confirmation is off
 * locally, so signup returns a session immediately and the profile trigger runs.
 */
export async function ensureLocalAccount(config: LocalE2EConfig): Promise<void> {
  const client = createClient(config.url, config.publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })

  const existing = await client.auth.signInWithPassword({
    email: config.email,
    password: config.password,
  })

  if (!existing.error) return

  const created = await client.auth.signUp({
    email: config.email,
    password: config.password,
    options: {
      data: {
        username: 'e2e_student',
        display_name: 'E2E Student',
      },
    },
  })

  if (created.error) {
    throw new Error(
      `Could not prepare the local E2E account (${created.error.message}). Run "npx supabase db reset" and retry.`,
    )
  }
}
