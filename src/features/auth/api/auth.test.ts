import { describe, expect, it, vi } from 'vitest'

import { registerAccount, signIn, signOut, requestPasswordReset } from '@/features/auth/api/auth'
import { AuthError } from '@/features/auth/lib/errors'
import type { BloomSupabaseClient } from '@/lib/supabase/client'

interface FakeClientOptions {
  available?: boolean
  rpcError?: { message: string; code?: string } | null
  signUpResult?: {
    data: { user: { identities?: unknown[] } | null; session: object | null }
    error: { message: string; code?: string } | null
  }
  signInError?: { message: string; code?: string } | null
  signOutError?: { message: string; code?: string } | null
  resetError?: { message: string; code?: string } | null
}

function createFakeClient(options: FakeClientOptions = {}) {
  const rpc = vi.fn(async () => ({
    data: options.available ?? true,
    error: options.rpcError ?? null,
  }))
  const signUp = vi.fn(async () => {
    return (
      options.signUpResult ?? {
        data: { user: { identities: [{ id: 'identity' }] }, session: { access_token: 'token' } },
        error: null,
      }
    )
  })
  const signInWithPassword = vi.fn(async () => ({ data: {}, error: options.signInError ?? null }))
  const signOutMock = vi.fn(async () => ({ error: options.signOutError ?? null }))
  const resetPasswordForEmail = vi.fn(async () => ({ data: {}, error: options.resetError ?? null }))

  return {
    client: {
      rpc,
      auth: { signUp, signInWithPassword, signOut: signOutMock, resetPasswordForEmail },
    } as unknown as BloomSupabaseClient,
    rpc,
    signUp,
    signInWithPassword,
    signOutMock,
    resetPasswordForEmail,
  }
}

const input = {
  email: 'maya@example.com',
  password: 'quietforest',
  username: 'maya',
  displayName: 'Maya Chen',
}

describe('registerAccount', () => {
  it('rejects a taken username before creating an account', async () => {
    const { client, signUp } = createFakeClient({ available: false })

    await expect(registerAccount(client, input)).rejects.toMatchObject({
      code: 'username-taken',
      field: 'username',
    })
    expect(signUp).not.toHaveBeenCalled()
  })

  it('reports a signed-in registration when a session is returned', async () => {
    const { client, signUp } = createFakeClient()

    await expect(registerAccount(client, input)).resolves.toEqual({ status: 'signed-in' })
    expect(signUp).toHaveBeenCalledWith({
      email: input.email,
      password: input.password,
      options: {
        data: { username: input.username, display_name: input.displayName },
        emailRedirectTo: expect.stringContaining('/login'),
      },
    })
  })

  it('asks for email confirmation when no session is returned', async () => {
    const { client } = createFakeClient({
      signUpResult: {
        data: { user: { identities: [{ id: 'identity' }] }, session: null },
        error: null,
      },
    })

    await expect(registerAccount(client, input)).resolves.toEqual({
      status: 'confirmation-required',
    })
  })

  it('detects the obfuscated duplicate-email response', async () => {
    const { client } = createFakeClient({
      signUpResult: { data: { user: { identities: [] }, session: null }, error: null },
    })

    await expect(registerAccount(client, input)).rejects.toMatchObject({
      code: 'email-in-use',
      field: 'email',
    })
  })

  it('surfaces signup failures from Supabase', async () => {
    const { client } = createFakeClient({
      signUpResult: {
        data: { user: null, session: null },
        error: { message: 'Password should be at least 8 characters', code: 'weak_password' },
      },
    })

    await expect(registerAccount(client, input)).rejects.toBeInstanceOf(AuthError)
  })
})

describe('signIn', () => {
  it('resolves when Supabase accepts the credentials', async () => {
    const { client } = createFakeClient()
    await expect(signIn(client, { email: input.email, password: input.password })).resolves.toBeUndefined()
  })

  it('throws a mapped error for invalid credentials', async () => {
    const { client } = createFakeClient({
      signInError: { message: 'Invalid login credentials', code: 'invalid_credentials' },
    })

    await expect(signIn(client, { email: input.email, password: 'wrong' })).rejects.toMatchObject({
      code: 'invalid-credentials',
    })
  })
})

describe('signOut and password recovery', () => {
  it('signs out the local session only', async () => {
    const { client, signOutMock } = createFakeClient()

    await signOut(client)

    expect(signOutMock).toHaveBeenCalledWith({ scope: 'local' })
  })

  it('requests a password reset with the reset route as the redirect', async () => {
    const { client, resetPasswordForEmail } = createFakeClient()

    await requestPasswordReset(client, input.email)

    expect(resetPasswordForEmail).toHaveBeenCalledWith(input.email, {
      redirectTo: expect.stringContaining('/reset-password'),
    })
  })
})
