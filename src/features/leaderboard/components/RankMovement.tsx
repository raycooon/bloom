import { ArrowDown, ArrowUp, Minus } from 'lucide-react'

import { cn } from '@/lib/cn'

export interface RankMovementProps {
  previousRank: number
  rank: number
  className?: string
}

export function RankMovement({ previousRank, rank, className }: RankMovementProps) {
  const delta = previousRank - rank

  if (delta === 0) {
    return (
      <span className={cn('inline-flex text-ink-muted', className)} aria-label="No change in rank">
        <Minus aria-hidden="true" size={14} />
      </span>
    )
  }

  const movedUp = delta > 0
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-xs font-medium',
        movedUp ? 'text-accent-strong' : 'text-ink-subtle',
        className,
      )}
      aria-label={`${movedUp ? 'Up' : 'Down'} ${Math.abs(delta)} ${Math.abs(delta) === 1 ? 'place' : 'places'}`}
    >
      {movedUp ? (
        <ArrowUp aria-hidden="true" size={14} />
      ) : (
        <ArrowDown aria-hidden="true" size={14} />
      )}
      {Math.abs(delta)}
    </span>
  )
}
