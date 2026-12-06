const SUPABASE_URL_VARIABLE = 'VITE_SUPABASE_URL'
const PUBLISHABLE_KEY_VARIABLE = 'VITE_SUPABASE_PUBLISHABLE_KEY'
const LEGACY_ANON_KEY_VARIABLE = 'VITE_SUPABASE_ANON_KEY'

export interface SupabaseConfig {
  url: string
  publishableKey: string
  keyVariable: typeof PUBLISHABLE_KEY_VARIABLE | typeof LEGACY_ANON_KEY_VARIABLE
}

export interface EnvironmentIssue {
  variable: string
  message: string
}

export type SupabaseEnvironment =
  | { ok: true; config: SupabaseConfig }
  | { ok: false; issues: EnvironmentIssue[] }

function normalizeUrl(value: string): string | null {
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    return `${url.origin}${url.pathname.replace(/\/+$/, '')}`
  } catch {
    return null
  }
}

function decodeJwtPayload(key: string): Record<string, unknown> | null {
  const parts = key.split('.')
  if (parts.length !== 3 || !parts[1]) return null

  try {
    const padded = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = atob(padded.padEnd(Math.ceil(padded.length / 4) * 4, '='))
    const parsed: unknown = JSON.parse(payload)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null
  } catch {
    return null
  }
}

/**
 * Detects keys that must never be shipped to the browser. Supabase's new secret
 * keys are prefixed, and legacy service-role keys are JWTs carrying that role.
 */
export function isSecretKey(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true
  return decodeJwtPayload(key)?.role === 'service_role'
}

/**
 * Reads only the two public values the browser needs. Any VITE_ variable is public
 * by definition, so the service-role key is rejected rather than accepted and
 * silently exposed.
 */
export function readSupabaseEnvironment(
  source: Record<string, string | undefined>,
): SupabaseEnvironment {
  const issues: EnvironmentIssue[] = []

  const rawUrl = source[SUPABASE_URL_VARIABLE]
  const url = rawUrl ? normalizeUrl(rawUrl) : null
  if (!rawUrl) {
    issues.push({
      variable: SUPABASE_URL_VARIABLE,
      message: 'Add your Supabase project URL, for example https://your-project-ref.supabase.co.',
    })
  } else if (!url) {
    issues.push({
      variable: SUPABASE_URL_VARIABLE,
      message: 'Use a full http(s) URL, for example https://your-project-ref.supabase.co.',
    })
  }

  const rawKey = source[PUBLISHABLE_KEY_VARIABLE] ?? source[LEGACY_ANON_KEY_VARIABLE]
  const keyVariable = source[PUBLISHABLE_KEY_VARIABLE]
    ? PUBLISHABLE_KEY_VARIABLE
    : LEGACY_ANON_KEY_VARIABLE

  if (!rawKey) {
    issues.push({
      variable: PUBLISHABLE_KEY_VARIABLE,
      message:
        'Add your publishable key (or the legacy anon key as VITE_SUPABASE_ANON_KEY). Never use a secret or service-role key.',
    })
  } else if (isSecretKey(rawKey.trim())) {
    issues.push({
      variable: keyVariable,
      message:
        'This looks like a secret or service-role key. Use the publishable (or legacy anon) key; secrets must never reach the browser.',
    })
  }

  if (issues.length > 0 || !url || !rawKey) {
    return { ok: false, issues }
  }

  return {
    ok: true,
    config: { url, publishableKey: rawKey.trim(), keyVariable },
  }
}

const browserSource: Record<string, string | undefined> = {
  [SUPABASE_URL_VARIABLE]: import.meta.env.VITE_SUPABASE_URL,
  [PUBLISHABLE_KEY_VARIABLE]: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  [LEGACY_ANON_KEY_VARIABLE]: import.meta.env.VITE_SUPABASE_ANON_KEY,
}

/** Evaluated once at module load; the app renders a setup screen when invalid. */
export const supabaseEnvironment = readSupabaseEnvironment(browserSource)

export const supabaseEnvironmentVariables = {
  url: SUPABASE_URL_VARIABLE,
  publishableKey: PUBLISHABLE_KEY_VARIABLE,
  legacyAnonKey: LEGACY_ANON_KEY_VARIABLE,
} as const
