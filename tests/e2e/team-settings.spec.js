// Wave 7 Team & roles + Settings (docs/WAVE7_TEAM_SETTINGS_MAP.md): computed Users stats + search, invite (errors, then
// U-09 + toast), change role / pause / restore on a user page, the committee rule save, role gating (viewer), and the
// Settings sections: info save, document renewal → under review, bank change with OTP (wrong code, then pending),
// case policy and notification prefs saved to the store. Runs on the static build.
import { test, expect } from '@playwright/test'
import { pickInOpenPicker } from './helpers/date-picker'

const KEY = 'nabdi-charity:v1'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()))
  return errors
}
const state = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY)
const desktop = (info) => info.project.name === 'desktop'

/** A page action: the full button at 1440; below 1024 the round primary or the ⋯ menu. */
async function action(page, info, name, { primary = false } = {}) {
  if (desktop(info)) return page.getByRole('main').getByRole('button', { name, exact: true }).first().click()
  if (primary) return page.locator('[data-tour="page-primary"]:visible').first().click()
  await page.getByRole('button', { name: 'المزيد', exact: true }).last().click()
  await page.getByRole('menuitem', { name }).click()
}
async function choose(page, scope, label, option) {
  await scope.getByLabel(label, { exact: true }).click()
  await page.getByRole('option', { name: option, exact: true }).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto('ar/?reset=1')
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect.poll(() => page.evaluate((k) => Boolean(localStorage.getItem(k)), KEY)).toBe(true)
})

test('users: computed stats, rows and search', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/team/')
  const main = page.locator('main')
  await expect(main).toContainText('6 نشطين · 1 موقوف')
  await expect(main).toContainText('خالد الدوسري · أرسلناها 5 رجب')
  await expect(main).toContainText('القرار بالأغلبية · 3 من 4')
  await expect(main).toContainText('7 من 8')
  await expect(main).toContainText('اليوم 9:40 الصبح')
  await expect(main).toContainText('بانتظار القبول')
  const search = page.locator('input[placeholder="دوّر بالاسم أو الإيميل"]:visible').first()
  await search.fill('zzzz')
  await expect(main).toContainText('ما لقينا أحد بهالاسم')
  await search.fill('khalid@')
  await expect(main).toContainText('خالد الدوسري')
  await expect(main).not.toContainText('أمل الغامدي')
  expect(errors).toEqual([])
})

test('invite: errors first, then Lama is invited as U-09', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/team/')
  await action(page, info, 'ادعُ مستخدم', { primary: true })
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'أرسل الدعوة' }).click()
  await expect(dialog).toContainText('اكتبوا الاسم')
  await expect(dialog).toContainText('اختاروا الدور')
  await dialog.locator('#invite-name').fill('لمى الزهراني')
  await dialog.locator('#invite-email').fill('lama@wasl.org.sa')
  await dialog.locator('#invite-mobile').fill('55 421 9730')
  await choose(page, dialog, 'الدور', 'مسؤول الحالات')
  await choose(page, dialog, 'الجنس', 'أنثى')
  await dialog.getByRole('button', { name: 'أرسل الدعوة' }).click()
  await expect(page.getByText('أرسلنا الدعوة للمى').first()).toBeVisible()
  await expect(page.locator('main')).toContainText('لمى الزهراني')
  const u = (await state(page)).data.users.find((x) => x.id === 'U-09')
  expect(u).toMatchObject({ status: 'invited', role: 'caseManager', gender: 'f' })
  expect(errors).toEqual([])
})

test('user page: change role, pause and restore Amal', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/team/users/U-02/')
  const main = page.locator('main')
  await expect(main).toContainText('انضمت 3 محرم 1447')
  await expect(main).toContainText('وش تقدر تسوي')
  await expect(main).toContainText('تختار المزود')
  await expect(main).toContainText('أضافت ملاحظة لملف محمد العنزي')

  await action(page, info, 'غيّر الدور', { primary: true })
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('radio', { name: 'المسؤول المالي' }).click()
  await dialog.getByRole('button', { name: 'احفظ الدور' }).click()
  await expect(page.getByText('تغيّر دور أمل').first()).toBeVisible()
  await expect(main).toContainText('مسؤولة مالية')
  expect((await state(page)).data.users.find((x) => x.id === 'U-02').role).toBe('finance')

  await action(page, info, 'أوقف الحساب')
  await page.getByRole('alertdialog').getByRole('button', { name: 'أوقف الحساب' }).click()
  await expect(page.getByText('انوقف حساب أمل').first()).toBeVisible()
  await expect(main).toContainText('موقوفة')
  await action(page, info, 'رجّع الحساب')
  await expect(page.getByText('رجع حساب أمل').first()).toBeVisible()
  await expect(main).toContainText('نشطة')
  expect(errors).toEqual([])
})

test('committee rule: saving the threshold flows to the store', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/team/?tab=committee')
  const main = page.locator('main')
  await expect(main).toContainText('الحالات اللي عروضها فوق 50,000')
  await expect(main).toContainText('صوّتت على 9 حالات')
  await expect(main).toContainText('صوّت 3 من 4')
  await main.getByRole('button', { name: 'عدّل القاعدة' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.locator('#rule-threshold').fill('80,000')
  await dialog.getByRole('button', { name: 'احفظ القاعدة' }).click()
  await expect(page.getByText('انحفظت قاعدة اللجنة').first()).toBeVisible()
  await expect(main).toContainText('فوق 80,000')
  expect((await state(page)).data.charity.committee.threshold).toBe(8000000)
  expect(errors).toEqual([])
})

test('roles tab: computed counts and the matrix; viewer reads only', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/team/?tab=roles')
  const main = page.locator('main')
  await expect(main).toContainText('3 مستخدمين')
  await expect(main).toContainText('عضو اللجنة دور إضافي')
  await expect(main.getByRole('table')).toBeVisible()

  await page.goto('ar/team/users/U-02/?as=viewer')
  if (desktop(info)) await expect(main.locator('[aria-disabled="true"]').filter({ hasText: 'غيّر الدور' }).first()).toBeVisible()
  await page.goto('ar/settings/info/?as=viewer')
  await expect(main).toContainText('والتعديل لمدير الجمعية')
  await expect(page.locator('#settings-name')).toBeDisabled()
  expect(errors).toEqual([])
})

test('finance sees the invited / paused page actions as themselves, disabled with the role reason', async ({ page }, info) => {
  test.skip(!desktop(info), 'page-top labels are checked at 1440')
  const errors = watchErrors(page)
  const main = page.locator('main')
  const blocked = (name) => main.locator('[aria-disabled="true"]').filter({ hasText: name }).first()
  await page.goto('ar/team/users/U-08/?as=finance')
  await expect(blocked('ألغِ الدعوة')).toBeVisible()
  await expect(blocked('أعد إرسال الدعوة')).toBeVisible()
  await expect(main.getByRole('button', { name: 'أوقف الحساب', exact: true })).toHaveCount(0)
  await page.goto('ar/team/users/U-07/?as=finance')
  await expect(blocked('رجّع الحساب')).toBeVisible()
  await expect(blocked('غيّر الدور')).toBeVisible()
  expect(errors).toEqual([])
})

test('settings: info save, renew the authorisation letter, policy and notifications', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/settings/info/')
  await page.locator('#settings-phone').fill('011 455 9999')
  await page.getByRole('button', { name: 'احفظ التغييرات' }).click()
  await expect(page.getByText('بيانات الجمعية محدّثة.').first()).toBeVisible()
  expect((await state(page)).data.charity.phone).toBe('011 455 9999')

  await page.goto('ar/settings/documents/')
  const main = page.locator('main')
  await expect(main).toContainText('خطاب التفويض ينتهي 30 رجب')
  await expect(main).toContainText('بعد 24 يوم')
  await main.getByRole('button', { name: /جدّد/ }).click()
  const dialog = page.getByRole('dialog')
  const submit = dialog.getByRole('button', { name: 'ارفع الخطاب' })
  await expect(submit).toBeDisabled()
  await dialog.locator('input[type=file]').setInputFiles({ name: 'letter.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') })
  await dialog.locator('#renew-expires').click()
  await pickInOpenPicker(page, '2027-01-20')
  await submit.click()
  await expect(page.getByText('وصلنا الخطاب').first()).toBeVisible()
  await expect(main).toContainText('نراجعه')
  await expect(main).not.toContainText('ينتهي قريب')

  await page.goto('ar/settings/policy/')
  await choose(page, page.locator('main'), 'نسبة العربون الافتراضية', '40%')
  await page.getByRole('button', { name: 'احفظ التغييرات' }).click()
  await expect(page.getByText('سياسة الحالات محدّثة للحالات الجاية.').first()).toBeVisible()
  expect((await state(page)).data.charity.policy.depositPct).toBe(40)
  await expect(page.getByRole('switch', { name: /نخفي اسم المستفيد/ })).toBeDisabled()

  await page.goto('ar/settings/notifications/')
  await page.getByRole('switch', { name: 'انصرفت دفعة · SMS' }).click()
  await page.getByRole('button', { name: 'احفظ التغييرات' }).click()
  await expect(page.getByText('تنبيهاتك محدّثة.').first()).toBeVisible()
  expect((await state(page)).data.charity.notificationPrefs.byUser['U-01'].events.paymentMade.sms).toBe(true)
  expect(errors).toEqual([])
})

test('bank change: OTP 000000 is wrong, then the new account waits for review', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/settings/bank/')
  const main = page.locator('main')
  await expect(main).toContainText('SA44 8000 •••• •••• 3961')
  await main.getByRole('button', { name: 'غيّر الحساب' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'أرسل الرمز' }).click()
  await expect(dialog).toContainText('اختاروا البنك')
  await choose(page, dialog, 'البنك', 'البنك الأهلي السعودي')
  await dialog.locator('#settings-iban').fill('SA03 1000')
  await dialog.getByRole('button', { name: 'أرسل الرمز' }).click()
  await expect(dialog).toContainText('الآيبان يبدأ بـ SA وبعده 22 رقم')
  await dialog.locator('#settings-iban').fill('SA03 1000 0000 4821 9007 1135')
  await dialog.locator('input[type=file]').setInputFiles({ name: 'iban.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') })
  await dialog.getByRole('button', { name: 'أرسل الرمز' }).click()
  await expect(dialog).toContainText('اكتبوا رمز التحقق')
  await expect(dialog).toContainText('نعيد الإرسال بعد')
  const otp = dialog.getByRole('textbox', { name: 'رمز التحقق' })
  await otp.fill('000000')
  await dialog.getByRole('button', { name: 'أكّد التغيير' }).click()
  await expect(dialog).toContainText('الرمز غلط')
  await otp.fill('482916')
  await dialog.getByRole('button', { name: 'أكّد التغيير' }).click()
  await expect(page.getByText('وصلنا الحساب الجديد').first()).toBeVisible()
  await expect(main.getByTestId('bank-pending')).toContainText('SA03 1000 •••• •••• 1135')
  expect((await state(page)).data.charity.bank.status).toBe('review')
  expect(errors).toEqual([])
})
