import { ArrowDown, ArrowUp, Minus } from 'lucide-react'

import { PixelAvatar } from '@/components/ui/PixelAvatar'
import type { LeaderboardEntry } from '@/features/leaderboard/types'
import { cn } from '@/lib/cn'

export interface RankingRowProps {
  rank: number
  entry: LeaderboardEntry
  isCurrentUser?: boolean
  compact?: boolean
}

function RankMovement({ previousRank, rank }: { previousRank: number; rank: number }) {
  const delta = previousRank - rank

  if (delta === 0) {
    return (
      <span className="inline-flex text-ink-muted" aria-label="No change in rank">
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

export function RankingRow({
  rank,
  entry,
  isCurrentUser = false,
  compact = false,
}: RankingRowProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-1 rounded-control px-2 py-2.5 sm:gap-3 sm:px-3',
        isCurrentUser && 'bg-accent-soft',
      )}
    >
      <span className="w-5 shrink-0 text-right text-sm font-semibold text-ink-subtle tabular-nums">
        {rank}
      </span>
      <span className="flex w-6 shrink-0 justify-center">
        <RankMovement previousRank={entry.previousRank} rank={rank} />
      </span>
      <PixelAvatar
        look={entry.look}
        label={`${entry.displayName} preview avatar`}
        size={compact ? 32 : 40}
        className="mx-1 shrink-0 sm:mx-0"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{entry.displayName}</p>
        {!compact ? (
          <p className="truncate text-xs text-ink-subtle">
            @{entry.username} · Level {entry.level}
          </p>
        ) : null}
      </div>
      <span className="shrink-0 text-sm font-semibold text-ink tabular-nums">
        {entry.xp.toLocaleString('en-GB')}
        <span className="ml-1 text-xs font-normal text-ink-subtle">XP</span>
      </span>
    </div>
  )
}
