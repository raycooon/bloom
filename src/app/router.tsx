import { createBrowserRouter } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'

import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { paths } from '@/app/routes'
import { AppShell } from '@/components/layout/AppShell'
import { RedirectIfAuthenticated } from '@/features/auth/components/RedirectIfAuthenticated'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import { AvatarPage } from '@/features/avatar/pages/AvatarPage'
import { FriendsPage } from '@/features/friends/pages/FriendsPage'
import { HomePage } from '@/features/home/pages/HomePage'
import { LeaderboardPage } from '@/features/leaderboard/pages/LeaderboardPage'
import { ProfilePage } from '@/features/profile/pages/ProfilePage'
import { SettingsPage } from '@/features/settings/pages/SettingsPage'

/**
 * Route table kept separate from the browser router so tests can mount it with a
 * memory router.
 */
export const appRoutes: RouteObject[] = [
  {
    path: paths.login,
    element: (
      <RedirectIfAuthenticated>
        <LoginPage />
      </RedirectIfAuthenticated>
    ),
  },
  {
    path: paths.register,
    element: (
      <RedirectIfAuthenticated>
        <RegisterPage />
      </RedirectIfAuthenticated>
    ),
  },
  {
    path: paths.forgotPassword,
    element: (
      <RedirectIfAuthenticated>
        <ForgotPasswordPage />
      </RedirectIfAuthenticated>
    ),
  },
  {
    // Deliberately outside RedirectIfAuthenticated: a recovery link signs the user in,
    // and this screen is the only place that session may go.
    path: paths.resetPassword,
    element: <ResetPasswordPage />,
  },
  {
    path: paths.home,
    element: (
      <RequireAuth>
        <AppShell />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: paths.leaderboard, element: <LeaderboardPage /> },
      { path: paths.friends, element: <FriendsPage /> },
      { path: paths.avatar, element: <AvatarPage /> },
      { path: paths.profile, element: <ProfilePage /> },
      { path: paths.settings, element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const router = createBrowserRouter(appRoutes)
