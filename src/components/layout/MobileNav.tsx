import { NavItem } from '@/components/layout/NavItem'
import { PRIMARY_NAVIGATION } from '@/components/layout/navigation'

export function MobileNav() {
  return (
    <nav
      aria-label="Primary mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {PRIMARY_NAVIGATION.map((item) => (
          <NavItem key={item.to} {...item} variant="mobile" />
        ))}
      </div>
    </nav>
  )
}
