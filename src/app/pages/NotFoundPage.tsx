import { Link } from 'react-router-dom'

import { paths } from '@/app/routes'

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-ink-subtle">
        This page does not exist. Head back home and keep your focus going.
      </p>
      <Link
        to={paths.home}
        className="w-fit rounded-control bg-accent px-4 py-2 font-medium text-ink transition-colors duration-150 hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-strong"
      >
        Back to home
      </Link>
    </main>
  )
}
