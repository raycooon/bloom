import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Session } from '@supabase/supabase-js'
import type { BloomSupabaseClient } from '@/lib/supabase/client'

import { App } from '@/app/App'

/**
 * The client module is mocked so the gate can be exercised in both states. `current`
 * is null until a test supplies a fake client, which is how a missing environment
 * configuration appears to the provider.
 */
const clientRef = vi.hoisted(() => ({ current: null as unknown }))

vi.mock('@/lib/supabase/client', () => ({
  getSupabaseClient: () => clientRef.current,
}))

function createFakeClient(session: Session | null = null) {
  const onAuthStateChange = vi.fn(() => ({
    data: { subscription: { unsubscribe: vi.fn() } },
  }))

  const client = {
    auth: {
      onAuthStateChange,
      getSession: vi.fn(async () => ({ data: { session }, error: null })),
      signOut: vi.fn(async () => ({ error: null })),
    },
  } as unknown as BloomSupabaseClient

  return { client, onAuthStateChange }
}

describe('App', () => {
  it('renders the configuration screen instead of a blank page when unconfigured', () => {
    clientRef.current = null

    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Connect Bloom to Supabase' }),
    ).toBeInTheDocument()
    expect(screen.getByText('VITE_SUPABASE_URL')).toBeInTheDocument()
    expect(screen.getByText('VITE_SUPABASE_PUBLISHABLE_KEY')).toBeInTheDocument()

    // The unauthenticated app must not quietly render the fixture dashboard.
    expect(screen.queryByRole('heading', { level: 1, name: /Maya/ })).not.toBeInTheDocument()
  })

  it('mounts the auth provider above the router and shows login when signed out', async () => {
    const { client, onAuthStateChange } = createFakeClient()
    clientRef.current = client

    render(<App />)

    // AppContent calls useAuth() to choose between setup instructions and the router,
    // so the login screen rendering at all proves the provider is mounted above it.
    expect(await screen.findByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Connect Bloom to Supabase' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Primary' })).not.toBeInTheDocument()

    // A single provider mounts a single session listener.
    expect(onAuthStateChange).toHaveBeenCalledTimes(1)
  })

  it('enters the shell directly once a stored session is restored', async () => {
    const session = { user: { id: 'user-1' } } as unknown as Session
    const { client } = createFakeClient(session)
    clientRef.current = client

    render(<App />)

    // No login screen in between: RequireAuth holds the loading gate until getSession
    // resolves, then releases the shell.
    expect(await screen.findByRole('heading', { level: 1, name: /Maya/ })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1, name: 'Sign in' })).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument()
  })
})
