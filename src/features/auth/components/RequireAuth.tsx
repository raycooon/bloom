import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { paths } from '@/app/routes'
import { FullPageStatus } from '@/components/ui/FullPageStatus'
import { useAuth } from '@/features/auth/context/auth-context'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { status, isPasswordRecovery } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <FullPageStatus
        title="Restoring your session"
        description="One moment while we open your Bloom space."
      />
    )
  }

  // A recovery link signs the user in, so without this a link could be used to browse
  // the app instead of only choosing a new password.
  if (status === 'authenticated' && isPasswordRecovery) {
    return <Navigate to={paths.resetPassword} replace />
  }

  if (status === 'unauthenticated') {
    const from = `${location.pathname}${location.search}${location.hash}`
    return <Navigate to={paths.login} replace state={{ from }} />
  }

  if (status === 'unconfigured') {
    // The app shell renders the setup screen before routing exists; this is a guard
    // against a provider mounted without configuration.
    return null
  }

  return <>{children}</>
}
