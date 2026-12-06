import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  id?: string
  label: string
  hint?: string
  error?: string
  icon?: ReactNode
  hideLabel?: boolean
  className?: string
}

export function TextField({
  id,
  label,
  hint,
  error,
  icon,
  hideLabel = false,
  className,
  ...props
}: TextFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const hintId = hint ? `${fieldId}-hint` : undefined
  const errorId = error ? `${fieldId}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('w-full', className)}>
      <label
        htmlFor={fieldId}
        className={cn('mb-1.5 block text-sm font-medium text-ink', hideLabel && 'sr-only')}
      >
        {label}
      </label>
      <div className="relative">
        {icon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-ink-muted [&>svg]:size-4"
          >
            {icon}
          </span>
        ) : null}
        <input
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-11 w-full rounded-control border bg-surface pr-3 text-sm text-ink transition-colors duration-150',
            'placeholder:text-ink-subtle',
            icon ? 'pl-9' : 'pl-3',
            error ? 'border-danger' : 'border-line focus:border-accent-strong',
          )}
          {...props}
        />
      </div>
      {hint ? (
        <p id={hintId} className="mt-1.5 text-xs text-ink-subtle">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}
