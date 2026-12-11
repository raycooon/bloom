import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { UserEvent } from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import { AuthContext } from '@/features/auth/context/auth-context'
import type { AuthContextValue } from '@/features/auth/context/auth-context'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import type { BloomSupabaseClient } from '@/lib/supabase/client'

function createClient(signUp: ReturnType<typeof vi.fn>): BloomSupabaseClient {
  return { auth: { signUp } } as unknown as BloomSupabaseClient
}

function authValue(client: BloomSupabaseClient): AuthContextValue {
  return {
    status: 'unauthenticated',
    user: null,
    session: null,
    isPasswordRecovery: false,
    client,
    signOut: async () => {},
    signOutWarning: null,
    completePasswordRecovery: () => {},
  }
}

function renderRegister(client: BloomSupabaseClient) {
  return render(
    <AuthContext.Provider value={authValue(client)}>
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<p>Login screen</p>} />
          <Route path="/" element={<p>Home screen</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

interface FormValues {
  email?: string
  username?: string
  displayName?: string
  password?: string
  confirmPassword?: string
}

async function fillForm(user: UserEvent, values: FormValues = {}) {
  await user.type(screen.getByLabelText('Email'), values.email ?? 'maya@example.com')
  await user.type(screen.getByLabelText('Username'), values.username ?? 'maya_7')
  await user.type(screen.getByLabelText('Display name'), values.displayName ?? 'Maya Chen')
  await user.type(screen.getByLabelText('Password'), values.password ?? 'quietforest')
  await user.type(
    screen.getByLabelText('Confirm password'),
    values.confirmPassword ?? 'quietforest',
  )
}

const SIGNED_IN = {
  data: { user: { id: 'user-1' }, session: { access_token: 'token' } },
  error: null,
}

describe('RegisterPage', () => {
  it('shows field errors and never calls Supabase for an empty submit', async () => {
    const user = userEvent.setup()
    const signUp = vi.fn()
    renderRegister(createClient(signUp))

    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(screen.getByText('Use at least 3 characters.')).toBeInTheDocument()
    expect(screen.getByText('Enter a display name.')).toBeInTheDocument()
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument()
    expect(screen.getByText('Confirm your password.')).toBeInTheDocument()
    expect(signUp).not.toHaveBeenCalled()
  })

  it('rejects an invalid username and a mismatched confirmation before submitting', async () => {
    const user = userEvent.setup()
    const signUp = vi.fn()
    renderRegister(createClient(signUp))

    await fillForm(user, {
      username: 'Maya Chen',
      confirmPassword: 'different',
    })
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(
      screen.getByText('Use lowercase letters, numbers and underscores only.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument()
    expect(signUp).not.toHaveBeenCalled()
  })

  it('submits normalized values and opens the dashboard when a session is returned', async () => {
    const user = userEvent.setup()
    const signUp = vi.fn(async () => SIGNED_IN)
    renderRegister(createClient(signUp))

    await fillForm(user, {
      email: '  Maya@Example.com ',
      username: '  Maya_7 ',
      displayName: '  Maya Chen ',
    })
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Home screen')).toBeInTheDocument()
    expect(signUp).toHaveBeenCalledWith({
      email: 'maya@example.com',
      password: 'quietforest',
      options: {
        data: { username: 'maya_7', display_name: 'Maya Chen' },
        emailRedirectTo: expect.any(String),
      },
    })
  })

  it('keeps a duplicate email on the form with an actionable message', async () => {
    const user = userEvent.setup()
    const signUp = vi.fn(async () => ({
      data: { user: null, session: null },
      error: { code: 'user_already_exists', message: 'User already registered' },
    }))
    renderRegister(createClient(signUp))

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(
      await screen.findByText('An account with this email already exists. Sign in instead.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Create your account' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Home screen')).not.toBeInTheDocument()
  })

  it('reports a taken username on the username field', async () => {
    const user = userEvent.setup()
    const signUp = vi.fn(async () => ({
      data: { user: null, session: null },
      error: { status: 500, message: 'Database error saving new user' },
    }))
    renderRegister(createClient(signUp))

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(
      await screen.findByText(
        "We couldn't create your account with that username. Try a different one.",
      ),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Username')).toBeInTheDocument()
  })

  it('explains a connection failure and keeps the entered values', async () => {
    const user = userEvent.setup()
    const signUp = vi.fn(async () => ({
      data: { user: null, session: null },
      error: { name: 'AuthRetryableFetchError', message: 'Failed to fetch', status: 0 },
    }))
    renderRegister(createClient(signUp))

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not reach Bloom’s server. Check your connection and try again.',
    )
    expect(screen.getByLabelText('Email')).toHaveValue('maya@example.com')
  })

  it('disables the form while the request is in flight', async () => {
    const user = userEvent.setup()
    let resolveRequest: (value: unknown) => void = () => {}
    const pending = new Promise((resolve) => {
      resolveRequest = resolve
    })
    const signUp = vi.fn(() => pending)
    renderRegister(createClient(signUp))

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    const submit = screen.getByRole('button', { name: 'Creating account…' })
    expect(submit).toBeDisabled()
    expect(screen.getByLabelText('Email')).toBeDisabled()
    expect(screen.getByLabelText('Confirm password')).toBeDisabled()

    resolveRequest(SIGNED_IN)

    expect(await screen.findByText('Home screen')).toBeInTheDocument()
  })

  it('asks the user to confirm their email when signup returns no session', async () => {
    const user = userEvent.setup()
    const signUp = vi.fn(async () => ({
      data: { user: { id: 'user-1' }, session: null },
      error: null,
    }))
    renderRegister(createClient(signUp))

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Check your inbox' }),
    ).toBeInTheDocument()
    expect(screen.getByText('maya@example.com')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to sign in' })).toHaveAttribute('href', '/login')
    expect(screen.queryByText('Home screen')).not.toBeInTheDocument()
  })
})
