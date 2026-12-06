import { expect, test } from '@playwright/test'

const pages = [
  { path: '/', heading: /Maya/ },
  { path: '/leaderboard', heading: 'Leaderboard' },
  { path: '/friends', heading: 'Friends' },
  { path: '/avatar', heading: 'Avatar studio' },
  { path: '/profile', heading: 'Profile' },
  { path: '/settings', heading: 'Settings' },
]

test('desktop pages render with one heading and no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })

  for (const item of pages) {
    await page.goto(item.path)

    const heading = page.getByRole('heading', { level: 1 })
    await expect(heading).toHaveCount(1)
    await expect(heading).toHaveText(item.heading)

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    )
    expect(hasOverflow, `${item.path} should not overflow horizontally`).toBe(false)
  }
})

test('desktop sidebar navigates between primary destinations', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')

  const primaryNav = page.getByRole('navigation', { name: 'Primary', exact: true })

  await primaryNav.getByRole('link', { name: 'Leaderboard' }).click()
  await expect(page).toHaveURL(/\/leaderboard$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Leaderboard' })).toBeVisible()

  await primaryNav.getByRole('link', { name: 'Friends' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Friends' })).toBeVisible()

  await primaryNav.getByRole('link', { name: 'Avatar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Avatar studio' })).toBeVisible()

  await primaryNav.getByRole('link', { name: 'Profile' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Profile' })).toBeVisible()

  await page
    .getByRole('navigation', { name: 'Secondary' })
    .getByRole('link', { name: 'Settings' })
    .click()
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()

  await page.goto('/')
  const accountTrigger = page.getByRole('button', { name: 'Open account menu for Maya' })
  await accountTrigger.click()

  const accountMenu = page.getByRole('menu', { name: 'Open account menu for Maya' })
  await expect(accountMenu).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(accountMenu).toBeHidden()
  await expect(accountTrigger).toBeFocused()
})

test('focus action explains that sessions are not connected yet', async ({ page }) => {
  await page.goto('/')

  const startFocus = page.getByRole('button', { name: 'Start focus' })
  await startFocus.click()
  const dialog = page.getByRole('dialog', { name: 'The focus timer is next' })
  await expect(dialog).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(startFocus).toBeFocused()
})

test('mobile shell uses bottom navigation and stays within the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const mobileNav = page.getByRole('navigation', { name: 'Primary mobile' })
  await expect(mobileNav).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Primary', exact: true })).toBeHidden()

  await mobileNav.getByRole('link', { name: 'Leaderboard' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Leaderboard' })).toBeVisible()

  await page.setViewportSize({ width: 320, height: 700 })

  for (const item of pages) {
    await page.goto(item.path)

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    )
    expect(hasOverflow, `${item.path} should not overflow at 320px`).toBe(false)
  }
})

test('unknown paths show the not-found page inside the shell', async ({ page }) => {
  await page.goto('/this-page-does-not-exist')

  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Back to home' })).toBeVisible()
})
