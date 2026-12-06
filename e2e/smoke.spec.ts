import { expect, test } from '@playwright/test'

test('home page presents Bloom', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1, name: 'Bloom' })).toBeVisible()
  await expect(page.getByText(/a calm place to focus/i)).toBeVisible()
})

test('unknown paths show the not-found page', async ({ page }) => {
  await page.goto('/this-page-does-not-exist')

  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
})
