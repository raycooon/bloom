import { createContext, useContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'

import type { BloomSupabaseClient } from '@/lib/supabase/client'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'unconfigured'

export interface AuthContextValue {
  status: AuthStatus
  user: User | null
  session: Session | null
  isPasswordRecovery: boolean
  client: BloomSupabaseClient | null
  signOut: () => Promise<void>
  /** Ends the recovery-only UI state while keeping the now-updated session signed in. */
  completePasswordRecovery: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return value
}
