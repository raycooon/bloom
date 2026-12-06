import { Clock3, Flame, Layers, Lock, Moon, Sprout, Sunrise, Trophy } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'
import type { Achievement, AchievementIcon } from '@/features/profile/types'
import { cn } from '@/lib/cn'

const ICONS: Record<AchievementIcon, LucideIcon> = {
  sprout: Sprout,
  clock: Clock3,
  flame: Flame,
  stack: Layers,
  trophy: Trophy,
  sunrise: Sunrise,
  moon: Moon,
}

export interface AchievementCardProps {
  achievement: Achievement
}

export function AchievementCard({ achievement }: AchievementCardProps) {
  const Icon = ICONS[achievement.icon]

  return (
    <article
      className={cn(
        'rounded-card border p-4',
        achievement.unlocked ? 'border-line bg-surface' : 'border-dashed border-line bg-canvas',
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-full',
            achievement.unlocked
              ? 'bg-accent-soft text-accent-strong'
              : 'bg-canvas-sunken text-ink-muted',
          )}
        >
          <Icon size={18} strokeWidth={1.75} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-ink">{achievement.name}</h3>
            {!achievement.unlocked ? (
              <Lock aria-label="Locked" size={12} className="shrink-0 text-ink-muted" />
            ) : null}
          </div>
          <p className="mt-0.5 text-xs text-ink-subtle">{achievement.description}</p>
          <div className="mt-2.5">
            {achievement.unlocked ? (
              <Badge tone="accent" size="sm">
                {achievement.unlockedLabel ?? 'Unlocked'}
              </Badge>
            ) : (
              <Badge tone="outline" size="sm">
                Not unlocked yet
              </Badge>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
