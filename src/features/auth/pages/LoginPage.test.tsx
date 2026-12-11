import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import { AuthContext } from '@/features/auth/context/auth-context'
import type { AuthContextValue } from '@/features/auth/context/auth-context'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import type { BloomSupabaseClient } from '@/lib/supabase/client'

function createClient(signInWithPassword: ReturnType<typeof vi.fn>): BloomSupabaseClient {
  return { auth: { signInWithPassword } } as unknown as BloomSupabaseClient
}

function authValue(
  client: BloomSupabaseClient,
  signOutWarning: string | null = null,
): AuthContextValue {
  return {
    status: 'unauthenticated',
    user: null,
    session: null,
    isPasswordRecovery: false,
    client,
    signOut: async () => {},
    signOutWarning,
    completePasswordRecovery: () => {},
  }
}

function renderLogin(
  client: BloomSupabaseClient,
  state?: unknown,
  signOutWarning: string | null = null,
) {
  return render(
    <AuthContext.Provider value={authValue(client, signOutWarning)}>
      <MemoryRouter initialEntries={[{ pathname: '/login', state }]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<p>Home screen</p>} />
          <Route path="/friends" element={<p>Friends screen</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('LoginPage', () => {
  it('shows field errors and never calls Supabase for an empty submit', async () => {
    const user = userEvent.setup()
    const signInWithPassword = vi.fn()
    renderLogin(createClient(signInWithPassword))

    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(screen.getByText('Enter your password.')).toBeInTheDocument()
    expect(signInWithPassword).not.toHaveBeenCalled()
  })

  it('rejects a malformed email before submitting', async () => {
    const user = userEvent.setup()
    const signInWithPassword = vi.fn()
    renderLogin(createClient(signInWithPassword))

    await user.type(screen.getByLabelText('Email'), 'maya@')
    await user.type(screen.getByLabelText('Password'), 'correct horse')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(signInWithPassword).not.toHaveBeenCalled()
  })

  it('shows the mapped message for invalid credentials', async () => {
    const user = userEvent.setup()
    const signInWithPassword = vi.fn(async () => ({
      data: { user: null, session: null },
      error: { code: 'invalid_credentials', message: 'Invalid login credentials' },
    }))
    renderLogin(createClient(signInWithPassword))

    await user.type(screen.getByLabelText('Email'), 'maya@example.com')
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.')
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
  })

  it('shows the connection copy when Supabase cannot be reached', async () => {
    const user = userEvent.setup()
    const signInWithPassword = vi.fn(async () => ({
      data: { user: null, session: null },
      error: { name: 'AuthRetryableFetchError', message: 'Failed to fetch', status: 0 },
    }))
    renderLogin(createClient(signInWithPassword))

    await user.type(screen.getByLabelText('Email'), 'maya@example.com')
    await user.type(screen.getByLabelText('Password'), 'correct horse')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not reach Bloom’s server. Check your connection and try again.',
    )
  })

  it('disables the form while the request is in flight', async () => {
    const user = userEvent.setup()
    let resolveRequest: (value: unknown) => void = () => {}
    const pending = new Promise((resolve) => {
      resolveRequest = resolve
    })
    const signInWithPassword = vi.fn(() => pending)
    renderLogin(createClient(signInWithPassword))

    await user.type(screen.getByLabelText('Email'), 'maya@example.com')
    await user.type(screen.getByLabelText('Password'), 'correct horse')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    const submit = screen.getByRole('button', { name: 'Signing in…' })
    expect(submit).toBeDisabled()
    expect(screen.getByLabelText('Email')).toBeDisabled()
    expect(screen.getByLabelText('Password')).toBeDisabled()

    resolveRequest({ data: { user: null, session: null }, error: null })

    expect(await screen.findByText('Home screen')).toBeInTheDocument()
  })

  it('sends the user to the destination preserved by the guard', async () => {
    const user = userEvent.setup()
    const signInWithPassword = vi.fn(async () => ({
      data: { user: null, session: null },
      error: null,
    }))
    renderLogin(createClient(signInWithPassword), { from: '/friends' })

    await user.type(screen.getByLabelText('Email'), 'maya@example.com')
    await user.type(screen.getByLabelText('Password'), 'correct horse')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Friends screen')).toBeInTheDocument()
  })

  it('falls back to home for a redirect target outside the application', async () => {
    const user = userEvent.setup()
    const signInWithPassword = vi.fn(async () => ({
      data: { user: null, session: null },
      error: null,
    }))
    renderLogin(createClient(signInWithPassword), { from: 'https://evil.example/login' })

    await user.type(screen.getByLabelText('Email'), 'maya@example.com')
    await user.type(screen.getByLabelText('Password'), 'correct horse')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Home screen')).toBeInTheDocument()
  })

  it('explains a sign-out that could not reach the server', () => {
    renderLogin(
      createClient(vi.fn()),
      undefined,
      'You are signed out on this device, but we could not reach Bloom’s server to end the session remotely.',
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      'You are signed out on this device, but we could not reach Bloom’s server to end the session remotely.',
    )
  })

  it('links to registration and password recovery', () => {
    renderLogin(createClient(vi.fn()))

    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/register',
    )
    expect(screen.getByRole('link', { name: 'Reset it' })).toHaveAttribute(
      'href',
      '/forgot-password',
    )
    expect(screen.queryByText('Coming in Stage 4')).not.toBeInTheDocument()
  })
})
