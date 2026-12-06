import { cn } from '@/lib/cn'

export type ProgressTone = 'accent' | 'warm' | 'lavender'

export interface ProgressBarProps {
  value: number
  max?: number
  label: string
  valueText?: string
  tone?: ProgressTone
  size?: 'sm' | 'md'
  className?: string
}

const tones: Record<ProgressTone, string> = {
  accent: 'bg-accent-strong',
  warm: 'bg-warm',
  lavender: 'bg-lavender',
}

export function ProgressBar({
  value,
  max = 100,
  label,
  valueText,
  tone = 'accent',
  size = 'md',
  className,
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100
  const clamped = Math.min(Math.max(value, 0), safeMax)
  const percent = (clamped / safeMax) * 100

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      aria-valuetext={valueText}
      className={cn(
        'w-full overflow-hidden rounded-full bg-canvas-sunken',
        size === 'sm' ? 'h-1.5' : 'h-2',
        className,
      )}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-300 ease-out', tones[tone])}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
