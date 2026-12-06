import { Settings } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Brand } from '@/components/layout/Brand'
import { NavItem } from '@/components/layout/NavItem'
import { PRIMARY_NAVIGATION } from '@/components/layout/navigation'
import { PixelAvatar } from '@/components/ui/PixelAvatar'
import { paths } from '@/app/routes'
import { PREVIEW_USER } from '@/fixtures/preview-data'

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[var(--bloom-sidebar-width)] flex-col border-r border-line bg-canvas px-4 py-5 lg:flex">
      <Brand />

      <nav aria-label="Primary" className="mt-8 flex flex-col gap-1">
        {PRIMARY_NAVIGATION.map((item) => (
          <NavItem key={item.to} {...item} />
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <nav aria-label="Secondary">
          <NavItem label="Settings" to={paths.settings} icon={Settings} />
        </nav>

        <div className="rounded-card border border-line bg-surface p-3">
          <Link to={paths.profile} className="flex items-center gap-3 rounded-control">
            <PixelAvatar look={PREVIEW_USER.look} label="Preview avatar for Maya" size={36} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-ink">
                {PREVIEW_USER.displayName}
              </span>
              <span className="block text-xs text-ink-subtle">
                Level {PREVIEW_USER.level} · Preview
              </span>
            </span>
          </Link>
        </div>
      </div>
    </aside>
  )
}
