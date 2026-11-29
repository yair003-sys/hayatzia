import { expect, test } from '@playwright/test'

test('welcome page is Hebrew and right-to-left', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.locator('html')).toHaveAttribute('lang', 'he')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('רק אוהדים')
})

for (const [path, title] of [
  ['/terms', 'תנאי שימוש'],
  ['/privacy', 'מדיניות פרטיות'],
  ['/accessibility', 'הצהרת נגישות'],
] as const) {
  test(`legal page ${path} is public, dated and marked as a draft`, async ({ page }) => {
    await page.goto(path)
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    await expect(page.getByText('עודכן לאחרונה: 15 באוקטובר 2026')).toBeVisible()
    await expect(page.getByText('טיוטה – בבדיקה משפטית')).toBeVisible()
    const legal = page.getByRole('navigation', { name: 'מידע משפטי' })
    await expect(legal.getByRole('link', { name: 'פרטיות' })).toHaveAttribute('href', '/privacy')
  })
}

test('login funnel: welcome → intro → account (Google only)', async ({ page }) => {
  await page.goto('/login')
  // Screen 1 — welcome
  await expect(page.getByText('הבית של האוהדים')).toBeVisible()
  await page.getByRole('button', { name: 'בואו נתחיל' }).click()
  // Screen 2 — intro with the four feature cards
  await expect(page.getByText('יצירה וצריכת סרטונים קצרים.')).toBeVisible()
  await page.getByRole('button', { name: 'המשך' }).click()
  // Screen 3 — account; no phone or Apple provider, legal links present
  await expect(page.getByRole('heading', { level: 1, name: 'יצירת חשבון' })).toBeVisible()
  await expect(page.getByText('מספר טלפון')).toHaveCount(0)
  await expect(page.getByText('Apple')).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'מידע משפטי' })).toBeVisible()
})

test('a tab URL loads directly and stays selected after refresh', async ({ page }) => {
  await page.goto('/square')
  const current = page.getByRole('link', { name: 'כיכר' })
  await expect(current).toHaveAttribute('aria-current', 'page')
  await page.reload()
  await expect(current).toHaveAttribute('aria-current', 'page')
})

for (const path of ['/', '/login', '/stand', '/square', '/terms'] as const) {
  test(`page ${path} is never wider than the phone screen`, async ({ page }) => {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    expect(scrollWidth - clientWidth).toBeLessThanOrEqual(1)
    await expect(page.getByText(/^באג פריסה/)).toHaveCount(0)
  })
}

test('non-production builds show the test environment banner', async ({ page }) => {
  await page.goto('/stand')
  await expect(page.getByRole('status')).toContainText('סביבת בדיקות')
})
