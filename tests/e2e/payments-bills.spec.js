// Wave 6 · Payments & bills list (WAVE6_PAYMENTS_BILLS_MAP §3.1–§3.4, §4, §5): 4 tabs with computed stats, Payment
// detail dialog + receipt download, invoices → detail page, monthly statements + Export dialog (PDF / Excel), role
// gating, Empty / no-results. Runs on the static build (serve:pages), desktop 1440 + tablet 768.
import { test, expect } from '@playwright/test'

const KEY = 'nabdi-charity:v1'
const desktop = (info) => info.project.name === 'desktop'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()))
  return errors
}

/** A payments row (table ≥1024) or card (<1024) by its title. */
const txRow = (page, info, title) =>
  desktop(info) ? page.getByRole('row').filter({ hasText: title }).first() : page.getByRole('button', { name: title, exact: true }).first()

async function exportButton(page, info) {
  if (desktop(info)) return page.getByRole('main').getByRole('button', { name: 'صدّر كشف', exact: true }).first()
  return page.locator('[data-tour="page-primary"]:visible').first()
}

const chooseRuya = async (page) => {
  await page.goto('ar/cases/CH-0321/?tab=offers')
  await page.getByRole('button', { name: 'اختر العرض', exact: true }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: 'اختر العرض', exact: true }).click()
  await expect(page).toHaveURL(/tab=chosen/)
}

test.beforeEach(async ({ page }) => {
  await page.goto('ar/?reset=1')
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect.poll(() => page.evaluate((k) => Boolean(localStorage.getItem(k)), KEY)).toBe(true)
})

test('payments tab: stats after the choice, last 30 days newest first, filters, no results', async ({ page }, info) => {
  const errors = watchErrors(page)
  await chooseRuya(page)
  await page.goto('ar/payments/')
  const main = page.locator('main')
  const stats = main.getByRole('region', { name: 'ملخص المدفوعات' })
  await expect(stats).toContainText('65,810')
  await expect(stats).toContainText('من أصل 90,200 لـ 3 حالات')
  await expect(stats).toContainText('49,190')
  await expect(stats).toContainText('5 دفعات · آخر 30 يوم')
  await expect(stats).toContainText('فاتورة · عربون · تحويل إضافات')
  await expect(stats).toContainText('412,650')
  await expect(stats).toContainText('على 23 حالة')
  await expect(txRow(page, info, 'تمويل حجز CH-0321')).toBeVisible()
  await expect(txRow(page, info, 'عربون CH-0295')).toBeVisible()
  if (desktop(info)) {
    await expect(main).toContainText('9 عمليات · آخر 30 يوم')
    await expect(page.getByRole('row')).toHaveCount(10) // header + 9
    await main.getByRole('combobox', { name: 'النوع' }).click()
    await page.getByRole('option', { name: 'عربون', exact: true }).click()
    await expect(main).toContainText('3 عمليات · آخر 30 يوم')
    await main.getByRole('button', { name: 'مسح الفلاتر' }).first().click()
    await expect(main).toContainText('9 عمليات · آخر 30 يوم')
  }
  await main.getByRole('searchbox').first().fill('zzz')
  await expect(main).toContainText('ما لقينا عمليات بهالفلاتر')
  await main.getByRole('button', { name: 'مسح الفلاتر' }).last().click()
  await expect(txRow(page, info, 'عربون CH-0312')).toBeVisible()
  expect(errors).toEqual([])
})

test('payment detail: out row downloads the receipt; in row shows the transfer box and no download', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/payments/')
  await txRow(page, info, 'عربون CH-0312').click()
  const d = page.getByRole('dialog')
  await expect(d).toContainText('دفعة من الحجز في نبضي لمركز ابتسامة نجد لطب الأسنان.')
  await expect(d).toContainText('5,670')
  await expect(d).toContainText('SA03 •••• 4471')
  await expect(d).toContainText('RL-48-0871')
  await expect(d).toContainText('نورة القحطاني')
  const dl = page.waitForEvent('download')
  await d.getByRole('button', { name: 'نزّل الإيصال' }).click()
  expect((await dl).suggestedFilename()).toBe('RC-NJ-1448-0233.pdf')
  await expect(page.getByText('نزل الملف').first()).toBeVisible()
  await expect(d).toBeHidden()

  await txRow(page, info, 'إضافات CH-0309').click()
  await expect(d).toContainText('حوّلوا 2,750 ر.س لحساب نبضي')
  await expect(d).toContainText('SA03 1000 0002 4810 3366 0457')
  await expect(d).toContainText('حسابكم · مصرف الراجحي')
  await expect(d.getByRole('button', { name: 'نزّل الإيصال' })).toHaveCount(0)
  await d.getByRole('button', { name: 'سكّر' }).click()
  await expect(d).toBeHidden()
  expect(errors).toEqual([])
})

test('held tab: one card per case with money held, next step, open case link', async ({ page }) => {
  await chooseRuya(page)
  await page.goto('ar/payments/?tab=held')
  const main = page.locator('main')
  await expect(main.locator('[data-slot="held-amount-card"]')).toHaveCount(3)
  await expect(main).toContainText('تعتمدون الفاتورة النهائية، مرسلة 2 رجب')
  await expect(main).toContainText('تصرفون العربون 2,670 قبل 9 رجب')
  await expect(main).toContainText('نبضي ما يصرف ولا ريال من الحجز بدون موافقتكم.')
  await main.getByRole('link', { name: 'افتح الحالة' }).first().click()
  await expect(page).toHaveURL(/\/cases\/CH-0309\/?\?tab=payment/)
})

test('invoices tab: 7 documents, provider filter, row opens the invoice page', async ({ page }, info) => {
  await page.goto('ar/payments/?tab=invoices')
  const main = page.locator('main')
  if (desktop(info)) {
    await expect(main).toContainText('7 مستندات')
    await main.getByRole('combobox', { name: 'المزود' }).click()
    await page.getByRole('option', { name: 'مستشفى سما الطبي' }).click()
    await expect(main).toContainText('مستندين')
    await main.getByRole('button', { name: 'مسح الفلاتر' }).first().click()
  } else {
    await expect(main.getByRole('listitem')).toHaveCount(7)
  }
  await main.getByRole('link', { name: /فاتورة نهائية · CH-0295/ }).first().click()
  await expect(page).toHaveURL(/\/payments\/invoices\/INV-RW-1448-0874/)
})

test('statements: month PDF, export dialog (PDF + Excel, validation), exported toast', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/payments/?tab=statements')
  const main = page.locator('main')
  await expect(main).toContainText('كشف جمادى الآخرة 1448')
  await expect(main).toContainText('14 عملية · ملف PDF و Excel')
  await expect(main).toContainText('لسارة المطيري (المالية) ونورة القحطاني')
  let dl = page.waitForEvent('download')
  await main.getByRole('button', { name: 'نزّل كشف جمادى الآخرة 1448' }).click()
  expect((await dl).suggestedFilename()).toBe('nabdi-statement-1448-06.pdf')
  await expect(page.getByText('نزل الملف').first()).toBeVisible()

  await main.getByRole('button', { name: 'اطلب كشف' }).click()
  const d = page.getByRole('dialog')
  await expect(d).toContainText('صدّروا كشف حساب')
  await expect(d).toContainText('11 نوفمبر 2026')
  await expect(d).toContainText('15 ديسمبر 2026')
  for (const name of ['المدفوعات', 'المبالغ المحجوزة', 'الفواتير والإيصالات']) await d.getByRole('checkbox', { name }).click()
  await expect(d.getByRole('button', { name: 'صدّر', exact: true })).toBeDisabled()
  await d.getByRole('checkbox', { name: 'المدفوعات' }).click()
  await d.getByRole('radio', { name: 'ملف Excel' }).click()
  dl = page.waitForEvent('download')
  await d.getByRole('button', { name: 'صدّر', exact: true }).click()
  expect((await dl).suggestedFilename()).toBe('nabdi-statement-2026-11-11-2026-12-15.csv')
  await expect(page.getByText('من 1 جمادى الآخرة لين 6 رجب 1448، نزل على جهازكم.').first()).toBeVisible()
  await expect(d).toBeHidden()

  await (await exportButton(page, info)).click()
  dl = page.waitForEvent('download')
  await d.getByRole('button', { name: 'صدّر', exact: true }).click()
  expect((await dl).suggestedFilename()).toBe('nabdi-statement-2026-11-11-2026-12-15.pdf')
  const log = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).log ?? [], KEY)
  expect(JSON.stringify(log)).toContain('statementExport')
  expect(errors).toEqual([])
})

test('viewer reads but cannot export; a new charity sees the Empty with no action and no stats', async ({ page }) => {
  await page.goto('ar/payments/?tab=statements&as=viewer')
  const main = page.locator('main')
  await expect(main).toContainText('الكشوف الشهرية')
  await expect(main.getByRole('button', { name: 'اطلب كشف' }).last()).toBeDisabled()
  await expect(main.locator('[data-disabled-reason]').first()).toBeAttached() // the page-top «صدّر كشف»

  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k))
    s.session.asRole = null
    s.data.transactions = []
    s.data.invoices = []
    s.data.cases = s.data.cases.filter((c) => !['awaitingDeposit', 'booked', 'invoice', 'dispute', 'completed'].includes(c.status))
    localStorage.setItem(k, JSON.stringify(s))
  }, KEY)
  await page.goto('ar/payments/')
  await expect(main).toContainText('ما فيه مدفوعات للحين')
  await expect(main.getByRole('region', { name: 'ملخص المدفوعات' })).toHaveCount(0)
  await expect(main.getByRole('button', { name: 'صدّر كشف' })).toHaveCount(0)
  await expect(main.getByRole('tab', { name: 'الكشوف' })).toBeVisible()
})

test('a case manager gets the no-access state on Payments and an invoice (no actions)', async ({ page }) => {
  await page.goto('ar/payments/?as=caseManager')
  const main = page.locator('main')
  await expect(page.getByTestId('no-access')).toContainText('هالصفحة للمالية والإدارة')
  await expect(main).toContainText('تقدرون تشوفون مبالغ حالاتكم من تبويب الدفع والتنفيذ في كل حالة.')
  await expect(page.locator('[data-tour="page-primary"]')).toHaveCount(0)
  await page.goto('ar/payments/invoices/INV-RW-1448-0874/')
  await expect(page.getByTestId('no-access')).toBeVisible()
  await expect(page.locator('[data-slot="invoice-items"]')).toHaveCount(0)
  await expect(page.locator('[data-tour="page-primary"]')).toHaveCount(0)
})
