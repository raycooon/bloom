import { expect, test } from '@playwright/test'

import { readLocalE2EConfig } from './support/local-supabase'
import {
  canSignIn,
  createLocalAccount,
  fillRegistrationForm,
  readAccountRows,
  uniqueRegistration,
} from './support/registration'

const config = readLocalE2EConfig()

test.describe('registration', () => {
  test('creates the account, profile and settings, then opens the dashboard', async ({ page }) => {
    const values = uniqueRegistration(config)

    await page.goto('/register')
    await fillRegistrationForm(page, values)
    await page.getByRole('button', { name: 'Create account' }).click()

    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { level: 1, name: /Maya/ })).toBeVisible()

    const rows = await readAccountRows(config, values)
    expect(rows.profiles).toHaveLength(1)
    expect(rows.profiles[0]).toMatchObject({
      username: values.username,
      display_name: values.displayName,
    })
    expect(rows.settings).toHaveLength(1)
  })

  test('invalid fields are explained without contacting the auth server', async ({ page }) => {
    let authRequests = 0
    page.on('request', (request) => {
      if (request.url().includes('/auth/v1/')) authRequests += 1
    })

    await page.goto('/register')
    await page.getByLabel('Email').fill('maya@example.com')
    await page.getByLabel('Username').fill('Maya Chen')
    await page.getByLabel('Display name').fill('Maya Chen')
    await page.getByLabel('Password', { exact: true }).fill('quietforest')
    await page.getByLabel('Confirm password').fill('different')
    await page.getByRole('button', { name: 'Create account' }).click()

    await expect(
      page.getByText('Use lowercase letters, numbers and underscores only.'),
    ).toBeVisible()
    await expect(page.getByText('Passwords do not match.')).toBeVisible()
    await expect(page).toHaveURL(/\/register$/)
    expect(authRequests).toBe(0)
  })

  test('a taken username keeps the visitor on the form and creates no account', async ({
    page,
  }) => {
    const values = uniqueRegistration(config)

    await page.goto('/register')
    await fillRegistrationForm(page, { ...values, username: 'e2e_student' })
    await page.getByRole('button', { name: 'Create account' }).click()

    await expect(page.getByRole('alert')).toHaveText(
      "We couldn't create your account with that username. Try a different one.",
    )
    await expect(page).toHaveURL(/\/register$/)
    expect(await canSignIn(config, values)).toBe(false)
  })

  test('a duplicate email points the visitor to sign in instead', async ({ page }) => {
    const existing = uniqueRegistration(config, 'mail')
    const created = await createLocalAccount(config, existing)
    expect(created.error).toBeNull()

    const second = uniqueRegistration(config, 'mailtwo')

    await page.goto('/register')
    await fillRegistrationForm(page, { ...second, email: existing.email })
    await page.getByRole('button', { name: 'Create account' }).click()

    await expect(
      page.getByText('An account with this email already exists. Sign in instead.'),
    ).toBeVisible()
    await expect(page).toHaveURL(/\/register$/)
  })

  test('a network failure is explained in the form', async ({ page }) => {
    const values = uniqueRegistration(config)
    await page.route('**/auth/v1/signup**', (route) => route.abort('failed'))

    await page.goto('/register')
    await fillRegistrationForm(page, values)
    await page.getByRole('button', { name: 'Create account' }).click()

    await expect(page.getByRole('alert')).toHaveText(
      'We could not reach Bloom’s server. Check your connection and try again.',
    )
    await expect(page.getByLabel('Email')).toHaveValue(values.email)
  })

  test('the submit control is disabled while the request is in flight', async ({ page }) => {
    const values = uniqueRegistration(config)
    await page.route('**/auth/v1/signup**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 800))
      await route.continue()
    })

    await page.goto('/register')
    await fillRegistrationForm(page, values)
    await page.getByRole('button', { name: 'Create account' }).click()

    const submit = page.getByRole('button', { name: 'Creating account…' })
    await expect(submit).toBeDisabled()
    await expect(page.getByLabel('Email')).toBeDisabled()

    await expect(page).toHaveURL(/\/$/)
  })
})

test('the login screen links to registration', async ({ page }) => {
  await page.goto('/login')

  await page.getByRole('link', { name: 'Create an account' }).click()

  await expect(page).toHaveURL(/\/register$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Create your account' })).toBeVisible()
})
