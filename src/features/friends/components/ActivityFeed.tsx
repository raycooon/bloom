import { PixelAvatar } from '@/components/ui/PixelAvatar'
import type { FriendActivity } from '@/features/friends/types'
import { cn } from '@/lib/cn'

export interface ActivityFeedProps {
  items: FriendActivity[]
  limit?: number
  className?: string
}

export function ActivityFeed({ items, limit, className }: ActivityFeedProps) {
  const visibleItems = typeof limit === 'number' ? items.slice(0, limit) : items

  return (
    <ol className={cn('divide-y divide-line', className)}>
      {visibleItems.map((item) => (
        <li key={item.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
          <PixelAvatar
            look={item.look}
            label={`${item.displayName} preview avatar`}
            size={36}
            className="shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm leading-snug text-ink">
              <span className="font-medium">{item.displayName}</span> {item.summary}
            </p>
            <p className="mt-0.5 text-xs text-ink-subtle">{item.timeLabel}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
