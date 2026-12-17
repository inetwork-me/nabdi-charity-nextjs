// Wave 8 cross-page links (docs/WAVE8_LINKS_AUDIT.md): the Payments / Invoices / Team row ⋯ menus open, the header
// search finds records (CH-0318 · B-0128 · Amal) and opens their pages (768: the Search Icon Button), role-safe
// results (national ID only for editors, bills only with seePayments), «ملفي الشخصي» → the signed-in user's page,
// case Summary → beneficiary profile, «مسح الفلاتر» disabled with no filter. Runs on the static build.
import { test, expect } from '@playwright/test'

const KEY = 'nabdi-charity:v1'
const desktop = (info) => info.project.name === 'desktop'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()))
  return errors
}

/** The first visible row ⋯ trigger in main («خيارات …»). */
const rowTrigger = (page) => page.locator('main button[aria-label^="خيارات"]:visible').first()

/** Open the header search and type: 1440 = the header input, 768 = the Search Icon Button → the dialog input. */
async function search(page, info, text) {
  if (desktop(info)) {
    await page.locator('header input[placeholder="دوّر على حالة أو مستفيد"]').fill(text)
  } else {
    await expect(page.locator('header input[placeholder="دوّر على حالة أو مستفيد"]')).toBeHidden()
    const btn = page.getByRole('button', { name: 'افتح البحث' })
    const box = await btn.boundingBox()
    expect(box.height).toBeGreaterThanOrEqual(44)
    await btn.click()
    await page.getByRole('dialog').getByRole('combobox').fill(text)
  }
  return page.getByRole('dialog')
}

test.beforeEach(async ({ page }) => {
  await page.goto('ar/?reset=1')
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect.poll(() => page.evaluate((k) => Boolean(localStorage.getItem(k)), KEY)).toBe(true)
})

test('payments row ⋯ (table and 768 cards) opens and «افتح الحالة» goes to the case', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/payments/')
  await rowTrigger(page).click()
  await page.getByRole('menuitem', { name: 'افتح الحالة' }).click()
  await expect(page).toHaveURL(/\/ar\/cases\/CH-\d+\/\?tab=payment$/)
  expect(errors).toEqual([])
})

test('invoices row ⋯ opens with open · download · open case', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/payments/?tab=invoices')
  await rowTrigger(page).click()
  await expect(page.getByRole('menuitem', { name: 'افتح', exact: true })).toBeVisible()
  await expect(page.getByRole('menuitem', { name: 'افتح الحالة' })).toBeVisible()
  await page.getByRole('menuitem', { name: 'افتح', exact: true }).click()
  await expect(page).toHaveURL(/\/ar\/payments\/invoices\/[^/]+\/$/)
  expect(errors).toEqual([])
})

test('team users row ⋯ opens and «افتح الحساب» goes to the user', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/team/')
  await rowTrigger(page).click()
  await expect(page.getByRole('menuitem', { name: 'غيّر الدور' })).toBeVisible()
  await page.getByRole('menuitem', { name: 'افتح الحساب' }).click()
  await expect(page).toHaveURL(/\/ar\/team\/users\/U-\d+\/$/)
  expect(errors).toEqual([])
})

test('header search finds CH-0318 and opens it', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/cases/')
  const dialog = await search(page, info, 'CH-0318')
  await expect(dialog.getByRole('option')).toHaveCount(1)
  await dialog.getByRole('option', { name: /CH-0318/ }).click()
  await expect(page).toHaveURL(/\/ar\/cases\/CH-0318\/$/)
  expect(errors).toEqual([])
})

test('header search finds B-0128 and Amal and opens them', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/cases/')
  let dialog = await search(page, info, 'B-0128')
  await dialog.getByRole('option', { name: /B-0128/ }).click()
  await expect(page).toHaveURL(/\/ar\/beneficiaries\/B-0128\/$/)

  dialog = await search(page, info, 'Amal')
  await expect(dialog.getByText('الفريق', { exact: true })).toBeVisible()
  await dialog.getByRole('option', { name: /أمل الغامدي/ }).click()
  await expect(page).toHaveURL(/\/ar\/team\/users\/U-02\/$/)
  expect(errors).toEqual([])
})

test('header search: national ID only for editors, bills only with seePayments, pages listed', async ({ page }, info) => {
  await page.goto('ar/cases/')
  let dialog = await search(page, info, '1087421437')
  await expect(dialog.getByRole('option', { name: /B-0128/ })).toBeVisible()
  await page.keyboard.press('Escape')

  await page.goto('ar/cases/?as=viewer')
  dialog = await search(page, info, '1087421437')
  await expect(dialog.getByText('ما لقينا شي يطابق بحثك')).toBeVisible()
  await page.keyboard.press('Escape')

  await page.goto('ar/cases/?as=caseManager')
  dialog = await search(page, info, 'INV')
  await expect(dialog.getByText('الفواتير والإيصالات', { exact: true })).toHaveCount(0)
  await page.keyboard.press('Escape')

  await page.goto('ar/cases/?as=finance')
  dialog = await search(page, info, 'INV')
  await expect(dialog.getByText('الفواتير والإيصالات', { exact: true })).toBeVisible()
  await page.keyboard.press('Escape')

  dialog = await search(page, info, 'الإشعارات')
  await dialog.getByRole('option', { name: 'الإشعارات' }).click()
  await expect(page).toHaveURL(/\/ar\/notifications\/$/)
})

test('user menu «ملفي الشخصي» opens the signed-in user page', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/cases/')
  await page.locator('header [data-tour="user-menu"]').click()
  await page.getByRole('menuitem', { name: 'ملفي الشخصي' }).click()
  await expect(page).toHaveURL(/\/ar\/team\/users\/U-01\/$/)
  await expect(page.locator('main')).toContainText('نورة القحطاني')
  expect(errors).toEqual([])
})

test('case Summary links the beneficiary profile', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/cases/CH-0318/')
  const link = page.getByRole('link', { name: /^افتح ملف / })
  await expect(link).toHaveAttribute('href', /\/ar\/beneficiaries\/B-\d+\/$/)
  await link.click()
  await expect(page).toHaveURL(/\/ar\/beneficiaries\/B-\d+\/$/)
  expect(errors).toEqual([])
})

test('«مسح الفلاتر» is disabled until a filter is set', async ({ page }, info) => {
  test.skip(!desktop(info), 'below 1024 Clear sits in the filters sheet')
  for (const path of ['ar/cases/', 'ar/beneficiaries/', 'ar/payments/', 'ar/payments/?tab=invoices', 'ar/team/']) {
    await page.goto(path)
    const reset = page.getByRole('main').getByRole('button', { name: 'مسح الفلاتر' }).first()
    await expect(reset, path).toBeDisabled()
  }
  await page.goto('ar/cases/')
  await page.locator('main input[type="search"]:visible, main input[placeholder]:visible').first().fill('CH')
  await expect(page.getByRole('main').getByRole('button', { name: 'مسح الفلاتر' }).first()).toBeEnabled()
})

test('«جدّد» deep link: ?renew=authLetter opens the Renew dialog once', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/settings/documents/?renew=authLetter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('#renew-expires')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  expect(errors).toEqual([])
})
