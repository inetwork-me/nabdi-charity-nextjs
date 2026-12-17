// Wave 6 invoice / receipt detail `/payments/invoices/[id]` (WAVE6_PAYMENTS_BILLS_MAP §3.5, §6): the paid invoice as
// drawn, page actions (download · send to finance · print) and their toasts, the awaiting-approval and no-items
// invoices, receipts (seeded + derived), roles and the not-found view. Runs on the static build (serve:pages).
import { test, expect } from '@playwright/test'

const KEY = 'nabdi-charity:v1'
const desktop = (info) => info.project.name === 'desktop'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()))
  return errors
}

/** A page action: the full button at 1440; below 1024 the round primary or the ⋯ menu. */
async function action(page, info, name, { primary = false, more = 'المزيد' } = {}) {
  if (desktop(info)) return page.getByRole('main').getByRole('button', { name, exact: true }).first().click()
  if (primary) return page.locator('[data-tour="page-primary"]:visible').first().click()
  await page.getByRole('button', { name: more, exact: true }).last().click()
  await page.getByRole('menuitem', { name }).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto('ar/?reset=1')
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect.poll(() => page.evaluate((k) => Boolean(localStorage.getItem(k)), KEY)).toBe(true)
})

test('paid invoice INV-RW-1448-0874 as drawn', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/payments/invoices/INV-RW-1448-0874/')
  const main = page.locator('main')
  await expect(main.locator('[data-slot="bill-head"]')).toContainText('مستشفى رواء التخصصي')
  await expect(main.locator('[data-slot="bill-head"]')).toContainText('الرياض · الرقم الضريبي 310987654300003')
  await expect(main.locator('[data-slot="bill-head"]')).toContainText('مدفوعة')
  const details = main.locator('[data-slot="invoice-details"]')
  for (const s of ['فاتورة ضريبية نهائية', '21 جمادى الآخرة 1448', '1 ديسمبر 2026', 'جمعية وصل الصحية', '300000000000003', 'استئصال المرارة بالمنظار', 'نوال الحربي'])
    await expect(details).toContainText(s)
  await expect(details.getByRole('link', { name: 'افتح الحالة CH-0295' })).toHaveAttribute('href', /\/cases\/CH-0295\/?$/)
  await expect(details.getByRole('link', { name: /نوال الحربي/ })).toHaveAttribute('href', /\/beneficiaries\/B-0096\/?$/)
  const items = main.locator('[data-slot="invoice-items"]')
  await expect(items).toContainText('نفس بنود العرض اللي اخترتوه، بدون إضافات.')
  for (const s of ['6,800.00', '4,200.00', '1,450.00', '1,182.61', '750.00', '14,382.61', '2,157.39', '16,540.00']) await expect(items).toContainText(s)
  const trail = main.locator('[data-slot="timeline-card"]')
  for (const s of ['انحجز المبلغ في نبضي', '2 جمادى الآخرة 1448 · 16,540 ر.س', 'انصرف العربون للمستشفى', '4,962', 'سوّوا العملية', 'اعتمدتوا الفاتورة', 'نورة القحطاني', 'انصرف الباقي', '11,578'])
    await expect(trail).toContainText(s)
  const receipts = main.locator('[data-slot="invoice-receipts"]')
  await expect(receipts).toContainText('إيصال العربون')
  await expect(receipts).toContainText('الإيصال النهائي')
  await expect(page.locator('a[href*="tab=invoices"]', { hasText: 'المدفوعات والفواتير' }).first()).toBeVisible()
  expect(errors).toEqual([])
})

test('download, send to finance, print', async ({ page }, info) => {
  await page.goto('ar/payments/invoices/INV-RW-1448-0874/')
  await expect(page.locator('[data-slot="invoice-items"]')).toBeVisible()

  const dl = page.waitForEvent('download')
  await action(page, info, 'نزّل الفاتورة', { primary: true })
  expect((await dl).suggestedFilename()).toBe('INV-RW-1448-0874.pdf')
  await expect(page.getByText('نزل الملف').first()).toBeVisible()
  await expect(page.getByText('تلقونه في مجلد التنزيلات بجهازكم.').first()).toBeVisible()

  await action(page, info, 'أرسلها للمالية')
  await expect(page.getByText('أرسلنا الفاتورة للمالية').first()).toBeVisible()
  await expect(page.getByText('وصلت لسارة المطيري على إيميلها.').first()).toBeVisible()
  const log = (await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY)).log ?? []
  expect(JSON.stringify(log)).toContain('invoiceSentToFinance')

  const popup = page.waitForEvent('popup')
  await action(page, info, 'اطبع')
  await popup
  await expect(page.getByText('جهّزنا الفاتورة للطباعة').first()).toBeVisible()
  await expect(page.getByText('انفتحت نسخة A4 فيها اسم المستشفى ورقمه الضريبي.').first()).toBeVisible()

  // A receipt in the side card
  const rdl = page.waitForEvent('download')
  await page.getByRole('button', { name: 'نزّل إيصال العربون' }).click()
  expect((await rdl).suggestedFilename()).toBe('RC-RW-1448-0790.pdf')
})

test('768: round primary + ⋯ with print and send to finance', async ({ page }, info) => {
  test.skip(desktop(info), 'tablet only')
  await page.goto('ar/payments/invoices/INV-RW-1448-0874/')
  await page.getByRole('button', { name: 'المزيد', exact: true }).last().click()
  await expect(page.getByRole('menuitem', { name: 'اطبع' })).toBeVisible()
  await expect(page.getByRole('menuitem', { name: 'أرسلها للمالية' })).toBeVisible()
})

test('awaiting approval INV-RW-1448-0912: warning badge, extra tags, alert to the case', async ({ page }) => {
  await page.goto('ar/payments/invoices/INV-RW-1448-0912/')
  const main = page.locator('main')
  await expect(main.locator('[data-slot="bill-head"]')).toContainText('بانتظار اعتمادكم')
  const items = main.locator('[data-slot="invoice-items"]')
  await expect(items).toContainText('بنود العرض اللي اخترتوه، ومعها إضافات معلَّمة تحت.')
  await expect(items).toContainText('العرض المتفق عليه')
  await expect(items).toContainText('ما انطلبت موافقتكم')
  await expect(items).toContainText('65,150.00')
  const trail = main.locator('[data-slot="timeline-card"]')
  await expect(trail).not.toContainText('اعتمدتوا الفاتورة')
  await expect(main.getByRole('link', { name: 'افتح الحالة', exact: true })).toHaveAttribute('href', /\/cases\/CH-0309\/?\?tab=payment/)
})

test('invoice without items shows totals only', async ({ page }) => {
  await page.goto('ar/payments/invoices/INV-HR-1448-0157/')
  const items = page.locator('[data-slot="invoice-items"]')
  await expect(items).toContainText('أرسل المزود الإجمالي بدون تفصيل للبنود.')
  await expect(items).toContainText('4,800.00')
})

test('receipts: seeded and derived', async ({ page }, info) => {
  await page.goto('ar/payments/invoices/RC-NJ-1448-0233/')
  const details = page.locator('[data-slot="receipt-details"]')
  for (const s of ['إيصال عربون', 'الحجز في نبضي · CH-0312', 'مركز ابتسامة نجد لطب الأسنان', 'SA03 •••• 4471', 'RL-48-0871', 'نورة القحطاني', '5,670']) await expect(details).toContainText(s)
  const dl = page.waitForEvent('download')
  await action(page, info, 'نزّل الإيصال', { primary: true })
  expect((await dl).suggestedFilename()).toBe('RC-NJ-1448-0233.pdf')

  await page.goto('ar/payments/invoices/RC-RW-1448-0832/')
  await expect(page.locator('[data-slot="receipt-details"]')).toContainText('الإيصال النهائي')
  await expect(page.locator('[data-slot="timeline-card"]')).toContainText('انصرف الباقي')
})

test('roles: a viewer cannot send to finance', async ({ page }, info) => {
  test.skip(!desktop(info), 'desktop only')
  await page.goto('ar/payments/invoices/INV-RW-1448-0874/?as=viewer')
  await expect(page.locator('[data-tour="page-secondary"][aria-disabled="true"]')).toBeVisible()
})

test('unknown id → not found; EN copy', async ({ page }) => {
  await page.goto('ar/payments/invoices/INV-XX-0000/')
  await expect(page.getByRole('link', { name: 'ارجع للرئيسية' })).toBeVisible()
  await page.goto('en/payments/invoices/INV-RW-1448-0874/')
  const main = page.locator('main')
  await expect(main).toContainText('Riyadh · VAT no. 310987654300003')
  await expect(main).toContainText('The same items as the offer you chose, with no extras.')
  await expect(main).toContainText('Deposit paid to the hospital')
  await expect(main).toContainText('PDF · 9 Jumada II')
})
