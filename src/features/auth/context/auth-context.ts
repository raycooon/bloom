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
  /**
   * Set when this device is signed out but the server could not be told. Shown on the
   * login screen so the user is not left believing the remote session ended.
   */
  signOutWarning: string | null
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
