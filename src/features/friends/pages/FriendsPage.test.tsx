import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { FriendsPage } from '@/features/friends/pages/FriendsPage'

describe('FriendsPage', () => {
  it('filters the preview friends list and recovers from an empty result', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <FriendsPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('Sofia Ramirez')).toBeInTheDocument()

    const search = screen.getByRole('searchbox', { name: 'Search friends' })
    await user.type(search, 'dev')

    expect(screen.getByText('Dev Patel')).toBeInTheDocument()
    expect(screen.queryByText('Sofia Ramirez')).not.toBeInTheDocument()

    await user.clear(search)
    await user.type(search, 'nobody-here')

    expect(screen.getByText('No friends match')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear search' }))

    expect(screen.getByText('Sofia Ramirez')).toBeInTheDocument()
    expect(search).toHaveValue('')
  })

  it('shows an honest empty state for friend requests', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <FriendsPage />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('tab', { name: /Requests/ }))

    expect(screen.getByText('No pending requests')).toBeInTheDocument()
  })
})
