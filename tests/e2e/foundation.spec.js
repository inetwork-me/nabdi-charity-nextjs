// Wave 1 "done when" (brief §8): every sidebar item routes on the static build; AR/EN keeps the page; a reload keeps
// changes; ?reset=1 reseeds; the 404 id fallback opens records created in the browser; no page errors.
import { test, expect } from '@playwright/test'

// [path, sidebar label, last crumb]
const NAV = [
  ['', 'الرئيسية'],
  ['cases/', 'حالاتي'],
  ['offers/', 'عروض بانتظار القرار'],
  ['beneficiaries/', 'المستفيدون'],
  ['payments/', 'المدفوعات والفواتير'],
  ['reports/', 'التقارير'],
  ['team/', 'الفريق والصلاحيات'],
  ['notifications/', 'الإشعارات'],
  ['settings/info/', 'بيانات الجمعية', 'معلومات الجمعية'],
  ['help/', 'المساعدة'],
]
const KEY = 'nabdi-charity:v1'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  return errors
}

test.beforeEach(async ({ page }) => {
  await page.goto('ar/?reset=1')
  await expect(page).toHaveURL(/\/ar\/$/) // StoreBoot reseeded and stripped the switch
  await expect.poll(() => page.evaluate((key) => Boolean(localStorage.getItem(key)), KEY)).toBe(true)
})

test('every sidebar item routes (static build)', async ({ page }, info) => {
  const errors = watchErrors(page)
  if (info.project.name === 'tablet') test.skip(true, 'the sidebar is an overlay at 768: covered by the overlay test')
  for (const [path, label, crumb = label] of NAV) {
    await page.goto('ar/')
    await page.locator('[data-slot="portal-sidebar"]').getByRole('link', { name: label, exact: false }).first().click()
    await expect(page).toHaveURL(new RegExp(`/ar/${path.replace('info/', '(info/)?')}$`))
    await expect(page.locator('header nav[aria-label] li').last()).toContainText(crumb)
  }
  expect(errors).toEqual([])
})

test('tablet: the brand opens the sidebar overlay, a link closes it', async ({ page }, info) => {
  test.skip(info.project.name !== 'tablet')
  await page.locator('[data-slot="portal-rail"] [data-shell-toggle]').click()
  const sheet = page.getByRole('dialog')
  await expect(sheet).toBeVisible()
  await page.keyboard.press('Escape') // one press closes it
  await expect(sheet).toBeHidden()
  await page.locator('[data-slot="portal-rail"] [data-shell-toggle]').click()
  await sheet.getByRole('link', { name: 'حالاتي' }).click()
  await expect(page).toHaveURL(/\/ar\/cases\/$/)
  await expect(sheet).toBeHidden()
})

test('the language switch keeps the page and the tab', async ({ page }) => {
  await page.goto('ar/cases/?tab=drafts')
  await page.getByRole('button', { name: /English/ }).first().click()
  await expect(page).toHaveURL(/\/en\/cases\/\?tab=drafts$/)
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
})

test('a reload keeps changes; ?reset=1 reseeds', async ({ page }, info) => {
  test.skip(info.project.name === 'tablet', 'collapse is a desktop control')
  await page.locator('[data-slot="portal-sidebar"] [data-shell-toggle]').click()
  await expect(page.locator('[data-slot="portal-sidebar"]')).toHaveCount(0)
  await page.reload()
  await expect(page.locator('[data-slot="portal-rail"]')).toBeVisible()
  await expect(page.locator('[data-slot="portal-sidebar"]')).toHaveCount(0)
  await page.goto('ar/cases/?reset=1')
  await expect(page.locator('[data-slot="portal-sidebar"]')).toBeVisible()
  await expect(page).toHaveURL(/\/ar\/cases\/$/) // the switch is stripped from the URL
})

test('sidebar counts come from the store', async ({ page }, info) => {
  test.skip(info.project.name === 'tablet')
  const sidebar = page.locator('[data-slot="portal-sidebar"]')
  await expect(sidebar.getByRole('link', { name: /حالاتي/ })).toContainText('3')
  // Mark every notification read in the stored document → the count goes away after a reload.
  await page.evaluate((key) => {
    const doc = JSON.parse(localStorage.getItem(key))
    doc.data.notifications.forEach((n) => (n.read = true))
    localStorage.setItem(key, JSON.stringify(doc))
  }, KEY)
  await page.reload()
  await expect(sidebar.getByRole('link', { name: /الإشعارات/ })).not.toContainText(/\d/)
})

test('a record created in the browser opens through the 404 id fallback', async ({ page }) => {
  await page.evaluate((key) => {
    const doc = JSON.parse(localStorage.getItem(key))
    doc.data.cases.push({ id: 'CH-0400', title: { ar: 'حالة جديدة', en: 'New case' }, status: 'draft' })
    localStorage.setItem(key, JSON.stringify(doc))
  }, KEY)
  await page.goto('ar/cases/CH-0400/?tab=documents')
  await expect(page).toHaveURL(/\/ar\/cases\/CH-0400\/\?tab=documents$/)
  await expect(page.locator('header nav[aria-label] li').last()).toContainText('CH-0400')
  await expect(page.getByRole('tab', { selected: true })).toBeVisible()
})

test('an unknown id shows Not found inside the shell; an unknown URL shows the 404', async ({ page }) => {
  await page.goto('ar/cases/CH-9999/')
  await expect(page).toHaveURL(/\/ar\/cases\/CH-9999\/$/)
  await expect(page.getByText('ما لقينا هالصفحة')).toBeVisible()
  await page.goto('en/nothing-here/')
  await expect(page.getByText('We couldn’t find this page')).toBeVisible()
})

test('?as= views the portal as another role (dev switch)', async ({ page }) => {
  await page.goto('ar/cases/?as=viewer')
  await expect(page).toHaveURL(/\/ar\/cases\/$/)
  const publish = page.locator('[data-disabled-reason]').first()
  await expect(publish).toHaveAttribute('data-disabled-reason', 'ما عندك صلاحية لهالإجراء.')
})

test('sign out → sign in → back to the portal', async ({ page }) => {
  await page.locator('header').getByRole('button', { name: /نورة/ }).click()
  await page.getByRole('menuitem', { name: 'سجّلي خروجك' }).click()
  await expect(page).toHaveURL(/\/ar\/sign-in\/$/)
  await page.goto('ar/cases/')
  await expect(page).toHaveURL(/\/ar\/sign-in\/$/) // signed out: the portal sends you to Sign in
  await page.getByLabel('كلمة المرور', { exact: true }).fill('wasl2026pass')
  await page.getByRole('button', { name: 'سجّل الدخول' }).click()
  await expect(page).toHaveURL(/\/ar\/$/)
})

test('768: full breadcrumb trail; Compare folds into ⋯ only', async ({ page }, info) => {
  test.skip(info.project.name !== 'tablet')
  await page.goto('ar/cases/CH-0321/compare/')
  const crumbs = page.locator('header nav[aria-label] li:visible')
  await expect(crumbs.filter({ hasText: 'CH-0321' })).toHaveCount(1)
  await expect(page.locator('[data-slot="page-actions"] button:visible')).toHaveCount(1)
  await expect(page.locator('[data-slot="page-actions"] button:visible')).toHaveAttribute('aria-label', 'المزيد')
})
