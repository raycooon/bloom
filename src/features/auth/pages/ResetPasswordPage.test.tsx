import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import { AuthContext } from '@/features/auth/context/auth-context'
import type { AuthContextValue, AuthStatus } from '@/features/auth/context/auth-context'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import type { BloomSupabaseClient } from '@/lib/supabase/client'

function createClient(updateUser: ReturnType<typeof vi.fn>): BloomSupabaseClient {
  return { auth: { updateUser } } as unknown as BloomSupabaseClient
}

function authValue(
  client: BloomSupabaseClient,
  options: { status?: AuthStatus; isPasswordRecovery?: boolean } = {},
): AuthContextValue {
  return {
    status: options.status ?? 'authenticated',
    user: null,
    session: null,
    isPasswordRecovery: options.isPasswordRecovery ?? true,
    client,
    signOut: async () => {},
    signOutWarning: null,
    completePasswordRecovery: () => {},
  }
}

function renderPage(value: AuthContextValue) {
  return render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={['/reset-password']}>
        <Routes>
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/" element={<p>Home screen</p>} />
          <Route path="/forgot-password" element={<p>Forgot screen</p>} />
          <Route path="/login" element={<p>Login screen</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

async function fillPasswords(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('New password'), 'quietforest')
  await user.type(screen.getByLabelText('Confirm new password'), 'quietforest')
}

describe('ResetPasswordPage', () => {
  it('updates the password, ends recovery and opens the dashboard', async () => {
    const user = userEvent.setup()
    const updateUser = vi.fn(async () => ({ data: {}, error: null }))
    renderPage(authValue(createClient(updateUser)))

    await fillPasswords(user)
    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(await screen.findByText('Home screen')).toBeInTheDocument()
    expect(updateUser).toHaveBeenCalledWith({ password: 'quietforest' })
  })

  it('reports completion to the auth context without signing the user out', async () => {
    const user = userEvent.setup()
    const updateUser = vi.fn(async () => ({ data: {}, error: null }))
    const completePasswordRecovery = vi.fn()

    renderPage({
      ...authValue(createClient(updateUser)),
      completePasswordRecovery,
    })

    await fillPasswords(user)
    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(await screen.findByText('Home screen')).toBeInTheDocument()
    expect(completePasswordRecovery).toHaveBeenCalledTimes(1)
  })

  it('rejects a mismatched confirmation before calling Supabase', async () => {
    const user = userEvent.setup()
    const updateUser = vi.fn()
    renderPage(authValue(createClient(updateUser)))

    await user.type(screen.getByLabelText('New password'), 'quietforest')
    await user.type(screen.getByLabelText('Confirm new password'), 'different')
    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument()
    expect(updateUser).not.toHaveBeenCalled()
  })

  it('rejects a short password before calling Supabase', async () => {
    const user = userEvent.setup()
    const updateUser = vi.fn()
    renderPage(authValue(createClient(updateUser)))

    await user.type(screen.getByLabelText('New password'), 'short')
    await user.type(screen.getByLabelText('Confirm new password'), 'short')
    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument()
    expect(updateUser).not.toHaveBeenCalled()
  })

  it('sends a normal signed-in visitor home instead of showing the form', async () => {
    renderPage(authValue(createClient(vi.fn()), { isPasswordRecovery: false }))

    expect(screen.getByText('Home screen')).toBeInTheDocument()
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument()
  })

  it('explains a rejected link and never renders the form', () => {
    renderPage(authValue(createClient(vi.fn()), { status: 'unauthenticated' }))

    expect(
      screen.getByRole('heading', { level: 1, name: "This link can't be used" }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Send a new link' })).toHaveAttribute(
      'href',
      '/forgot-password',
    )
    expect(screen.getByRole('link', { name: 'Back to sign in' })).toHaveAttribute('href', '/login')
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument()
  })

  it('explains a reused password on the password field', async () => {
    const user = userEvent.setup()
    const updateUser = vi.fn(async () => ({
      data: {},
      error: { code: 'same_password', message: 'New password should be different' },
    }))
    renderPage(authValue(createClient(updateUser)))

    await fillPasswords(user)
    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(
      await screen.findByText('Choose a password different from your current one.'),
    ).toBeInTheDocument()
  })

  it('asks for a new link when the recovery session is already gone', async () => {
    const user = userEvent.setup()
    const updateUser = vi.fn(async () => ({
      data: { user: null },
      error: { name: 'AuthSessionMissingError', message: 'Auth session missing!' },
    }))
    renderPage(authValue(createClient(updateUser)))

    await fillPasswords(user)
    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This link has expired. Request a new password reset email.',
    )
  })
})
