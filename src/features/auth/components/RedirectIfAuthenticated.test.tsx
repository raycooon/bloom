import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { RedirectIfAuthenticated } from '@/features/auth/components/RedirectIfAuthenticated'
import { AuthContext } from '@/features/auth/context/auth-context'
import type { AuthContextValue, AuthStatus } from '@/features/auth/context/auth-context'

function authValue(status: AuthStatus): AuthContextValue {
  return {
    status,
    user: null,
    session: null,
    isPasswordRecovery: false,
    client: null,
    signOut: async () => {},
    signOutWarning: null,
    completePasswordRecovery: () => {},
  }
}

function renderLoginRoute(status: AuthStatus, state?: unknown) {
  return render(
    <AuthContext.Provider value={authValue(status)}>
      <MemoryRouter initialEntries={[{ pathname: '/login', state }]}>
        <Routes>
          <Route
            path="/login"
            element={
              <RedirectIfAuthenticated>
                <p>Login screen</p>
              </RedirectIfAuthenticated>
            }
          />
          <Route path="/" element={<p>Home screen</p>} />
          <Route path="/friends" element={<p>Friends screen</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('RedirectIfAuthenticated', () => {
  it('shows the login screen to a signed-out visitor', () => {
    renderLoginRoute('unauthenticated')

    expect(screen.getByText('Login screen')).toBeInTheDocument()
  })

  it('shows a restoration state instead of the login screen while loading', () => {
    renderLoginRoute('loading')

    expect(screen.getByRole('heading', { name: 'Restoring your session' })).toBeInTheDocument()
    expect(screen.queryByText('Login screen')).not.toBeInTheDocument()
  })

  it('sends signed-in users to the home path by default', () => {
    renderLoginRoute('authenticated')

    expect(screen.getByText('Home screen')).toBeInTheDocument()
  })

  it('honours the destination preserved in location state', () => {
    renderLoginRoute('authenticated', { from: '/friends' })

    expect(screen.getByText('Friends screen')).toBeInTheDocument()
  })

  it('ignores a destination outside the application', () => {
    renderLoginRoute('authenticated', { from: 'https://evil.example/login' })

    expect(screen.getByText('Home screen')).toBeInTheDocument()
  })
})
