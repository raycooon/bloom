import { Info, Trophy } from 'lucide-react'
import { useState } from 'react'

import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Tabs } from '@/components/ui/Tabs'
import { tabId, tabPanelId } from '@/components/ui/tab-ids'
import { Tooltip } from '@/components/ui/Tooltip'
import { Podium } from '@/features/leaderboard/components/Podium'
import { RankingRow } from '@/features/leaderboard/components/RankingRow'
import {
  isLeaderboardPeriod,
  rankForUsername,
  sortByXp,
} from '@/features/leaderboard/lib/leaderboard'
import type { LeaderboardPeriod } from '@/features/leaderboard/types'
import { LEADERBOARDS, PREVIEW_LEAGUE, PREVIEW_USER } from '@/fixtures/preview-data'

const TAB_ID_BASE = 'leaderboard'

const periodTabs = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'daily', label: 'Daily' },
  { value: 'friends', label: 'Friends' },
]

export function LeaderboardPage() {
  const [period, setPeriod] = useState<LeaderboardPeriod>('weekly')

  const standings = sortByXp(LEADERBOARDS[period])
  const topThree = standings.slice(0, 3)
  const currentRank = rankForUsername(standings, PREVIEW_USER.username)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leaderboard"
        description="Friendly competition with the people who keep you going. Scores here are sample data."
        preview
        actions={
          <Badge tone="lavender" size="md">
            <Trophy aria-hidden="true" size={12} />
            Gold league
          </Badge>
        }
      />

      <Tabs
        items={periodTabs}
        value={period}
        onChange={(value) => {
          if (isLeaderboardPeriod(value)) setPeriod(value)
        }}
        idBase={TAB_ID_BASE}
        label="Leaderboard period"
      />

      <div
        role="tabpanel"
        id={tabPanelId(TAB_ID_BASE, period)}
        aria-labelledby={tabId(TAB_ID_BASE, period)}
        className="space-y-6"
      >
        <div className="flex flex-col gap-3 rounded-card border border-line bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-lavender text-ink">
              <Trophy aria-hidden="true" size={18} />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Gold league</p>
              <p className="text-xs text-ink-subtle">
                {PREVIEW_LEAGUE.weekLabel} · {PREVIEW_LEAGUE.endsLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-ink-subtle">
            <span>{PREVIEW_LEAGUE.rulesLabel}</span>
            {currentRank > 0 ? (
              <Badge tone="accent" size="sm">
                Your rank · #{currentRank}
              </Badge>
            ) : null}
            <Tooltip
              label="Rank uses XP from validated focus sessions. Server scoring arrives with real accounts."
              align="start"
            >
              <Info aria-hidden="true" size={15} />
            </Tooltip>
          </div>
        </div>

        {standings.length === 0 ? (
          <EmptyState
            icon={<Trophy aria-hidden="true" size={18} />}
            title="No standings yet"
            description="Complete a focus session to enter the next ranking period."
          />
        ) : (
          <>
            <Podium entries={topThree} />

            <Card>
              <CardHeader
                title="Ranking"
                description="XP earned during the selected period."
                action={
                  <span className="flex items-center gap-1.5 text-xs text-ink-subtle">
                    Movement
                    <Tooltip
                      label="Arrows compare this position with the previous period."
                      align="start"
                    >
                      <Info aria-hidden="true" size={14} />
                    </Tooltip>
                  </span>
                }
              />
              <CardContent className="space-y-1">
                {standings.map((entry, index) => (
                  <RankingRow
                    key={entry.id}
                    rank={index + 1}
                    entry={entry}
                    isCurrentUser={entry.username === PREVIEW_USER.username}
                  />
                ))}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}
