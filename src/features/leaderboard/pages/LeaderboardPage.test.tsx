import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { LeaderboardPage } from '@/features/leaderboard/pages/LeaderboardPage'

describe('LeaderboardPage', () => {
  it('switches standings and rank when the period changes', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <LeaderboardPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('Your rank · #4')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Daily' }))

    expect(screen.getByText('Your rank · #2')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Daily' })).toHaveAttribute('aria-selected', 'true')
  })

  it('moves between periods with the arrow keys', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <LeaderboardPage />
      </MemoryRouter>,
    )

    const weekly = screen.getByRole('tab', { name: 'Weekly' })
    weekly.focus()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Daily' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Daily' })).toHaveFocus()

    await user.keyboard('{ArrowLeft}')
    expect(weekly).toHaveAttribute('aria-selected', 'true')
    expect(weekly).toHaveFocus()
  })
})
