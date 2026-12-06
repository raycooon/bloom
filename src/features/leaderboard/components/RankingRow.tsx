import { PixelAvatar } from '@/components/ui/PixelAvatar'
import { RankMovement } from '@/features/leaderboard/components/RankMovement'
import type { LeaderboardEntry } from '@/features/leaderboard/types'
import { cn } from '@/lib/cn'

export interface RankingRowProps {
  rank: number
  entry: LeaderboardEntry
  isCurrentUser?: boolean
  compact?: boolean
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
          <p className="hidden truncate text-xs text-ink-subtle sm:block">
            @{entry.username} · Level {entry.level}
          </p>
        ) : null}
        <p className="text-xs text-ink-subtle tabular-nums sm:hidden">
          {entry.xp.toLocaleString('en-GB')} XP
        </p>
      </div>
      <span className="hidden shrink-0 text-sm font-semibold text-ink tabular-nums sm:inline">
        {entry.xp.toLocaleString('en-GB')}
        <span className="ml-1 text-xs font-normal text-ink-subtle">XP</span>
      </span>
    </div>
  )
}
