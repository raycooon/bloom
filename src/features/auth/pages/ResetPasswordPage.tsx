import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { paths } from '@/app/routes'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/button-styles'
import { FullPageStatus } from '@/components/ui/FullPageStatus'
import { TextField } from '@/components/ui/TextField'
import { updatePassword } from '@/features/auth/api/auth'
import { AuthLayout } from '@/features/auth/components/AuthLayout'
import { useAuth } from '@/features/auth/context/auth-context'
import { AuthError } from '@/features/auth/lib/errors'
import { clearRecoveryFragment, readRecoveryRedirect } from '@/features/auth/lib/recovery'
import { fieldErrors, resetPasswordSchema } from '@/features/auth/lib/validation'

const initialValues = { password: '', confirmPassword: '' }

/**
 * Only reachable with a live recovery session. A normal signed-in visitor is sent home,
 * and a rejected link lands here without a session, which is what the expired panel
 * explains: Supabase returns the same `otp_expired` answer for used, expired and
 * malformed tokens.
 */
export function ResetPasswordPage() {
  const { status, isPasswordRecovery, client, completePasswordRecovery } = useAuth()
  const navigate = useNavigate()

  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // auth-js leaves a rejected link's fragment in place; removing it keeps a refresh on
  // the clean expired state instead of re-showing a stale error.
  useEffect(() => {
    if (readRecoveryRedirect(window.location.href).kind === 'error') {
      clearRecoveryFragment()
    }
  }, [])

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

    const result = resetPasswordSchema.safeParse(values)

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
      await updatePassword(client, result.data.password)

      // The session stays valid; only the recovery-only UI state ends.
      completePasswordRecovery()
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

  if (status === 'loading') {
    return (
      <FullPageStatus
        title="Restoring your session"
        description="One moment while we open your Bloom space."
      />
    )
  }

  if (status === 'authenticated' && !isPasswordRecovery) {
    return <Navigate to={paths.home} replace />
  }

  if (status !== 'authenticated') {
    return (
      <AuthLayout
        title="This link can't be used"
        description="Recovery links work once and expire after an hour."
      >
        <div className="space-y-4">
          <p className="text-sm text-ink">Request a new link and we will email you a fresh one.</p>
          <div className="space-y-2">
            <Link
              to={paths.forgotPassword}
              className={buttonStyles({ size: 'lg', className: 'w-full' })}
            >
              Send a new link
            </Link>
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

  return (
    <AuthLayout
      title="Choose a new password"
      description="Pick something you have not used before. Your session stays signed in."
    >
      <form onSubmit={handleSubmit} noValidate aria-busy={isSubmitting} className="space-y-4">
        <TextField
          id="reset-password"
          label="New password"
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
          id="reset-confirm-password"
          label="Confirm new password"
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
          {isSubmitting ? 'Updating password…' : 'Update password'}
        </Button>
      </form>
    </AuthLayout>
  )
}
