import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { HomePage } from '@/features/home/pages/HomePage'

describe('HomePage', () => {
  it('presents Bloom and its tagline', () => {
    render(<HomePage />)

    expect(screen.getByRole('heading', { level: 1, name: 'Bloom' })).toBeInTheDocument()
    expect(screen.getByText(/a calm place to focus/i)).toBeInTheDocument()
  })
})
