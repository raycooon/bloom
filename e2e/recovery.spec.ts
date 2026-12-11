import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

import { readLocalE2EConfig } from './support/local-supabase'
import { resetMessagesFor, waitForRecoveryLink } from './support/mailpit'
import {
  canSignIn,
  createLocalAccount,
  requestRecoveryWithoutUi,
  uniqueRegistration,
} from './support/registration'
import type { RegistrationValues } from './support/registration'

const config = readLocalE2EConfig()

const EXPIRED_HEADING = "This link can't be used"

function newPasswordFor(values: RegistrationValues): string {
  // Derived from the unique username, so every run differs from the signup password.
  return `${values.username}9!`
}

async function requestRecovery(page: Page, email: string) {
  await page.goto('/forgot-password')
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Send reset link' }).click()

  await expect(page.getByRole('heading', { level: 1, name: 'Check your inbox' })).toBeVisible()
}

async function openRecoveryLink(page: Page, link: string) {
  await page.goto(link)

  await expect(page).toHaveURL(/\/reset-password/)
  await expect(page.getByRole('heading', { level: 1, name: 'Choose a new password' })).toBeVisible()
}

async function signIn(page: Page, values: RegistrationValues) {
  await page.goto('/login')
  await page.getByLabel('Email').fill(values.email)
  await page.getByLabel('Password').fill(values.password)
  await page.getByRole('button', { name: 'Sign in' }).click()

  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()
}

async function readLocalSession(page: Page): Promise<Record<string, unknown>> {
  const session = await page.evaluate(() => {
    try {
      const raw = window.localStorage.getItem('bloom.auth')
      return raw ? (JSON.parse(raw) as Record<string, unknown>) : null
    } catch {
      return null
    }
  })

  if (
    !session ||
    typeof session.access_token !== 'string' ||
    typeof session.refresh_token !== 'string'
  ) {
    throw new Error('Could not read the local session for the replay test.')
  }

  return session
}

/** The complete redirect URL the user's browser originally received. */
async function fullRecoveryReplayUrl(page: Page): Promise<string> {
  const session = await readLocalSession(page)
  const hash = new URLSearchParams({
    access_token: String(session.access_token),
    expires_in: String(session.expires_in ?? 3600),
    expires_at: String(session.expires_at ?? ''),
    refresh_token: String(session.refresh_token),
    token_type: String(session.token_type ?? 'bearer'),
    type: 'recovery',
  })

  return `${new URL('/reset-password', page.url()).toString()}#${hash.toString()}`
}

async function sessionIdOf(page: Page): Promise<string | null> {
  const session = await readLocalSession(page)

  return page.evaluate((token) => {
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
      const claims = JSON.parse(atob(payload)) as { session_id?: unknown }
      return typeof claims.session_id === 'string' ? claims.session_id : null
    } catch {
      return null
    }
  }, String(session.access_token))
}

async function expectNoResetFormFor(page: Page, milliseconds: number) {
  const deadline = Date.now() + milliseconds

  do {
    await expect(page.getByLabel('New password', { exact: true })).toHaveCount(0)
    await page.waitForTimeout(250)
  } while (Date.now() < deadline)
}

async function replacePassword(page: Page, password: string) {
  await page.getByLabel('New password', { exact: true }).fill(password)
  await page.getByLabel('Confirm new password').fill(password)
  await page.getByRole('button', { name: 'Update password' }).click()

  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()
}

async function accountWithRecoveryLink(page: Page): Promise<RegistrationValues> {
  const values = uniqueRegistration(config, 'reset')
  const created = await createLocalAccount(config, values)

  expect(created.error).toBeNull()

  await requestRecovery(page, values.email)
  await openRecoveryLink(page, await waitForRecoveryLink(values.email))

  return values
}

test.describe('password recovery', () => {
  test('the login screen links to the reset request screen', async ({ page }) => {
    await page.goto('/login')

    await page.getByRole('link', { name: 'Reset it' }).click()

    await expect(page).toHaveURL(/\/forgot-password$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Reset your password' })).toBeVisible()
    await expect(page.getByLabel('Email')).toBeVisible()
  })

  test('an invalid address is explained without contacting the auth server', async ({ page }) => {
    let authRequests = 0
    page.on('request', (request) => {
      if (request.url().includes('/auth/v1/recover')) authRequests += 1
    })

    await page.goto('/forgot-password')
    await page.getByRole('button', { name: 'Send reset link' }).click()

    await expect(page.getByText('Enter a valid email address.')).toBeVisible()
    expect(authRequests).toBe(0)
  })

  test('an address without an account gets the same neutral answer and no email', async ({
    page,
  }) => {
    const unknown = `nobody.${Date.now().toString(36)}@bloom.local`

    await requestRecovery(page, unknown)

    await expect(
      page.getByText('If an account exists for that address, a reset link is on its way.'),
    ).toBeVisible()

    // Nothing may be delivered, which is what makes the message a non-answer.
    await page.waitForTimeout(750)
    expect(await resetMessagesFor(unknown)).toHaveLength(0)
  })

  test('a recovery link lets the user replace the password and keeps them signed in', async ({
    page,
  }) => {
    const values = uniqueRegistration(config, 'reset')
    const newPassword = newPasswordFor(values)

    expect((await createLocalAccount(config, values)).error).toBeNull()

    await requestRecovery(page, values.email)
    await openRecoveryLink(page, await waitForRecoveryLink(values.email))

    await page.getByLabel('New password', { exact: true }).fill(newPassword)
    await page.getByLabel('Confirm new password').fill(newPassword)
    await page.getByRole('button', { name: 'Update password' }).click()

    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()

    // The reset really changed the credential, not just the screen state.
    expect(await canSignIn(config, { ...values, password: values.password })).toBe(false)
    expect(await canSignIn(config, { ...values, password: newPassword })).toBe(true)
  })

  test('a consumed link cannot open a recovery session again', async ({
    browser,
    page,
    baseURL,
  }) => {
    const values = uniqueRegistration(config, 'reset')
    expect((await createLocalAccount(config, values)).error).toBeNull()

    await requestRecovery(page, values.email)
    const link = await waitForRecoveryLink(values.email)

    // Spend the token without loading the app, so the retry starts from a clean context.
    await page.request.get(link)

    const freshContext = await browser.newContext({ baseURL })
    const freshPage = await freshContext.newPage()

    await freshPage.goto(link)

    await expect(freshPage.getByRole('heading', { level: 1, name: EXPIRED_HEADING })).toBeVisible()
    await expect(freshPage.getByLabel('New password', { exact: true })).toHaveCount(0)

    await freshPage.goto('/')
    await expect(freshPage).toHaveURL(/\/login$/)

    await freshContext.close()
  })

  test('refreshing the reset screen keeps the recovery session and the app stays closed', async ({
    page,
  }) => {
    const values = await accountWithRecoveryLink(page)

    await page.reload()
    await expect(
      page.getByRole('heading', { level: 1, name: 'Choose a new password' }),
    ).toBeVisible()

    // A recovery session must not open protected screens before a password is chosen.
    await page.goto('/friends')
    await expect(page).toHaveURL(/\/reset-password$/)
    await expect(page.getByRole('navigation', { name: 'Primary' })).toHaveCount(0)

    const newPassword = newPasswordFor(values)
    await page.getByLabel('New password', { exact: true }).fill(newPassword)
    await page.getByLabel('Confirm new password').fill(newPassword)
    await page.getByRole('button', { name: 'Update password' }).click()

    await expect(page).toHaveURL(/\/$/)
    await page.goto('/friends')
    await expect(page.getByRole('heading', { level: 1, name: 'Friends' })).toBeVisible()
  })

  test('a forged recovery fragment cannot reset a signed-in password', async ({ page }) => {
    const values = uniqueRegistration(config, 'forged')
    expect((await createLocalAccount(config, values)).error).toBeNull()

    await signIn(page, values)

    const attempted = newPasswordFor(values)

    // A real session plus a hand-written fragment: the fragment must not stand in for
    // the emailed token, so the reset screen never opens.
    await page.goto('/reset-password#access_token=forged&refresh_token=fake&type=recovery')

    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByLabel('New password', { exact: true })).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()

    await page.goto('/reset-password')
    await expect(page).toHaveURL(/\/$/)

    // The credential is untouched: the original still signs in, the attempted one does not.
    expect(await canSignIn(config, values)).toBe(true)
    expect(await canSignIn(config, { ...values, password: attempted })).toBe(false)
  })

  test('a recovery marker alone cannot reset a signed-in password', async ({ page }) => {
    const values = uniqueRegistration(config, 'marked')
    expect((await createLocalAccount(config, values)).error).toBeNull()

    await signIn(page, values)

    const attempted = newPasswordFor(values)

    // Seeded before every document loads, which is the strongest a leftover marker gets.
    await page.addInitScript(() => window.sessionStorage.setItem('bloom.password-recovery', '1'))
    await page.goto('/reset-password')

    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByLabel('New password', { exact: true })).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()

    expect(await canSignIn(config, values)).toBe(true)
    expect(await canSignIn(config, { ...values, password: attempted })).toBe(false)
  })

  test('a completed recovery cannot be re-armed by a forged fragment', async ({ page }) => {
    const values = uniqueRegistration(config, 'replay')
    expect((await createLocalAccount(config, values)).error).toBeNull()

    await requestRecovery(page, values.email)
    await openRecoveryLink(page, await waitForRecoveryLink(values.email))

    const newPassword = newPasswordFor(values)
    await replacePassword(page, newPassword)

    // The session is still an otp session, which is what used to make this replay work.
    const attempted = `${values.username}Again9!`
    await page.goto('/reset-password#access_token=forged&refresh_token=fake&type=recovery')

    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByLabel('New password', { exact: true })).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()

    // The completed reset password still works; the replay attempt never took effect.
    expect(await canSignIn(config, { ...values, password: newPassword })).toBe(true)
    expect(await canSignIn(config, { ...values, password: attempted })).toBe(false)
  })

  test('the completion latch keeps a second tab out of recovery', async ({ page, context }) => {
    const values = uniqueRegistration(config, 'replaytab')
    expect((await createLocalAccount(config, values)).error).toBeNull()

    await requestRecovery(page, values.email)
    await openRecoveryLink(page, await waitForRecoveryLink(values.email))

    const newPassword = newPasswordFor(values)
    await replacePassword(page, newPassword)

    // A second tab shares localStorage (the latch) but not sessionStorage (the marker).
    const secondTab = await context.newPage()
    await secondTab.goto('/reset-password#access_token=forged&refresh_token=fake&type=recovery')

    await expect(secondTab).toHaveURL(/\/$/)
    await expect(secondTab.getByLabel('New password', { exact: true })).toHaveCount(0)
    await expect(secondTab.getByRole('navigation', { name: 'Primary' })).toBeVisible()

    await secondTab.goto('/reset-password')
    await expect(secondTab).toHaveURL(/\/$/)

    await secondTab.close()

    expect(await canSignIn(config, { ...values, password: newPassword })).toBe(true)
  })

  test('a full recovery URL replay cannot re-arm a completed recovery', async ({
    page,
    context,
  }) => {
    const values = uniqueRegistration(config, 'full')
    expect((await createLocalAccount(config, values)).error).toBeNull()

    await requestRecovery(page, values.email)
    await openRecoveryLink(page, await waitForRecoveryLink(values.email))

    const newPassword = newPasswordFor(values)
    await replacePassword(page, newPassword)

    const replayUrl = await fullRecoveryReplayUrl(page)

    expect(
      await page.evaluate(() => window.localStorage.getItem('bloom.password-recovery-complete')),
    ).toMatch(/^1:/)

    const secondTab = await context.newPage()
    await secondTab.goto(replayUrl)

    // Wait out every deferred auth event, including PASSWORD_RECOVERY.
    await expectNoResetFormFor(secondTab, 8000)

    await expect(secondTab).toHaveURL(/\/$/)
    expect(
      await secondTab.evaluate(() =>
        window.localStorage.getItem('bloom.password-recovery-complete'),
      ),
    ).toMatch(/^1:/)
    expect(
      await secondTab.evaluate(() => window.sessionStorage.getItem('bloom.password-recovery')),
    ).toBeNull()

    await secondTab.goto('/reset-password')
    await expect(secondTab).toHaveURL(/\/$/)
    await expect(secondTab.getByLabel('New password', { exact: true })).toHaveCount(0)
    await secondTab.close()

    const attempted = `${values.username}Again9!`
    expect(await canSignIn(config, { ...values, password: newPassword })).toBe(true)
    expect(await canSignIn(config, { ...values, password: attempted })).toBe(false)
  })

  test('a cookie latch keeps a second tab closed when local storage is blocked', async ({
    page,
    context,
  }) => {
    const values = uniqueRegistration(config, 'cookie')
    expect((await createLocalAccount(config, values)).error).toBeNull()

    await requestRecovery(page, values.email)
    await openRecoveryLink(page, await waitForRecoveryLink(values.email))

    // Quota-style failure for the latch key only: the Supabase session itself still
    // persists, which is exactly the cross-tab scenario the cookie fallback covers.
    await page.evaluate(() => {
      const proto = Object.getPrototypeOf(window.localStorage) as Storage
      const original = proto.setItem

      Object.defineProperty(proto, 'setItem', {
        configurable: true,
        value(key: string, value: string) {
          if (key === 'bloom.password-recovery-complete') {
            throw new DOMException('Quota exceeded', 'QuotaExceededError')
          }

          return original.call(window.localStorage, key, value)
        },
      })
    })

    const newPassword = newPasswordFor(values)
    await replacePassword(page, newPassword)

    expect(
      await page.evaluate(() => window.localStorage.getItem('bloom.password-recovery-complete')),
    ).toBeNull()
    expect(
      await page.evaluate(() => document.cookie.includes('bloom.password-recovery-complete=1:')),
    ).toBe(true)

    // A second tab, sharing the auth session but not sessionStorage, replays the full
    // original URL. Only the shared cookie latch can keep it closed now.
    const secondTab = await context.newPage()
    await secondTab.goto(await fullRecoveryReplayUrl(page))

    await expectNoResetFormFor(secondTab, 8000)

    await expect(secondTab).toHaveURL(/\/$/)
    expect(
      await secondTab.evaluate(() =>
        document.cookie.includes('bloom.password-recovery-complete=1:'),
      ),
    ).toBe(true)
    await secondTab.goto('/reset-password')
    await expect(secondTab).toHaveURL(/\/$/)
    await expect(secondTab.getByLabel('New password', { exact: true })).toHaveCount(0)
    await secondTab.close()

    const attempted = `${values.username}Again9!`
    expect(await canSignIn(config, { ...values, password: newPassword })).toBe(true)
    expect(await canSignIn(config, { ...values, password: attempted })).toBe(false)
  })

  test('a new recovery link starts a new flow after a completed one', async ({ page }) => {
    const values = uniqueRegistration(config, 'replaynew')
    expect((await createLocalAccount(config, values)).error).toBeNull()

    await requestRecovery(page, values.email)
    await openRecoveryLink(page, await waitForRecoveryLink(values.email))
    const firstSessionId = await sessionIdOf(page)
    const firstPassword = newPasswordFor(values)
    await replacePassword(page, firstPassword)

    const origin = new URL(page.url()).origin
    await requestRecoveryWithoutUi(config, values.email, `${origin}/reset-password`)
    await openRecoveryLink(page, await waitForRecoveryLink(values.email))
    const secondSessionId = await sessionIdOf(page)

    // A new emailed link creates a new GoTrue session, which is what may clear the latch.
    expect(firstSessionId).not.toBeNull()
    expect(secondSessionId).not.toBeNull()
    expect(secondSessionId).not.toBe(firstSessionId)

    const secondPassword = `${firstPassword}Two`
    await replacePassword(page, secondPassword)

    expect(await canSignIn(config, { ...values, password: firstPassword })).toBe(false)
    expect(await canSignIn(config, { ...values, password: secondPassword })).toBe(true)
  })

  test('an invalid link shows the expired state before and after a refresh', async ({ page }) => {
    await page.goto('/reset-password')

    await expect(page.getByRole('heading', { level: 1, name: EXPIRED_HEADING })).toBeVisible()
    await expect(page.getByLabel('New password', { exact: true })).toHaveCount(0)

    await page.reload()

    await expect(page.getByRole('heading', { level: 1, name: EXPIRED_HEADING })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Send a new link' })).toHaveAttribute(
      'href',
      '/forgot-password',
    )
  })
})
