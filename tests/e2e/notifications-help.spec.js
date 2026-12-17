// Wave 7 · Notifications & Help (WAVE7_NOTIFICATIONS_HELP_MAP): day groups, every notification action and row lands
// on its item (brief §8 done-when), read state + Mark all read → Empty, role-disabled actions, Needs action tab;
// Help search / topics / article dialog / contact support ticket. Static build (serve:pages), 1440 + 768.
import { test, expect } from '@playwright/test'

const KEY = 'nabdi-charity:v1'

function watchErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && errors.push(m.text()))
  return errors
}

const row = (page, id) => page.locator(`[data-note-id="${id}"]`)
const readOf = (page, id) => page.evaluate(([k, i]) => JSON.parse(localStorage.getItem(k)).data.notifications.find((n) => n.id === i)?.read, [KEY, id])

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

test('groups, rows and the drawn copy (post-choice: 7 rows, 4 unread)', async ({ page }) => {
  const errors = watchErrors(page)
  await chooseRuya(page)
  await page.goto('ar/notifications/')
  const main = page.locator('main')
  await expect(main.getByRole('heading', { name: 'اليوم', exact: true })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'أمس', exact: true })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'هالأسبوع', exact: true })).toBeVisible()
  await expect(page.locator('[data-note-id]')).toHaveCount(7)
  await expect(page.locator('[data-unread]')).toHaveCount(4)
  await expect(row(page, 'N-0107')).toContainText('اللجنة تنتظر صوتك على CH-0322')
  await expect(row(page, 'N-0107')).toContainText('9:55 الصبح')
  await expect(row(page, 'N-0109')).toContainText('12 رجب 8:00 الصبح. اصرفوا العربون 2,670 قبل 9 رجب.')
  await expect(row(page, 'N-0104')).toContainText('4:10 العصر')
  await expect(row(page, 'N-0101')).toContainText('4 رجب')
  await expect(main).toContainText('تفضيلات التنبيهات')
  await expect(main).toContainText('SMS للعاجل بس')
  expect(errors).toEqual([])
})

for (const [label, id, url, setup] of [
  ['صوّت', 'N-0107', /\/ar\/cases\/CH-0322\/committee\/?$/],
  ['راجعها', 'N-0106', /\/ar\/cases\/CH-0309\/?\?tab=payment$/],
  ['جدّد', 'N-0099', /\/ar\/settings\/documents\/?\?renew=authLetter$/],
  ['اصرف العربون', 'N-0109', /\/ar\/cases\/CH-0321\/?\?tab=payment$/, chooseRuya],
]) {
  test(`action «${label}» lands on its item and marks the row read`, async ({ page }) => {
    if (setup) await setup(page)
    await page.goto('ar/notifications/')
    await row(page, id).getByRole('link', { name: label, exact: true }).click()
    await expect(page).toHaveURL(url)
    expect(await readOf(page, id)).toBe(true)
  })
}

for (const [id, url] of [
  ['N-0104', /\/ar\/team\/users\/U-08\/?$/],
  ['N-0101', /\/ar\/cases\/CH-0312\/?\?tab=payment$/],
  ['N-0106', /\/ar\/cases\/CH-0309\/?\?tab=payment$/],
]) {
  test(`row ${id} opens its item`, async ({ page }) => {
    await page.goto('ar/notifications/')
    await row(page, id).getByRole('link').first().click()
    await expect(page).toHaveURL(url)
  })
}

test('needs action tab, then the action disappears once the item is done', async ({ page }) => {
  await page.goto('ar/notifications/?tab=action')
  await expect(page.locator('[data-note-id]')).toHaveCount(3)
  // Release the CH-0321 deposit after choosing: its «اصرف العربون» goes away.
  await chooseRuya(page)
  await page.goto('ar/notifications/?tab=action')
  await expect(page.locator('[data-note-id]')).toHaveCount(4)
  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k))
    s.data.cases.find((c) => c.id === 'CH-0322').status = 'deciding'
    s.data.cases.find((c) => c.id === 'CH-0309').status = 'completed'
    s.data.cases.find((c) => c.id === 'CH-0321').status = 'booked'
    s.data.charity.documents.find((d) => d.key === 'authLetter').expires = '2027-12-01'
    localStorage.setItem(k, JSON.stringify(s))
  }, KEY)
  await page.reload()
  await expect(page.getByTestId('notifications-empty')).toContainText('ما فيه شي يحتاج إجراء منكم')
  await page.goto('ar/notifications/')
  await expect(page.locator('[data-note-action]')).toHaveCount(0)
})

test('a viewer sees the actions disabled with the role tooltip', async ({ page }) => {
  await page.goto('ar/notifications/?as=viewer')
  const vote = row(page, 'N-0107').locator('[data-disabled-reason]')
  await expect(vote).toHaveAttribute('aria-label', 'صوّت. ما عندك صلاحية لهالإجراء.')
  await expect(row(page, 'N-0106').locator('[data-disabled-reason]')).toBeVisible()
  await expect(row(page, 'N-0099').locator('[data-disabled-reason]')).toBeVisible()
})

test('mark all read → info toast, no dots, Unread shows the Empty, the action and the count go', async ({ page }, info) => {
  await page.goto('ar/notifications/')
  if (info.project.name === 'desktop') await page.getByRole('main').getByRole('button', { name: 'علّم الكل كمقروء', exact: true }).first().click()
  else await page.locator('[data-tour="page-primary"]:visible').first().click()
  await expect(page.getByText('علّمنا الكل كمقروء')).toBeVisible()
  await expect(page.getByText('ما بقى عندكم تنبيهات جديدة.')).toBeVisible()
  await expect(page.locator('[data-unread]')).toHaveCount(0)
  await expect(page.locator('[data-tour="page-primary"]')).toHaveCount(0)
  await page.goto('ar/notifications/?tab=unread')
  await expect(page.getByTestId('notifications-empty')).toContainText('ما عندكم شي جديد')
  await expect(page.locator('[data-tour="notifications-bell"]:visible').first()).toHaveAttribute('aria-label', 'الإشعارات')
})

test('English rows and actions', async ({ page }) => {
  await page.goto('en/notifications/')
  await expect(row(page, 'N-0107')).toContainText('The committee needs your vote on CH-0322')
  await expect(row(page, 'N-0107')).toContainText('9:55 AM')
  await expect(row(page, 'N-0099').getByRole('link', { name: 'Renew', exact: true })).toBeVisible()
  await expect(page.locator('main')).toContainText('This week')
})

test('help: search, topics, article dialog, «أفادني», no results → contact', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('ar/help/')
  const main = page.locator('main')
  const list = page.getByTestId('help-articles')
  await expect(list).toContainText('الأكثر قراءة')
  await expect(list.locator('[data-article]')).toHaveCount(5)
  await expect(main).toContainText('مقالتين')
  await main.getByRole('button', { name: 'العروض والاختيار' }).click()
  await expect(list.locator('[data-article]')).toHaveCount(2)
  await expect(list).toContainText('كيف تصوّت اللجنة على العروض؟')
  await list.getByRole('button', { name: 'ارجع للأكثر قراءة' }).click()
  await expect(list.locator('[data-article]')).toHaveCount(5)
  await main.getByRole('searchbox').fill('العربون')
  await expect(list).toContainText('نتايج البحث')
  await list.locator('[data-article="hold"]').click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('كيف يشتغل الحجز في نبضي؟')
  await expect(dialog).toContainText('قراءة 3 دقايق · آخر تحديث 1 رجب 1448')
  await expect(dialog).toContainText('بعد العلاج')
  await dialog.getByRole('button', { name: 'أفادني' }).click()
  await expect(page.getByText('شكراً لكم، يسعدنا إنها أفادتكم')).toBeVisible()
  await main.getByRole('searchbox').fill('zzz')
  await expect(list).toContainText('ما لقينا مقالة بهالكلمة')
  await list.getByRole('button', { name: 'تواصلوا معنا' }).click()
  await expect(page.getByRole('dialog')).toContainText('تواصلوا مع الدعم')
  expect(errors).toEqual([])
})

test('contact support → ticket SUP-48-1192 toast, logged', async ({ page }) => {
  await page.goto('ar/help/')
  await page.getByRole('main').getByRole('button', { name: 'أرسلوا رسالة' }).click()
  const dialog = page.getByRole('dialog')
  const send = dialog.getByRole('button', { name: 'أرسل', exact: true })
  await expect(send).toBeDisabled()
  await dialog.getByRole('combobox', { name: 'الموضوع' }).click()
  await page.getByRole('option', { name: 'الدفعات والفواتير' }).click()
  await dialog.getByRole('textbox').fill('الفاتورة النهائية فيها دعامة ظهر 950 ر.س ما وافقنا عليها قبل.')
  await send.click()
  await expect(page.getByText('وصلت رسالتكم')).toBeVisible()
  await expect(page.getByText(/SUP-48-1192/)).toBeVisible()
  const t = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).data.supportTickets[0], KEY)
  expect(t).toMatchObject({ id: 'SUP-48-1192', topic: 'billing', caseId: null })
})

test('contact support prefilled from the link', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Select trigger text check at 1440')
  await page.goto('ar/help/?support=1&topic=billing&case=CH-0309')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('combobox', { name: 'الموضوع' })).toContainText('الدفعات والفواتير')
  await expect(dialog.getByRole('combobox', { name: 'الحالة (اختياري)' })).toContainText('CH-0309')
})
