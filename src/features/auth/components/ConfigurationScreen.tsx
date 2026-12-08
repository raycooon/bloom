import { Fragment } from 'react'

import { BloomMark } from '@/components/layout/Brand'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'

/**
 * Shown when the browser build has no usable Supabase configuration. This screen is
 * deliberately static: it never reads the environment, so a misconfigured value (or a
 * secret pasted into a VITE_ variable) can never be echoed back into the page.
 */
const REQUIRED_VARIABLES = [
  {
    name: 'VITE_SUPABASE_URL',
    detail: 'Your project URL from Supabase → Project Settings → API.',
  },
  {
    name: 'VITE_SUPABASE_PUBLISHABLE_KEY',
    detail: 'The publishable key from the same settings page. Never a secret or service-role key.',
  },
] as const

/**
 * At 320px the longest variable name is wider than the card, so allow a break after
 * each underscore. Long identifiers stay readable instead of wrapping mid-word.
 */
function VariableName({ name }: { name: string }) {
  return (
    <code className="block text-sm font-medium break-words text-ink">
      {name.split('_').map((part, index) => (
        <Fragment key={part}>
          {index > 0 ? '_' : null}
          {index > 0 ? <wbr /> : null}
          {part}
        </Fragment>
      ))}
    </code>
  )
}

export function ConfigurationScreen() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-5 py-12">
      <BloomMark size={40} />

      <h1 className="mt-5 text-center text-xl font-semibold tracking-tight text-ink">
        Connect Bloom to Supabase
      </h1>
      <p className="mt-1.5 max-w-md text-center text-sm text-ink-subtle">
        Bloom could not start authentication because its Supabase configuration is missing or
        invalid.
      </p>

      <Card className="mt-6 w-full max-w-md">
        <CardHeader
          title="Required variables"
          description="Add both values to .env.local in the project root."
        />
        <CardContent className="space-y-3">
          {REQUIRED_VARIABLES.map((variable) => (
            <div
              key={variable.name}
              className="rounded-control border border-line bg-canvas-sunken px-3 py-2.5"
            >
              <VariableName name={variable.name} />
              <p className="mt-1 text-xs text-ink-subtle">{variable.detail}</p>
            </div>
          ))}

          <p className="text-xs text-ink-subtle">
            Copy <code>.env.example</code> to <code>.env.local</code>, fill in both values, then
            restart the dev server. Only <code>VITE_</code> variables reach the browser, and they
            are public by definition.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
