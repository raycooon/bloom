const RECOVERY_KEY = 'bloom.password-recovery'

/**
 * Password recovery links create a normal authenticated session. This marker lets the
 * reset screen tell a recovery session apart from an ordinary signed-in session, so a
 * password cannot be changed from a borrowed unlocked browser without the emailed
 * link. Storage failures (private mode, disabled storage) fail closed.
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
