// User menu «جولة سريعة» / "Quick tour" on every page (no trip to Help, like Nabdi Supply): one tour = an item that
// starts it; several = a sub-menu with this module's flows (the page's own first) + «كل الجولات». A case page follows
// its tab. Below md: a second Bottom Sheet. Runs against the static build at 1440 and 768.
import { test, expect } from '@playwright/test'

const openMenu = (page) => page.locator('header [data-tour="user-menu"]').click()
const sub = (page) => page.locator('[data-slot="quick-tour-menu"]')
const tourCard = (page) => page.locator('[data-tour-card]')

test('ar: Payments → sub-menu with the money flows, the page tour first; picking one starts it', async ({ page }) => {
  await page.goto('ar/payments/')
  await openMenu(page)
  await page.locator('[data-tour="user-menu-quick-tour"]').hover()
  const rows = sub(page).locator('[data-quick-tour]')
  await expect(rows.first()).toHaveText('المدفوعات والفواتير')
  expect(await rows.count()).toBeGreaterThan(3)
  await expect(rows.last()).toHaveText('كل الجولات')
  await rows.first().click()
  await expect(tourCard(page)).toBeVisible()
  await expect(page).toHaveURL(/\/ar\/payments\//)
})

test('ar: a case page follows its tab (Payment → money flows, Offers → offer flows)', async ({ page }) => {
  await page.goto('ar/cases/CH-0324/?tab=payment')
  await openMenu(page)
  await page.locator('[data-tour="user-menu-quick-tour"]').hover()
  await expect(sub(page).locator('[data-quick-tour="pay-deposit"]')).toBeVisible()
  await expect(sub(page).locator('[data-quick-tour="read-offers"]')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await page.goto('ar/cases/CH-0324/?tab=offers')
  await openMenu(page)
  await page.locator('[data-tour="user-menu-quick-tour"]').hover()
  await expect(sub(page).locator('[data-quick-tour="read-offers"]')).toBeVisible()
  await expect(sub(page).locator('[data-quick-tour="pay-deposit"]')).toHaveCount(0)
})

test('en: Beneficiaries → one tour = a plain item that starts it', async ({ page }) => {
  await page.goto('en/beneficiaries/')
  await openMenu(page)
  const item = page.locator('[data-tour="user-menu-quick-tour"]')
  await expect(item).toHaveText('Quick tour')
  await expect(item).toHaveRole('menuitem')
  await item.click()
  await expect(tourCard(page)).toBeVisible()
})

test('ar: «كل الجولات» opens the tours Sheet in place', async ({ page }) => {
  await page.goto('ar/settings/bank/')
  await openMenu(page)
  await page.locator('[data-tour="user-menu-quick-tour"]').hover()
  await expect(sub(page).locator('[data-quick-tour]').first()).toHaveText(/البنك|الحساب|السياسة/)
  await sub(page).locator('[data-quick-tour="all"]').click()
  await expect(page.getByRole('dialog').filter({ hasText: 'كل الجولات (' })).toBeVisible()
  await expect(page).toHaveURL(/settings\/bank/)
})

test('phone 390: the flows open in a second Bottom Sheet', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('ar/payments/')
  await openMenu(page)
  await page.getByRole('menuitem', { name: 'جولة سريعة' }).click()
  const sheet = page.locator('[data-slot="quick-tour-sheet"]')
  await expect(sheet).toBeVisible()
  await expect(sheet.locator('[data-quick-tour]').first()).toHaveText('المدفوعات والفواتير')
  await sheet.locator('[data-quick-tour]').first().click()
  await expect(tourCard(page)).toBeVisible()
})
