import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import { AuthContext } from '@/features/auth/context/auth-context'
import type { AuthContextValue } from '@/features/auth/context/auth-context'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import type { BloomSupabaseClient } from '@/lib/supabase/client'

function createClient(resetPasswordForEmail: ReturnType<typeof vi.fn>): BloomSupabaseClient {
  return { auth: { resetPasswordForEmail } } as unknown as BloomSupabaseClient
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

function renderPage(client: BloomSupabaseClient) {
  return render(
    <AuthContext.Provider value={authValue(client)}>
      <MemoryRouter initialEntries={['/forgot-password']}>
        <Routes>
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/login" element={<p>Login screen</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('ForgotPasswordPage', () => {
  it('explains an invalid address without contacting Supabase', async () => {
    const user = userEvent.setup()
    const resetPasswordForEmail = vi.fn()
    renderPage(createClient(resetPasswordForEmail))

    await user.type(screen.getByLabelText('Email'), 'not-an-email')
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))

    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(resetPasswordForEmail).not.toHaveBeenCalled()
  })

  it('asks the user to check their inbox without revealing whether the account exists', async () => {
    const user = userEvent.setup()
    const resetPasswordForEmail = vi.fn(async () => ({ data: {}, error: null }))
    renderPage(createClient(resetPasswordForEmail))

    await user.type(screen.getByLabelText('Email'), '  Maya@Example.com ')
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Check your inbox' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('If an account exists for that address, a reset link is on its way.'),
    ).toBeInTheDocument()
    expect(resetPasswordForEmail).toHaveBeenCalledWith('maya@example.com', {
      redirectTo: expect.stringContaining('/reset-password'),
    })
  })

  it('returns to the form so another address can be tried', async () => {
    const user = userEvent.setup()
    const resetPasswordForEmail = vi.fn(async () => ({ data: {}, error: null }))
    renderPage(createClient(resetPasswordForEmail))

    await user.type(screen.getByLabelText('Email'), 'maya@example.com')
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))
    await user.click(await screen.findByRole('button', { name: 'Use a different address' }))

    expect(
      screen.getByRole('heading', { level: 1, name: 'Reset your password' }),
    ).toBeInTheDocument()
  })

  it('shows a rate limit as a form alert', async () => {
    const user = userEvent.setup()
    const resetPasswordForEmail = vi.fn(async () => ({
      data: {},
      error: { code: 'over_email_send_rate_limit', message: 'Email rate limit exceeded' },
    }))
    renderPage(createClient(resetPasswordForEmail))

    await user.type(screen.getByLabelText('Email'), 'maya@example.com')
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many attempts. Wait a minute, then try again.',
    )
  })

  it('explains a connection failure and keeps the address typed', async () => {
    const user = userEvent.setup()
    const resetPasswordForEmail = vi.fn(async () => ({
      data: {},
      error: { name: 'AuthRetryableFetchError', message: 'Failed to fetch', status: 0 },
    }))
    renderPage(createClient(resetPasswordForEmail))

    await user.type(screen.getByLabelText('Email'), 'maya@example.com')
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not reach Bloom’s server. Check your connection and try again.',
    )
    expect(screen.getByLabelText('Email')).toHaveValue('maya@example.com')
  })

  it('disables the form while the request is in flight', async () => {
    const user = userEvent.setup()
    const resetPasswordForEmail = vi.fn(() => new Promise(() => {}))
    renderPage(createClient(resetPasswordForEmail))

    await user.type(screen.getByLabelText('Email'), 'maya@example.com')
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))

    expect(screen.getByRole('button', { name: 'Sending link…' })).toBeDisabled()
    expect(screen.getByLabelText('Email')).toBeDisabled()
  })
})
