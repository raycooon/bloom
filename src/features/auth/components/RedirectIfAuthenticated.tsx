import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { FullPageStatus } from '@/components/ui/FullPageStatus'
import { useAuth } from '@/features/auth/context/auth-context'
import { safeRedirectPath } from '@/features/auth/lib/redirect'

/** Keeps signed-in users out of login, registration and reset-request screens. */
export function RedirectIfAuthenticated({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <FullPageStatus
        title="Restoring your session"
        description="One moment while we open your Bloom space."
      />
    )
  }

  if (status === 'authenticated') {
    // `from` is written by RequireAuth when it turns an unauthenticated deep link away.
    const state = location.state as { from?: unknown } | null
    return <Navigate to={safeRedirectPath(state?.from)} replace />
  }

  return <>{children}</>
}
