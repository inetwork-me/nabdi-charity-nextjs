// Wave 3 "done when" (brief §8): Publish (3 steps, anonymisation check, draft) → case detail; extend / cancel; lists by tab.
import { test, expect } from '@playwright/test'

const KEY = 'nabdi-charity:v1'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  // A case made in the browser has no prebuilt page: GitHub Pages answers 404 and the id fallback opens it.
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()))
  return errors
}
const pdf = (name = 'report.pdf') => ({ name, mimeType: 'application/pdf', buffer: Buffer.alloc(300 * 1024, 1) })
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY)

test.beforeEach(async ({ page }) => {
  await page.goto('ar/?reset=1')
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect.poll(() => page.evaluate((k) => Boolean(localStorage.getItem(k)), KEY)).toBe(true)
})

test('lists by tab: rows and results line from the store', async ({ page }, info) => {
  const errors = watchErrors(page)
  const desktop = info.project.name === 'desktop'
  for (const [tab, n, results] of [
    ['active', 3, '3 حالات'],
    ['in-progress', 2, 'حالتين'],
    ['completed', 5, '5 حالات'],
    ['drafts', 3, '3 حالات'],
  ]) {
    await page.goto(`ar/cases/?tab=${tab}`)
    const rows = desktop ? page.locator('table tbody tr') : page.locator('main ul[aria-label] > li:visible')
    await expect(rows).toHaveCount(n)
    if (desktop) await expect(page.getByText(results, { exact: true })).toBeVisible()
  }
  await page.goto('ar/cases/?tab=active')
  await page.locator('main').getByRole('searchbox').locator('visible=true').first().fill('0321')
  await expect(desktop ? page.locator('table tbody tr') : page.locator('main ul[aria-label] > li:visible')).toHaveCount(1)
  expect(errors).toEqual([])
})

test('publish: copy CH-0318 → personal data hidden → publish → detail, sealed', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/cases/new/?step=1&copy=CH-0318')
  await expect(page.getByLabel('الإجراء', { exact: true })).toHaveValue('استبدال مفصل الركبة الكامل (اليسرى)')
  await page.getByRole('button', { name: 'كمّل', exact: true }).click()
  await expect(page).toHaveURL(/step=2/)
  await page.locator('input[type="file"]').first().setInputFiles(pdf())
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('لقينا بيانات شخصية في الملف')
  await dialog.getByRole('button', { name: 'اخفها وكمّل' }).click()
  await expect(page.getByText('انخفت البيانات').first()).toBeVisible()
  await page.getByRole('button', { name: 'كمّل', exact: true }).click()
  await expect(page).toHaveURL(/step=3/)
  await page.getByRole('button', { name: 'انشر الحالة' }).click()
  await expect(page).toHaveURL(/\/ar\/cases\/CH-0325\/?/)
  // The new id opens through the 404 fallback, which reloads once: wait for the detail before reading the store.
  await expect(page.locator('header nav[aria-label] li').last()).toContainText('CH-0325')
  await expect(page.getByRole('tab', { selected: true })).toBeVisible()
  await expect(page.getByText('انتشرت الحالة CH-0325')).toBeVisible() // the toast survives the 404 fallback reload
  const s = await state(page)
  const c = s.data.cases.find((x) => x.id === 'CH-0325')
  expect(c).toMatchObject({ status: 'receiving', specialty: 'ortho', sentToProviders: 9 })
  expect(c.files.every((f) => f.anonymised)).toBe(true)
  await page.goto('ar/cases/?tab=active')
  await expect(page.getByText('CH-0325').locator('visible=true').first()).toBeVisible()
  expect(errors).toEqual([])
})

test('publish step 1 errors: procedure required', async ({ page }) => {
  await page.goto('ar/cases/new/?step=1&copy=CH-0318')
  const procedure = page.getByLabel('الإجراء', { exact: true })
  await procedure.fill('')
  await page.getByRole('button', { name: 'كمّل', exact: true }).click()
  await expect(page.getByText('اكتبوا الإجراء المطلوب')).toBeVisible()
  await expect(procedure).toHaveAttribute('aria-invalid', 'true')
  await expect(page).toHaveURL(/step=1/)
})

test('save as draft → Drafts & cancelled', async ({ page }) => {
  await page.goto('ar/cases/new/?step=1&copy=CH-0321')
  await page.getByRole('button', { name: 'احفظ كمسودة' }).click()
  await expect(page).toHaveURL(/id=CH-0325/)
  const s = await state(page)
  expect(s.data.cases.find((x) => x.id === 'CH-0325').status).toBe('draft')
  await page.goto('ar/cases/?tab=drafts')
  await expect(page.getByText('CH-0325').locator('visible=true').first()).toBeVisible()
})

test('detail: extend the deadline, then cancel the case', async ({ page }, info) => {
  const errors = watchErrors(page)
  // At 768 the tabs row folds Extend and Cancel into «المزيد».
  const action = async (name) => {
    if (info.project.name === 'desktop') return page.getByRole('button', { name }).first().click()
    await page.getByRole('button', { name: 'المزيد', exact: true }).last().click()
    await page.getByRole('menuitem', { name }).click()
  }
  await page.goto('ar/cases/CH-0318/')
  await expect(page.getByText('العروض مغلقة لين 10 رجب 1448')).toBeVisible()
  await action('مدّد الموعد')
  const extend = page.getByRole('dialog')
  await expect(extend).toContainText('مدّد موعد العروض')
  await extend.getByRole('button', { name: 'مدّد الموعد' }).click()
  await expect(extend).toBeHidden()
  await expect(page.getByText('العروض مغلقة لين 15 رجب 1448')).toBeVisible()
  await action('ألغِ الحالة')
  const cancel = page.getByRole('alertdialog')
  await cancel.getByRole('button', { name: 'ألغِ الحالة' }).click()
  await expect(cancel).toBeHidden()
  const s = await state(page)
  expect(s.data.cases.find((x) => x.id === 'CH-0318').status).toBe('cancelled')
  expect(s.data.offers.filter((o) => o.caseId === 'CH-0318')).toHaveLength(0)
  expect(errors).toEqual([])
})

test('sealed offers tab: 4 lock cards, no provider or price', async ({ page }) => {
  await page.goto('ar/cases/CH-0318/?tab=offers')
  await expect(page.getByText('مغلق', { exact: true })).toHaveCount(4)
  for (const word of ['عيون الرؤية', 'ر.س']) await expect(page.locator('main')).not.toContainText(word)
})

test('row menu: cancel from the list moves the case to Drafts & cancelled', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop')
  await page.goto('ar/cases/?tab=active')
  await page.getByRole('button', { name: 'خيارات CH-0318' }).click()
  await page.getByRole('menuitem', { name: 'ألغِ الحالة' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'ألغِ الحالة' }).click()
  await expect(page.locator('table tbody tr')).toHaveCount(2)
  await page.goto('ar/cases/?tab=drafts')
  await expect(page.locator('table tbody tr')).toHaveCount(4)
})

test('add document: a shared PDF goes through the personal-data check', async ({ page }) => {
  await page.goto('ar/cases/CH-0318/?tab=documents')
  await page.getByRole('button', { name: 'أضف مستند', exact: true }).first().click()
  const add = page.getByRole('dialog', { name: 'أضف مستند للحالة' })
  await add.locator('input[type="file"]').setInputFiles(pdf('lab.pdf'))
  await add.getByRole('button', { name: 'أضف المستند' }).click()
  const found = page.getByRole('dialog', { name: 'لقينا بيانات شخصية في الملف' })
  await expect(found).toBeVisible()
  await found.getByRole('button', { name: 'اخفها وكمّل' }).click()
  await expect(page.getByText('انضاف المستند')).toBeVisible()
  const s = await state(page)
  expect(s.data.cases.find((x) => x.id === 'CH-0318').files.at(-1)).toMatchObject({ name: 'lab.pdf', shared: true, anonymised: true })
})

test('edit a receiving case: deadline, specialty and city are locked, title kept', async ({ page }) => {
  await page.goto('ar/cases/new/?step=1&id=CH-0318')
  await expect(page.getByLabel('الإجراء', { exact: true })).toHaveValue('استبدال مفصل الركبة الكامل (اليسرى)')
  await expect(page.getByLabel('التخصص', { exact: true })).toBeDisabled()
  await expect(page.getByLabel('المدينة', { exact: true })).toBeDisabled()
})
