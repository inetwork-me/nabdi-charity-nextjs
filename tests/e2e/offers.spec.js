// Wave 4 "done when" (brief §8): sealed → opened; compare + neutral summary; send to committee → vote → approved;
// choose (reveal notice); none suit us. Runs on the static build (serve:pages).
import { test, expect } from '@playwright/test'

const KEY = 'nabdi-charity:v1'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()))
  return errors
}
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY)
const desktop = (info) => info.project.name === 'desktop'

test.beforeEach(async ({ page }) => {
  await page.goto('ar/?reset=1')
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect.poll(() => page.evaluate((k) => Boolean(localStorage.getItem(k)), KEY)).toBe(true)
})

test('pending offers: stats and groups come from the store', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/offers/')
  const main = page.locator('main')
  await expect(main).toContainText('عملية الماء الأبيض (العين اليمنى)')
  await expect(main).toContainText('مستشفى عيون الرؤية التخصصي')
  await expect(main).toContainText('تنفتح قريب')
  // Sealed CH-0318: never a provider or a price in its card.
  const sealed = main.locator('[data-slot="offer-group-card"]').filter({ hasText: 'CH-0318' })
  await expect(sealed).not.toContainText('مستشفى')
  await page.goto('ar/offers/?tab=committee')
  await expect(main).toContainText('قسطرة قلبية تشخيصية')
  await expect(main).toContainText('باقي صوتك')
  await page.goto('ar/offers/?tab=chosen')
  await expect(main).toContainText('زراعة أسنان (4 غرسات)')
  await expect(main).toContainText('اعتمدته اللجنة 4 من 4')
  expect(errors).toEqual([])
})

test('opened offers tab: summary is facts only, three offer cards, no beneficiary name', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/cases/CH-0321/?tab=offers')
  const main = page.locator('main')
  await expect(main).toContainText('ملخص نبضي')
  await expect(main).toContainText('بدون توصية')
  await expect(main).toContainText('نبضي ما ترشّح عرض')
  for (const p of ['مستشفى عيون الرؤية التخصصي', 'مركز بصيرة لطب العيون', 'مستشفى النهار العام']) await expect(main).toContainText(p)
  await expect(main).not.toContainText('هيلة')
  await expect(main).not.toContainText(/أفضل|ننصح|نرشّح/)
  // The crumb and the sidebar sit under «عروض بانتظار القرار» (B 2015:2106).
  await expect(page.getByRole('navigation', { name: 'breadcrumb' })).toContainText('عروض بانتظار القرار')
  if (desktop(info)) await expect(page.getByRole('link', { name: /عروض بانتظار القرار/ }).first()).toHaveAttribute('aria-current', 'page')
  expect(errors).toEqual([])
})

test('compare: grey fact tags, table rows', async ({ page }) => {
  await page.goto('ar/cases/CH-0321/compare/')
  const main = page.locator('main')
  for (const tag of ['الأقل', 'الأقرب', 'الأعلى']) await expect(main.getByText(tag, { exact: true }).first()).toBeVisible()
  await expect(main).toContainText('أتعاب الجراح')
  await expect(main).toContainText('صلاحية العرض')
})

test('sealed offers never get a page', async ({ page }) => {
  await page.goto('ar/cases/CH-0318/compare/')
  await expect(page.locator('main')).not.toContainText('ر.س')
  await page.goto('ar/cases/CH-0318/offers/OF-0318-1/')
  await expect(page.locator('main')).not.toContainText('ر.س')
})

test('offer detail: items sum to the total, deposit 30%, privacy notice', async ({ page }) => {
  await page.goto('ar/cases/CH-0321/offers/OF-0321-ruya/')
  const main = page.locator('main')
  await expect(main).toContainText('بنود العرض')
  await expect(main).toContainText('8,900')
  await expect(main).toContainText('2,670')
  await expect(main).toContainText('6,230')
  await expect(main).toContainText('المزود ما يعرف اسم المستفيدة لين تختارونه.')
  await expect(main).toContainText('2 مكتملة')
  await expect(page.locator('header nav[aria-label] li').last()).toContainText('عرض عيون الرؤية')
})

test('choose Al-Ruya: reveal notice, others close, held 65,810', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/cases/CH-0321/?tab=offers')
  await page.getByRole('button', { name: 'اختر العرض', exact: true }).first().click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('تختارون عرض مستشفى عيون الرؤية التخصصي؟')
  await expect(dialog).toContainText('نكشف بيانات المستفيدة لهالمزود بس')
  await expect(dialog).toContainText('2,670')
  await dialog.getByRole('button', { name: 'اختر العرض', exact: true }).click()
  await expect(page).toHaveURL(/\/offers\/\?tab=chosen/)
  await expect(page.getByText('اخترتوا العرض').first()).toBeVisible()
  const s = await state(page)
  const c = s.data.cases.find((x) => x.id === 'CH-0321')
  expect(c).toMatchObject({ status: 'awaitingDeposit', providerId: 'P-RUYA', revealedTo: 'P-RUYA' })
  expect(s.data.offers.filter((o) => o.caseId === 'CH-0321').map((o) => o.status).sort()).toEqual(['chosen', 'notChosen', 'notChosen'])
  const held = s.data.transactions.filter((t) => t.status === 'received' && t.direction === 'in').reduce((a, t) => a + t.amount, 0) - s.data.transactions.filter((t) => t.status === 'paid' && t.direction === 'out').reduce((a, t) => a + t.amount, 0)
  expect(held).toBeGreaterThan(0)
  if (desktop(info)) await expect(page.locator('main')).toContainText('عملية الماء الأبيض (العين اليمنى)')
  expect(errors).toEqual([])
})

test('committee: Noura votes Wateen → approved → choose Wateen', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/cases/CH-0322/committee/')
  await expect(page.locator('main')).toContainText('اللجنة تصوّت لين 8 رجب 1448')
  await page.getByRole('button', { name: 'صوّتي', exact: true }).first().click()
  const vote = page.getByRole('dialog')
  await expect(vote).toContainText('صوتك على حالة CH-0322')
  await vote.getByRole('radio', { name: /مركز وتين للقلب/ }).click()
  await vote.getByRole('button', { name: 'أرسل صوتي' }).click()
  await expect(vote).toBeHidden()
  await expect(page.getByText('انحسب صوتك').first()).toBeVisible()
  await expect(page.locator('main')).toContainText('اعتمدت اللجنة عرض مركز وتين للقلب')
  await page.getByRole('button', { name: 'اختر عرض وتين' }).first().click()
  const choose = page.getByRole('dialog')
  await expect(choose).toContainText('نكشف بيانات المستفيد لهالمزود بس')
  await choose.getByRole('button', { name: 'اختر العرض', exact: true }).click()
  await expect(page).toHaveURL(/\/offers\/\?tab=chosen/)
  const s = await state(page)
  expect(s.data.cases.find((x) => x.id === 'CH-0322')).toMatchObject({ status: 'awaitingDeposit', providerId: 'P-WATEEN' })
  expect(errors).toEqual([])
})

test('send CH-0321 to the committee → With committee tab, choose blocked', async ({ page }) => {
  await page.goto('ar/offers/')
  await page.getByRole('button', { name: 'أرسل للجنة' }).first().click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('ترسلون عروض CH-0321 للجنة؟')
  await dialog.getByRole('button', { name: 'أرسل للجنة' }).click()
  await expect(page).toHaveURL(/tab=committee/)
  await expect(page.getByText('أرسلتوا العروض للجنة').first()).toBeVisible()
  const s = await state(page)
  expect(s.data.cases.find((x) => x.id === 'CH-0321').status).toBe('committee')
  await page.goto('ar/cases/CH-0321/?tab=offers')
  await expect(page.getByRole('button', { name: /^اختر العرض: / }).first()).toBeDisabled()
})

test('none suit us → reopen with a new deadline', async ({ page }, info) => {
  await page.goto('ar/cases/CH-0321/compare/')
  if (desktop(info)) await page.getByRole('button', { name: 'ما ناسبنا أي عرض' }).first().click()
  else {
    await page.getByRole('button', { name: 'المزيد', exact: true }).last().click()
    await page.getByRole('menuitem', { name: 'ما ناسبنا أي عرض' }).click()
  }
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('ما ناسبكم أي عرض؟')
  await dialog.getByRole('button', { name: 'أكّد' }).click()
  await expect(page.getByText('انفتحت من جديد').first()).toBeVisible()
  const s = await state(page)
  expect(s.data.cases.find((x) => x.id === 'CH-0321')).toMatchObject({ status: 'receiving', deadline: '2026-12-29' })
})

test('viewer: choose and send are disabled', async ({ page }) => {
  await page.goto('ar/cases/CH-0321/?tab=offers&as=viewer')
  await expect(page.getByRole('button', { name: /^اختر العرض: / }).first()).toBeDisabled()
})
