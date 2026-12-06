import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

import { buildHeatmapWeeks, levelForMinutes } from '@/features/analytics/lib/heatmap'
import type { HeatLevel } from '@/features/analytics/lib/heatmap'
import type { FocusDay } from '@/features/analytics/types'
import { cn } from '@/lib/cn'
import { formatDayLabel, formatMinutes, parseDateKey } from '@/lib/date'

const heatTones: Record<HeatLevel, string> = {
  0: 'bg-heat-0',
  1: 'bg-heat-1',
  2: 'bg-heat-2',
  3: 'bg-heat-3',
  4: 'bg-heat-4',
  5: 'bg-heat-5',
}

export interface ActivityHeatmapProps {
  days: FocusDay[]
  showLegend?: boolean
  className?: string
}

export function ActivityHeatmap({ days, showLegend = true, className }: ActivityHeatmapProps) {
  const weeks = useMemo(() => buildHeatmapWeeks(days), [days])
  const sortedDays = useMemo(
    () => [...days].sort((left, right) => left.date.localeCompare(right.date)),
    [days],
  )
  const lastDay = sortedDays[sortedDays.length - 1]
  const [activeKey, setActiveKey] = useState<string | null>(lastDay?.date ?? null)
  const gridRef = useRef<HTMLDivElement>(null)

  const activeDay = useMemo(
    () => sortedDays.find((day) => day.date === activeKey) ?? null,
    [sortedDays, activeKey],
  )

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (sortedDays.length === 0) return

    const currentIndex = activeKey ? sortedDays.findIndex((day) => day.date === activeKey) : -1

    let nextIndex: number
    if (event.key === 'ArrowLeft') nextIndex = currentIndex - 1
    else if (event.key === 'ArrowRight') nextIndex = currentIndex + 1
    else if (event.key === 'ArrowUp') nextIndex = currentIndex - 7
    else if (event.key === 'ArrowDown') nextIndex = currentIndex + 7
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = sortedDays.length - 1
    else return

    event.preventDefault()
    const bounded = Math.min(Math.max(nextIndex, 0), sortedDays.length - 1)
    const target = sortedDays[bounded]
    if (!target) return

    // Weeks older than ten columns are hidden on phones. Do not move focus to a
    // day that CSS has removed from layout.
    const targetButton = gridRef.current?.querySelector<HTMLButtonElement>(
      `[data-date="${target.date}"]`,
    )
    if (!targetButton || targetButton.offsetParent === null) return

    setActiveKey(target.date)
    targetButton.focus()
  }

  if (days.length === 0) {
    return <p className={cn('text-sm text-ink-subtle', className)}>No focus recorded yet.</p>
  }

  return (
    <div className={className}>
      <div className="overflow-x-auto pb-1">
        <div
          ref={gridRef}
          role="group"
          aria-label="Focus activity heatmap"
          onKeyDown={handleKeyDown}
          className="flex min-w-max gap-2"
        >
          {weeks.map((week, index) => (
            <div
              key={week[0]?.dateKey ?? 'week'}
              className={cn('flex flex-col gap-2', index < weeks.length - 10 && 'hidden sm:flex')}
            >
              {week.map((cell) => {
                if (!cell.day) {
                  return <span key={cell.dateKey} aria-hidden="true" className="size-4" />
                }

                const level = levelForMinutes(cell.day.minutes)
                const date = parseDateKey(cell.day.date)
                const label =
                  cell.day.minutes > 0
                    ? `${formatDayLabel(date)}: ${formatMinutes(cell.day.minutes)} across ${cell.day.sessions} ${cell.day.sessions === 1 ? 'session' : 'sessions'}`
                    : `${formatDayLabel(date)}: no focus recorded`

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    data-date={cell.dateKey}
                    data-active={cell.dateKey === activeKey ? 'true' : undefined}
                    tabIndex={cell.dateKey === activeKey ? 0 : -1}
                    aria-label={label}
                    onFocus={() => setActiveKey(cell.day?.date ?? null)}
                    onMouseEnter={() => setActiveKey(cell.day?.date ?? null)}
                    onClick={() => setActiveKey(cell.day?.date ?? null)}
                    className={cn(
                      'size-4 shrink-0 rounded-[3px] transition-shadow duration-100',
                      'hover:ring-2 hover:ring-ink/15 focus-visible:ring-2 focus-visible:ring-ink',
                      'data-[active=true]:ring-1 data-[active=true]:ring-ink/40 data-[active=true]:ring-inset',
                      heatTones[level],
                    )}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-xs text-ink-subtle">
          {activeDay ? (
            <>
              <span className="font-medium text-ink">
                {formatDayLabel(parseDateKey(activeDay.date))}
              </span>
              {' · '}
              {formatMinutes(activeDay.minutes)}
              {' · '}
              {activeDay.sessions} {activeDay.sessions === 1 ? 'session' : 'sessions'}
            </>
          ) : (
            'Hover or focus a day to see its focus time.'
          )}
        </p>

        {showLegend ? (
          <div className="flex items-center gap-1.5 text-[11px] text-ink-subtle">
            <span>Less</span>
            {([0, 1, 2, 3, 4, 5] as const).map((level) => (
              <span
                key={level}
                aria-hidden="true"
                className={cn('size-2.5 rounded-[2px]', heatTones[level])}
              />
            ))}
            <span>More</span>
          </div>
        ) : null}
      </div>
    </div>
  )
}
