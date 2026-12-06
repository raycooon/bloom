import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

export type BadgeTone = 'neutral' | 'accent' | 'warm' | 'lavender' | 'outline'
export type BadgeSize = 'sm' | 'md'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone
  size?: BadgeSize
}

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-canvas-sunken text-ink-subtle',
  accent: 'bg-accent-soft text-ink',
  warm: 'bg-warm text-ink',
  lavender: 'bg-lavender text-ink',
  outline: 'border border-line bg-surface text-ink-subtle',
}

const sizes: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-[11px]',
  md: 'px-2.5 py-1 text-xs',
}

export function Badge({ tone = 'neutral', size = 'sm', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap',
        tones[tone],
        sizes[size],
        className,
      )}
      {...props}
    />
  )
}
