import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  clearPasswordRecovery,
  clearPasswordRecoveryComplete,
  clearRecoveryFragment,
  completedRecoverySessionId,
  hasCompletedPasswordRecovery,
  hasPasswordRecoveryMarker,
  isRecoveryRedirect,
  isRecoverySession,
  markPasswordRecovery,
  markPasswordRecoveryComplete,
  readRecoveryAccessToken,
  readRecoveryRedirect,
  sessionIdFromAccessToken,
} from '@/features/auth/lib/recovery'

const RECOVERY_HASH = '#access_token=token&expires_in=3600&refresh_token=refresh&type=recovery'
const ERROR_HASH = '#error=access_denied&error_code=otp_expired&error_description=Email+link'

function encodeSegment(value: unknown): string {
  return window
    .btoa(JSON.stringify(value))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

/** Builds an unsigned JWT: only the payload matters to the UI-flow check. */
function tokenWithPayload(payload: unknown): string {
  return `${encodeSegment({ alg: 'none', typ: 'JWT' })}.${encodeSegment(payload)}.signature`
}

describe('recovery marker', () => {
  beforeEach(() => {
    window.sessionStorage.clear()
    window.localStorage.clear()
    window.history.replaceState(null, '', '/')
  })

  it('records and clears the recovery marker', () => {
    expect(hasPasswordRecoveryMarker()).toBe(false)

    markPasswordRecovery()
    expect(hasPasswordRecoveryMarker()).toBe(true)

    clearPasswordRecovery()
    expect(hasPasswordRecoveryMarker()).toBe(false)
  })

  it('fails closed when storage refuses access', () => {
    vi.spyOn(window.sessionStorage, 'getItem').mockImplementation(() => {
      throw new Error('storage disabled')
    })
    vi.spyOn(window.sessionStorage, 'setItem').mockImplementation(() => {
      throw new Error('storage disabled')
    })

    expect(hasPasswordRecoveryMarker()).toBe(false)
    expect(() => markPasswordRecovery()).not.toThrow()
    expect(() => clearPasswordRecovery()).not.toThrow()

    vi.restoreAllMocks()
  })
})

function readOnlyStorage(real: Storage): Storage {
  return {
    get length() {
      return real.length
    },
    clear: () => real.clear(),
    getItem: (key: string) => real.getItem(key),
    key: (index: number) => real.key(index),
    removeItem: (key: string) => real.removeItem(key),
    setItem: () => {
      throw new Error('local storage is read only')
    },
  } as Storage
}

describe('recovery completion latch', () => {
  beforeEach(() => {
    window.sessionStorage.clear()
    clearPasswordRecoveryComplete()
  })

  afterEach(() => {
    // vi.restoreAllMocks does not reliably remove accessor spies from document.cookie.
    delete (document as { cookie?: unknown }).cookie
    vi.restoreAllMocks()
  })

  it('records the completed session id and clears it for the whole browser', () => {
    expect(hasCompletedPasswordRecovery()).toBe(false)
    expect(completedRecoverySessionId()).toBeNull()

    markPasswordRecoveryComplete('session-abc')

    expect(hasCompletedPasswordRecovery()).toBe(true)
    expect(completedRecoverySessionId()).toBe('session-abc')
    // localStorage is preferred so other tabs see the latch too.
    expect(window.localStorage.getItem('bloom.password-recovery-complete')).toBe('1:session-abc')

    clearPasswordRecoveryComplete()
    expect(hasCompletedPasswordRecovery()).toBe(false)
    expect(completedRecoverySessionId()).toBeNull()
    expect(document.cookie).not.toContain('bloom.password-recovery-complete')
  })

  it('records an identity-less latch when no session id is available', () => {
    markPasswordRecoveryComplete(null)

    expect(hasCompletedPasswordRecovery()).toBe(true)
    expect(completedRecoverySessionId()).toBeNull()
  })

  it('treats a legacy bare marker as a latch without identity', () => {
    window.localStorage.setItem('bloom.password-recovery-complete', '1')

    expect(hasCompletedPasswordRecovery()).toBe(true)
    expect(completedRecoverySessionId()).toBeNull()
  })

  it('treats an unrecognised latch value as a latch without identity', () => {
    window.localStorage.setItem('bloom.password-recovery-complete', 'yes')

    expect(hasCompletedPasswordRecovery()).toBe(true)
    expect(completedRecoverySessionId()).toBeNull()
  })

  it('falls back to a readable cookie when local storage is read only', () => {
    // jsdom forwards Storage methods through a proxy, so the storage itself is replaced.
    vi.spyOn(window, 'localStorage', 'get').mockReturnValue(readOnlyStorage(window.localStorage))

    expect(() => markPasswordRecoveryComplete('session-cookie')).not.toThrow()
    expect(window.localStorage.getItem('bloom.password-recovery-complete')).toBeNull()
    expect(document.cookie).toContain('bloom.password-recovery-complete=1:session-cookie')
    expect(hasCompletedPasswordRecovery()).toBe(true)
    expect(completedRecoverySessionId()).toBe('session-cookie')

    clearPasswordRecoveryComplete()

    expect(document.cookie).not.toContain('bloom.password-recovery-complete')
    expect(hasCompletedPasswordRecovery()).toBe(false)

    vi.restoreAllMocks()
  })

  it('keeps an existing local storage latch without writing', () => {
    window.localStorage.setItem('bloom.password-recovery-complete', '1:session-existing')
    vi.spyOn(window, 'localStorage', 'get').mockReturnValue(readOnlyStorage(window.localStorage))

    expect(() => markPasswordRecoveryComplete('session-existing')).not.toThrow()
    expect(hasCompletedPasswordRecovery()).toBe(true)
    expect(completedRecoverySessionId()).toBe('session-existing')

    vi.restoreAllMocks()
  })

  it('uses the cookie when local storage cannot be accessed at all', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('storage disabled')
    })

    expect(() => markPasswordRecoveryComplete('session-cookie')).not.toThrow()
    expect(document.cookie).toContain('bloom.password-recovery-complete=1:session-cookie')
    expect(hasCompletedPasswordRecovery()).toBe(true)
    expect(completedRecoverySessionId()).toBe('session-cookie')

    vi.restoreAllMocks()
  })

  it('does not trust a cookie write that cannot be read back', () => {
    vi.spyOn(window, 'localStorage', 'get').mockReturnValue(readOnlyStorage(window.localStorage))
    vi.spyOn(document, 'cookie', 'get').mockReturnValue('')
    vi.spyOn(document, 'cookie', 'set').mockImplementation(() => {})

    markPasswordRecoveryComplete('session-cookie')

    // A dropped write leaves the latch unset; only the tab-local fallback covers this.
    expect(hasCompletedPasswordRecovery()).toBe(false)

    vi.restoreAllMocks()
  })

  it('fails closed when neither shared source can be read', () => {
    const refuse = () => {
      throw new Error('storage disabled')
    }

    vi.spyOn(window, 'localStorage', 'get').mockImplementation(refuse)
    vi.spyOn(document, 'cookie', 'get').mockImplementation(refuse)
    vi.spyOn(document, 'cookie', 'set').mockImplementation(refuse)

    // The completion state cannot be established, so recovery must not be allowed.
    expect(hasCompletedPasswordRecovery()).toBe(true)
    expect(() => markPasswordRecoveryComplete('session-x')).not.toThrow()
    expect(() => clearPasswordRecoveryComplete()).not.toThrow()

    vi.restoreAllMocks()
  })

  it('fails closed when a cookie latch becomes unreadable after completion', () => {
    vi.spyOn(window, 'localStorage', 'get').mockReturnValue(readOnlyStorage(window.localStorage))

    markPasswordRecoveryComplete('session-cookie')
    expect(document.cookie).toContain('bloom.password-recovery-complete=1:session-cookie')
    expect(hasCompletedPasswordRecovery()).toBe(true)

    // Cookie access is lost while localStorage stays readable but empty.
    vi.spyOn(document, 'cookie', 'get').mockImplementation(() => {
      throw new Error('cookies disabled')
    })

    expect(hasCompletedPasswordRecovery()).toBe(true)
    expect(completedRecoverySessionId()).toBeNull()
    expect(() => clearPasswordRecoveryComplete()).not.toThrow()

    vi.restoreAllMocks()
  })

  it('fails closed when local storage is readable but the cookie cannot be read', () => {
    vi.spyOn(document, 'cookie', 'get').mockImplementation(() => {
      throw new Error('cookies disabled')
    })

    // localStorage is readable and empty, but completion may have gone to the cookie.
    expect(hasCompletedPasswordRecovery()).toBe(true)
    expect(completedRecoverySessionId()).toBeNull()

    vi.restoreAllMocks()
  })

  it('persists completion in local storage without relying on cookie access', () => {
    vi.spyOn(document, 'cookie', 'get').mockImplementation(() => {
      throw new Error('cookies disabled')
    })

    markPasswordRecoveryComplete('session-local')

    expect(window.localStorage.getItem('bloom.password-recovery-complete')).toBe('1:session-local')
    expect(hasCompletedPasswordRecovery()).toBe(true)
    expect(completedRecoverySessionId()).toBe('session-local')

    vi.restoreAllMocks()
  })

  it('does not treat a session storage latch as cross-tab completion', () => {
    window.sessionStorage.setItem('bloom.password-recovery-complete', '1:session-x')

    expect(hasCompletedPasswordRecovery()).toBe(false)
    expect(completedRecoverySessionId()).toBeNull()
  })

  it('reads the session id only from token claims', () => {
    expect(
      sessionIdFromAccessToken(
        tokenWithPayload({ amr: [{ method: 'otp' }], session_id: 'session-1' }),
      ),
    ).toBe('session-1')
    expect(sessionIdFromAccessToken(tokenWithPayload({ amr: [{ method: 'otp' }] }))).toBeNull()
    expect(sessionIdFromAccessToken(tokenWithPayload({ session_id: 42 }))).toBeNull()
    expect(sessionIdFromAccessToken(tokenWithPayload({ session_id: '' }))).toBeNull()
    expect(sessionIdFromAccessToken('forged')).toBeNull()
    expect(sessionIdFromAccessToken(null)).toBeNull()
  })
})

describe('readRecoveryAccessToken', () => {
  it('returns the token from a recovery landing fragment', () => {
    expect(readRecoveryAccessToken(`http://localhost:5174/reset-password${RECOVERY_HASH}`)).toBe(
      'token',
    )
  })

  it('ignores rejection frames and fragments without a token', () => {
    expect(readRecoveryAccessToken(`http://localhost:5174/reset-password${ERROR_HASH}`)).toBeNull()
    expect(readRecoveryAccessToken('http://localhost:5174/reset-password#type=recovery')).toBeNull()
    expect(readRecoveryAccessToken('http://localhost:5174/login')).toBeNull()
    expect(readRecoveryAccessToken('not a url')).toBeNull()
  })
})

describe('readRecoveryRedirect', () => {
  it('recognizes a recovery fragment with a session', () => {
    expect(readRecoveryRedirect(`http://localhost:5174/reset-password${RECOVERY_HASH}`)).toEqual({
      kind: 'recovery',
    })
  })

  it('recognizes a rejected link and keeps its reason', () => {
    expect(readRecoveryRedirect(`http://localhost:5174/reset-password${ERROR_HASH}`)).toEqual({
      kind: 'error',
      code: 'otp_expired',
    })
  })

  it('ignores fragments that are not about recovery', () => {
    expect(readRecoveryRedirect('http://localhost:5174/login')).toEqual({ kind: 'none' })
    expect(readRecoveryRedirect('http://localhost:5174/login#section')).toEqual({ kind: 'none' })
    expect(readRecoveryRedirect('not a url')).toEqual({ kind: 'none' })
  })

  it('does not treat recovery parameters without a token as a session', () => {
    expect(readRecoveryRedirect('http://localhost/reset-password#type=recovery')).toEqual({
      kind: 'none',
    })
  })

  it('detects a recovery redirect from the current location', () => {
    expect(isRecoveryRedirect(`http://localhost/reset-password${RECOVERY_HASH}`)).toBe(true)
    expect(isRecoveryRedirect(`http://localhost/reset-password${ERROR_HASH}`)).toBe(false)
  })

  it('removes a rejected fragment while keeping the path', () => {
    window.history.replaceState(null, '', `/reset-password?from=email${ERROR_HASH}`)

    clearRecoveryFragment()

    expect(window.location.hash).toBe('')
    expect(`${window.location.pathname}${window.location.search}`).toBe(
      '/reset-password?from=email',
    )
  })
})

describe('isRecoverySession', () => {
  it('accepts a session that came from an emailed link', () => {
    expect(
      isRecoverySession({
        access_token: tokenWithPayload({
          amr: [{ method: 'otp', timestamp: 1796967213 }],
          role: 'authenticated',
        }),
      }),
    ).toBe(true)
  })

  it('rejects a password sign-in', () => {
    expect(
      isRecoverySession({
        access_token: tokenWithPayload({ amr: [{ method: 'password', timestamp: 1 }] }),
      }),
    ).toBe(false)
  })

  it('rejects missing tokens and sessions', () => {
    expect(isRecoverySession(null)).toBe(false)
    expect(isRecoverySession(undefined)).toBe(false)
    expect(isRecoverySession({})).toBe(false)
    expect(isRecoverySession({ access_token: null })).toBe(false)
    expect(isRecoverySession({ access_token: '' })).toBe(false)
  })

  it('rejects malformed tokens', () => {
    expect(isRecoverySession({ access_token: 'forged' })).toBe(false)
    expect(isRecoverySession({ access_token: 'a.b' })).toBe(false)
    expect(isRecoverySession({ access_token: 'a.%%%.c' })).toBe(false)
    expect(
      isRecoverySession({
        access_token: `${encodeSegment({ alg: 'none' })}.bm90LWpzb24.signature`,
      }),
    ).toBe(false)
  })

  it('rejects payloads without a usable amr claim', () => {
    expect(isRecoverySession({ access_token: tokenWithPayload({}) })).toBe(false)
    expect(isRecoverySession({ access_token: tokenWithPayload({ amr: 'otp' }) })).toBe(false)
    expect(isRecoverySession({ access_token: tokenWithPayload({ amr: [] }) })).toBe(false)
    expect(isRecoverySession({ access_token: tokenWithPayload({ amr: [null] }) })).toBe(false)
    expect(isRecoverySession({ access_token: tokenWithPayload({ amr: ['otp'] }) })).toBe(false)
    expect(
      isRecoverySession({ access_token: tokenWithPayload({ amr: [{ method: 'otp-ish' }] }) }),
    ).toBe(false)
    expect(isRecoverySession({ access_token: tokenWithPayload('just a string') })).toBe(false)
  })

  it('accepts recovery evidence alongside other factors', () => {
    expect(
      isRecoverySession({
        access_token: tokenWithPayload({
          amr: [
            { method: 'password', timestamp: 1 },
            { method: 'otp', timestamp: 2 },
          ],
        }),
      }),
    ).toBe(true)
  })
})
