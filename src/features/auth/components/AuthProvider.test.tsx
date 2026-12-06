import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Session } from '@supabase/supabase-js'

import { AuthProvider } from '@/features/auth/components/AuthProvider'
import { useAuth } from '@/features/auth/context/auth-context'
import type { BloomSupabaseClient } from '@/lib/supabase/client'

type AuthCallback = (event: string, session: Session | null) => void

const signedInSession = {
  access_token: 'access-token',
  refresh_token: 'refresh-token',
  user: { id: 'user-1', email: 'maya@example.com' },
} as unknown as Session

function createFakeAuthClient(initialSession: Session | null) {
  let callback: AuthCallback | null = null
  const unsubscribe = vi.fn()

  const client = {
    auth: {
      onAuthStateChange: vi.fn((nextCallback: AuthCallback) => {
        callback = nextCallback
        return { data: { subscription: { unsubscribe } } }
      }),
      getSession: vi.fn(async () => ({ data: { session: initialSession }, error: null })),
      signOut: vi.fn(async () => ({ error: null })),
    },
  } as unknown as BloomSupabaseClient

  return {
    client,
    emit: (event: string, session: Session | null) => {
      act(() => callback?.(event, session))
    },
    unsubscribe,
  }
}

function Probe() {
  const { status, user, isPasswordRecovery, signOut } = useAuth()

  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="user">{user?.id ?? 'none'}</span>
      <span data-testid="recovery">{String(isPasswordRecovery)}</span>
      <button type="button" onClick={() => void signOut()}>
        Sign out
      </button>
    </div>
  )
}

describe('AuthProvider', () => {
  beforeEach(() => {
    window.sessionStorage.clear()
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
    const { client, emit } = createFakeAuthClient(signedInSession)

    render(
      <AuthProvider client={client}>
        <Probe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'))

    emit('PASSWORD_RECOVERY', signedInSession)
    expect(screen.getByTestId('recovery')).toHaveTextContent('true')
    expect(window.sessionStorage.getItem('bloom.password-recovery')).toBe('1')

    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(client.auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
    expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated')
    expect(screen.getByTestId('recovery')).toHaveTextContent('false')
    expect(window.sessionStorage.getItem('bloom.password-recovery')).toBeNull()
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
