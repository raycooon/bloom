import type { ReactNode } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import { AccountMenu } from '@/components/layout/AccountMenu'
import { MobileHeader } from '@/components/layout/MobileHeader'
import { AuthContext } from '@/features/auth/context/auth-context'
import type { AuthContextValue } from '@/features/auth/context/auth-context'

function authValue(signOut: AuthContextValue['signOut']): AuthContextValue {
  return {
    status: 'authenticated',
    user: null,
    session: null,
    isPasswordRecovery: false,
    client: null,
    signOut,
    signOutWarning: null,
    completePasswordRecovery: () => {},
  }
}

function renderWithAuth(ui: ReactNode, signOut: AuthContextValue['signOut'] = vi.fn()) {
  return render(
    <AuthContext.Provider value={authValue(signOut)}>
      <MemoryRouter>{ui}</MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('AccountMenu', () => {
  it('offers profile, settings and a separated danger sign-out action', async () => {
    const user = userEvent.setup()
    const signOut = vi.fn(async () => {})
    const { container } = renderWithAuth(<AccountMenu />, signOut)

    await user.click(screen.getByRole('button', { name: 'Open account menu for Maya' }))

    expect(screen.getByRole('menuitem', { name: 'View profile' })).toHaveAttribute(
      'href',
      '/profile',
    )
    expect(screen.getByRole('menuitem', { name: 'Settings' })).toHaveAttribute('href', '/settings')

    const signOutItem = screen.getByRole('menuitem', { name: 'Sign out' })
    expect(signOutItem).toHaveClass('text-danger')
    expect(container.querySelectorAll('[role="separator"]')).toHaveLength(1)

    await user.click(signOutItem)

    expect(signOut).toHaveBeenCalledTimes(1)
  })

  it('disables the action and shows progress while signing out', async () => {
    const user = userEvent.setup()
    let finish: () => void = () => {}
    const signOut = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve
        }),
    )
    renderWithAuth(<AccountMenu />, signOut)

    const trigger = screen.getByRole('button', { name: 'Open account menu for Maya' })
    await user.click(trigger)
    await user.click(screen.getByRole('menuitem', { name: 'Sign out' }))

    await user.click(trigger)

    const pending = screen.getByRole('menuitem', { name: 'Signing out…' })
    expect(pending).toBeDisabled()
    expect(signOut).toHaveBeenCalledTimes(1)

    finish()
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Sign out' })).toBeEnabled())
  })

  it('moves through the menu with arrow keys and skips the separator', async () => {
    const user = userEvent.setup()
    renderWithAuth(<AccountMenu />)

    const trigger = screen.getByRole('button', { name: 'Open account menu for Maya' })
    await user.click(trigger)

    expect(screen.getByRole('menuitem', { name: 'View profile' })).toHaveFocus()

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Settings' })).toHaveFocus()

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Sign out' })).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })
})

describe('MobileHeader', () => {
  it('uses one account trigger and keeps Settings inside its menu', async () => {
    const user = userEvent.setup()
    renderWithAuth(<MobileHeader />)

    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.queryByRole('link', { name: 'Settings' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Open account menu' }))

    expect(screen.getByRole('menuitem', { name: 'Settings' })).toHaveAttribute('href', '/settings')
    expect(screen.getByRole('menuitem', { name: 'Sign out' })).toBeInTheDocument()
  })
})
