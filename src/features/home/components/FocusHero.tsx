import { Play, Timer } from 'lucide-react'

import { Button } from '@/components/ui/Button'

export interface FocusHeroProps {
  onStart: () => void
}

export function FocusHero({ onStart }: FocusHeroProps) {
  return (
    <section
      aria-labelledby="focus-heading"
      className="overflow-hidden rounded-card border border-line bg-surface"
    >
      <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
        <div className="flex flex-col justify-center gap-5 p-6 sm:p-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-ink">
              <Timer aria-hidden="true" size={14} />
              Focus session
            </span>
            <h2
              id="focus-heading"
              className="mt-4 text-2xl font-semibold tracking-tight text-balance text-ink sm:text-3xl"
            >
              A quiet hour, just for you.
            </h2>
            <p className="mt-2 max-w-md text-sm text-ink-subtle sm:text-base">
              One session is all it takes to keep today moving. Bloom stays out of the way while you
              work.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={onStart}>
              <Play aria-hidden="true" size={18} />
              Start focus
            </Button>
            <span className="text-xs text-ink-subtle">Session preview</span>
          </div>
        </div>

        <div className="flex items-center justify-center border-t border-line bg-canvas p-6 sm:p-8 lg:border-t-0 lg:border-l">
          <div className="relative flex size-44 items-center justify-center sm:size-52">
            <svg
              viewBox="0 0 120 120"
              aria-hidden="true"
              className="absolute inset-0 size-full -rotate-90"
            >
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                strokeWidth="8"
                className="stroke-canvas-sunken"
              />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="326.7"
                strokeDashoffset="98"
                className="stroke-accent-strong"
              />
            </svg>
            <div className="text-center">
              <p className="text-4xl font-semibold tracking-tight text-ink tabular-nums sm:text-5xl">
                25:00
              </p>
              <p className="mt-1 text-xs font-medium text-ink-subtle">Deep work</p>
            </div>
            <span className="sr-only">
              Preview timer set to 25 minutes. Sessions are not connected yet.
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
