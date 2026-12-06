import { createBrowserRouter } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'

import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { paths } from '@/app/routes'
import { AppShell } from '@/components/layout/AppShell'
import { HomePage } from '@/features/home/pages/HomePage'

/**
 * Route table kept separate from the browser router so tests can mount it with a
 * memory router.
 */
export const appRoutes: RouteObject[] = [
  {
    path: paths.home,
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export const router = createBrowserRouter(appRoutes)
