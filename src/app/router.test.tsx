import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { Session } from '@supabase/supabase-js'

import { appRoutes } from '@/app/router'
import { AuthProvider } from '@/features/auth/components/AuthProvider'
import type { BloomSupabaseClient } from '@/lib/supabase/client'

const SESSION = { user: { id: 'user-1' } } as unknown as Session

/** A client whose restored session is fixed, so route protection can be exercised. */
function createFakeClient(session: Session | null): BloomSupabaseClient {
  return {
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      getSession: async () => ({ data: { session }, error: null }),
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
})
