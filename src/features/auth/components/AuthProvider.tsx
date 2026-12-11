import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'

import { signOut as signOutRequest } from '@/features/auth/api/auth'
import { AuthContext } from '@/features/auth/context/auth-context'
import type { AuthStatus } from '@/features/auth/context/auth-context'
import { AuthError } from '@/features/auth/lib/errors'
import {
  clearPasswordRecovery,
  clearPasswordRecoveryComplete,
  completedRecoverySessionId,
  hasCompletedPasswordRecovery,
  hasPasswordRecoveryMarker,
  isRecoveryRedirect,
  isRecoverySession,
  markPasswordRecovery,
  markPasswordRecoveryComplete,
  readRecoveryAccessToken,
  sessionIdFromAccessToken,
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
  // The fragment is read synchronously because auth-js announces PASSWORD_RECOVERY only
  // after saving the session, which would otherwise leave one render where a guards-first
  // route tree treats the recovery session as an ordinary signed-in session. It only
  // seeds the flag: reconcileRecovery below insists the session itself came from an
  // emailed link before the reset screen is reachable.
  const [seededFromUrl] = useState(() => isRecoveryRedirect())
  // Held in memory only; it is compared with the restored session, never persisted.
  const [seededToken] = useState(() => readRecoveryAccessToken())
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(
    () => hasPasswordRecoveryMarker() || seededFromUrl,
  )
  // Last-resort latch for this tab only when neither localStorage nor the shared
  // cookie can persist completion; it cannot protect independently opened tabs.
  const completionRef = useRef(false)
  const [signOutWarning, setSignOutWarning] = useState<string | null>(null)

  useEffect(() => {
    if (!client) return

    let active = true
    let seedPending = seededFromUrl

    // One source of truth for the recovery flag, used by events and by the restored
    // session alike. A URL fragment or a marker alone is never enough: the session must
    // carry an emailed-link AMR and may not have already completed a recovery. A seed
    // also has to be the fragment that created this exact session, so a forged token
    // cannot borrow an existing recovery session. SIGNED_OUT has no session and clears,
    // while a restored recovery session still passes on refresh.
    const reconcileRecovery = (nextSession: Session | null) => {
      const seeded = seedPending
      seedPending = false

      const seedMatchesSession =
        seeded && seededToken !== null && nextSession?.access_token === seededToken
      const completed = completionRef.current || hasCompletedPasswordRecovery()

      const authorized =
        !completed &&
        isRecoverySession(nextSession) &&
        (hasPasswordRecoveryMarker() || seedMatchesSession)

      if (authorized) markPasswordRecovery()
      else clearPasswordRecovery()

      setIsPasswordRecovery(authorized)
    }

    /** Only a fresh emailed link, sign-out or an ordinary sign-in ends the latch. */
    const clearCompletionLatch = () => {
      clearPasswordRecoveryComplete()
      completionRef.current = false
    }

    const { data } = client.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return

      // A PASSWORD_RECOVERY event is not proof of a new link: replaying the completed
      // recovery URL also produces one. Only a different GoTrue session may reopen
      // recovery; the same session (or one whose identity cannot be established) keeps
      // the latch and stays closed. Mark first so reconciliation sees the marker.
      if (event === 'PASSWORD_RECOVERY') {
        const incomingSessionId = sessionIdFromAccessToken(nextSession?.access_token)
        const storedSessionId = completedRecoverySessionId()
        const latched = completionRef.current || hasCompletedPasswordRecovery()
        const isNewRecovery =
          !latched ||
          (storedSessionId !== null &&
            incomingSessionId !== null &&
            incomingSessionId !== storedSessionId)

        if (isNewRecovery) {
          clearCompletionLatch()
          markPasswordRecovery()
        }
      } else if (
        event === 'SIGNED_OUT' ||
        (event === 'SIGNED_IN' && !isRecoverySession(nextSession))
      ) {
        clearCompletionLatch()
      }

      // A new session proves the account is reachable again, so an earlier warning
      // about the revoke request no longer describes the current state.
      if (event === 'SIGNED_IN') setSignOutWarning(null)

      reconcileRecovery(nextSession)

      setSession(nextSession)
      setStatus(nextSession ? 'authenticated' : 'unauthenticated')
    })

    // Closing the loading gate only after storage has been read avoids a redirect
    // flash for users who already have a session.
    void client.auth
      .getSession()
      .then(({ data: { session: restored } }) => {
        if (!active) return
        reconcileRecovery(restored)
        setSession(restored)
        setStatus(restored ? 'authenticated' : 'unauthenticated')
      })
      .catch(() => {
        if (!active) return
        reconcileRecovery(null)
        setSession(null)
        setStatus('unauthenticated')
      })

    // A bfcache restore can bring back a document whose React state still says
    // authenticated even though the session was removed (for example by signing out in
    // this tab and leaving the page). Re-reading storage on restore closes that window.
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return

      void client.auth
        .getSession()
        .then(({ data: { session: restored } }) => {
          if (!active) return
          reconcileRecovery(restored)
          setSession(restored)
          setStatus(restored ? 'authenticated' : 'unauthenticated')
        })
        .catch(() => {
          if (!active) return
          reconcileRecovery(null)
          setSession(null)
          setStatus('unauthenticated')
        })
    }

    window.addEventListener('pageshow', handlePageShow)

    return () => {
      active = false
      window.removeEventListener('pageshow', handlePageShow)
      data.subscription.unsubscribe()
    }
  }, [client, seededFromUrl, seededToken])

  const signOut = useCallback(async () => {
    if (!client) return

    setSignOutWarning(null)

    try {
      await signOutRequest(client)
    } catch (error) {
      // auth-js removes the session and emits SIGNED_OUT before it asks the server to
      // revoke the refresh token, so the device is already signed out. Report the
      // remote failure but never keep the user inside the shell.
      setSignOutWarning(
        error instanceof AuthError && error.code === 'network'
          ? 'You are signed out on this device, but we could not reach Bloom’s server to end the session remotely.'
          : 'You are signed out on this device, but we could not confirm the session was ended remotely.',
      )
    }

    clearPasswordRecoveryComplete()
    completionRef.current = false
    clearPasswordRecovery()
    setIsPasswordRecovery(false)
    setSession(null)
    setStatus('unauthenticated')
  }, [client])

  const completePasswordRecovery = useCallback(() => {
    // Latch before clearing: the leftover `otp` session must never open recovery again.
    // Its session id is what later distinguishes a new link from a replay; when it cannot
    // be read the latch is still persisted without an id, which fails closed.
    markPasswordRecoveryComplete(sessionIdFromAccessToken(session?.access_token))
    completionRef.current = true
    clearPasswordRecovery()
    setIsPasswordRecovery(false)
  }, [session])

  const value = useMemo(
    () => ({
      status,
      user: session?.user ?? null,
      session,
      isPasswordRecovery,
      client,
      signOut,
      signOutWarning,
      completePasswordRecovery,
    }),
    [
      status,
      session,
      isPasswordRecovery,
      client,
      signOut,
      signOutWarning,
      completePasswordRecovery,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
