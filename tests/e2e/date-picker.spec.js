// v1.1 Date Picker (CODE_CHAT_CHARITY_PORTAL_V1_1_DATE_PICKER.md): every Date Field in the portal opens the shared
// picker on Years (12 Calendar Period cells), then year → month → day sets the value in three taps. All 11 fields in
// Arabic, 3 representative fields in English; plus the Hijri/Gregorian switch keeping the Months view, min/max
// disabling whole years and months, and «اليوم» jumping to today's days. Runs on the static build (serve:pages);
// 1440 and 768 both get the Popover (useIsDesktop = min-width 768). Demo today = 2026-12-15 (6 Rajab 1448).
import { test, expect } from '@playwright/test'
import { pickInOpenPicker } from './helpers/date-picker'

const KEY = 'nabdi-charity:v1'
const desktop = (info) => info.project.name === 'desktop'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()))
  return errors
}

/** The Date Field value: Hijri (Umm al-Qura) dd/mm/yyyy, as formatHijriNumeric gives it. */
function hijriNumeric(iso) {
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' })
    .formatToParts(new Date(`${iso}T12:00:00Z`))
  const get = (t) => parts.find((p) => p.type === t).value
  return `${get('day').padStart(2, '0')}/${get('month').padStart(2, '0')}/${get('year')}`
}

const popover = (page) => page.locator('[data-slot="popover-content"]')
const periods = (page) => popover(page).locator('[data-period]')
const periodByMain = (page, n) => periods(page).filter({ has: page.locator('[data-period-main]', { hasText: new RegExp(`^${n}$`) }) }).first()

async function signedOut(page) {
  await page.evaluate((key) => {
    const s = JSON.parse(localStorage.getItem(key))
    s.session.signedIn = false
    localStorage.setItem(key, JSON.stringify(s))
  }, KEY)
}

/** A page action: the full button at 1440; at 768 the tabs row folds it into «المزيد». */
async function action(page, info, name) {
  if (desktop(info)) return page.getByRole('button', { name }).first().click()
  await page.getByRole('button', { name: 'المزيد', exact: true }).last().click()
  await page.getByRole('menuitem', { name }).click()
}

// Register step 1 → terms → step 2 (Arabic labels).
async function registerStep2(page) {
  await signedOut(page)
  await page.goto('ar/register/')
  await page.getByRole('button', { name: 'اقرأ الشروط' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'أوافق' }).click()
  await page.getByRole('button', { name: 'كمّل', exact: true }).click()
  await expect(page).toHaveURL(/step=2/)
}

/**
 * The 11 Date Fields. open(page, info, lang) reaches the field and returns its locator; iso is inside its min/max
 * (future for deadlines / expiries, past for DOB / letter / export / report).
 */
const FIELDS = [
  {
    name: 'register details · licence expiry',
    iso: '2027-03-10',
    en: true,
    async open(page, info, lang) {
      await signedOut(page)
      await page.goto(`${lang}/register/`)
      return page.getByLabel(lang === 'ar' ? 'ينتهي الترخيص في' : 'Licence expires on', { exact: true })
    },
  },
  {
    name: 'register upload dialog · letter date',
    iso: '2026-10-05',
    async open(page) {
      await registerStep2(page)
      await page.locator('[data-slot="doc-row"]', { hasText: 'خطاب تفويض المسؤول' }).getByRole('button').click()
      return page.getByRole('dialog').locator('#reg-letter-date')
    },
  },
  {
    name: 'publish case step 1 · deadline',
    iso: '2026-12-28',
    async open(page) {
      await page.goto('ar/cases/new/?step=1&copy=CH-0318')
      return page.getByLabel('آخر موعد للعروض', { exact: true })
    },
  },
  {
    name: 'case detail · extend deadline dialog',
    iso: '2026-12-22',
    async open(page, info) {
      await page.goto('ar/cases/CH-0318/')
      await action(page, info, 'مدّد الموعد')
      const d = page.getByRole('dialog')
      await expect(d).toContainText('مدّد موعد العروض')
      return d.locator('[data-slot="date-field"]')
    },
  },
  {
    name: 'compare · none suit us dialog',
    iso: '2026-12-28',
    async open(page, info) {
      await page.goto('ar/cases/CH-0321/compare/')
      await action(page, info, 'ما ناسبنا أي عرض')
      const d = page.getByRole('dialog')
      await expect(d).toContainText('ما ناسبكم أي عرض؟')
      return d.locator('[data-slot="date-field"]')
    },
  },
  {
    name: 'offers · send to committee dialog',
    iso: '2026-12-17',
    async open(page) {
      await page.goto('ar/offers/')
      await page.getByRole('button', { name: 'أرسل للجنة' }).first().click()
      const d = page.getByRole('dialog')
      await expect(d).toContainText('ترسلون عروض CH-0321 للجنة؟')
      return d.locator('[data-slot="date-field"]')
    },
  },
  {
    name: 'beneficiary form · date of birth',
    iso: '2024-10-05',
    en: true,
    async open(page, info, lang) {
      await page.goto(`${lang}/beneficiaries/new/`)
      return page.locator('#bene-dob')
    },
  },
  {
    name: 'payments · export statement dialog',
    iso: '2026-10-05',
    async open(page) {
      await page.goto('ar/payments/?tab=statements')
      await page.locator('main').getByRole('button', { name: 'اطلب كشف' }).click()
      const d = page.getByRole('dialog')
      await expect(d).toContainText('صدّروا كشف حساب')
      return d.locator('[data-slot="date-field"]').first()
    },
  },
  {
    name: 'reports · custom period dialog',
    iso: '2026-10-05',
    async open(page) {
      await page.goto('ar/reports/')
      await page.getByRole('tab', { name: 'فترة مخصّصة' }).click()
      const d = page.getByRole('dialog')
      await expect(d).toContainText('اختاروا الفترة')
      return d.locator('[data-slot="date-field"]').first()
    },
  },
  {
    name: 'settings info · licence expiry',
    iso: '2027-03-10',
    async open(page) {
      await page.goto('ar/settings/info/')
      return page.getByLabel('ينتهي الترخيص', { exact: true })
    },
  },
  {
    name: 'settings documents · renew dialog',
    iso: '2027-01-20',
    en: true,
    async open(page, info, lang) {
      await page.goto(`${lang}/settings/documents/?renew=authLetter`)
      return page.getByRole('dialog').locator('#renew-expires')
    },
  },
]

test.beforeEach(async ({ page }) => {
  await page.goto('ar/?reset=1')
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect.poll(() => page.evaluate((k) => Boolean(localStorage.getItem(k)), KEY)).toBe(true)
})

for (const f of FIELDS) {
  for (const lang of f.en ? ['ar', 'en'] : ['ar']) {
    test(`${lang} · ${f.name}: opens on Years, three taps set ${f.iso}`, async ({ page }, info) => {
      const errors = watchErrors(page)
      const field = await f.open(page, info, lang)
      await expect(field).toBeVisible()
      await field.click()
      await expect(popover(page)).toBeVisible()
      // Years view: 12 Calendar Period cells, the value's year Selected or this year Current; plain-text header.
      await expect(periods(page)).toHaveCount(12)
      for (let i = 0; i < 12; i++) await expect(periods(page).nth(i)).toBeVisible()
      await expect(popover(page).locator('[data-period][aria-pressed="true"], [data-period][aria-current="date"]').first()).toBeVisible()
      await expect(popover(page).locator('[data-calendar-up]')).toHaveCount(0)
      await pickInOpenPicker(page, f.iso)
      await expect(popover(page)).toBeHidden()
      await expect(field).toContainText(hijriNumeric(f.iso))
      await expect(field).toContainText(lang === 'ar' ? 'هـ' : 'AH')
      expect(errors).toEqual([])
    })
  }
}

test('Months view: the Hijri / Gregorian switch keeps the view', async ({ page }) => {
  await page.goto('ar/settings/documents/?renew=authLetter')
  await page.getByRole('dialog').locator('#renew-expires').click()
  await periodByMain(page, 1448).click()
  const up = popover(page).locator('[data-calendar-up]')
  await expect(up).toContainText('1448')
  await expect(up).toContainText('هـ')
  await expect(periods(page)).toHaveCount(12)
  await expect(periods(page).first()).toContainText('محرم')
  await popover(page).getByRole('radio', { name: 'ميلادي' }).click()
  await expect(popover(page).getByRole('radio', { name: 'ميلادي' })).toHaveAttribute('aria-checked', 'true')
  // Still Months: 12 month cells (now Gregorian, January first), header button = a Gregorian year.
  await expect(periods(page)).toHaveCount(12)
  await expect(popover(page).locator('[data-iso]')).toHaveCount(0)
  await expect(periods(page).first()).toContainText('يناير')
  await expect(up).toHaveText(/^\s*20\d{2}\s*$/)
})

test('min / max disable whole years and months (DOB max today; licence min tomorrow)', async ({ page }) => {
  // DOB: maxDate = today (6 Rajab 1448) → years 1449+ disabled, 1446–1448 enabled; in 1448 months 8–12 disabled.
  await page.goto('ar/beneficiaries/new/')
  await page.locator('#bene-dob').click()
  await expect(periods(page)).toHaveCount(12)
  for (let y = 1446; y <= 1457; y++) {
    const cell = periodByMain(page, y)
    if (y <= 1448) await expect(cell).not.toHaveAttribute('aria-disabled', 'true')
    else await expect(cell).toHaveAttribute('aria-disabled', 'true')
  }
  // A disabled year does nothing on click.
  await periodByMain(page, 1450).click({ force: true })
  await expect(popover(page).locator('[data-calendar-up]')).toHaveCount(0)
  await periodByMain(page, 1448).click()
  for (let m = 0; m < 12; m++) {
    const cell = periods(page).nth(m)
    if (m <= 6) await expect(cell).not.toHaveAttribute('aria-disabled', 'true')
    else await expect(cell).toHaveAttribute('aria-disabled', 'true')
  }
  await page.keyboard.press('Escape')

  // Settings licence: minDate = tomorrow → 1446 and 1447 disabled, 1448+ enabled; in 1448 months 1–6 disabled.
  await page.goto('ar/settings/info/')
  await page.getByLabel('ينتهي الترخيص', { exact: true }).click()
  await expect(periods(page)).toHaveCount(12)
  const first = Number((await periods(page).first().innerText()).match(/\d{4}/)[0])
  for (let y = first; y < first + 12; y++) {
    const cell = periodByMain(page, y)
    if (y < 1448) await expect(cell).toHaveAttribute('aria-disabled', 'true')
    else await expect(cell).not.toHaveAttribute('aria-disabled', 'true')
  }
  await periodByMain(page, 1448).click()
  for (let m = 0; m < 12; m++) {
    const cell = periods(page).nth(m)
    if (m < 6) await expect(cell).toHaveAttribute('aria-disabled', 'true')
    else await expect(cell).not.toHaveAttribute('aria-disabled', 'true')
  }
})

test('«اليوم» jumps to today\'s days without closing the Popover', async ({ page }) => {
  await page.goto('ar/settings/documents/?renew=authLetter')
  const field = page.getByRole('dialog').locator('#renew-expires')
  await field.click()
  await expect(periods(page)).toHaveCount(12)
  await popover(page).getByRole('button', { name: 'اليوم', exact: true }).click()
  await expect(popover(page)).toBeVisible()
  await expect(periods(page)).toHaveCount(0)
  await expect(popover(page).locator('[data-iso="2026-12-15"]')).toBeVisible()
  await expect(popover(page).locator('[data-iso="2026-12-15"]')).toHaveAttribute('aria-current', 'date')
  await expect(popover(page).locator('[data-calendar-up]')).toContainText('رجب')
})

test('keyboard: focus lands on the year, arrows are mirrored in RTL, Enter drills down and focus follows', async ({ page }) => {
  await page.goto('ar/settings/documents/?renew=authLetter')
  await page.locator('#renew-expires').click()
  await expect(popover(page)).toBeVisible()
  // Opening focus: the Current year (no value yet in the renew dialog → this year, 1448).
  await expect(page.locator(':focus')).toHaveAttribute('data-period', '')
  await expect(page.locator(':focus')).toContainText('1448')
  // RTL: ArrowLeft goes to the next year (the grid reads right → left).
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator(':focus')).toContainText('1449')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator(':focus')).toContainText('1448')
  // Enter on a year → its Months, focus on a month cell (not lost to the page).
  await page.keyboard.press('Enter')
  await expect(popover(page).locator('[data-calendar-up]')).toContainText('1448')
  await expect(page.locator(':focus')).toHaveAttribute('data-period', '')
  // Enter on a month → its Days, focus on a day.
  await page.keyboard.press('Enter')
  await expect(page.locator(':focus')).toHaveAttribute('data-iso', /\d{4}-\d{2}-\d{2}/)
})

test('arrows stop at the limit: date of birth (max today) cannot page past this year block', async ({ page }) => {
  await page.goto('ar/beneficiaries/new/')
  await page.locator('#bene-dob').click()
  await expect(popover(page)).toBeVisible()
  await expect(popover(page).getByRole('button', { name: 'السنوات الجاية' })).toBeDisabled()
  await expect(popover(page).getByRole('button', { name: 'السنوات اللي قبل' })).toBeEnabled()
  await periodByMain(page, 1448).click()
  await expect(popover(page).getByRole('button', { name: 'السنة الجاية' })).toBeDisabled()
})

test.describe('phone (390): the Bottom Sheet', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  test('opens on Years, three taps + «أكّد التاريخ» set the value', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'one phone run is enough')
    await page.goto('ar/settings/documents/?renew=authLetter')
    await page.locator('#renew-expires').click()
    const sheet = page.getByRole('dialog', { name: 'اختر التاريخ' })
    await expect(sheet).toBeVisible()
    await expect(sheet.locator('[data-period]')).toHaveCount(12)
    const confirm = sheet.getByRole('button', { name: 'أكّد التاريخ' })
    await expect(confirm).toBeVisible()
    const box = await confirm.boundingBox()
    expect(box.height).toBeGreaterThanOrEqual(44)
    await pickInOpenPicker(page, '2027-01-20')
    await expect(sheet).toBeHidden()
    await expect(page.locator('#renew-expires')).toContainText(hijriNumeric('2027-01-20'))
  })
})
