import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { paths } from '@/app/routes'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/button-styles'
import { TextField } from '@/components/ui/TextField'
import { registerAccount } from '@/features/auth/api/auth'
import { AuthLayout } from '@/features/auth/components/AuthLayout'
import { useAuth } from '@/features/auth/context/auth-context'
import { AuthError } from '@/features/auth/lib/errors'
import { fieldErrors, registrationSchema } from '@/features/auth/lib/validation'

const initialValues = {
  email: '',
  username: '',
  displayName: '',
  password: '',
  confirmPassword: '',
}

/**
 * Creates the auth user and, through the signup trigger, the matching profile and
 * settings rows in one transaction. The unique username index is the authority for
 * handles: there is no availability lookup, so a duplicate comes back as a field error.
 */
export function RegisterPage() {
  const { client } = useAuth()
  const navigate = useNavigate()

  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null)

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

    const result = registrationSchema.safeParse(values)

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
      const outcome = await registerAccount(client, result.data)

      if (outcome.status === 'confirmation-required') {
        setConfirmationEmail(result.data.email)
        return
      }

      navigate(paths.home, { replace: true })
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

  if (confirmationEmail) {
    return (
      <AuthLayout
        title="Check your inbox"
        description="One more step before your Bloom space is ready."
      >
        <div className="space-y-4">
          <p className="text-sm text-ink">
            We sent a confirmation link to <span className="font-medium">{confirmationEmail}</span>.
            Open it to finish creating your account.
          </p>
          <p className="text-xs text-ink-subtle">
            The link expires in 24 hours. If it does not arrive, check your spam folder.
          </p>
          <Link
            to={paths.login}
            className={buttonStyles({
              variant: 'secondary',
              size: 'lg',
              className: 'w-full',
            })}
          >
            Back to sign in
          </Link>
        </div>
      </AuthLayout>
    )
  }

  const footer = (
    <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-ink-subtle">
      Already have an account?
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
      title="Create your account"
      description="Start a focus streak and share it with friends."
      footer={footer}
    >
      <form onSubmit={handleSubmit} noValidate aria-busy={isSubmitting} className="space-y-4">
        <TextField
          id="register-email"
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
          id="register-username"
          label="Username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          hint="Lowercase letters, numbers and underscores. Usernames cannot currently be changed after registration."
          value={values.username}
          onChange={handleChange('username')}
          error={errors.username}
          disabled={isSubmitting}
        />

        <TextField
          id="register-display-name"
          label="Display name"
          name="displayName"
          autoComplete="name"
          value={values.displayName}
          onChange={handleChange('displayName')}
          error={errors.displayName}
          disabled={isSubmitting}
        />

        <TextField
          id="register-password"
          label="Password"
          type="password"
          name="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          value={values.password}
          onChange={handleChange('password')}
          error={errors.password}
          disabled={isSubmitting}
        />

        <TextField
          id="register-confirm-password"
          label="Confirm password"
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={handleChange('confirmPassword')}
          error={errors.confirmPassword}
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
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  )
}
