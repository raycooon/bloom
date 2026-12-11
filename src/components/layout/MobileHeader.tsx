import { AccountMenu } from '@/components/layout/AccountMenu'
import { Brand } from '@/components/layout/Brand'

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex min-h-14 items-center justify-between border-b border-line bg-canvas px-4 pt-[env(safe-area-inset-top)] lg:hidden">
      <Brand />
      {/* One account trigger on mobile; Settings lives inside its menu. */}
      <AccountMenu variant="header" />
    </header>
  )
}
