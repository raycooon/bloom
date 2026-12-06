import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'quiet'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonStyleOptions {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
}

const base =
  'inline-flex items-center justify-center gap-2 rounded-control font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-ink hover:bg-accent-strong',
  secondary: 'border border-line bg-surface text-ink hover:bg-canvas-sunken',
  quiet: 'text-ink-subtle hover:bg-canvas-sunken hover:text-ink',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm max-sm:h-11',
  md: 'h-10 px-4 text-sm max-sm:h-11',
  lg: 'h-12 px-6 text-base',
}

export function buttonStyles({
  variant = 'primary',
  size = 'md',
  className,
}: ButtonStyleOptions = {}) {
  return cn(base, variants[variant], sizes[size], className)
}
