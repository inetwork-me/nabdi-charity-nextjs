// Wave 2 "done when" (brief §8): Register → documents 4 of 4 → review → under review → approved → Dashboard first run;
// sign in → seeded portal; forgot password works. Plus the drawn states: wrong password, upload over 10 MB, returned.
import { test, expect } from '@playwright/test'

const KEY = 'nabdi-charity:v1'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  return errors
}

const file = (name, size, mimeType = 'application/pdf') => ({ name, mimeType, buffer: Buffer.alloc(size, 1) })

async function signedOut(page) {
  await page.goto('ar/?reset=1')
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect.poll(() => page.evaluate((key) => Boolean(localStorage.getItem(key)), KEY)).toBe(true)
  await page.evaluate((key) => {
    const s = JSON.parse(localStorage.getItem(key))
    s.session.signedIn = false
    localStorage.setItem(key, JSON.stringify(s))
  }, KEY)
}

async function uploadIn(page, docName, f) {
  const row = page.locator('[data-slot="doc-row"]', { hasText: docName })
  await row.getByRole('button').click()
  const dialog = page.getByRole('dialog')
  await dialog.locator('input[type="file"]').setInputFiles(f)
  await dialog.getByRole('button', { name: 'ارفع', exact: true }).click()
  await expect(dialog).toBeHidden()
}

test('sign in: wrong password shows the alert, then a good one opens the seeded portal', async ({ page }) => {
  const errors = watchErrors(page)
  await signedOut(page)
  await page.goto('ar/sign-in/')
  const password = page.getByLabel('كلمة المرور', { exact: true })
  await password.fill('123')
  await page.getByRole('button', { name: 'سجّل الدخول' }).click()
  await expect(page.locator('[data-slot="alert"]')).toContainText('باقي لكم 3 محاولات، وبعدها ينقفل الدخول 15 دقيقة.')
  await expect(password).toHaveAttribute('aria-invalid', 'true')
  await password.fill('wasl2026pass')
  await page.getByRole('button', { name: 'سجّل الدخول' }).click()
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect(page.locator('header').first()).toBeVisible()
  expect(errors).toEqual([])
})

test('register → 4 of 4 → review → under review → approved → Dashboard first run', async ({ page }) => {
  const errors = watchErrors(page)
  await signedOut(page)
  await page.goto('ar/sign-in/')
  await page.getByRole('link', { name: 'سجّلوا جمعيتكم' }).click()
  await expect(page).toHaveURL(/\/ar\/register\//)
  // Step 1: drawn demo values are prefilled; accept the terms through the dialog.
  await page.getByRole('button', { name: 'اقرأ الشروط' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'أوافق' }).click()
  await page.getByRole('button', { name: 'كمّل', exact: true }).click()
  await expect(page).toHaveURL(/step=2/)
  await expect(page.getByRole('button', { name: 'كمّل', exact: true })).toBeDisabled()
  // Over 10 MB → failed row.
  await uploadIn(page, 'خطاب تفويض المسؤول', file('big.pdf', 11 * 1024 * 1024))
  await expect(page.locator('[data-slot="doc-row"]', { hasText: 'خطاب تفويض المسؤول' })).toContainText('ما انرفع')
  for (const name of ['ترخيص الجمعية', 'شهادة التسجيل الضريبي', 'خطاب تفويض المسؤول', 'الهوية الوطنية للمفوّض'])
    await uploadIn(page, name, file('doc.pdf', 300 * 1024))
  await expect(page.getByText('4 من 4').first()).toBeVisible()
  await page.getByRole('button', { name: 'كمّل', exact: true }).click()
  await expect(page).toHaveURL(/step=3/)
  await page.getByRole('button', { name: 'أرسل الطلب للاعتماد' }).click()
  await expect(page).toHaveURL(/\/ar\/register\/status\//)
  await expect(page.getByRole('heading', { name: 'طلبكم تحت المراجعة' })).toBeVisible()
  await expect(page.getByText('CR-1448-0418')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'اعتمدنا جمعيتكم، حيّاكم في نبضي' })).toBeVisible({ timeout: 8000 })
  await page.getByRole('button', { name: 'ادخلوا البوابة' }).click()
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect(page.getByRole('heading', { name: 'أهلًا نورة، جمعيتكم صارت على نبضي' })).toBeVisible()
  const s = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEY)
  expect(s.session).toMatchObject({ signedIn: true, firstRun: true, dataset: 'fresh' })
  expect(s.data.cases).toHaveLength(0)
  expect(errors).toEqual([])
})

test('forgot password: code → new password → sign in', async ({ page }) => {
  const errors = watchErrors(page)
  await signedOut(page)
  await page.goto('ar/sign-in/')
  await page.getByRole('link', { name: 'نسيت كلمة المرور؟' }).click()
  await expect(page).toHaveURL(/forgot-password/)
  await page.getByRole('button', { name: 'أرسل الرمز' }).click()
  await expect(page.getByRole('heading', { name: 'دخّلوا رمز التحقق' })).toBeVisible()
  await expect(page.getByText('تقدرون تطلبون رمز جديد بعد')).toBeVisible()
  await page.keyboard.type('482916')
  await page.getByRole('button', { name: 'تحقّق' }).click()
  await expect(page.getByRole('heading', { name: 'اختاروا كلمة مرور جديدة' })).toBeVisible()
  const save = page.getByRole('button', { name: 'احفظ كلمة المرور' })
  await expect(save).toBeDisabled()
  await page.getByLabel('كلمة المرور الجديدة', { exact: true }).fill('wasl2027new')
  await page.getByLabel('أكّدوا كلمة المرور', { exact: true }).fill('wasl2027new')
  await save.click()
  await expect(page).toHaveURL(/\/ar\/sign-in\//)
  expect(errors).toEqual([])
})

test('request returned → fix the document → back on step 2', async ({ page }) => {
  await signedOut(page)
  await page.evaluate((key) => {
    const s = JSON.parse(localStorage.getItem(key))
    const doc = { name: 'doc.pdf', size: 300000, type: 'application/pdf', uploadedAt: '2026-12-15T16:30:00+03:00' }
    s.registration = { status: 'submitted', step: 3, details: {}, documents: { licence: doc, vat: doc, authLetter: doc, authId: doc }, acceptedTerms: true, requestId: 'CR-1448-0418', submittedAt: '2026-12-15T16:30:00+03:00', returnedReason: null, savedAt: null }
    localStorage.setItem(key, JSON.stringify(s))
  }, KEY)
  await page.goto('ar/register/status/?result=returned')
  await expect(page.getByRole('heading', { name: 'طلبكم يحتاج تعديل بسيط' })).toBeVisible({ timeout: 8000 })
  await page.getByRole('button', { name: 'عدّلوا المستند' }).click()
  await expect(page).toHaveURL(/register\/\?step=2/)
  await expect(page.getByText('3 من 4').first()).toBeVisible()
})

test('EN sign in page renders with the brand panel', async ({ page }, info) => {
  await signedOut(page)
  await page.goto('en/sign-in/')
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  if (info.project.name === 'desktop') await expect(page.getByText('Charity Portal', { exact: true })).toBeVisible()
})
