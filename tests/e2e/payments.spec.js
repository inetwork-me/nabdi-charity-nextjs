// Wave 5 "done when" (brief §8): choose → date confirmed → release deposit → treatment → approve invoice → completed;
// extras cap; a dispute holds only its amount. Runs on the static build (serve:pages).
import { test, expect } from '@playwright/test'

const KEY = 'nabdi-charity:v1'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()))
  return errors
}
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY)
const caseOf = async (page, id) => (await state(page)).data.cases.find((c) => c.id === id)
const desktop = (info) => info.project.name === 'desktop'
const held = (s, caseId) =>
  s.data.transactions.filter((t) => t.caseId === caseId && t.direction === 'in' && t.status === 'received').reduce((a, t) => a + t.amount, 0) -
  s.data.transactions.filter((t) => t.caseId === caseId && t.direction === 'out' && t.status === 'paid').reduce((a, t) => a + t.amount, 0)

/** A page action: the full button at 1440; below 1024 the round primary or the ⋯ menu. */
async function action(page, info, name, { primary = false } = {}) {
  if (desktop(info)) return page.getByRole('main').getByRole('button', { name, exact: true }).first().click()
  if (primary) return page.locator('[data-tour="page-primary"]:visible').first().click()
  await page.getByRole('button', { name: 'المزيد', exact: true }).last().click()
  await page.getByRole('menuitem', { name }).click()
}
const waitTab = (page) => expect(page.getByRole('tab', { name: 'الدفع والتنفيذ' })).toHaveAttribute('aria-selected', 'true')

test.beforeEach(async ({ page }) => {
  await page.goto('ar/?reset=1')
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect.poll(() => page.evaluate((k) => Boolean(localStorage.getItem(k)), KEY)).toBe(true)
})

test('CH-0321 end to end: choose → date confirmed → release → treatment → approve → completed', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/cases/CH-0321/?tab=offers')
  await page.getByRole('button', { name: 'اختر العرض', exact: true }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: 'اختر العرض', exact: true }).click()
  await expect(page).toHaveURL(/\/offers\/\?tab=chosen/)
  expect(await caseOf(page, 'CH-0321')).toMatchObject({ status: 'awaitingDeposit', appointment: '2026-12-21T08:00:00+03:00', depositDueBy: '2026-12-18' })

  await page.goto('ar/cases/CH-0321/?tab=payment')
  await waitTab(page)
  const main = page.locator('main')
  await expect(main).toContainText('تأكد الموعد · حرّروا العربون')
  await expect(main).toContainText('2,670')
  await expect(main).toContainText('6,230')
  await expect(main).toContainText('8,900')
  await expect(main).toContainText('هيلة العتيبي')
  await action(page, info, 'حرّر العربون', { primary: true })
  const release = page.getByRole('dialog')
  await expect(release).toContainText('تحرر العربون لعيون الرؤية؟')
  await release.getByRole('button', { name: 'حرّر العربون' }).click()
  await expect(page.getByText('انحرر العربون').first()).toBeVisible()
  await expect.poll(async () => (await caseOf(page, 'CH-0321')).status).toBe('booked')
  expect(held(await state(page), 'CH-0321')).toBe(623000)

  await page.goto('ar/cases/CH-0321/?tab=payment&sim=treatment')
  await expect.poll(async () => (await caseOf(page, 'CH-0321')).status).toBe('invoice')
  await expect(main).toContainText('الفاتورة النهائية تنتظر اعتمادكم')
  await action(page, info, 'اعتمد الفاتورة', { primary: true })
  const approve = page.getByRole('dialog')
  await expect(approve).toContainText('تعتمدون الفاتورة النهائية؟')
  await approve.getByRole('checkbox').click()
  await approve.getByRole('button', { name: 'اعتمد الفاتورة' }).click()
  await expect(page.getByText('اعتمدتوا الفاتورة').first()).toBeVisible()
  await expect.poll(async () => (await caseOf(page, 'CH-0321')).status).toBe('completed')
  await expect(main).toContainText('اكتملت الحالة')
  expect(held(await state(page), 'CH-0321')).toBe(0)
  expect(errors).toEqual([])
})

test('release failed: nothing deducted, try again reopens the dialog', async ({ page }, info) => {
  await page.goto('ar/cases/CH-0321/?tab=offers')
  await page.getByRole('button', { name: 'اختر العرض', exact: true }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: 'اختر العرض', exact: true }).click()
  await expect(page).toHaveURL(/\/offers\/\?tab=chosen/)
  await page.goto('ar/cases/CH-0321/?tab=payment&sim=releaseFail')
  await waitTab(page)
  await action(page, info, 'حرّر العربون', { primary: true })
  await page.getByRole('dialog').getByRole('button', { name: 'حرّر العربون' }).click()
  await expect(page.locator('main')).toContainText('ما قدرنا نحرر العربون')
  expect((await caseOf(page, 'CH-0321')).status).toBe('awaitingDeposit')
  await page.getByRole('button', { name: 'جرّبوا مرة ثانية' }).click()
  await expect(page.getByRole('dialog')).toContainText('تحرر العربون لعيون الرؤية؟')
})

test('CH-0309 invoice: extras cap 2,750 of 3,120 · approve → completed, 65,150 released', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/cases/CH-0309/?tab=payment')
  await waitTab(page)
  const main = page.locator('main')
  await expect(main).toContainText('الفاتورة النهائية تنتظر اعتمادكم')
  await expect(main).toContainText('سقف الإضافات 5%')
  await expect(main).toContainText('3,120')
  await expect(main).toContainText('ما انطلبت موافقتكم')
  await expect(main).toContainText('65,150')
  await action(page, info, 'اعتمد الفاتورة', { primary: true })
  const dialog = page.getByRole('dialog')
  for (const v of ['43,680', '2,750', '46,430', 'CH-0309-EXT']) await expect(dialog).toContainText(v)
  const submit = dialog.getByRole('button', { name: 'اعتمد الفاتورة' })
  await expect(submit).toBeDisabled()
  await dialog.getByRole('checkbox').click()
  await submit.click()
  await expect(page.getByText('اعتمدتوا الفاتورة').first()).toBeVisible()
  await expect(main).toContainText('اكتملت الحالة')
  const s = await state(page)
  expect(s.data.cases.find((c) => c.id === 'CH-0309').status).toBe('completed')
  expect(held(s, 'CH-0309')).toBe(0)
  expect(errors).toEqual([])
})

test('CH-0309 dispute holds only the 950 brace', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/cases/CH-0309/?tab=payment')
  await waitTab(page)
  await action(page, info, 'افتح اعتراض')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('افتح اعتراض على الفاتورة')
  await dialog.getByRole('checkbox', { name: /دعامة ظهر طبية/ }).click()
  await dialog.getByRole('combobox').first().click()
  await page.getByRole('option', { name: 'إضافة ما انطلبت موافقتنا عليها' }).click()
  await dialog.getByRole('textbox').fill('الدعامة ما انطلبت موافقتنا عليها قبل، وما كانت في العرض.')
  await dialog.getByRole('button', { name: 'افتح الاعتراض' }).click()
  await expect(page.getByText(/انفتح الاعتراض .?DP-0047/).first()).toBeVisible()
  const main = page.locator('main')
  await expect(main).toContainText('تحت مراجعة نبضي')
  await expect(main).toContainText('45,480')
  await expect(main).toContainText('950')
  const s = await state(page)
  expect(s.data.cases.find((c) => c.id === 'CH-0309').status).toBe('dispute')
  expect(held(s, 'CH-0309')).toBe(95000)
  // Reply in the thread.
  await action(page, info, 'أضف رد', { primary: true })
  await page.getByRole('dialog').getByRole('textbox').fill('اطلعنا على التقرير.')
  await page.getByRole('dialog').getByRole('button', { name: 'أرسل الرد' }).click()
  await expect(page.getByText('انضاف ردك').first()).toBeVisible()
  await expect(main).toContainText('اطلعنا على التقرير.')
  expect(errors).toEqual([])
})

test('CH-0312 booked: plan, masked mobile, message the provider', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/cases/CH-0312/?tab=payment')
  await waitTab(page)
  const main = page.locator('main')
  await expect(main).toContainText('خطة العلاج')
  await expect(main).toContainText('5,670')
  await expect(main).toContainText('13,230')
  await expect(main).toContainText('••• 237')
  await expect(main).not.toContainText('0559 214 237')
  await action(page, info, 'راسل المزود', { primary: true })
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('رسالة للمزود')
  await dialog.getByRole('textbox').fill('هل يحتاج يوقف أي أدوية قبل الموعد؟')
  await dialog.getByRole('button', { name: 'أرسل', exact: true }).click()
  await expect(page.getByText('انرسلت رسالتك').first()).toBeVisible()
  expect(errors).toEqual([])
})

test('completed: download the case report as a PDF', async ({ page }, info) => {
  await page.goto('ar/cases/CH-0295/?tab=payment')
  await waitTab(page)
  const [file] = await Promise.all([page.waitForEvent('download'), action(page, info, 'نزّل تقرير الحالة', { primary: true })])
  expect(file.suggestedFilename()).toMatch(/\.pdf$/)
  await expect(page.getByText('نزل الملف').first()).toBeVisible()
})

test('roles: a viewer sees money actions disabled; a case manager cannot approve', async ({ page }) => {
  await page.goto('ar/cases/CH-0309/?tab=payment&as=viewer')
  await waitTab(page)
  await expect(page.locator('[data-disabled-reason]').first()).toBeAttached()
  await page.goto('ar/cases/CH-0309/?tab=payment&as=caseManager')
  await waitTab(page)
  await expect(page.locator('[data-disabled-reason]').first()).toBeAttached()
})

test('English: the payment tab reads in English', async ({ page }) => {
  await page.goto('en/cases/CH-0309/?tab=payment')
  const main = page.locator('main')
  await expect(main).toContainText('The final invoice is waiting for your approval')
  await expect(main).toContainText('SAR 65,150')
  await expect(main).toContainText('Extras cap 5%')
})
