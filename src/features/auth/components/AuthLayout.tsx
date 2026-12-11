import type { ReactNode } from 'react'

import { BloomMark } from '@/components/layout/Brand'
import { Card } from '@/components/ui/Card'

export interface AuthLayoutProps {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}

/**
 * Shared shell for the authentication screens. Keeping the mark, heading and card
 * here means login and registration stay visually identical as later stages add
 * recovery screens.
 */
export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-5 py-12">
      <BloomMark size={40} />

      <h1 className="mt-5 text-center text-xl font-semibold tracking-tight text-ink">{title}</h1>
      <p className="mt-1.5 max-w-sm text-center text-sm text-ink-subtle">{description}</p>

      <Card className="mt-6 w-full max-w-sm p-5">{children}</Card>

      {footer ? <div className="mt-5 w-full max-w-sm space-y-3 text-sm">{footer}</div> : null}
    </div>
  )
}
