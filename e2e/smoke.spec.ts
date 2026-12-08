import { expect, test } from '@playwright/test'

test.describe.configure({ timeout: 60_000 })

const pages = [
  { path: '/', heading: /Maya/ },
  { path: '/leaderboard', heading: 'Leaderboard' },
  { path: '/friends', heading: 'Friends' },
  { path: '/avatar', heading: 'Avatar studio' },
  { path: '/profile', heading: 'Profile' },
  { path: '/settings', heading: 'Settings' },
]

const responsiveWidths = [
  { width: 320, height: 700, label: '320px' },
  { width: 375, height: 812, label: '375px' },
  { width: 768, height: 1024, label: '768px' },
]

async function expectNoHorizontalOverflow(page: import('@playwright/test').Page, label: string) {
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  )
  expect(hasOverflow, `${label} should not overflow horizontally`).toBe(false)
}

test('pages render at mobile and tablet widths without overflow', async ({ page }) => {
  for (const viewport of responsiveWidths) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })

    for (const item of pages) {
      await page.goto(item.path)

      const heading = page.getByRole('heading', { level: 1 })
      await expect(heading).toHaveCount(1)
      await expect(heading).toHaveText(item.heading)

      await expectNoHorizontalOverflow(page, `${item.path} at ${viewport.label}`)
    }

    await expect(page.getByRole('navigation', { name: 'Primary mobile' })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Primary', exact: true })).toBeHidden()
  }
})

test('pages render at desktop width without overflow', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })

  for (const item of pages) {
    await page.goto(item.path)

    const heading = page.getByRole('heading', { level: 1 })
    await expect(heading).toHaveCount(1)
    await expect(heading).toHaveText(item.heading)

    await expectNoHorizontalOverflow(page, `${item.path} at 1440px`)
  }

  await expect(page.getByRole('navigation', { name: 'Primary', exact: true })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Primary mobile' })).toBeHidden()
})

test('desktop sidebar navigates between primary destinations', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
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
  await accountTrigger.focus()
  await page.keyboard.press('Enter')

  const accountMenu = page.getByRole('menu', { name: 'Open account menu for Maya' })
  await expect(accountMenu).toBeVisible()
  await expect(accountMenu.getByRole('menuitem', { name: 'View profile' })).toBeFocused()

  await page.keyboard.press('ArrowDown')
  await expect(accountMenu.getByRole('menuitem', { name: 'Settings' })).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(accountMenu).toBeHidden()
  await expect(accountTrigger).toBeFocused()
})

test('keyboard users can skip to content and operate the heatmap and tabs', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  // Session restoration renders a status screen first; the shell only becomes the
  // tabbable document once authentication is confirmed.
  const skipLink = page.getByRole('link', { name: 'Skip to content' })
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  await page.keyboard.press('Tab')
  await expect(skipLink).toBeFocused()
  expect(await skipLink.evaluate((element) => getComputedStyle(element).outlineStyle)).not.toBe(
    'none',
  )

  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeFocused()

  const heatmap = page.getByRole('group', { name: 'Focus activity heatmap' })
  const activeCell = heatmap.locator('button[tabindex="0"]')
  const initialDate = await activeCell.getAttribute('data-date')

  await activeCell.focus()
  await page.keyboard.press('ArrowUp')

  const nextDate = await heatmap.locator('button:focus').getAttribute('data-date')
  expect(nextDate).not.toBe(initialDate)

  await page.goto('/leaderboard')
  const weeklyTab = page.getByRole('tab', { name: 'Weekly' })
  await weeklyTab.focus()
  await page.keyboard.press('ArrowRight')

  await expect(page.getByRole('tab', { name: 'Daily' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('tab', { name: 'Daily' })).toBeFocused()
})

test('empty search and request states are actionable', async ({ page }) => {
  await page.goto('/friends')

  await page.getByRole('searchbox', { name: 'Search friends' }).fill('nobody-here')
  await expect(page.getByText('No friends match')).toBeVisible()

  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(page.getByText('Sofia Ramirez')).toBeVisible()

  await page.getByRole('tab', { name: /Requests/ }).click()
  await expect(page.getByText('No pending requests')).toBeVisible()
})

test('focus action explains that sessions are not connected yet', async ({ page }) => {
  await page.goto('/')

  const startFocus = page.getByRole('button', { name: 'Start focus' })
  await startFocus.click()
  const dialog = page.getByRole('dialog', { name: 'The focus timer is next' })
  await expect(dialog).toBeVisible()

  await page.keyboard.press('Tab')
  const focusStayedInsideDialog = await page.evaluate(
    () => document.activeElement?.closest('dialog') !== null,
  )
  expect(focusStayedInsideDialog).toBe(true)

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(startFocus).toBeFocused()
})

test('mobile shell uses bottom navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const mobileNav = page.getByRole('navigation', { name: 'Primary mobile' })
  await expect(mobileNav).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Primary', exact: true })).toBeHidden()

  await mobileNav.getByRole('link', { name: 'Leaderboard' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Leaderboard' })).toBeVisible()
  await expect(mobileNav.getByRole('link', { name: 'Leaderboard' })).toHaveAttribute(
    'aria-current',
    'page',
  )
})

test('mobile bottom navigation clears actions, focused controls and final content', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/')

  const mobileNav = page.getByRole('navigation', { name: 'Primary mobile' })

  async function expectAboveNav(locator: import('@playwright/test').Locator, label: string) {
    const navBox = await mobileNav.boundingBox()
    const box = await locator.boundingBox()
    expect(navBox, 'mobile navigation should be visible').not.toBeNull()
    expect(box, `${label} should be visible`).not.toBeNull()
    expect(box!.y + box!.height, `${label} should clear the mobile navigation`).toBeLessThanOrEqual(
      navBox!.y,
    )
  }

  await expectAboveNav(page.getByRole('button', { name: 'Start focus' }), 'Start focus')

  const friendsLink = page.getByRole('link', { name: 'View friends' })
  await friendsLink.focus()
  await expect(friendsLink).toBeFocused()
  await expectAboveNav(friendsLink, 'Focused View friends link')

  await page.goto('/avatar')
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expectAboveNav(page.getByRole('button', { name: /Ada/ }), 'Last avatar preset')
})

test('unknown paths show the not-found page inside the shell', async ({ page }) => {
  await page.goto('/this-page-does-not-exist')

  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Back to home' })).toBeVisible()
})
