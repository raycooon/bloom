import type { ReactNode } from 'react'

import { BloomMark } from '@/components/layout/Brand'
import { cn } from '@/lib/cn'

export interface FullPageStatusProps {
  title: string
  description: string
  children?: ReactNode
  className?: string
}

/** Used only while a session or profile is being restored, never as decoration. */
export function FullPageStatus({ title, description, children, className }: FullPageStatusProps) {
  return (
    <div
      className={cn(
        'flex min-h-dvh flex-col items-center justify-center bg-canvas px-5 py-12 text-center',
        className,
      )}
    >
      <BloomMark size={40} />
      <h1 className="mt-5 text-xl font-semibold tracking-tight text-ink">{title}</h1>
      <p role="status" aria-live="polite" className="mt-1.5 max-w-sm text-sm text-ink-subtle">
        {description}
      </p>
      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  )
}
