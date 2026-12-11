import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

import { readLocalE2EConfig } from './support/local-supabase'
import { createLocalAccount, uniqueRegistration } from './support/registration'
import type { RegistrationValues } from './support/registration'

const config = readLocalE2EConfig()

/**
 * Sign-out revokes the refresh token of the session it ends, so these tests must never
 * use the shared saved state (other specs still need that session). Each test creates
 * and signs into its own disposable account instead.
 */
test.use({ storageState: { cookies: [], origins: [] } })

/** Creates an account through the API, then signs in through the real login form. */
async function signInWithNewAccount(page: Page): Promise<RegistrationValues> {
  const values = uniqueRegistration(config, 'out')
  const created = await createLocalAccount(config, values)

  if (created.error) {
    throw new Error(`Could not prepare the sign-out account (${created.error.message}).`)
  }

  await page.goto('/login')
  await page.getByLabel('Email').fill(values.email)
  await page.getByLabel('Password').fill(values.password)
  await page.getByRole('button', { name: 'Sign in' }).click()

  // The dashboard heading is the same at every width, unlike the two navigation bars.
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { level: 1, name: /Maya/ })).toBeVisible()

  return values
}

async function openAccountMenu(page: Page, name = 'Open account menu for Maya') {
  await page.getByRole('button', { name }).click()
  await expect(page.getByRole('menu', { name })).toBeVisible()
}

async function expectSignedOut(page: Page) {
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Primary', exact: true })).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Primary mobile' })).toHaveCount(0)

  const stored = await page.evaluate(() => {
    const raw = window.localStorage.getItem('bloom.auth')
    return {
      auth: raw,
      recovery: window.sessionStorage.getItem('bloom.password-recovery'),
      complete: window.localStorage.getItem('bloom.password-recovery-complete'),
    }
  })

  expect(stored.auth).toBeNull()
  expect(stored.recovery).toBeNull()
  expect(stored.complete).toBeNull()
}

test.describe('sign out', () => {
  test('desktop account menu signs out this device and stays signed out', async ({ page }) => {
    await signInWithNewAccount(page)

    // Leftover recovery state must not survive a sign-out.
    await page.evaluate(() => {
      window.sessionStorage.setItem('bloom.password-recovery', '1')
      window.localStorage.setItem('bloom.password-recovery-complete', '1:session-old')
    })

    await openAccountMenu(page)
    await page.getByRole('menuitem', { name: 'Sign out' }).click()

    await expectSignedOut(page)

    await page.reload()
    await expectSignedOut(page)

    await page.goto('/settings')
    await expectSignedOut(page)
  })

  test('browser Back cannot reopen a protected page after signing out', async ({ page }) => {
    await signInWithNewAccount(page)

    await page
      .getByRole('navigation', { name: 'Primary', exact: true })
      .getByRole('link', { name: 'Friends' })
      .click()
    await expect(page.getByRole('heading', { level: 1, name: 'Friends' })).toBeVisible()

    await openAccountMenu(page)
    await page.getByRole('menuitem', { name: 'Sign out' }).click()
    await expectSignedOut(page)

    await page.goBack()

    await expectSignedOut(page)
    await expect(page.getByRole('heading', { level: 1, name: 'Friends' })).toHaveCount(0)
  })

  test('the server rejects the refresh token from the ended session', async ({ page }) => {
    await signInWithNewAccount(page)

    const refreshToken = await page.evaluate(() => {
      const raw = window.localStorage.getItem('bloom.auth')
      if (!raw) throw new Error('No stored session before sign-out.')
      return (JSON.parse(raw) as { refresh_token?: string }).refresh_token ?? null
    })
    expect(refreshToken).not.toBeNull()

    await openAccountMenu(page)
    await page.getByRole('menuitem', { name: 'Sign out' }).click()
    await expectSignedOut(page)

    const response = await page.request.post(
      `${config.url}/auth/v1/token?grant_type=refresh_token`,
      {
        headers: {
          apikey: config.publishableKey,
          'Content-Type': 'application/json',
        },
        data: { refresh_token: refreshToken },
      },
    )

    expect(response.ok()).toBe(false)
  })

  test('a failed revoke still signs out locally and explains what happened', async ({ page }) => {
    await signInWithNewAccount(page)

    await page.route('**/auth/v1/logout**', (route) => route.abort('failed'))

    await openAccountMenu(page)
    await page.getByRole('menuitem', { name: 'Sign out' }).click()

    await expectSignedOut(page)
    await expect(page.getByRole('status')).toHaveText(
      'You are signed out on this device, but we could not reach Bloom’s server to end the session remotely.',
    )
  })

  test('mobile header has one account trigger with Settings inside the menu', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await signInWithNewAccount(page)

    // The previous standalone Settings shortcut is folded into the account menu.
    await expect(page.getByRole('link', { name: 'Settings' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Open account menu' })).toHaveCount(1)

    await openAccountMenu(page, 'Open account menu')

    await expect(page.getByRole('menuitem', { name: 'Settings' })).toHaveAttribute(
      'href',
      '/settings',
    )
    await page.getByRole('menuitem', { name: 'Settings' }).click()
    await expect(page).toHaveURL(/\/settings$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()

    await openAccountMenu(page, 'Open account menu')
    await page.getByRole('menuitem', { name: 'Sign out' }).click()

    await expectSignedOut(page)
  })
})
