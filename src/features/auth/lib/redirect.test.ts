import { describe, expect, it } from 'vitest'

import { safeRedirectPath } from '@/features/auth/lib/redirect'

describe('safeRedirectPath', () => {
  it('keeps a same-origin path with its query and hash', () => {
    expect(safeRedirectPath('/friends?tab=requests#suggested')).toBe(
      '/friends?tab=requests#suggested',
    )
  })

  it('falls back for missing or non-string values', () => {
    expect(safeRedirectPath(undefined)).toBe('/')
    expect(safeRedirectPath({ from: '/friends' })).toBe('/')
    expect(safeRedirectPath(42)).toBe('/')
  })

  it('rejects protocol-relative, absolute and backslash paths', () => {
    expect(safeRedirectPath('//evil.example')).toBe('/')
    expect(safeRedirectPath('https://evil.example')).toBe('/')
    expect(safeRedirectPath('/\\evil.example')).toBe('/')
    expect(safeRedirectPath('/friends\n')).toBe('/')
  })
})
