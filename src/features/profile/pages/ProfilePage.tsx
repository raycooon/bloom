import { BookOpen, CalendarDays, Clock3, Flame, Trophy } from 'lucide-react'

import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { PixelAvatar } from '@/components/ui/PixelAvatar'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { StatCard } from '@/components/ui/StatCard'
import { AchievementCard } from '@/features/profile/components/AchievementCard'
import { ACHIEVEMENTS, PREVIEW_USER, RECENT_SESSIONS } from '@/fixtures/preview-data'
import { formatMinutes } from '@/lib/date'

export function ProfilePage() {
  const unlockedCount = ACHIEVEMENTS.filter((achievement) => achievement.unlocked).length
  const xpRemaining = Math.max(PREVIEW_USER.xpToNext - PREVIEW_USER.xp, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Your Bloom story so far — the hours, the streak and the small things you have unlocked."
        preview
      />

      <Card>
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <PixelAvatar
            look={PREVIEW_USER.look}
            label={`Preview avatar for ${PREVIEW_USER.displayName}`}
            size={96}
            className="shrink-0"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                {PREVIEW_USER.displayName}
              </h2>
              <Badge tone="accent" size="sm">
                Level {PREVIEW_USER.level}
              </Badge>
            </div>
            <p className="mt-0.5 text-sm text-ink-subtle">
              @{PREVIEW_USER.username} · {PREVIEW_USER.joinedLabel}
            </p>

            <div className="mt-4 max-w-sm">
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-xs">
                <span className="font-medium text-ink">Level {PREVIEW_USER.level}</span>
                <span className="text-ink-subtle tabular-nums">
                  {PREVIEW_USER.xp.toLocaleString('en-GB')} /{' '}
                  {PREVIEW_USER.xpToNext.toLocaleString('en-GB')} XP
                </span>
              </div>
              <ProgressBar
                value={PREVIEW_USER.xp}
                max={PREVIEW_USER.xpToNext}
                label="Progress to next level"
                valueText={`${PREVIEW_USER.xp} of ${PREVIEW_USER.xpToNext} XP`}
              />
              <p className="mt-1.5 text-xs text-ink-subtle">
                {xpRemaining.toLocaleString('en-GB')} XP to level {PREVIEW_USER.level + 1}
              </p>
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-3 rounded-control border border-line bg-canvas px-4 py-3 text-center sm:flex sm:flex-col">
            <Flame aria-hidden="true" size={18} className="text-accent-strong" />
            <div>
              <p className="text-lg font-semibold text-ink tabular-nums">{PREVIEW_USER.streak}</p>
              <p className="text-[11px] text-ink-subtle">day streak</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total focus"
          value={`${PREVIEW_USER.totalHours}h`}
          caption="Across all sessions"
          icon={<Clock3 aria-hidden="true" size={18} />}
          tone="sage"
        />
        <StatCard
          label="Completed sessions"
          value={PREVIEW_USER.totalSessions.toLocaleString('en-GB')}
          caption="All time"
          icon={<CalendarDays aria-hidden="true" size={18} />}
          tone="lavender"
        />
        <StatCard
          label="Current streak"
          value={`${PREVIEW_USER.streak} days`}
          caption="Keep it gentle and steady"
          icon={<Flame aria-hidden="true" size={18} />}
          tone="warm"
        />
        <StatCard
          label="Longest streak"
          value={`${PREVIEW_USER.longestStreak} days`}
          caption="Your personal best"
          icon={<Trophy aria-hidden="true" size={18} />}
          tone="neutral"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-labelledby="achievements-heading">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="achievements-heading" className="text-lg font-semibold text-ink">
              Achievements
            </h2>
            <Badge tone="neutral" size="sm">
              {unlockedCount} of {ACHIEVEMENTS.length} unlocked
            </Badge>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
            {ACHIEVEMENTS.map((achievement) => (
              <li key={achievement.id}>
                <AchievementCard achievement={achievement} />
              </li>
            ))}
          </ul>
        </section>

        <Card className="self-start">
          <CardHeader
            title="Recent sessions"
            description="Your latest focus blocks."
            action={
              <Badge tone="outline" size="sm">
                {RECENT_SESSIONS.length} shown
              </Badge>
            }
          />
          <CardContent>
            <ul className="divide-y divide-line">
              {RECENT_SESSIONS.map((session) => (
                <li key={session.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-canvas-sunken text-ink-subtle"
                  >
                    <BookOpen size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{session.subject}</p>
                    <p className="truncate text-xs text-ink-subtle">{session.whenLabel}</p>
                  </div>
                  <Badge tone="neutral" size="sm">
                    {formatMinutes(session.minutes)}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
