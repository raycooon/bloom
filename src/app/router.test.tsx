import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Session } from '@supabase/supabase-js'

import { appRoutes } from '@/app/router'
import { AuthProvider } from '@/features/auth/components/AuthProvider'
import type { BloomSupabaseClient } from '@/lib/supabase/client'

/** Builds an unsigned JWT whose AMR records how the session was established. */
function tokenWith(amrMethod: string): string {
  const encode = (value: unknown) =>
    window.btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

  return `${encode({ alg: 'none', typ: 'JWT' })}.${encode({
    amr: [{ method: amrMethod, timestamp: 1 }],
  })}.signature`
}

const SESSION = {
  user: { id: 'user-1' },
  access_token: tokenWith('password'),
} as unknown as Session
const RECOVERY_SESSION = {
  user: { id: 'user-1' },
  access_token: tokenWith('otp'),
} as unknown as Session

/** A client whose restored session is fixed, so route protection can be exercised. */
function createFakeClient(session: Session | null): BloomSupabaseClient {
  return {
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      getSession: async () => ({ data: { session }, error: null }),
      signOut: async () => ({ error: null }),
    },
  } as unknown as BloomSupabaseClient
}

function renderAt(path: string, session: Session | null = null) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })

  return render(
    <AuthProvider client={createFakeClient(session)}>
      <RouterProvider router={router} />
    </AuthProvider>,
  )
}

describe('app routes', () => {
  beforeEach(() => {
    window.sessionStorage.clear()
    window.localStorage.clear()
    window.history.replaceState(null, '', '/')
  })

  it('renders the dashboard inside the app shell at the root path', async () => {
    renderAt('/', SESSION)

    expect(await screen.findByRole('heading', { level: 1, name: /Maya/ })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument()
  })

  it('renders the login screen instead of the shell for a signed-out visitor', async () => {
    renderAt('/')

    expect(await screen.findByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Primary' })).not.toBeInTheDocument()
  })

  it('redirects an unauthenticated deep link to the login screen', async () => {
    renderAt('/friends')

    expect(await screen.findByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1, name: 'Friends' })).not.toBeInTheDocument()
  })

  it('sends a signed-in visitor away from the login screen', async () => {
    renderAt('/login', SESSION)

    expect(await screen.findByRole('heading', { level: 1, name: /Maya/ })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1, name: 'Sign in' })).not.toBeInTheDocument()
  })

  it('renders the registration screen for a signed-out visitor', async () => {
    renderAt('/register')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Create your account' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create account' })).toBeInTheDocument()
  })

  it('sends a signed-in visitor away from the registration screen', async () => {
    renderAt('/register', SESSION)

    expect(await screen.findByRole('heading', { level: 1, name: /Maya/ })).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Create your account' }),
    ).not.toBeInTheDocument()
  })

  it('renders the reset-request screen for a signed-out visitor', async () => {
    renderAt('/forgot-password')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Reset your password' }),
    ).toBeInTheDocument()
  })

  it('sends a signed-in visitor away from the reset-request screen', async () => {
    renderAt('/forgot-password', SESSION)

    expect(await screen.findByRole('heading', { level: 1, name: /Maya/ })).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Reset your password' }),
    ).not.toBeInTheDocument()
  })

  it('shows the expired-link screen at the reset path without a recovery session', async () => {
    renderAt('/reset-password')

    expect(
      await screen.findByRole('heading', { level: 1, name: "This link can't be used" }),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument()
  })

  it('shows the reset form for a recovery session', async () => {
    window.sessionStorage.setItem('bloom.password-recovery', '1')
    renderAt('/reset-password', RECOVERY_SESSION)

    expect(await screen.findByLabelText('New password')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: "This link can't be used" }),
    ).not.toBeInTheDocument()
  })

  it('sends a normal signed-in visitor from the reset path to the dashboard', async () => {
    renderAt('/reset-password', SESSION)

    expect(await screen.findByRole('heading', { level: 1, name: /Maya/ })).toBeInTheDocument()
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument()
  })

  it('ignores a recovery marker on a normal password session', async () => {
    window.sessionStorage.setItem('bloom.password-recovery', '1')
    renderAt('/reset-password', SESSION)

    expect(await screen.findByRole('heading', { level: 1, name: /Maya/ })).toBeInTheDocument()
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument()
  })

  it('ignores a forged recovery fragment on a normal password session', async () => {
    // A signed-in browser can append this fragment by hand; it must not unlock the form.
    window.history.replaceState(
      null,
      '',
      '/reset-password#access_token=forged&refresh_token=fake&type=recovery',
    )
    renderAt('/reset-password', SESSION)

    expect(await screen.findByRole('heading', { level: 1, name: /Maya/ })).toBeInTheDocument()
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument()
  })

  it('ignores a forged fragment on a completed recovery session', async () => {
    // Same browser after a real reset: the leftover session still carries the otp AMR,
    // but the completion latch and the token mismatch both keep the form closed.
    window.sessionStorage.setItem('bloom.password-recovery', '1')
    window.localStorage.setItem('bloom.password-recovery-complete', '1')
    window.history.replaceState(
      null,
      '',
      '/reset-password#access_token=forged&refresh_token=fake&type=recovery',
    )
    renderAt('/reset-password', RECOVERY_SESSION)

    expect(await screen.findByRole('heading', { level: 1, name: /Maya/ })).toBeInTheDocument()
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument()
  })

  it('requires the fragment token to match the recovery session', async () => {
    window.history.replaceState(
      null,
      '',
      '/reset-password#access_token=forged&refresh_token=fake&type=recovery',
    )
    renderAt('/reset-password', RECOVERY_SESSION)

    expect(await screen.findByRole('heading', { level: 1, name: /Maya/ })).toBeInTheDocument()
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument()
  })

  it('keeps a recovery session out of protected routes', async () => {
    window.sessionStorage.setItem('bloom.password-recovery', '1')
    renderAt('/friends', RECOVERY_SESSION)

    expect(await screen.findByLabelText('New password')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1, name: 'Friends' })).not.toBeInTheDocument()
  })

  it('renders the not-found page for unknown paths inside the protected shell', async () => {
    renderAt('/this-page-does-not-exist', SESSION)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/')
  })

  it('guards unknown paths too, so the shell is never shown to a signed-out visitor', async () => {
    renderAt('/this-page-does-not-exist')

    expect(await screen.findByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Page not found' }),
    ).not.toBeInTheDocument()
  })

  it('signs out from the account menu and refuses the protected page on Back', async () => {
    const user = userEvent.setup()
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/', '/friends'],
      initialIndex: 1,
    })

    render(
      <AuthProvider client={createFakeClient(SESSION)}>
        <RouterProvider router={router} />
      </AuthProvider>,
    )

    expect(await screen.findByRole('heading', { level: 1, name: 'Friends' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Open account menu for Maya' }))
    await user.click(screen.getByRole('menuitem', { name: 'Sign out' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(screen.queryByRole('navigation', { name: 'Primary' })).not.toBeInTheDocument()

    // Back returns to the dashboard entry, which the guard must turn away again.
    await act(async () => {
      await router.navigate(-1)
    })

    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(screen.queryByRole('navigation', { name: 'Primary' })).not.toBeInTheDocument()
  })
})
