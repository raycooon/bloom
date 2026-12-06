import { paths } from '@/app/routes'

/**
 * Only same-origin application paths are accepted, so a crafted `state.from` cannot
 * turn the login screen into an open redirect.
 */
export function safeRedirectPath(value: unknown, fallback: string = paths.home): string {
  if (typeof value !== 'string') return fallback
  if (!value.startsWith('/') || value.startsWith('//')) return fallback
  if (value.includes('\\') || value.includes('\n') || value.includes('\r')) return fallback
  return value
}
