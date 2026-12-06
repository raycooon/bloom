import { CalendarDays, Clock3, Flame, ListChecks } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { paths } from '@/app/routes'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { PixelAvatar } from '@/components/ui/PixelAvatar'
import { PreviewDataBadge } from '@/components/ui/PreviewDataBadge'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { StatCard } from '@/components/ui/StatCard'
import { ActivityHeatmap } from '@/features/analytics/components/ActivityHeatmap'
import { sumMinutes } from '@/features/analytics/lib/heatmap'
import { ActivityFeed } from '@/features/friends/components/ActivityFeed'
import { FocusHero } from '@/features/home/components/FocusHero'
import { greetingForHour } from '@/features/home/lib/greeting'
import { RankingRow } from '@/features/leaderboard/components/RankingRow'
import {
  FRIEND_ACTIVITY,
  HEATMAP_DAYS,
  LEADERBOARDS,
  PREVIEW_LEAGUE,
  PREVIEW_NOW,
  PREVIEW_USER,
} from '@/fixtures/preview-data'
import { formatDayLabel, formatMinutes } from '@/lib/date'

const inlineLinkClass =
  'text-sm font-medium text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-ink'

const weeklyStandings = [...LEADERBOARDS.weekly].sort((left, right) => right.xp - left.xp)

export function HomePage() {
  const [focusInfoOpen, setFocusInfoOpen] = useState(false)

  const today = HEATMAP_DAYS[HEATMAP_DAYS.length - 1]
  const todayMinutes = today?.minutes ?? 0
  const todaySessions = today?.sessions ?? 0
  const weekMinutes = sumMinutes(HEATMAP_DAYS.slice(-7))

  const currentIndex = weeklyStandings.findIndex(
    (entry) => entry.username === PREVIEW_USER.username,
  )
  const currentRank = currentIndex >= 0 ? currentIndex + 1 : 0
  const currentEntry = weeklyStandings[currentIndex]
  const topThree = weeklyStandings.slice(0, 3)
  const currentInTopThree = currentRank >= 1 && currentRank <= 3
  const greeting = greetingForHour(PREVIEW_NOW.getHours())

  return (
    <div className="space-y-6 sm:space-y-8">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-5">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-balance text-ink sm:text-3xl">
            {greeting}, {PREVIEW_USER.displayName}
          </h1>
          <p className="mt-1.5 text-sm text-ink-subtle sm:text-base">
            {formatDayLabel(PREVIEW_NOW)} · {formatMinutes(todayMinutes)} focused so far today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <PreviewDataBadge />
          <div className="flex items-center gap-2 rounded-card border border-line bg-surface py-2 pr-3 pl-1.5 sm:gap-3 sm:pr-4 sm:pl-2">
            <PixelAvatar
              look={PREVIEW_USER.look}
              label="Preview avatar for Maya"
              size={40}
              className="shrink-0"
            />
            <div>
              <div className="flex items-baseline gap-1.5">
                <p className="text-sm font-semibold text-ink">Level {PREVIEW_USER.level}</p>
                <p className="text-xs text-ink-subtle tabular-nums">
                  {PREVIEW_USER.xp.toLocaleString('en-GB')} XP
                </p>
              </div>
              <ProgressBar
                className="mt-1.5 w-28 sm:w-36"
                value={PREVIEW_USER.xp}
                max={PREVIEW_USER.xpToNext}
                label="Level progress"
                valueText={`${PREVIEW_USER.xp} of ${PREVIEW_USER.xpToNext} XP`}
                size="sm"
              />
            </div>
          </div>
        </div>
      </header>

      <FocusHero onStart={() => setFocusInfoOpen(true)} />

      <section aria-labelledby="overview-heading">
        <h2 id="overview-heading" className="mb-3 text-lg font-semibold text-ink">
          Today at a glance
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Today"
            value={formatMinutes(todayMinutes)}
            caption={`${todaySessions} sessions completed`}
            icon={<Clock3 aria-hidden="true" size={18} />}
            tone="sage"
          />
          <StatCard
            label="Current streak"
            value={`${PREVIEW_USER.streak} days`}
            caption={`Longest ${PREVIEW_USER.longestStreak} days`}
            icon={<Flame aria-hidden="true" size={18} />}
            tone="warm"
          />
          <StatCard
            label="Sessions"
            value={PREVIEW_USER.totalSessions.toLocaleString('en-GB')}
            caption="All time"
            icon={<ListChecks aria-hidden="true" size={18} />}
            tone="lavender"
          />
          <StatCard
            label="This week"
            value={formatMinutes(weekMinutes)}
            caption="Monday to today"
            icon={<CalendarDays aria-hidden="true" size={18} />}
            tone="neutral"
          />
        </div>
      </section>

      <Card>
        <CardHeader title="Focus activity" description="Your recent study rhythm, day by day." />
        <CardContent>
          <ActivityHeatmap days={HEATMAP_DAYS} />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Friends"
            description="Small wins from your circle."
            action={
              <Link to={paths.friends} className={inlineLinkClass}>
                View friends
              </Link>
            }
          />
          <CardContent>
            <ActivityFeed items={FRIEND_ACTIVITY} limit={3} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Weekly league"
            description={`${PREVIEW_LEAGUE.name} · ${PREVIEW_LEAGUE.weekLabel}`}
            action={
              <Link to={paths.leaderboard} className={inlineLinkClass}>
                View leaderboard
              </Link>
            }
          />
          <CardContent className="space-y-1">
            {topThree.map((entry, index) => (
              <RankingRow
                key={entry.id}
                rank={index + 1}
                entry={entry}
                compact
                isCurrentUser={entry.username === PREVIEW_USER.username}
              />
            ))}

            {!currentInTopThree && currentEntry ? (
              <div className="mt-2 border-t border-line pt-2">
                <RankingRow rank={currentRank} entry={currentEntry} compact isCurrentUser />
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Modal
        open={focusInfoOpen}
        onClose={() => setFocusInfoOpen(false)}
        title="The focus timer is next"
        description="This dashboard is Bloom's design foundation, not a live session."
        footer={<Button onClick={() => setFocusInfoOpen(false)}>Got it</Button>}
      >
        <p>
          When the timer lands you will choose a duration and subject, pause without losing focus
          time, and finish with XP, streak and league updates. Until then, this screen shows sample
          data.
        </p>
      </Modal>
    </div>
  )
}
