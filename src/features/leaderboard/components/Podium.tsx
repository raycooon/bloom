import { Trophy } from 'lucide-react'

import { PixelAvatar } from '@/components/ui/PixelAvatar'
import { RankMovement } from '@/features/leaderboard/components/RankMovement'
import type { LeaderboardEntry } from '@/features/leaderboard/types'
import { cn } from '@/lib/cn'

export interface PodiumProps {
  entries: LeaderboardEntry[]
}

const rankStyles: Record<number, string> = {
  1: 'bg-warm text-ink',
  2: 'bg-canvas-sunken text-ink-subtle',
  3: 'bg-lavender text-ink',
}

export function Podium({ entries }: PodiumProps) {
  const [first, second, third] = entries
  const displayOrder = [
    { entry: second, rank: 2 },
    { entry: first, rank: 1 },
    { entry: third, rank: 3 },
  ].filter((item): item is { entry: LeaderboardEntry; rank: number } => Boolean(item.entry))

  if (displayOrder.length === 0) return null

  return (
    <section aria-label="Top three this period">
      <div className="grid grid-cols-3 items-end gap-2 sm:gap-4">
        {displayOrder.map(({ entry, rank }) => (
          <article
            key={entry.id}
            className={cn(
              'relative rounded-card border px-2 pt-7 pb-4 text-center sm:px-4',
              rank === 1
                ? 'border-accent-strong/40 bg-accent-soft sm:pb-7'
                : 'border-line bg-surface',
            )}
          >
            <span
              className={cn(
                'absolute top-0 left-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-line text-xs font-semibold tabular-nums',
                rankStyles[rank],
              )}
            >
              {rank === 1 ? (
                <Trophy aria-hidden="true" size={13} />
              ) : (
                <span aria-hidden="true">{rank}</span>
              )}
              <span className="sr-only">Rank {rank}</span>
            </span>

            <PixelAvatar
              look={entry.look}
              label={`${entry.displayName} preview avatar`}
              size={56}
              className="mx-auto shrink-0"
            />
            <p className="mt-2.5 line-clamp-2 min-h-9 text-sm leading-snug font-semibold text-ink">
              {entry.displayName}
            </p>
            <p className="text-xs text-ink-subtle">Level {entry.level}</p>
            <p className="mt-2 text-sm font-semibold text-ink tabular-nums">
              {entry.xp.toLocaleString('en-GB')} XP
            </p>
            <div className="mt-1.5 flex justify-center">
              <RankMovement previousRank={entry.previousRank} rank={rank} />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
