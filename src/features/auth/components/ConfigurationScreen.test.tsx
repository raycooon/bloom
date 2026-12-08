import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ConfigurationScreen } from '@/features/auth/components/ConfigurationScreen'

describe('ConfigurationScreen', () => {
  it('lists the variables the browser build needs', () => {
    render(<ConfigurationScreen />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Connect Bloom to Supabase' }),
    ).toBeInTheDocument()
    expect(screen.getByText('VITE_SUPABASE_URL')).toBeInTheDocument()
    expect(screen.getByText('VITE_SUPABASE_PUBLISHABLE_KEY')).toBeInTheDocument()
  })

  it('points the developer at .env.example and .env.local', () => {
    render(<ConfigurationScreen />)

    const text = document.body.textContent ?? ''
    expect(text).toContain('.env.example')
    expect(text).toContain('.env.local')
  })

  it('renders no key material, URLs or credentials', () => {
    render(<ConfigurationScreen />)

    const text = document.body.textContent ?? ''
    expect(text).not.toMatch(/sb_(publishable|secret)_/)
    expect(text).not.toMatch(/https?:\/\//)
    expect(text).not.toMatch(/service_role/)
  })
})
