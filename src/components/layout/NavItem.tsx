import { NavLink } from 'react-router-dom'

import type { NavigationItem } from '@/components/layout/navigation'
import { cn } from '@/lib/cn'

export interface NavItemProps extends NavigationItem {
  variant?: 'sidebar' | 'mobile'
  onNavigate?: () => void
}

export function NavItem({ label, to, icon: Icon, variant = 'sidebar', onNavigate }: NavItemProps) {
  const isMobile = variant === 'mobile'

  return (
    <NavLink
      to={to}
      end={to === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'transition-colors duration-150',
          isMobile
            ? 'flex min-h-14 flex-col items-center justify-center gap-1 px-1 pt-1 pb-1.5 text-[11px] font-medium'
            : 'flex min-h-10 items-center gap-3 rounded-control px-3 text-sm font-medium',
          isActive
            ? isMobile
              ? 'text-ink'
              : 'bg-accent-soft text-ink'
            : isMobile
              ? 'text-ink-subtle hover:text-ink'
              : 'text-ink-subtle hover:bg-canvas-sunken hover:text-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={isMobile ? 20 : 18}
            strokeWidth={isActive ? 2 : 1.75}
            aria-hidden="true"
            className={cn(
              'shrink-0 transition-colors',
              isActive ? 'text-accent-strong' : 'text-current',
            )}
          />
          <span>{label}</span>
          {!isMobile && isActive ? (
            <span aria-hidden="true" className="ml-auto size-1.5 rounded-full bg-accent-strong" />
          ) : null}
        </>
      )}
    </NavLink>
  )
}
