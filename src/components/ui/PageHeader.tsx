import type { ReactNode } from 'react'

import { PreviewDataBadge } from '@/components/ui/PreviewDataBadge'
import { cn } from '@/lib/cn'

export interface PageHeaderProps {
  title: string
  description?: string
  actions?: ReactNode
  preview?: boolean
  className?: string
}

export function PageHeader({
  title,
  description,
  actions,
  preview = false,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn('flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between', className)}
    >
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-balance text-ink sm:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm text-ink-subtle sm:text-base">{description}</p>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {preview ? <PreviewDataBadge /> : null}
        {actions}
      </div>
    </header>
  )
}
