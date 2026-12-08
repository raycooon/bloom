import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const SENTINEL_URL = 'https://sentinel-project-ref.supabase.co'
const SENTINEL_KEY = 'sb_secret_sentinel_key_must_never_render'

describe('App with a missing or invalid environment', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('shows setup instructions without echoing the configured values', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', SENTINEL_URL)
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', SENTINEL_KEY)

    // Confirms the stubs are what the application will read before it is imported.
    expect(import.meta.env.VITE_SUPABASE_URL).toBe(SENTINEL_URL)

    // Imported after stubbing because environment validation runs at module load.
    const { App } = await import('@/app/App')
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Connect Bloom to Supabase' }),
    ).toBeInTheDocument()

    const text = document.body.textContent ?? ''
    expect(text).not.toContain('sentinel-project-ref')
    expect(text).not.toContain('sentinel_key_must_never_render')
  })
})
