import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { AvatarPage } from '@/features/avatar/pages/AvatarPage'

describe('AvatarPage', () => {
  it('updates the live preview and resets to the starting preset', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <AvatarPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('img', { name: 'Preview avatar for Maya' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Hair' }))
    await user.click(screen.getByRole('button', { name: 'Wheat' }))

    expect(screen.getByRole('button', { name: 'Wheat, selected' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Preview avatar for Custom look' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset' }))

    expect(screen.getByRole('img', { name: 'Preview avatar for Maya' })).toBeInTheDocument()
  })

  it('shows the locked accessories empty state', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <AvatarPage />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: 'Accessories' }))

    expect(screen.getByText('No accessories yet')).toBeInTheDocument()
  })
})
