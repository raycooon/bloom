import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { paths } from '@/app/routes'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { requestPasswordReset } from '@/features/auth/api/auth'
import { AuthLayout } from '@/features/auth/components/AuthLayout'
import { useAuth } from '@/features/auth/context/auth-context'
import { AuthError } from '@/features/auth/lib/errors'
import { fieldErrors, forgotPasswordSchema } from '@/features/auth/lib/validation'

/**
 * Requests the recovery email. The confirmation is deliberately identical whether or
 * not the address has an account, because Supabase answers both cases the same way.
 */
export function ForgotPasswordPage() {
  const { client } = useAuth()

  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value)
    setErrors({})
    setFormError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const result = forgotPasswordSchema.safeParse({ email })

    if (!result.success) {
      setErrors(fieldErrors(result.error))
      setFormError(null)
      return
    }

    setErrors({})
    setFormError(null)

    if (!client) {
      setFormError('Authentication is not configured. Reload the page and try again.')
      return
    }

    setIsSubmitting(true)

    try {
      await requestPasswordReset(client, result.data.email)
      setSentTo(result.data.email)
    } catch (error) {
      if (error instanceof AuthError && error.field) {
        setErrors({ [error.field]: error.message })
      } else if (error instanceof AuthError) {
        setFormError(error.message)
      } else {
        setFormError('Something went wrong. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (sentTo) {
    return (
      <AuthLayout
        title="Check your inbox"
        description="If an account exists for that address, a reset link is on its way."
      >
        <div className="space-y-4">
          <p className="text-sm text-ink">
            We sent a password reset link to <span className="font-medium">{sentTo}</span>.
          </p>
          <p className="text-xs text-ink-subtle">
            The link works once and expires in an hour. If it does not arrive, check your spam
            folder.
          </p>
          <div className="space-y-2">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="w-full"
              onClick={() => setSentTo(null)}
            >
              Use a different address
            </Button>
            <Link
              to={paths.login}
              className="block rounded-control text-center text-sm font-medium text-ink underline underline-offset-4"
            >
              Back to sign in
            </Link>
          </div>
        </div>
      </AuthLayout>
    )
  }

  const footer = (
    <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-ink-subtle">
      Remembered it?
      <Link
        to={paths.login}
        className="rounded-control font-medium text-ink underline underline-offset-4"
      >
        Sign in
      </Link>
    </p>
  )

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter the email you signed up with and we will send you a link."
      footer={footer}
    >
      <form onSubmit={handleSubmit} noValidate aria-busy={isSubmitting} className="space-y-4">
        <TextField
          id="forgot-email"
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={handleChange}
          error={errors.email}
          disabled={isSubmitting}
        />

        {formError ? (
          <div
            role="alert"
            className="rounded-control border border-danger px-3 py-2 text-sm font-medium text-danger"
          >
            {formError}
          </div>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Sending link…' : 'Send reset link'}
        </Button>
      </form>
    </AuthLayout>
  )
}
