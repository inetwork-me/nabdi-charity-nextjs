// Wave 6 Beneficiaries (docs/WAVE6_BENEFICIARIES_MAP.md): list tabs + counts + search, add (B-0156) + validation, profile
// tabs, send from the profile, archive with a reason → Archived tab, restore, role gating. Runs on the static build.
import { test, expect } from '@playwright/test'

const KEY = 'nabdi-charity:v1'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()))
  return errors
}
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY)
const benOf = async (page, id) => (await state(page)).data.beneficiaries.find((b) => b.id === id)
const desktop = (info) => info.project.name === 'desktop'

/** A page action: the full button at 1440; below 1024 the round primary or the ⋯ menu. */
async function action(page, info, name, { primary = false } = {}) {
  if (desktop(info)) return page.getByRole('main').getByRole('button', { name, exact: true }).first().click()
  if (primary) return page.locator('[data-tour="page-primary"]:visible').first().click()
  await page.getByRole('button', { name: 'المزيد', exact: true }).last().click()
  await page.getByRole('menuitem', { name }).click()
}
async function pickDate(page, iso) {
  await page.locator('#bene-dob').click()
  await page.locator(`[data-iso="${iso}"]:visible`).first().click()
  const confirm = page.getByRole('button', { name: 'أكّد التاريخ' })
  if (await confirm.isVisible().catch(() => false)) await confirm.click()
}

test.beforeEach(async ({ page }) => {
  await page.goto('ar/?reset=1')
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect.poll(() => page.evaluate((k) => Boolean(localStorage.getItem(k)), KEY)).toBe(true)
})

test('list: stats, tabs and search', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/beneficiaries/')
  const main = page.locator('main')
  await expect(main).toContainText('46')
  await expect(main).toContainText('محمد العنزي')

  await page.getByRole('tab', { name: 'لهم حالات نشطة' }).click()
  await expect(page).toHaveURL(/tab=active/)
  await expect(main).toContainText('B-0128')
  await expect(main).not.toContainText('B-0074')

  await page.getByRole('tab', { name: 'مؤرشفون' }).click()
  await expect(page).toHaveURL(/tab=archived/)
  await expect(main).toContainText('B-0074')
  await expect(main).toContainText('مؤرشف')

  await page.getByRole('tab', { name: 'الكل' }).click()
  const search = page.locator('input[placeholder="دوّر بالاسم أو رقم الملف"]:visible').first()
  await search.fill('zzzz-nobody')
  await expect(main).toContainText('ما لقينا أحد بهالاسم')
  await search.fill('B-0128')
  await expect(main).toContainText('محمد العنزي')
  expect(errors).toEqual([])
})

test('add: errors first, then a valid beneficiary is saved as B-0156', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/beneficiaries/new/')
  const save = page.getByRole('button', { name: 'احفظ المستفيد' })
  await expect(save).toBeDisabled()
  await page.getByRole('checkbox').first().click()
  await expect(save).toBeEnabled()
  await save.click()
  await expect(page.locator('main')).toContainText('فيه 4 حقول تحتاج تعديل')
  await expect(page.locator('#bene-fullName')).toBeFocused()
  await expect(page.locator('main')).toContainText('رقم الهوية 10 أرقام ويبدأ بـ 1 أو 2')

  await page.locator('#bene-fullName').fill('سارة محمد القحطاني')
  await page.locator('#bene-nationalId').fill('1099887766')
  await pickDate(page, '2026-12-12')
  await page.locator('#bene-mobile').fill('551234567')
  await save.click()
  await expect(page.getByText('انحفظ المستفيد').first()).toBeVisible()
  await expect(page).toHaveURL(/\/ar\/beneficiaries\/$/)
  const b = await benOf(page, 'B-0156')
  expect(b).toMatchObject({ nationalId: '1099887766', mobile: '0551 234 567', sex: 'f' })
  await expect(page.locator('main')).toContainText('سارة')
  expect(errors).toEqual([])
})

test('add: a national ID already on file is refused', async ({ page }) => {
  await page.goto('ar/beneficiaries/new/')
  const s = await state(page)
  const taken = s.data.beneficiaries.find((b) => b.nationalId && /^[12]\d{9}$/.test(b.nationalId)).nationalId
  await page.locator('#bene-nationalId').fill(taken)
  await page.getByRole('checkbox').first().click()
  await page.getByRole('button', { name: 'احفظ المستفيد' }).click()
  await expect(page.locator('main')).toContainText('هالرقم مسجّل لمستفيد عندكم من قبل')
})

test('profile B-0128: tabs, then send uses the current case', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/beneficiaries/B-0128/')
  const main = page.locator('main')
  await expect(main).toContainText('محمد العنزي')
  await page.getByRole('tab', { name: 'الحالات' }).click()
  await expect(page).toHaveURL(/tab=cases/)
  await expect(main).toContainText('CH-0312')
  await page.getByRole('tab', { name: 'المستندات' }).click()
  await expect(page).toHaveURL(/tab=documents/)

  await action(page, info, 'أرسل له', { primary: true })
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('الثلاثاء')
  await dialog.getByRole('button', { name: 'أرسل', exact: true }).click()
  await expect(page.getByText(/انرسلت الرسالة ل/).first()).toBeVisible()
  const c = (await state(page)).data.cases.find((x) => x.id === 'CH-0312')
  expect(JSON.stringify(c)).toContain('sentToBeneficiary')
  expect(errors).toEqual([])
})

test('archive with a reason → Archived tab, then restore', async ({ page }, info) => {
  await page.goto('ar/beneficiaries/B-0120/')
  await expect(page.locator('main')).toContainText('منى الزهراني')
  await action(page, info, 'أرشف الملف')
  const dialog = page.getByRole('alertdialog')
  const confirm = dialog.getByRole('button', { name: 'أرشف الملف' })
  await expect(confirm).toBeDisabled()
  await dialog.getByRole('combobox').click()
  await page.getByRole('option').first().click()
  await confirm.click()
  await expect(page).toHaveURL(/tab=archived/)
  await expect(page.locator('main')).toContainText('منى الزهراني')
  expect((await benOf(page, 'B-0120')).archived).toMatchObject({ reason: 'insurance' })

  await page.goto('ar/beneficiaries/B-0120/')
  await action(page, info, 'رجّع الملف')
  await expect(page.getByText(/رجع ملف/).first()).toBeVisible()
  await expect.poll(async () => Boolean((await benOf(page, 'B-0120')).archived)).toBe(false)
})

test('viewer: export and add are blocked with the reason', async ({ page }) => {
  await page.goto('ar/beneficiaries/?as=viewer')
  await expect(page.locator('main')).toContainText('محمد العنزي')
  await expect(page.locator('[data-disabled-reason]').first()).toHaveAttribute('data-disabled-reason', 'ما عندك صلاحية لهالإجراء.')
})

test('finance on the edit / add page: no form (no full ID or mobile), sent to the profile / list', async ({ page }) => {
  await page.goto('ar/beneficiaries/B-0128/edit/?as=finance')
  await expect(page).toHaveURL(/\/beneficiaries\/B-0128\/?$/)
  await expect(page.locator('#bene-nationalId')).toHaveCount(0)
  await expect(page.locator('main')).not.toContainText('1087421437')
  await page.goto('ar/beneficiaries/new/')
  await expect(page).toHaveURL(/\/beneficiaries\/?$/)
  await expect(page.locator('#bene-nationalId')).toHaveCount(0)
})
