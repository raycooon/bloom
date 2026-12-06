import { describe, expect, it } from 'vitest'

import { isSecretKey, readSupabaseEnvironment } from '@/lib/env'

const URL = 'https://example-project.supabase.co'
const PUBLISHABLE = 'sb_publishable_public_example_key'

/** Builds an unsigned JWT-shaped string with the given payload for key checks. */
function fakeJwt(payload: Record<string, unknown>): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`
}

describe('readSupabaseEnvironment', () => {
  it('accepts a project URL and publishable key', () => {
    const result = readSupabaseEnvironment({
      VITE_SUPABASE_URL: URL,
      VITE_SUPABASE_PUBLISHABLE_KEY: PUBLISHABLE,
    })

    expect(result).toEqual({
      ok: true,
      config: {
        url: URL,
        publishableKey: PUBLISHABLE,
        keyVariable: 'VITE_SUPABASE_PUBLISHABLE_KEY',
      },
    })
  })

  it('accepts the legacy anon key variable when the publishable key is absent', () => {
    const result = readSupabaseEnvironment({
      VITE_SUPABASE_URL: URL,
      VITE_SUPABASE_ANON_KEY: 'legacy-anon-key',
    })

    expect(result.ok).toBe(true)
    if (result.ok) expect(result.config.keyVariable).toBe('VITE_SUPABASE_ANON_KEY')
  })

  it('normalizes a trailing slash on the project URL', () => {
    const result = readSupabaseEnvironment({
      VITE_SUPABASE_URL: `${URL}/`,
      VITE_SUPABASE_PUBLISHABLE_KEY: PUBLISHABLE,
    })

    expect(result.ok).toBe(true)
    if (result.ok) expect(result.config.url).toBe(URL)
  })

  it('reports both missing values without throwing', () => {
    const result = readSupabaseEnvironment({})

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.issues.map((issue) => issue.variable)).toEqual([
        'VITE_SUPABASE_URL',
        'VITE_SUPABASE_PUBLISHABLE_KEY',
      ])
    }
  })

  it('rejects a malformed project URL', () => {
    const result = readSupabaseEnvironment({
      VITE_SUPABASE_URL: 'not-a-url',
      VITE_SUPABASE_PUBLISHABLE_KEY: PUBLISHABLE,
    })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.issues[0]?.variable).toBe('VITE_SUPABASE_URL')
  })

  it('rejects a non-http protocol', () => {
    const result = readSupabaseEnvironment({
      VITE_SUPABASE_URL: 'ftp://example.com',
      VITE_SUPABASE_PUBLISHABLE_KEY: PUBLISHABLE,
    })

    expect(result.ok).toBe(false)
  })

  it('rejects a new-style secret key', () => {
    const result = readSupabaseEnvironment({
      VITE_SUPABASE_URL: URL,
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_example_key',
    })

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.issues[0]?.message).toMatch(/secret or service-role key/i)
    }
  })

  it('rejects a legacy service-role JWT in the public key slot', () => {
    const result = readSupabaseEnvironment({
      VITE_SUPABASE_URL: URL,
      VITE_SUPABASE_ANON_KEY: fakeJwt({ role: 'service_role' }),
    })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.issues[0]?.variable).toBe('VITE_SUPABASE_ANON_KEY')
  })

  it('accepts a legacy anon JWT', () => {
    const result = readSupabaseEnvironment({
      VITE_SUPABASE_URL: URL,
      VITE_SUPABASE_ANON_KEY: fakeJwt({ role: 'anon' }),
    })

    expect(result.ok).toBe(true)
  })
})

describe('isSecretKey', () => {
  it('is false for an ordinary publishable key', () => {
    expect(isSecretKey(PUBLISHABLE)).toBe(false)
    expect(isSecretKey('not-a-jwt')).toBe(false)
  })

  it('is true for a service-role JWT and a secret-prefixed key', () => {
    expect(isSecretKey(fakeJwt({ role: 'service_role' }))).toBe(true)
    expect(isSecretKey('sb_secret_abc')).toBe(true)
  })
})
