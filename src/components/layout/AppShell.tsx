import { Outlet, useLocation } from 'react-router-dom'

import { MobileHeader } from '@/components/layout/MobileHeader'
import { MobileNav } from '@/components/layout/MobileNav'
import { Sidebar } from '@/components/layout/Sidebar'

export function AppShell() {
  const { pathname } = useLocation()

  return (
    <div className="min-h-dvh bg-canvas">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink focus:shadow-float"
      >
        Skip to content
      </a>

      <Sidebar />
      <MobileHeader />

      <div className="lg:pl-[var(--bloom-sidebar-width)]">
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[var(--bloom-content-max)] px-4 pt-6 pb-[calc(7rem_+_env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:pt-10 lg:pb-12"
        >
          <div key={pathname} className="animate-page-in">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileNav />
    </div>
  )
}
