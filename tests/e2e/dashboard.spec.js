// Wave 8 · Dashboard (WAVE8_DASHBOARD_MAP §3, §7, §9): greeting row, computed stats after the scripted "choose Al-Ruya"
// step, «يحتاج قراركم» rows + buttons → their items, appointments, open cases, the spending mini chart → Reports, role
// gating, the fresh charity's first run (checklist 1 of 4) and Loading. Static build (serve:pages), 1440 + 768.
import { test, expect } from '@playwright/test'

const KEY = 'nabdi-charity:v1'
const desktop = (info) => info.project.name === 'desktop'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()))
  return errors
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

test('greeting, stats and cards after choosing Al-Ruya (AR)', async ({ page }) => {
  const errors = watchErrors(page)
  await chooseRuya(page)
  await page.goto('ar/')
  await expect(page.getByRole('heading', { level: 1, name: 'مساء الخير، نورة' })).toBeVisible()
  await expect(page.locator('[data-slot="greeting-row"]')).toContainText('الثلاثاء 6 رجب 1448 · 15 ديسمبر 2026')
  const main = page.locator('main')
  const stats = main.getByRole('region', { name: 'ملخص الحالات والمبالغ' })
  await expect(stats.locator('[data-stat="receiving"]')).toContainText('تنفتح 10 رجب')
  await expect(stats.locator('[data-stat="committee"]')).toContainText('يقفل التصويت 8 رجب')
  await expect(stats.locator('[data-stat="inProgress"]')).toContainText('3')
  await expect(stats.locator('[data-stat="inProgress"]')).toContainText('أقرب موعد 12 رجب')
  await expect(stats.locator('[data-stat="held"]')).toContainText('65,810')
  await expect(stats.locator('[data-stat="held"]')).toContainText('لـ 3 حالات')

  const todo = main.getByTestId('dash-todo')
  await expect(todo.locator('li')).toHaveCount(4)
  await expect(todo.locator('li').nth(0)).toContainText('اللجنة تنتظر صوتك على CH-0322')
  await expect(todo.locator('li').nth(0)).toContainText('باقي يومين')
  await expect(todo.locator('li').nth(1)).toContainText('65,150 ر.س ومنها 2,750 إضافات.')
  await expect(todo.locator('li').nth(1)).toContainText('وصلت اليوم 8:30 الصبح')
  await expect(todo.locator('li').nth(2)).toContainText('اصرفوا العربون 2,670 ر.س قبل 9 رجب.')
  await expect(todo.locator('li').nth(3)).toContainText('خطاب التفويض ينتهي 30 رجب')
  await expect(todo.locator('li').nth(3)).toContainText('باقي 24 يوم')

  await expect(main.getByTestId('dash-appointments').locator('li')).toHaveCount(2)
  await expect(main.getByTestId('dash-appointments').locator('li').first()).toContainText('الاثنين 21 ديسمبر')
  const open = main.getByTestId('dash-open-cases')
  await expect(open.locator('li')).toHaveCount(6)
  await expect(open.locator('li[data-case="CH-0321"]')).toContainText('العربون ينتظر الصرف')
  await expect(open.locator('li[data-case="CH-0318"]')).toContainText('4 عروض وصلت')
  const spend = main.getByTestId('dash-spend')
  await expect(spend).toContainText('الصرف في 1448')
  await expect(spend).toContainText('412,650 ر.س على 23 حالة · بالألف ريال')
  await expect(spend).toContainText('42.4')
  expect(errors).toEqual([])
})

test('every element goes to its item', async ({ page }) => {
  await chooseRuya(page)
  const cases = [
    [(m) => m.locator('[data-stat="held"]'), /\/ar\/payments\/\?tab=held$/],
    [(m) => m.locator('[data-stat="committee"]'), /\/ar\/offers\/\?tab=committee$/],
    [(m) => m.getByTestId('dash-todo').locator('li').nth(0).getByRole('link', { name: 'صوّت', exact: true }), /\/ar\/cases\/CH-0322\/committee\/$/],
    [(m) => m.getByTestId('dash-todo').locator('li').nth(1).getByRole('link', { name: 'راجع', exact: true }), /\/ar\/cases\/CH-0309\/\?tab=payment$/],
    [(m) => m.getByTestId('dash-todo').locator('li').nth(2).getByRole('link', { name: 'اصرف العربون', exact: true }), /\/ar\/cases\/CH-0321\/\?tab=payment$/],
    [(m) => m.getByTestId('dash-todo').locator('li').nth(3).getByRole('link', { name: 'جدّد', exact: true }), /\/ar\/settings\/documents\/?\?renew=authLetter$/],
    [(m) => m.getByTestId('dash-appointments').getByRole('link', { name: /CH-0312/ }), /\/ar\/cases\/CH-0312\/\?tab=payment$/],
    [(m) => m.getByTestId('dash-open-cases').getByRole('link', { name: /CH-0324/ }), /\/ar\/cases\/new\/\?(step=1&)?id=CH-0324$/],
    [(m) => m.getByTestId('dash-open-cases').getByRole('link', { name: 'كل الحالات', exact: true }), /\/ar\/cases\/$/],
    [(m) => m.getByTestId('dash-spend').getByRole('link', { name: 'افتح التقارير', exact: true }), /\/ar\/reports\/$/],
    [(m) => m.getByTestId('dash-spend-chart'), /\/ar\/reports\/$/],
  ]
  for (const [target, url] of cases) {
    await page.goto('ar/')
    await target(page.locator('main')).click()
    await expect(page).toHaveURL(url)
  }
})

test('a viewer sees every decision, disabled with the role tooltip; Held is not a link', async ({ page }) => {
  await page.goto('ar/?as=viewer')
  const todo = page.locator('main').getByTestId('dash-todo')
  await expect(todo.locator('li')).toHaveCount(3)
  await expect(todo.locator('[data-disabled-reason]')).toHaveCount(3)
  await expect(page.locator('main [data-stat="held"]')).toHaveCount(1)
  await page.goto('ar/?as=caseManager')
  await expect(page.locator('main [data-stat="held"]')).toHaveCount(0)
  await expect(page.locator('main [data-tour="dash-stat-held"]')).toBeVisible()
})

test('English: greeting, stats and spending', async ({ page }) => {
  await chooseRuya(page)
  await page.goto('en/')
  await expect(page.getByRole('heading', { level: 1, name: 'Good evening, Noura' })).toBeVisible()
  const main = page.locator('main')
  await expect(main.locator('[data-stat="held"]')).toContainText('SAR 65,810')
  await expect(main.locator('[data-stat="held"]')).toContainText('For 3 cases')
  await expect(main.getByTestId('dash-todo').locator('li').nth(1)).toContainText('SAR 65,150 including SAR 2,750 extras.')
  await expect(main.getByTestId('dash-spend')).toContainText('SAR 412,650 on 23 cases · in thousands')
})

test('first run: checklist 1 of 4, no counts, rows start their tours', async ({ page }) => {
  const errors = watchErrors(page)
  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k))
    s.session.firstRun = true
    s.session.dataset = 'fresh'
    s.data.users = s.data.users.filter((u) => u.id === s.session.userId)
    s.data.beneficiaries = []
    s.data.cases = []
    s.data.notifications = []
    localStorage.setItem(k, JSON.stringify(s))
  }, KEY)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'أهلًا نورة، جمعيتكم صارت على نبضي' })).toBeVisible()
  const list = page.getByTestId('firstrun-checklist')
  await expect(list).toContainText('1 من 4')
  await expect(list.locator('li[data-done]')).toHaveCount(1)
  await expect(list.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '25')
  await expect(page.getByTestId('dash-how')).toContainText('كيف تشتغل نبضي معكم')
  await expect(page.locator('main [data-testid="dash-todo"]')).toHaveCount(0)
  await list.getByRole('link', { name: 'أضف مستفيد', exact: true }).click()
  await expect(page).toHaveURL(/\/ar\/beneficiaries\/new\/$/)
  await expect(page.locator('[data-tour-card="active"]')).toBeVisible()
  await page.keyboard.press('Escape') // leave the tour, so its card doesn't sit over the Dashboard
  await expect(page.locator('[data-tour-card="active"]')).toHaveCount(0)
  await page.goto('ar/')
  await page.getByTestId('dash-how').getByRole('link', { name: 'اقرأ الدليل' }).click()
  await expect(page).toHaveURL(/\/ar\/help\/$/)
  expect(errors).toEqual([])
})

test('page actions: Add a beneficiary + Publish a case', async ({ page }, info) => {
  if (desktop(info)) {
    await page.locator('[data-slot="greeting-row"]').getByRole('link', { name: 'انشر حالة' }).click()
    await expect(page).toHaveURL(/\/ar\/cases\/new\/(\?step=1)?$/)
  } else {
    await expect(page.locator('[data-tour="greeting-primary"]:visible').first()).toBeVisible()
    await expect(page.locator('[data-tour="greeting-more"]:visible').first()).toBeVisible()
  }
})
