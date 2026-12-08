import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

import { readLocalE2EConfig, STORAGE_STATE } from './support/local-supabase'

const config = readLocalE2EConfig()

async function fillCredentials(page: Page, password = config.password) {
  await page.getByLabel('Email').fill(config.email)
  await page.getByLabel('Password').fill(password)
}

test.describe('signed-out visitors', () => {
  test('a protected deep link returns to the intended page after signing in', async ({ page }) => {
    await page.goto('/friends')

    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible()

    await fillCredentials(page)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL(/\/friends$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Friends' })).toBeVisible()
  })

  test('empty submit shows field errors and makes no auth request', async ({ page }) => {
    let authRequests = 0
    page.on('request', (request) => {
      if (request.url().includes('/auth/v1/')) authRequests += 1
    })

    await page.goto('/login')
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page.getByText('Enter a valid email address.')).toBeVisible()
    await expect(page.getByText('Enter your password.')).toBeVisible()
    expect(authRequests).toBe(0)
  })

  test('invalid credentials keep the visitor on the login screen', async ({ page }) => {
    await page.goto('/login')

    await fillCredentials(page, `${config.password}-wrong`)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page.getByRole('alert')).toHaveText('Email or password is incorrect.')
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible()
  })

  test('a network failure is explained in the form', async ({ page }) => {
    await page.route('**/auth/v1/token**', (route) => route.abort('failed'))

    await page.goto('/login')
    await fillCredentials(page)
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page.getByRole('alert')).toHaveText(
      'We could not reach Bloom’s server. Check your connection and try again.',
    )
    await expect(page.getByLabel('Email')).toHaveValue(config.email)
  })

  test('the submit control is disabled while the request is in flight', async ({ page }) => {
    await page.route('**/auth/v1/token**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 800))
      await route.continue()
    })

    await page.goto('/login')
    await fillCredentials(page)
    await page.getByRole('button', { name: 'Sign in' }).click()

    const submit = page.getByRole('button', { name: 'Signing in…' })
    await expect(submit).toBeDisabled()
    await expect(page.getByLabel('Email')).toBeDisabled()

    await expect(page).toHaveURL(/\/$/)
  })

  test('a protected deep link never renders the shell', async ({ page }) => {
    await page.goto('/settings')

    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Primary', exact: true })).toHaveCount(0)
  })
})

test.describe('a restored session', () => {
  test.use({ storageState: STORAGE_STATE })

  test('sends the visitor from the login screen to the dashboard', async ({ page }) => {
    await page.goto('/login')

    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { level: 1, name: /Maya/ })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toHaveCount(0)
  })

  test('keeps a protected route across a reload', async ({ page }) => {
    await page.goto('/settings')
    await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()

    await page.reload()

    await expect(page).toHaveURL(/\/settings$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toHaveCount(0)
  })

  test('opens the dashboard without asking for credentials', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1, name: /Maya/ })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toHaveCount(0)
  })
})
