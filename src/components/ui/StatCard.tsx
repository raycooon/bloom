import type { ReactNode } from 'react'

import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/cn'

export type StatTone = 'sage' | 'warm' | 'lavender' | 'neutral'

export interface StatCardProps {
  label: string
  value: string
  caption?: string
  icon: ReactNode
  tone?: StatTone
  className?: string
}

const tones: Record<StatTone, string> = {
  sage: 'bg-accent-soft text-accent-strong',
  warm: 'bg-warm text-ink',
  lavender: 'bg-lavender text-ink',
  neutral: 'bg-canvas-sunken text-ink-subtle',
}

export function StatCard({ label, value, caption, icon, tone = 'sage', className }: StatCardProps) {
  return (
    <Card className={cn('p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-ink-subtle">{label}</p>
        <span
          aria-hidden="true"
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-full',
            tones[tone],
          )}
        >
          {icon}
        </span>
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-ink tabular-nums">{value}</p>
      {caption ? <p className="mt-1 text-xs text-ink-subtle">{caption}</p> : null}
    </Card>
  )
}
