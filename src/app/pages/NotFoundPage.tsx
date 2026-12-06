import { Link } from 'react-router-dom'

import { paths } from '@/app/routes'
import { buttonStyles } from '@/components/ui/button-styles'

export function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col gap-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-ink-subtle">
        This page does not exist. Head back home and keep your focus going.
      </p>
      <Link to={paths.home} className={buttonStyles({ className: 'w-fit' })}>
        Back to home
      </Link>
    </section>
  )
}
