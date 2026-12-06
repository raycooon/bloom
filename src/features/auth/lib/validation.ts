import { z } from 'zod'

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email address.'))
  .pipe(z.string().max(254, 'Use an email address under 254 characters.'))

/**
 * Handles are stored lowercase, so the form normalizes before validating. The same
 * rules exist in the profiles table as a constraint; this layer exists to produce
 * readable field errors before a request is made.
 */
export const usernameField = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Use at least 3 characters.')
  .max(20, 'Use 20 characters or fewer.')
  .regex(/^[a-z0-9_]+$/, 'Use lowercase letters, numbers and underscores only.')

export const displayNameField = z
  .string()
  .trim()
  .min(1, 'Enter a display name.')
  .max(40, 'Use 40 characters or fewer.')

export const passwordField = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .max(72, 'Use 72 characters or fewer.')

const passwordConfirmation = z.string().min(1, 'Confirm your password.')

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Enter your password.'),
})

export const registrationSchema = z
  .object({
    email: emailField,
    username: usernameField,
    displayName: displayNameField,
    password: passwordField,
    confirmPassword: passwordConfirmation,
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  })

export const forgotPasswordSchema = z.object({
  email: emailField,
})

export const resetPasswordSchema = z
  .object({
    password: passwordField,
    confirmPassword: passwordConfirmation,
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  })

export type LoginValues = z.infer<typeof loginSchema>
export type RegistrationValues = z.infer<typeof registrationSchema>
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>

/** First message per field, keyed by the form field name. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const messages: Record<string, string> = {}

  for (const issue of error.issues) {
    const key = issue.path[0]
    if (typeof key === 'string' && !(key in messages)) {
      messages[key] = issue.message
    }
  }

  return messages
}
