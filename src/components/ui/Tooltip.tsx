import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface TooltipProps {
  label: string
  children: ReactNode
  align?: 'start' | 'center' | 'end'
  className?: string
}

/**
 * Wraps a small trigger (usually an icon). The trigger itself is keyboard focusable
 * and carries the same text as an accessible label; the bubble is a visual duplicate.
 */
export function Tooltip({ label, children, align = 'center', className }: TooltipProps) {
  return (
    <span className={cn('group relative inline-flex items-center', className)}>
      <button
        type="button"
        aria-label={label}
        className="-m-1.5 inline-flex items-center rounded-full p-1.5 text-ink-muted transition-colors duration-150 hover:text-ink"
      >
        {children}
      </button>
      <span
        role="tooltip"
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute bottom-full z-30 mb-2 w-max max-w-60 rounded-lg bg-ink px-2.5 py-1.5 text-left text-xs leading-snug font-normal text-canvas opacity-0 shadow-float transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100',
          align === 'start' ? 'left-0' : align === 'end' ? 'right-0' : 'left-1/2 -translate-x-1/2',
        )}
      >
        {label}
      </span>
    </span>
  )
}
