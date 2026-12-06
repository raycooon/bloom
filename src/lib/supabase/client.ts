import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'

import { supabaseEnvironment } from '@/lib/env'
import type { Database } from '@/types/database'

export type BloomSupabaseClient = SupabaseClient<Database>

let cachedClient: BloomSupabaseClient | null = null

/**
 * The single browser client. Returning null (instead of throwing during import) keeps
 * the app bootable when configuration is missing so the setup screen can explain what
 * to provide.
 *
 * Session storage uses a Bloom-specific key, persists across refreshes and refreshes
 * tokens in the background. `flowType: 'implicit'` keeps emailed recovery links
 * usable when they open in a different browser from the one that requested them.
 */
export function getSupabaseClient(): BloomSupabaseClient | null {
  if (!supabaseEnvironment.ok) return null

  if (!cachedClient) {
    cachedClient = createClient<Database>(
      supabaseEnvironment.config.url,
      supabaseEnvironment.config.publishableKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'implicit',
          storageKey: 'bloom.auth',
        },
      },
    )
  }

  return cachedClient
}
