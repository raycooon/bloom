import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { paths } from '@/app/routes'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { signIn } from '@/features/auth/api/auth'
import { AuthLayout } from '@/features/auth/components/AuthLayout'
import { useAuth } from '@/features/auth/context/auth-context'
import { AuthError } from '@/features/auth/lib/errors'
import { safeRedirectPath } from '@/features/auth/lib/redirect'
import { fieldErrors, loginSchema } from '@/features/auth/lib/validation'

const initialValues = { email: '', password: '' }

/**
 * The only place credentials are collected. Validation and error copy come from the
 * shared auth library so registration and recovery stay consistent with this screen.
 */
export function LoginPage() {
  const { client, signOutWarning } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(field: keyof typeof initialValues) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const { value } = event.target
      setValues((current) => ({ ...current, [field]: value }))

      setErrors((current) => {
        if (!(field in current)) return current
        const next = { ...current }
        delete next[field]
        return next
      })

      setFormError(null)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const result = loginSchema.safeParse(values)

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
      await signIn(client, result.data)

      const state = location.state as { from?: unknown } | null
      navigate(safeRedirectPath(state?.from), { replace: true })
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

  const footer = (
    <>
      <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-ink-subtle">
        New to Bloom?
        <Link
          to={paths.register}
          className="rounded-control font-medium text-ink underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>

      <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-ink-subtle">
        Forgot your password?
        <Link
          to={paths.forgotPassword}
          className="rounded-control font-medium text-ink underline underline-offset-4"
        >
          Reset it
        </Link>
      </p>
    </>
  )

  return (
    <AuthLayout
      title="Sign in"
      description="Welcome back. Pick up your focus streak where you left it."
      footer={footer}
    >
      <form onSubmit={handleSubmit} noValidate aria-busy={isSubmitting} className="space-y-4">
        {signOutWarning ? (
          <div
            role="status"
            className="rounded-control border border-line bg-canvas-sunken px-3 py-2 text-sm font-medium text-ink"
          >
            {signOutWarning}
          </div>
        ) : null}

        <TextField
          id="login-email"
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          value={values.email}
          onChange={handleChange('email')}
          error={errors.email}
          disabled={isSubmitting}
        />

        <TextField
          id="login-password"
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange('password')}
          error={errors.password}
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
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthLayout>
  )
}
