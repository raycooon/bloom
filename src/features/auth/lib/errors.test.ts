import { describe, expect, it } from 'vitest'

import { describeAuthError } from '@/features/auth/lib/errors'

describe('describeAuthError', () => {
  it('recognizes a network failure', () => {
    const error = describeAuthError({ name: 'AuthRetryableFetchError', status: 0 })

    expect(error.code).toBe('network')
    expect(error.message).toMatch(/could not reach/i)
  })

  it('recognizes a thrown fetch error', () => {
    expect(describeAuthError(new TypeError('Failed to fetch')).code).toBe('network')
  })

  it('maps invalid credentials', () => {
    const error = describeAuthError({
      code: 'invalid_credentials',
      message: 'Invalid login credentials',
    })

    expect(error.code).toBe('invalid-credentials')
    expect(error.field).toBeUndefined()
  })

  it('maps an existing email to the email field', () => {
    const error = describeAuthError({
      code: 'user_already_exists',
      message: 'User already registered',
    })

    expect(error.code).toBe('email-in-use')
    expect(error.field).toBe('email')
  })

  it('maps a username unique violation to the username field', () => {
    const error = describeAuthError({
      code: '23505',
      message: 'duplicate key value violates unique constraint "profiles_username_unique"',
    })

    expect(error.code).toBe('username-taken')
    expect(error.field).toBe('username')
  })

  it('maps the generic signup trigger failure to a username hint', () => {
    const error = describeAuthError({
      code: 'unexpected_failure',
      message: 'Database error saving new user',
    })

    expect(error.code).toBe('username-taken')
    expect(error.field).toBe('username')
  })

  it('keeps a 500 trigger failure on the username field instead of calling it a connection problem', () => {
    const error = describeAuthError({
      name: 'AuthRetryableFetchError',
      status: 500,
      message: 'Database error saving new user',
    })

    expect(error.code).toBe('username-taken')
    expect(error.field).toBe('username')
    expect(error.message).not.toMatch(/could not reach/i)
  })

  it('maps the signup trigger validation message', () => {
    const error = describeAuthError({
      message: 'Username must be 3-20 characters using letters, numbers and underscores.',
    })

    expect(error.code).toBe('username-invalid')
    expect(error.field).toBe('username')
  })

  it('maps weak and reused passwords', () => {
    expect(
      describeAuthError({ code: 'weak_password', message: 'Password is too weak' }).field,
    ).toBe('password')
    expect(describeAuthError({ code: 'same_password' }).code).toBe('weak-password')
  })

  it('maps an unconfirmed email', () => {
    expect(describeAuthError({ code: 'email_not_confirmed' }).code).toBe('email-not-confirmed')
  })

  it('maps rate limits', () => {
    expect(describeAuthError({ code: 'over_email_send_rate_limit' }).code).toBe('rate-limited')
  })

  it('maps an expired recovery session', () => {
    expect(describeAuthError({ code: 'session_not_found' }).code).toBe('session-expired')
    expect(describeAuthError({ code: 'otp_expired' }).code).toBe('session-expired')
  })

  it('maps a missing recovery session before the request reaches Supabase', () => {
    const error = describeAuthError({
      name: 'AuthSessionMissingError',
      message: 'Auth session missing!',
    })

    expect(error.code).toBe('session-expired')
    expect(error.message).toMatch(/request a new password reset email/i)
  })

  it('falls back to a generic message without leaking details', () => {
    const error = describeAuthError({ message: 'Internal database details' })

    expect(error.code).toBe('unknown')
    expect(error.message).not.toMatch(/database/i)
  })
})
