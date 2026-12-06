import { Link } from 'react-router-dom'

import { paths } from '@/app/routes'
import { cn } from '@/lib/cn'

export function BloomMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <rect width="16" height="16" rx="5" className="fill-accent-soft" />
      <rect x="7" y="2" width="2" height="2" className="fill-accent-strong" />
      <rect x="5" y="4" width="2" height="2" className="fill-accent-strong" />
      <rect x="9" y="4" width="2" height="2" className="fill-accent-strong" />
      <rect x="7" y="6" width="2" height="2" className="fill-accent-strong" />
      <rect x="7" y="4" width="2" height="2" className="fill-warm" />
      <rect x="7" y="9" width="2" height="4" className="fill-accent-strong" />
      <rect x="5" y="10" width="2" height="2" className="fill-accent" />
      <rect x="9" y="11" width="2" height="2" className="fill-accent" />
    </svg>
  )
}

export function Brand() {
  return (
    <Link
      to={paths.home}
      className="inline-flex w-fit items-center gap-2.5 rounded-control"
      aria-label="Bloom home"
    >
      <BloomMark />
      <span className="text-lg font-semibold tracking-tight text-ink">bloom</span>
    </Link>
  )
}
