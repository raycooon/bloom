const RECOVERY_KEY = 'bloom.password-recovery'
const RECOVERY_COMPLETE_KEY = 'bloom.password-recovery-complete'

export type RecoveryRedirect =
  { kind: 'recovery' } | { kind: 'error'; code: string } | { kind: 'none' }

/**
 * Password recovery links create a normal authenticated session. This marker lets the
 * reset screen tell a recovery session apart from an ordinary signed-in session, so a
 * password cannot be changed from a borrowed unlocked browser without the emailed
 * link. It is a UI-flow indicator only: Supabase still validates the session itself on
 * every password update. Storage failures (private mode, disabled storage) fail closed.
 */
export function markPasswordRecovery(): void {
  try {
    window.sessionStorage.setItem(RECOVERY_KEY, '1')
  } catch {
    // The in-memory flag in AuthProvider still covers this tab.
  }
}

export function clearPasswordRecovery(): void {
  try {
    window.sessionStorage.removeItem(RECOVERY_KEY)
  } catch {
    // Nothing to clear if storage is unavailable.
  }
}

export function hasPasswordRecoveryMarker(): boolean {
  try {
    return window.sessionStorage.getItem(RECOVERY_KEY) === '1'
  } catch {
    return false
  }
}

interface CompletionLatch {
  completed: boolean
  sessionId: string | null
}

interface CompletionRead extends CompletionLatch {
  /**
   * True when the absence of a completion latch has been established. False when the
   * source refused access, so its absence proves nothing either way.
   */
  readable: boolean
}

/** `1:<session_id>` is current; a bare `1` is an older latch with no identity. */
function parseCompletionLatch(value: string | null): CompletionLatch | null {
  if (value === null) return null
  if (value === '1') return { completed: true, sessionId: null }

  if (value.startsWith('1:')) {
    const sessionId = value.slice(2).trim()
    return { completed: true, sessionId: sessionId || null }
  }

  // Anything unrecognised is treated as a latch without identity, which fails closed.
  return { completed: true, sessionId: null }
}

function readCompletionCookie(): CompletionRead {
  if (typeof document === 'undefined') {
    return { completed: false, sessionId: null, readable: false }
  }

  try {
    const entries = document.cookie ? document.cookie.split(';') : []

    for (const entry of entries) {
      const separator = entry.indexOf('=')
      if (separator === -1) continue
      if (entry.slice(0, separator).trim() !== RECOVERY_COMPLETE_KEY) continue

      const latch = parseCompletionLatch(entry.slice(separator + 1).trim())
      return {
        completed: latch?.completed ?? false,
        sessionId: latch?.sessionId ?? null,
        readable: true,
      }
    }

    return { completed: false, sessionId: null, readable: true }
  } catch {
    return { completed: false, sessionId: null, readable: false }
  }
}

/** `Secure` only over HTTPS, so the cookie also works on localhost over plain HTTP. */
function completionCookieSuffix(): string {
  const secure =
    typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : ''

  return `; path=/; SameSite=Lax${secure}`
}

/** The marker is written and read back, so a silently ignored write cannot count. */
function writeCompletionCookie(value: string): boolean {
  if (typeof document === 'undefined') return false

  try {
    document.cookie = `${RECOVERY_COMPLETE_KEY}=${value}${completionCookieSuffix()}`
    const read = readCompletionCookie()
    return read.readable && read.completed && `1:${read.sessionId ?? ''}` === value
  } catch {
    return false
  }
}

function clearCompletionCookie(): void {
  if (typeof document === 'undefined') return

  try {
    document.cookie = `${RECOVERY_COMPLETE_KEY}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT${completionCookieSuffix()}`
  } catch {
    // Nothing to clear if cookies are unavailable.
  }
}

function writeLocalCompletion(value: string): boolean {
  if (typeof window === 'undefined') return false

  try {
    if (window.localStorage.getItem(RECOVERY_COMPLETE_KEY) === value) return true

    window.localStorage.setItem(RECOVERY_COMPLETE_KEY, value)
    return window.localStorage.getItem(RECOVERY_COMPLETE_KEY) === value
  } catch {
    return false
  }
}

/** The session identity from a token, used only to tell a new link from a replay. */
export function sessionIdFromAccessToken(accessToken: string | null | undefined): string | null {
  if (!accessToken) return null

  const claims = tokenClaims(accessToken)
  const sessionId = claims?.session_id

  return typeof sessionId === 'string' && sessionId.length > 0 && sessionId.length <= 128
    ? sessionId
    : null
}

/**
 * Latches a finished recovery so the session it left behind (which keeps its `otp` AMR)
 * can never open the reset screen again in any tab. The value pairs the marker with the
 * completed session's `session_id`, so a replayed recovery URL (same session) is not
 * mistaken for a new link. It never contains access tokens, refresh tokens or passwords.
 *
 * localStorage is preferred; when it cannot persist (blocked or read-only), a same-origin
 * cookie carries the same value so independently opened tabs agree. If both shared
 * mechanisms fail, AuthProvider keeps an in-memory latch for this tab only, which is
 * documented as NOT cross-tab protection.
 */
export function markPasswordRecoveryComplete(sessionId: string | null): void {
  const value = `1:${sessionId ?? ''}`

  if (writeLocalCompletion(value)) return

  writeCompletionCookie(value)
}

/** Only a new emailed link, sign-out or an ordinary sign-in may reopen recovery. */
export function clearPasswordRecoveryComplete(): void {
  try {
    window.localStorage.removeItem(RECOVERY_COMPLETE_KEY)
  } catch {
    // Nothing to clear if storage refuses access.
  }

  clearCompletionCookie()
}

function readCompletionState(): CompletionRead {
  let local: CompletionLatch | null = null

  if (typeof window !== 'undefined') {
    try {
      local = parseCompletionLatch(window.localStorage.getItem(RECOVERY_COMPLETE_KEY))
    } catch {
      // Unreadable storage establishes nothing on its own.
    }
  }

  if (local) return { ...local, readable: true }

  const cookie = readCompletionCookie()
  if (cookie.completed) return cookie

  // localStorage may be readable but read-only, so its absence alone cannot prove that
  // completion was never recorded in the cookie. Only a readable cookie establishes it.
  return { completed: false, sessionId: null, readable: cookie.readable }
}

/**
 * True while a completed recovery stays latched. localStorage and the cookie are both
 * shared browser state; sessionStorage deliberately does not count, because a tab
 * opened independently has its own. When no shared source can be read, the completion
 * state cannot be established and recovery is refused rather than allowed.
 */
export function hasCompletedPasswordRecovery(): boolean {
  const state = readCompletionState()

  return state.completed || !state.readable
}

/**
 * The session that completed the recovery, when the latch recorded one. Null for a
 * legacy or identity-less latch, which callers must treat as "cannot prove a new link".
 */
export function completedRecoverySessionId(): string | null {
  return readCompletionState().sessionId
}

function hashParams(href: string): URLSearchParams | null {
  try {
    const { hash } = new URL(href)
    return hash ? new URLSearchParams(hash.slice(1)) : null
  } catch {
    return null
  }
}

/**
 * Reads the fragment auth-js leaves behind. Supabase appends `type=recovery` with the
 * tokens on success, and `error`/`error_code` (for example `otp_expired`) when the
 * link was already used, has expired or is malformed.
 */
export function readRecoveryRedirect(href: string): RecoveryRedirect {
  const params = hashParams(href)
  if (!params) return { kind: 'none' }

  if (params.get('type') === 'recovery' && params.get('access_token')) {
    return { kind: 'recovery' }
  }

  const code = params.get('error_code')
  if (params.get('error') || code || params.get('error_description')) {
    return { kind: 'error', code: code ?? 'unspecified' }
  }

  return { kind: 'none' }
}

/**
 * auth-js saves the session and only then announces PASSWORD_RECOVERY from a timeout,
 * so the first render can already be `authenticated` while the context flag is still
 * false. Reading the fragment synchronously closes that window before route guards run.
 */
export function isRecoveryRedirect(
  href: string = typeof window === 'undefined' ? '' : window.location.href,
): boolean {
  return readRecoveryRedirect(href).kind === 'recovery'
}

/**
 * The access token from a recovery landing fragment, captured synchronously at mount
 * and held in memory only. Reconciliation requires it to equal the restored session's
 * token, so a hand-written fragment cannot borrow an existing `otp` session.
 */
export function readRecoveryAccessToken(
  href: string = typeof window === 'undefined' ? '' : window.location.href,
): string | null {
  const params = hashParams(href)
  if (!params || params.get('type') !== 'recovery') return null

  return params.get('access_token') || null
}

function decodeBase64Url(segment: string): string | null {
  try {
    const base64 = segment.replace(/-/g, '+').replace(/_/g, '/')
    const remainder = base64.length % 4
    const padded = remainder === 0 ? base64 : `${base64}${'='.repeat(4 - remainder)}`
    const binary = atob(padded)
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
    return new TextDecoder().decode(bytes)
  } catch {
    return null
  }
}

function tokenClaims(accessToken: string): Record<string, unknown> | null {
  const payload = accessToken.split('.')[1]
  if (!payload) return null

  const json = decodeBase64Url(payload)
  if (!json) return null

  try {
    const claims: unknown = JSON.parse(json)
    return claims && typeof claims === 'object' ? (claims as Record<string, unknown>) : null
  } catch {
    return null
  }
}

/**
 * True when the access token records an emailed-link (`otp`) authentication, which is
 * what GoTrue issues after a recovery link. This is what makes a session a genuine
 * recovery session: the fragment and the sessionStorage marker only say a tab arrived
 * from a link and can be forged, so they seed the check but never satisfy it alone.
 *
 * This is a client-side UI-flow safeguard, not cryptographic verification: the payload
 * is decoded, not signature-checked, and it never replaces Supabase validating the
 * session on every password update. An account still needs a live session to reach the
 * form either way. Email confirmations also produce an `otp` entry once confirmations
 * are enabled, so a confirmed account's session is treated the same as a recovery one
 * whenever its tab carries a recovery marker or landing fragment.
 *
 * Everything unrecognised (no token, malformed JWT, missing or odd claims, a password
 * AMR) fails closed.
 */
export function isRecoverySession(
  session: { access_token?: string | null } | null | undefined,
): boolean {
  const accessToken = session?.access_token
  if (!accessToken) return false

  const claims = tokenClaims(accessToken)
  const amr: unknown = claims?.amr
  if (!Array.isArray(amr)) return false

  return amr.some(
    (entry) =>
      entry !== null &&
      typeof entry === 'object' &&
      (entry as { method?: unknown }).method === 'otp',
  )
}

/** Drops a rejected link's fragment so a refresh shows the clean expired state. */
export function clearRecoveryFragment(): void {
  if (typeof window === 'undefined') return
  if (!window.location.hash) return

  const { pathname, search } = window.location
  window.history.replaceState(window.history.state, '', `${pathname}${search}`)
}
