import { Settings } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Brand } from '@/components/layout/Brand'
import { paths } from '@/app/routes'

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex min-h-14 items-center justify-between border-b border-line bg-canvas px-4 pt-[env(safe-area-inset-top)] lg:hidden">
      <Brand />
      <Link
        to={paths.settings}
        aria-label="Settings"
        className="flex size-11 items-center justify-center rounded-control text-ink-subtle transition-colors hover:bg-canvas-sunken hover:text-ink"
      >
        <Settings aria-hidden="true" size={20} strokeWidth={1.75} />
      </Link>
    </header>
  )
}
