import { RouterProvider } from 'react-router-dom'

import { router } from '@/app/router'
import { AuthProvider } from '@/features/auth/components/AuthProvider'
import { ConfigurationScreen } from '@/features/auth/components/ConfigurationScreen'
import { useAuth } from '@/features/auth/context/auth-context'

/**
 * Keeps the whole route tree inside the auth context, and replaces it with setup
 * instructions when the browser build has no usable Supabase configuration instead of
 * rendering a blank page.
 */
function AppContent() {
  const { status } = useAuth()

  if (status === 'unconfigured') {
    return <ConfigurationScreen />
  }

  return <RouterProvider router={router} />
}

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
