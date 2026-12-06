import { describe, expect, it } from 'vitest'

import {
  fieldErrors,
  forgotPasswordSchema,
  loginSchema,
  registrationSchema,
  resetPasswordSchema,
} from '@/features/auth/lib/validation'

function validRegistration() {
  return {
    email: '  Maya@Example.com ',
    username: '  Maya_7 ',
    displayName: '  Maya Chen ',
    password: 'quietforest',
    confirmPassword: 'quietforest',
  }
}

describe('registrationSchema', () => {
  it('normalizes email, username and display name', () => {
    const result = registrationSchema.safeParse(validRegistration())

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toMatchObject({
        email: 'maya@example.com',
        username: 'maya_7',
        displayName: 'Maya Chen',
      })
    }
  })

  it('rejects short usernames', () => {
    const result = registrationSchema.safeParse({ ...validRegistration(), username: 'ab' })
    expect(result.success).toBe(false)
    if (!result.success) expect(fieldErrors(result.error).username).toMatch(/at least 3/i)
  })

  it('rejects spaces and symbols in usernames', () => {
    const result = registrationSchema.safeParse({ ...validRegistration(), username: 'maya chen!' })
    expect(result.success).toBe(false)
    if (!result.success) expect(fieldErrors(result.error).username).toMatch(/letters, numbers/i)
  })

  it('rejects passwords shorter than eight characters', () => {
    const result = registrationSchema.safeParse({
      ...validRegistration(),
      password: 'short',
      confirmPassword: 'short',
    })
    expect(result.success).toBe(false)
    if (!result.success) expect(fieldErrors(result.error).password).toMatch(/at least 8/i)
  })

  it('reports mismatched passwords on the confirmation field', () => {
    const result = registrationSchema.safeParse({
      ...validRegistration(),
      confirmPassword: 'different',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(fieldErrors(result.error)).toEqual({ confirmPassword: 'Passwords do not match.' })
    }
  })

  it('requires a display name', () => {
    const result = registrationSchema.safeParse({ ...validRegistration(), displayName: '   ' })
    expect(result.success).toBe(false)
    if (!result.success) expect(fieldErrors(result.error).displayName).toBeTruthy()
  })

  it('rejects an invalid email address', () => {
    const result = registrationSchema.safeParse({ ...validRegistration(), email: 'not-an-email' })
    expect(result.success).toBe(false)
    if (!result.success) expect(fieldErrors(result.error).email).toMatch(/valid email/i)
  })

  it('keeps only the first message per field', () => {
    const result = registrationSchema.safeParse({ ...validRegistration(), username: 'x' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(Object.keys(fieldErrors(result.error))).toEqual(['username'])
    }
  })
})

describe('loginSchema', () => {
  it('accepts a trimmed email and a present password', () => {
    const result = loginSchema.safeParse({ email: ' maya@example.com ', password: 'secret' })
    expect(result.success).toBe(true)
  })

  it('requires a password', () => {
    const result = loginSchema.safeParse({ email: 'maya@example.com', password: '' })
    expect(result.success).toBe(false)
    if (!result.success) expect(fieldErrors(result.error).password).toMatch(/enter your password/i)
  })
})

describe('password recovery schemas', () => {
  it('validates the reset request email', () => {
    expect(forgotPasswordSchema.safeParse({ email: '' }).success).toBe(false)
    expect(forgotPasswordSchema.safeParse({ email: 'maya@example.com' }).success).toBe(true)
  })

  it('requires matching reset passwords', () => {
    expect(
      resetPasswordSchema.safeParse({ password: 'quietforest', confirmPassword: 'quietforest' })
        .success,
    ).toBe(true)
    expect(
      resetPasswordSchema.safeParse({ password: 'quietforest', confirmPassword: 'other' }).success,
    ).toBe(false)
  })
})
