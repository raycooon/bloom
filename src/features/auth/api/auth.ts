import { AuthError, describeAuthError } from '@/features/auth/lib/errors'
import type { BloomSupabaseClient } from '@/lib/supabase/client'

export interface SignUpInput {
  email: string
  password: string
  username: string
  displayName: string
}

export type SignUpResult =
  | { status: 'signed-in' }
  | { status: 'confirmation-required' }

export interface SignInInput {
  email: string
  password: string
}

function redirectTo(path: string): string {
  return `${window.location.origin}${path}`
}

export async function isUsernameAvailable(
  client: BloomSupabaseClient,
  username: string,
): Promise<boolean> {
  const { data, error } = await client.rpc('is_username_available', { candidate: username })

  if (error) throw describeAuthError(error)
  return data === true
}

async function signUp(client: BloomSupabaseClient, input: SignUpInput): Promise<SignUpResult> {
  const { data, error } = await client.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        username: input.username,
        display_name: input.displayName,
      },
      emailRedirectTo: redirectTo('/login'),
    },
  })

  if (error) throw describeAuthError(error)

  // With email confirmation enabled, Supabase returns a synthetic user with no
  // identities for an address that is already registered instead of an error.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new AuthError(
      'email-in-use',
      'An account with this email already exists. Sign in instead.',
      'email',
    )
  }

  return data.session ? { status: 'signed-in' } : { status: 'confirmation-required' }
}

/**
 * Checks availability first for a readable field error, then lets the unique index and
 * signup trigger remain the authority against races.
 */
export async function registerAccount(
  client: BloomSupabaseClient,
  input: SignUpInput,
): Promise<SignUpResult> {
  const available = await isUsernameAvailable(client, input.username)
  if (!available) {
    throw new AuthError('username-taken', 'That username is already taken. Try another.', 'username')
  }

  return signUp(client, input)
}

export async function signIn(client: BloomSupabaseClient, input: SignInInput): Promise<void> {
  const { error } = await client.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  })

  if (error) throw describeAuthError(error)
}

/** Signs out this device only; other sessions stay valid. */
export async function signOut(client: BloomSupabaseClient): Promise<void> {
  const { error } = await client.auth.signOut({ scope: 'local' })
  if (error) throw describeAuthError(error)
}

/** Never reveals whether the address has an account. */
export async function requestPasswordReset(
  client: BloomSupabaseClient,
  email: string,
): Promise<void> {
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: redirectTo('/reset-password'),
  })

  if (error) throw describeAuthError(error)
}

export async function updatePassword(
  client: BloomSupabaseClient,
  password: string,
): Promise<void> {
  const { error } = await client.auth.updateUser({ password })
  if (error) throw describeAuthError(error)
}
