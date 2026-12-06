import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'

import { signOut as signOutRequest } from '@/features/auth/api/auth'
import { AuthContext } from '@/features/auth/context/auth-context'
import type { AuthStatus } from '@/features/auth/context/auth-context'
import {
  clearPasswordRecovery,
  hasPasswordRecoveryMarker,
  markPasswordRecovery,
} from '@/features/auth/lib/recovery'
import { getSupabaseClient } from '@/lib/supabase/client'
import type { BloomSupabaseClient } from '@/lib/supabase/client'

export interface AuthProviderProps {
  children: ReactNode
  /** Injectable for tests; production uses the single browser client. */
  client?: BloomSupabaseClient | null
}

export function AuthProvider({ children, client: providedClient }: AuthProviderProps) {
  const client = providedClient === undefined ? getSupabaseClient() : providedClient

  const [status, setStatus] = useState<AuthStatus>(client ? 'loading' : 'unconfigured')
  const [session, setSession] = useState<Session | null>(null)
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(hasPasswordRecoveryMarker)

  useEffect(() => {
    if (!client) return

    let active = true

    const { data } = client.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return

      if (event === 'PASSWORD_RECOVERY') {
        markPasswordRecovery()
        setIsPasswordRecovery(true)
      }

      if (event === 'SIGNED_OUT') {
        clearPasswordRecovery()
        setIsPasswordRecovery(false)
      }

      setSession(nextSession)
      setStatus(nextSession ? 'authenticated' : 'unauthenticated')
    })

    // Closing the loading gate only after storage has been read avoids a redirect
    // flash for users who already have a session.
    void client.auth
      .getSession()
      .then(({ data: { session: restored } }) => {
        if (!active) return
        setSession(restored)
        setStatus(restored ? 'authenticated' : 'unauthenticated')
      })
      .catch(() => {
        if (!active) return
        setSession(null)
        setStatus('unauthenticated')
      })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [client])

  const signOut = useCallback(async () => {
    if (!client) return

    await signOutRequest(client)

    clearPasswordRecovery()
    setIsPasswordRecovery(false)
    setSession(null)
    setStatus('unauthenticated')
  }, [client])

  const value = useMemo(
    () => ({
      status,
      user: session?.user ?? null,
      session,
      isPasswordRecovery,
      client,
      signOut,
    }),
    [status, session, isPasswordRecovery, client, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
