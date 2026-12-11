import { useState } from 'react'
import { ChevronsUpDown, CircleUser, LogOut, Settings } from 'lucide-react'

import { paths } from '@/app/routes'
import { Dropdown } from '@/components/ui/Dropdown'
import type { DropdownItem } from '@/components/ui/Dropdown'
import { PixelAvatar } from '@/components/ui/PixelAvatar'
import { useAuth } from '@/features/auth/context/auth-context'
import { PREVIEW_USER } from '@/fixtures/preview-data'

export interface AccountMenuProps {
  /** `sidebar` shows the full identity card; `header` shows only the avatar. */
  variant?: 'sidebar' | 'header'
}

/**
 * The single home for account actions. Both layouts open the same menu, and sign-out
 * starts from here so the action is never duplicated with its own state.
 */
export function AccountMenu({ variant = 'sidebar' }: AccountMenuProps) {
  const { signOut } = useAuth()
  const [isSigningOut, setIsSigningOut] = useState(false)

  const isHeader = variant === 'header'
  const label = isHeader ? 'Open account menu' : 'Open account menu for Maya'

  async function handleSignOut() {
    if (isSigningOut) return

    setIsSigningOut(true)

    try {
      // The provider ends the local session even when the revoke request fails, so a
      // network problem can never leave the user inside the shell.
      await signOut()
    } finally {
      setIsSigningOut(false)
    }
  }

  const items: DropdownItem[] = [
    {
      label: 'View profile',
      to: paths.profile,
      icon: <CircleUser size={16} />,
    },
    {
      label: 'Settings',
      to: paths.settings,
      icon: <Settings size={16} />,
    },
    {
      label: isSigningOut ? 'Signing out…' : 'Sign out',
      icon: <LogOut size={16} />,
      onSelect: () => void handleSignOut(),
      tone: 'danger',
      separatorBefore: true,
      disabled: isSigningOut,
    },
  ]

  return (
    <Dropdown
      label={label}
      side={isHeader ? 'bottom' : 'top'}
      align={isHeader ? 'end' : 'start'}
      className={isHeader ? undefined : 'w-full'}
      triggerClassName={
        isHeader
          ? 'flex size-11 items-center justify-center rounded-control transition-colors duration-150 hover:bg-canvas-sunken'
          : 'flex w-full items-center gap-3 rounded-card border border-line bg-surface p-3 text-left transition-colors duration-150 hover:bg-canvas-sunken'
      }
      trigger={
        isHeader ? (
          <PixelAvatar look={PREVIEW_USER.look} label="Preview avatar for Maya" size={32} />
        ) : (
          <>
            <PixelAvatar look={PREVIEW_USER.look} label="Preview avatar for Maya" size={36} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-ink">
                {PREVIEW_USER.displayName}
              </span>
              <span className="block text-xs text-ink-subtle">
                Level {PREVIEW_USER.level} · Preview
              </span>
            </span>
            <ChevronsUpDown aria-hidden="true" size={16} className="shrink-0 text-ink-subtle" />
          </>
        )
      }
      items={items}
    />
  )
}
