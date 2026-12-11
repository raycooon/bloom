import { Settings } from 'lucide-react'

import { AccountMenu } from '@/components/layout/AccountMenu'
import { Brand } from '@/components/layout/Brand'
import { NavItem } from '@/components/layout/NavItem'
import { PRIMARY_NAVIGATION } from '@/components/layout/navigation'
import { paths } from '@/app/routes'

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

        <AccountMenu />
      </div>
    </aside>
  )
}
