import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { HomePage } from '@/features/home/pages/HomePage'

describe('HomePage', () => {
  it('greets the preview user and keeps focus as the primary action', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { level: 1, name: /Maya/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start focus' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Focus activity' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View leaderboard' })).toHaveAttribute(
      'href',
      '/leaderboard',
    )
  })
})
