export type AuthErrorCode =
  | 'invalid-credentials'
  | 'email-in-use'
  | 'username-taken'
  | 'username-invalid'
  | 'weak-password'
  | 'email-not-confirmed'
  | 'rate-limited'
  | 'network'
  | 'session-expired'
  | 'signup-disabled'
  | 'unknown'

export type AuthField = 'email' | 'username' | 'password'

export class AuthError extends Error {
  readonly code: AuthErrorCode
  readonly field?: AuthField

  constructor(code: AuthErrorCode, message: string, field?: AuthField) {
    super(message)
    this.name = 'AuthError'
    this.code = code
    this.field = field
  }
}

interface ErrorLike {
  message?: unknown
  code?: unknown
  status?: unknown
  name?: unknown
}

function asErrorLike(error: unknown): ErrorLike {
  return error && typeof error === 'object' ? (error as ErrorLike) : {}
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function isNetworkFailure(error: ErrorLike): boolean {
  const message = text(error.message).toLowerCase()
  return (
    error.name === 'AuthRetryableFetchError' ||
    error.status === 0 ||
    message.includes('failed to fetch') ||
    message.includes('load failed') ||
    message.includes('networkerror') ||
    message.includes('network request failed')
  )
}

/**
 * Translates Supabase/Postgres failures into copy that tells the user what happened.
 * Supabase deliberately returns the same response for duplicate signups when email
 * confirmation is on; the API layer detects the empty identities array separately.
 */
export function describeAuthError(error: unknown): AuthError {
  const like = asErrorLike(error)
  const message = text(like.message)
  const lowercase = message.toLowerCase()
  const code = text(like.code)

  if (lowercase.includes('profiles_username_unique') || lowercase.includes('duplicate key')) {
    return new AuthError(
      'username-taken',
      'That username is already taken. Try another.',
      'username',
    )
  }

  if (lowercase.includes('username must be')) {
    return new AuthError('username-invalid', message, 'username')
  }

  switch (code) {
    case 'invalid_credentials':
      return new AuthError('invalid-credentials', 'Email or password is incorrect.')
    case 'email_not_confirmed':
      return new AuthError(
        'email-not-confirmed',
        'Confirm your email before signing in. Check your inbox for the link.',
      )
    case 'user_already_exists':
    case 'email_exists':
      return new AuthError(
        'email-in-use',
        'An account with this email already exists. Sign in instead.',
        'email',
      )
    case 'weak_password':
      return new AuthError(
        'weak-password',
        lowercase.includes('known to be weak')
          ? 'That password is too common. Choose a less predictable one.'
          : 'Choose a stronger password with at least 8 characters.',
        'password',
      )
    case 'same_password':
      return new AuthError(
        'weak-password',
        'Choose a password different from your current one.',
        'password',
      )
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
    case 'over_sms_send_rate_limit':
      return new AuthError('rate-limited', 'Too many attempts. Wait a minute, then try again.')
    case 'session_not_found':
    case 'invalid_refresh_token':
    case 'otp_expired':
      return new AuthError(
        'session-expired',
        'This link has expired. Request a new password reset email.',
      )
    case 'signup_disabled':
      return new AuthError('signup-disabled', 'New accounts are currently unavailable.')
    case 'email_address_invalid':
      return new AuthError('email-in-use', 'Enter a valid email address.', 'email')
    default:
      break
  }

  // updateUser without a live recovery session fails this way before hitting the API.
  if (like.name === 'AuthSessionMissingError' || lowercase.includes('auth session missing')) {
    return new AuthError(
      'session-expired',
      'This link has expired. Request a new password reset email.',
    )
  }

  if (lowercase.includes('invalid login credentials')) {
    return new AuthError('invalid-credentials', 'Email or password is incorrect.')
  }

  if (lowercase.includes('already registered') || lowercase.includes('already exists')) {
    return new AuthError(
      'email-in-use',
      'An account with this email already exists. Sign in instead.',
      'email',
    )
  }

  // GoTrue wraps every exception raised by the signup trigger in this one generic
  // message, so the client cannot distinguish a duplicate username from any other
  // trigger failure. Client-side validation rules out the format and length failures,
  // which leaves the unique index as the expected cause; the copy stays neutral
  // because the specific cause is not proven.
  if (lowercase.includes('database error saving new user')) {
    return new AuthError(
      'username-taken',
      "We couldn't create your account with that username. Try a different one.",
      'username',
    )
  }

  // Supabase reports every 5xx as a retryable fetch error, including the trigger
  // failure above. Known signup messages are matched first so a rejected signup is
  // never described as a connection problem.
  if (isNetworkFailure(like)) {
    return new AuthError(
      'network',
      'We could not reach Bloom’s server. Check your connection and try again.',
    )
  }

  if (lowercase.includes('rate limit') || lowercase.includes('too many requests')) {
    return new AuthError('rate-limited', 'Too many attempts. Wait a minute, then try again.')
  }

  if (lowercase.includes('password should be at least')) {
    return new AuthError('weak-password', 'Use at least 8 characters.', 'password')
  }

  return new AuthError('unknown', 'Something went wrong. Please try again.')
}
