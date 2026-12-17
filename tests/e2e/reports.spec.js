// Wave 7 · Reports (WAVE7_REPORTS_MAP §3–§6): 1448 so far / 1447 figures from the store, the custom period dialog →
// custom report and the Empty before joining, Export dialog (file + toast naming Sarah), ready-made downloads (Info
// toast), the demo moving the figures, role gating. Static build (serve:pages), desktop 1440 + tablet 768.
import { test, expect } from '@playwright/test'

const KEY = 'nabdi-charity:v1'
const desktop = (info) => info.project.name === 'desktop'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()))
  return errors
}

async function exportButton(page, info) {
  if (desktop(info)) return page.getByRole('main').getByRole('button', { name: 'صدّر التقرير', exact: true }).first()
  return page.locator('[data-tour="page-primary"]:visible').first()
}

test.beforeEach(async ({ page }) => {
  await page.goto('ar/?reset=1')
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect.poll(() => page.evaluate((k) => Boolean(localStorage.getItem(k)), KEY)).toBe(true)
})

test('1448 so far: every drawn figure', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/reports/')
  const main = page.locator('main')
  await expect(page.getByTestId('report-period')).toContainText('من 1 محرم إلى 6 رجب 1448 · 16 يونيو إلى 15 ديسمبر 2026')
  const stats = main.getByRole('region', { name: 'ملخص الفترة' })
  for (const s of ['23', 'لـ 21 مستفيد', '412,650', 'منها 9,870 إضافات معتمدة', '96,400', '19% أقل من أعلى عرض', '6 أيام']) await expect(stats).toContainText(s)
  await expect(main).toContainText('رجب حتى الآن · أعلى شهر ربيع الآخر 72,400 ر.س')
  await expect(main).toContainText('14 حالة')
  await expect(main).toContainText('9 حالات')
  await expect(main).toContainText('اللجنة تراجع الحالات فوق 50,000 ر.س.')
  await expect(main).toContainText('العظام أكثر تخصص طلبتوه هالفترة.')
  await expect(main).toContainText('5 حالات · 168,400 ر.س')
  await expect(main).toContainText('3 حالات · 18,600 ر.س')
  await expect(main).toContainText('التقارير تعرض أرقام ملفات المستفيدين بس، بدون أسماءهم.')
  // Charts carry text alternatives.
  await expect(main.locator('table caption', { hasText: 'الصرف حسب الشهر' })).toBeAttached()
  expect(errors).toEqual([])
})

test('1447 tab and EN', async ({ page }) => {
  await page.goto('ar/reports/')
  await page.getByRole('tab', { name: '1447', exact: true }).click()
  await expect(page).toHaveURL(/period=1447/)
  const main = page.locator('main')
  await expect(page.getByTestId('report-period')).toContainText('من 1 محرم إلى 29 ذو الحجة 1447 · 26 يونيو 2025 إلى 15 يونيو 2026')
  for (const s of ['31', 'لـ 28 مستفيد', '538,900', '121,300', '18% أقل من أعلى عرض', '7 أيام', 'أعلى شهر رمضان 58,700 ر.س', '19 حالة', '12 حالة']) await expect(main).toContainText(s)
  await page.goto('en/reports/?period=1447')
  await expect(page.locator('main')).toContainText('Highest month Ramadan, SAR 58,700')
  await expect(page.locator('main')).toContainText('For 28 beneficiaries')
  await expect(page.getByRole('tab', { name: '1447' })).toHaveAttribute('data-state', 'active')
})

test('custom tab opens the dialog → custom report; a range before joining shows the Empty', async ({ page }) => {
  await page.goto('ar/reports/')
  await page.getByRole('tab', { name: 'فترة مخصّصة' }).click()
  const d = page.getByRole('dialog')
  await expect(d).toContainText('اختاروا الفترة')
  await d.getByRole('button', { name: 'اعرض التقرير' }).click()
  await expect(page).toHaveURL(/period=custom&from=2026-06-16&to=2026-12-15/)
  await expect(page.getByTestId('report-body')).toContainText('412,650')
  await page.goto('ar/reports/?period=custom&from=2025-03-01&to=2025-04-08')
  const empty = page.getByTestId('report-empty')
  await expect(empty).toContainText('ما فيه بيانات في هالفترة')
  await expect(empty).toContainText('الفترة قبل انضمامكم لنبضي في 14 شوال 1446. جرّبوا فترة ثانية.')
  await expect(page.getByTestId('report-period')).toContainText('من 1 رمضان إلى 10 شوال 1446 · 1 مارس إلى 8 أبريل 2025')
  await empty.getByRole('button', { name: 'غيّروا الفترة' }).click()
  await expect(page.getByRole('dialog')).toContainText('اختاروا الفترة')
})

test('export dialog: PDF downloads, toast names Sarah, logged; ready-made Excel → Info toast', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/reports/')
  await (await exportButton(page, info)).click()
  const d = page.getByRole('dialog')
  await expect(d).toContainText('صدّروا التقرير')
  await expect(d).toContainText('16 يونيو 2026')
  let dl = page.waitForEvent('download')
  await d.getByRole('button', { name: 'صدّر', exact: true }).click()
  expect((await dl).suggestedFilename()).toBe('nabdi-report-spending-2026-06-16-2026-12-15.pdf')
  await expect(page.getByText('بدأ تنزيل تقرير الصرف لسنة 1448 وأرسلنا نسخة لسارة.')).toBeVisible()
  dl = page.waitForEvent('download')
  await page.getByRole('button', { name: 'نزّل الحالات والمستفيدون بصيغة Excel' }).click()
  expect((await dl).suggestedFilename()).toBe('nabdi-report-casesBeneficiaries-2026-06-16-2026-12-15.csv')
  await expect(page.getByText('الملف يوصل خلال ثواني.')).toBeVisible()
  const log = await page.evaluate((k) => JSON.stringify(JSON.parse(localStorage.getItem(k)).log ?? []), KEY)
  expect(log).toContain('reportExport')
  expect(errors).toEqual([])
})

test('the demo moves the figures: choosing changes nothing, a payout in the store adds on top', async ({ page }) => {
  await page.goto('ar/cases/CH-0321/?tab=offers')
  await page.getByRole('button', { name: 'اختر العرض', exact: true }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: 'اختر العرض', exact: true }).click()
  await expect(page).toHaveURL(/tab=chosen/)
  await page.goto('ar/reports/')
  const stats = page.locator('main').getByRole('region', { name: 'ملخص الفترة' })
  await expect(stats).toContainText('412,650') // no payout yet
  // The CH-0321 deposit release (2,670), as the Payment tab writes it.
  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k))
    s.data.transactions.unshift({ id: 'RL-48-0872', kind: 'deposit', caseId: 'CH-0321', providerId: 'P-RUYA', direction: 'out', amount: 267000, status: 'paid', at: '2026-12-15T16:30:00+03:00' })
    localStorage.setItem(k, JSON.stringify(s))
  }, KEY)
  await page.reload()
  await expect(stats).toContainText('415,320')
  await expect(stats).toContainText('24')
  await expect(stats).toContainText('لـ 22 مستفيد')
  await expect(stats).toContainText('96,850')
  await expect(page.locator('main')).toContainText('5 حالات · 55,470 ر.س')
})

test('viewer may export; case manager gets no access and no actions', async ({ page }, info) => {
  await page.goto('ar/reports/?as=viewer')
  await expect(page.getByTestId('report-body')).toBeVisible()
  await expect(await exportButton(page, info)).toBeEnabled()
  await page.goto('ar/reports/?as=caseManager')
  await expect(page.getByTestId('no-access')).toContainText('التقارير للإدارة والمالية')
  await expect(page.locator('[data-tour="page-primary"]')).toHaveCount(0)
})
