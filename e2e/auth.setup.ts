import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

import { expect, test as setup } from '@playwright/test'

import { ensureLocalAccount, readLocalE2EConfig, STORAGE_STATE } from './support/local-supabase'

/**
 * Runs once before the authenticated projects. The account lives in the local stack
 * only; `readLocalE2EConfig` refuses a non-local URL. The saved storage state keeps the
 * smoke tests signed in without repeating the login form in every test.
 */
setup('sign in with the dedicated local test account', async ({ page }) => {
  const config = readLocalE2EConfig()
  await ensureLocalAccount(config)

  await page.goto('/login')
  await page.getByLabel('Email').fill(config.email)
  await page.getByLabel('Password').fill(config.password)
  await page.getByRole('button', { name: 'Sign in' }).click()

  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { level: 1, name: /Maya/ })).toBeVisible()

  mkdirSync(dirname(STORAGE_STATE), { recursive: true })
  await page.context().storageState({ path: STORAGE_STATE })
})
