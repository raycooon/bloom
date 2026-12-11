import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Session } from '@supabase/supabase-js'

import { AuthProvider } from '@/features/auth/components/AuthProvider'
import { useAuth } from '@/features/auth/context/auth-context'
import { AuthError } from '@/features/auth/lib/errors'
import type { BloomSupabaseClient } from '@/lib/supabase/client'

type AuthCallback = (event: string, session: Session | null) => void

const signedInSession = {
  access_token: 'access-token',
  refresh_token: 'refresh-token',
  user: { id: 'user-1', email: 'maya@example.com' },
} as unknown as Session

/** Builds an unsigned JWT recording the AMR method and GoTrue session id. */
function tokenWith(amrMethod: string, sessionId: string | null = `session-${amrMethod}`): string {
  const encode = (value: unknown) =>
    window.btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

  const payload: Record<string, unknown> = { amr: [{ method: amrMethod, timestamp: 1 }] }
  if (sessionId !== null) payload.session_id = sessionId

  return `${encode({ alg: 'none', typ: 'JWT' })}.${encode(payload)}.signature`
}

const passwordSession = {
  ...signedInSession,
  access_token: tokenWith('password'),
} as Session
const recoverySession = { ...signedInSession, access_token: tokenWith('otp') } as Session
const newRecoverySession = {
  ...signedInSession,
  access_token: tokenWith('otp', 'session-new-recovery'),
} as Session
const identityLessRecoverySession = {
  ...signedInSession,
  access_token: tokenWith('otp', null),
} as Session

function createFakeAuthClient(
  initialSession: Session | null,
  options: { signOutError?: Error } = {},
) {
  let callback: AuthCallback | null = null
  const unsubscribe = vi.fn()

  const onAuthStateChange = vi.fn((nextCallback: AuthCallback) => {
    callback = nextCallback
    return { data: { subscription: { unsubscribe } } }
  })

  const getSession = vi.fn(async () => ({ data: { session: initialSession }, error: null }))
  const signOut = vi.fn(async () => {
    if (options.signOutError) throw options.signOutError
    return { error: null }
  })

  const client = {
    auth: { onAuthStateChange, getSession, signOut },
  } as unknown as BloomSupabaseClient

  return {
    client,
    emit: (event: string, session: Session | null) => {
      act(() => callback?.(event, session))
    },
    unsubscribe,
    onAuthStateChange,
    getSession,
    signOut,
  }
}

function Probe() {
  const { status, user, isPasswordRecovery, signOut, signOutWarning, completePasswordRecovery } =
    useAuth()

  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="user">{user?.id ?? 'none'}</span>
      <span data-testid="recovery">{String(isPasswordRecovery)}</span>
      <span data-testid="signout-warning">{signOutWarning ?? 'none'}</span>
      <button type="button" onClick={() => void signOut()}>
        Sign out
      </button>
      <button type="button" onClick={completePasswordRecovery}>
        Finish recovery
      </button>
    </div>
  )
}

describe('AuthProvider', () => {
  beforeEach(() => {
    window.sessionStorage.clear()
    window.localStorage.clear()
    window.history.replaceState(null, '', '/')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows a loading state until the stored session is restored', async () => {
    const { client } = createFakeAuthClient(signedInSession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    expect(screen.getByTestId('status')).toHaveTextContent('loading')
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    expect(screen.getByTestId('user')).toHaveTextContent('user-1')
  })

  it('settles on unauthenticated when there is no session', async () => {
    const { client } = createFakeAuthClient(null)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated'))
  })

  it('unsubscribes from auth changes on unmount', async () => {
    const { client, unsubscribe } = createFakeAuthClient(null)
    const { unmount } = render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated'))
    unmount()
    expect(unsubscribe).toHaveBeenCalled()
  })

  it('tracks password recovery sessions and clears them on sign-out', async () => {
    const { client, emit } = createFakeAuthClient(recoverySession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))

    emit('PASSWORD_RECOVERY', recoverySession)
    expect(screen.getByTestId('recovery')).toHaveTextContent('true')
    expect(window.sessionStorage.getItem('bloom.password-recovery')).toBe('1')

    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(client.auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
    expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated')
    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
    expect(window.sessionStorage.getItem('bloom.password-recovery')).toBeNull()
  })

  it('clears recovery state and marks the session ended even when revoking fails', async () => {
    window.localStorage.setItem('bloom.password-recovery-complete', '1:session-otp')
    window.sessionStorage.setItem('bloom.password-recovery', '1')
    const { client } = createFakeAuthClient(signedInSession, {
      signOutError: new AuthError('network', 'Failed to fetch'),
    })

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated')
    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
    expect(screen.getByTestId('signout-warning')).toHaveTextContent(
      'You are signed out on this device, but we could not reach Bloom’s server to end the session remotely.',
    )
    expect(window.localStorage.getItem('bloom.password-recovery-complete')).toBeNull()
    expect(window.sessionStorage.getItem('bloom.password-recovery')).toBeNull()
  })

  it('clears the remote sign-out warning on the next sign-in', async () => {
    const { client, emit } = createFakeAuthClient(signedInSession, {
      signOutError: new AuthError('unknown', 'Unexpected failure'),
    })

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(screen.getByTestId('signout-warning')).not.toHaveTextContent('none')

    emit('SIGNED_IN', passwordSession)

    expect(screen.getByTestId('signout-warning')).toHaveTextContent('none')
    expect(screen.getByTestId('status')).toHaveTextContent('authenticated')
  })

  it('settles to signed out when a bfcache restore has no stored session', async () => {
    const { client, getSession } = createFakeAuthClient(passwordSession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))

    getSession.mockResolvedValue({ data: { session: null }, error: null })
    const restored = new Event('pageshow') as PageTransitionEvent
    Object.defineProperty(restored, 'persisted', { value: true })

    act(() => {
      window.dispatchEvent(restored)
    })

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated'))
    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
  })

  it('leaves the current session alone on a normal page show', async () => {
    const { client, getSession } = createFakeAuthClient(passwordSession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    expect(getSession).toHaveBeenCalledTimes(1)

    act(() => {
      window.dispatchEvent(new Event('pageshow'))
    })

    expect(getSession).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('status')).toHaveTextContent('authenticated')
  })

  it('marks a recovery session synchronously from the URL fragment', () => {
    window.history.replaceState(
      null,
      '',
      '/reset-password#access_token=token&refresh_token=refresh&type=recovery',
    )
    const { client } = createFakeAuthClient(null)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    // No waiting: the first render already knows, which is what closes the race with
    // auth-js announcing PASSWORD_RECOVERY after saving the session.
    expect(screen.getByTestId('recovery')).toHaveTextContent('true')
  })

  it('does not treat a rejected link fragment as a recovery session', () => {
    window.history.replaceState(
      null,
      '',
      '/reset-password#error=access_denied&error_code=otp_expired',
    )
    const { client } = createFakeAuthClient(null)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
  })

  it('rejects a forged recovery fragment on an ordinary signed-in session', async () => {
    window.history.replaceState(
      null,
      '',
      '/reset-password#access_token=forged&refresh_token=fake&type=recovery',
    )
    const { client } = createFakeAuthClient(passwordSession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    // The fragment seeds the flag so a genuine token is never missed, but the restored
    // password session is not a recovery session and must switch it straight off.
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    await waitFor(() => expect(screen.getByTestId('recovery')).toHaveTextContent('false'))
    expect(window.sessionStorage.getItem('bloom.password-recovery')).toBeNull()
  })

  it('rejects a forged fragment that does not match the recovery session token', async () => {
    // The restored session is a real one from an emailed link, so only the AMR is not
    // enough: the fragment has to be the token that created this exact session.
    window.history.replaceState(
      null,
      '',
      '/reset-password#access_token=forged&refresh_token=fake&type=recovery',
    )
    const { client } = createFakeAuthClient(recoverySession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    await waitFor(() => expect(screen.getByTestId('recovery')).toHaveTextContent('false'))
    expect(window.sessionStorage.getItem('bloom.password-recovery')).toBeNull()
  })

  it('accepts a genuine recovery fragment whose token matches the session', async () => {
    window.history.replaceState(
      null,
      '',
      `/reset-password#access_token=${recoverySession.access_token}&refresh_token=refresh&type=recovery`,
    )
    const { client } = createFakeAuthClient(recoverySession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    expect(screen.getByTestId('recovery')).toHaveTextContent('true')
    expect(window.sessionStorage.getItem('bloom.password-recovery')).toBe('1')
  })

  it('cannot re-arm a completed recovery from a forged fragment in the same tab', async () => {
    window.sessionStorage.setItem('bloom.password-recovery', '1')
    const first = createFakeAuthClient(recoverySession)
    const { unmount } = render(
      <AuthProvider client={first.client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('recovery')).toHaveTextContent('true'))
    await userEvent.click(screen.getByRole('button', { name: 'Finish recovery' }))
    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
    expect(window.localStorage.getItem('bloom.password-recovery-complete')).toBe('1:session-otp')

    // A reload of the attack URL is a new provider mount, which is exactly what the
    // per-mount URL seed would otherwise re-arm.
    unmount()
    window.history.replaceState(
      null,
      '',
      '/reset-password#access_token=forged&refresh_token=fake&type=recovery',
    )
    const second = createFakeAuthClient(recoverySession)
    render(
      <AuthProvider client={second.client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
  })

  it('blocks even the original recovery fragment once recovery is completed', async () => {
    window.localStorage.setItem('bloom.password-recovery-complete', '1:session-otp')
    window.history.replaceState(
      null,
      '',
      `/reset-password#access_token=${recoverySession.access_token}&refresh_token=refresh&type=recovery`,
    )
    const { client } = createFakeAuthClient(recoverySession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
  })

  it('keeps the current tab latched when no shared storage can hold completion', async () => {
    // localStorage is readable but read-only, and the cookie write is dropped, so the
    // shared latch cannot be established and only the in-memory latch remains.
    const real = window.localStorage
    vi.spyOn(window, 'localStorage', 'get').mockReturnValue({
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
    } as Storage)
    vi.spyOn(document, 'cookie', 'get').mockReturnValue('')
    vi.spyOn(document, 'cookie', 'set').mockImplementation(() => {})

    window.sessionStorage.setItem('bloom.password-recovery', '1')
    const { client, emit } = createFakeAuthClient(recoverySession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('recovery')).toHaveTextContent('true'))
    await userEvent.click(screen.getByRole('button', { name: 'Finish recovery' }))

    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
    expect(window.localStorage.getItem('bloom.password-recovery-complete')).toBeNull()

    // A stale marker and a token refresh in this tab must not reopen recovery either.
    window.sessionStorage.setItem('bloom.password-recovery', '1')
    emit('TOKEN_REFRESHED', recoverySession)

    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
  })

  it('lets a different recovery session reopen recovery after completion', async () => {
    window.sessionStorage.setItem('bloom.password-recovery', '1')
    const { client, emit } = createFakeAuthClient(recoverySession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('recovery')).toHaveTextContent('true'))
    await userEvent.click(screen.getByRole('button', { name: 'Finish recovery' }))
    expect(window.localStorage.getItem('bloom.password-recovery-complete')).toBe('1:session-otp')

    emit('PASSWORD_RECOVERY', newRecoverySession)

    expect(screen.getByTestId('recovery')).toHaveTextContent('true')
    expect(window.localStorage.getItem('bloom.password-recovery-complete')).toBeNull()
  })

  it('keeps the latch when the completed recovery session is replayed', async () => {
    window.sessionStorage.setItem('bloom.password-recovery', '1')
    const { client, emit } = createFakeAuthClient(recoverySession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('recovery')).toHaveTextContent('true'))
    await userEvent.click(screen.getByRole('button', { name: 'Finish recovery' }))

    // Replaying the same recovery URL delivers the same GoTrue session id.
    emit('PASSWORD_RECOVERY', recoverySession)

    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
    expect(window.localStorage.getItem('bloom.password-recovery-complete')).toBe('1:session-otp')
    expect(window.sessionStorage.getItem('bloom.password-recovery')).toBeNull()
  })

  it('fails closed when the recovery event session has no id', async () => {
    window.localStorage.setItem('bloom.password-recovery-complete', '1:session-otp')
    const { client, emit } = createFakeAuthClient(identityLessRecoverySession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    expect(screen.getByTestId('recovery')).toHaveTextContent('false')

    emit('PASSWORD_RECOVERY', identityLessRecoverySession)

    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
    expect(window.localStorage.getItem('bloom.password-recovery-complete')).toBe('1:session-otp')
  })

  it('fails closed on a legacy latch without session identity', async () => {
    window.localStorage.setItem('bloom.password-recovery-complete', '1')
    const { client, emit } = createFakeAuthClient(newRecoverySession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))

    emit('PASSWORD_RECOVERY', newRecoverySession)

    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
    expect(window.localStorage.getItem('bloom.password-recovery-complete')).toBe('1')
  })

  it('keeps a completed recovery closed across a token refresh', async () => {
    window.sessionStorage.setItem('bloom.password-recovery', '1')
    const { client, emit } = createFakeAuthClient(recoverySession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('recovery')).toHaveTextContent('true'))
    await userEvent.click(screen.getByRole('button', { name: 'Finish recovery' }))

    window.sessionStorage.setItem('bloom.password-recovery', '1')
    emit('TOKEN_REFRESHED', recoverySession)

    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
    expect(window.localStorage.getItem('bloom.password-recovery-complete')).toBe('1:session-otp')
  })

  it('clears the completion latch on an ordinary sign-in', async () => {
    window.localStorage.setItem('bloom.password-recovery-complete', '1')
    const { client, emit } = createFakeAuthClient(recoverySession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    expect(screen.getByTestId('recovery')).toHaveTextContent('false')

    emit('SIGNED_IN', passwordSession)

    expect(window.localStorage.getItem('bloom.password-recovery-complete')).toBeNull()
    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
  })

  it('rejects a leftover marker on an ordinary signed-in session', async () => {
    window.sessionStorage.setItem('bloom.password-recovery', '1')
    const { client } = createFakeAuthClient(passwordSession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    await waitFor(() => expect(screen.getByTestId('recovery')).toHaveTextContent('false'))
    expect(window.sessionStorage.getItem('bloom.password-recovery')).toBeNull()
  })

  it('keeps a genuine recovery session after a refresh', async () => {
    // A refresh reloads the app: the fragment is gone, only the marker and the stored
    // session are left, so the session itself has to carry the recovery evidence.
    window.sessionStorage.setItem('bloom.password-recovery', '1')
    const { client } = createFakeAuthClient(recoverySession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    expect(screen.getByTestId('recovery')).toHaveTextContent('true')
    expect(window.sessionStorage.getItem('bloom.password-recovery')).toBe('1')
  })

  it('clears recovery state for a password session even after PASSWORD_RECOVERY', async () => {
    const { client, emit } = createFakeAuthClient(null)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated'))

    // Defensive: an event without recovery evidence must not open the reset screen.
    emit('PASSWORD_RECOVERY', passwordSession)

    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
    expect(window.sessionStorage.getItem('bloom.password-recovery')).toBeNull()
  })

  it('ends recovery state without signing the user out', async () => {
    const { client, emit } = createFakeAuthClient(recoverySession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))
    emit('PASSWORD_RECOVERY', recoverySession)
    expect(screen.getByTestId('recovery')).toHaveTextContent('true')

    await userEvent.click(screen.getByRole('button', { name: 'Finish recovery' }))

    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
    expect(screen.getByTestId('status')).toHaveTextContent('authenticated')
    expect(window.sessionStorage.getItem('bloom.password-recovery')).toBeNull()
  })

  it('exposes the auth context to descendants through useAuth', () => {
    const { client, onAuthStateChange } = createFakeAuthClient(null)

    function ClientProbe() {
      const { client: contextClient } = useAuth()
      return (
        <span data-testid="client">
          {contextClient === client ? 'same-client' : 'other-client'}
        </span>
      )
    }

    render(
      <AuthProvider client={client}>
        <ClientProbe />
      </AuthProvider>,
    )

    expect(screen.getByTestId('client')).toHaveTextContent('same-client')
    // One provider must not create a second session listener.
    expect(onAuthStateChange).toHaveBeenCalledTimes(1)
  })

  it('reports unconfigured when no client is available', () => {
    render(
      <AuthProvider client={null}>
        <Probe />
      </AuthProvider>,
    )

    expect(screen.getByTestId('status')).toHaveTextContent('unconfigured')
  })
})
