import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { AuthContext } from '@/features/auth/context/auth-context'
import type { AuthContextValue, AuthStatus } from '@/features/auth/context/auth-context'

function authValue(status: AuthStatus, isPasswordRecovery = false): AuthContextValue {
  return {
    status,
    user: null,
    session: null,
    isPasswordRecovery,
    client: null,
    signOut: async () => {},
    signOutWarning: null,
    completePasswordRecovery: () => {},
  }
}

describe('RequireAuth', () => {
  it('shows a restoration state instead of redirecting while loading', () => {
    render(
      <AuthContext.Provider value={authValue('loading')}>
        <MemoryRouter initialEntries={['/friends']}>
          <Routes>
            <Route
              path="/friends"
              element={
                <RequireAuth>
                  <p>Protected friends</p>
                </RequireAuth>
              }
            />
            <Route path="/login" element={<p>Login screen</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(screen.getByRole('heading', { name: 'Restoring your session' })).toBeInTheDocument()
    expect(screen.queryByText('Login screen')).not.toBeInTheDocument()
  })

  it('redirects unauthenticated visitors to login', () => {
    render(
      <AuthContext.Provider value={authValue('unauthenticated')}>
        <MemoryRouter initialEntries={['/friends']}>
          <Routes>
            <Route
              path="/friends"
              element={
                <RequireAuth>
                  <p>Protected friends</p>
                </RequireAuth>
              }
            />
            <Route path="/login" element={<p>Login screen</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(screen.getByText('Login screen')).toBeInTheDocument()
    expect(screen.queryByText('Protected friends')).not.toBeInTheDocument()
  })

  it('renders protected content for an authenticated user', () => {
    render(
      <AuthContext.Provider value={authValue('authenticated')}>
        <MemoryRouter initialEntries={['/friends']}>
          <Routes>
            <Route
              path="/friends"
              element={
                <RequireAuth>
                  <p>Protected friends</p>
                </RequireAuth>
              }
            />
            <Route path="/login" element={<p>Login screen</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(screen.getByText('Protected friends')).toBeInTheDocument()
  })

  it('sends an active recovery session to the reset screen instead of the app', () => {
    render(
      <AuthContext.Provider value={authValue('authenticated', true)}>
        <MemoryRouter initialEntries={['/friends']}>
          <Routes>
            <Route
              path="/friends"
              element={
                <RequireAuth>
                  <p>Protected friends</p>
                </RequireAuth>
              }
            />
            <Route path="/reset-password" element={<p>Reset screen</p>} />
            <Route path="/login" element={<p>Login screen</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(screen.getByText('Reset screen')).toBeInTheDocument()
    expect(screen.queryByText('Protected friends')).not.toBeInTheDocument()
  })
})
