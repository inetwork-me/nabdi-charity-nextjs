// Wave 8 guided tours (brief §6h, docs/WAVE8_TOURS_MAP.md): six representative tours walked end to end with the real
// controls on the static build — help (two dialogs), vote (dialog + radio group), compare offers (read-only), payments as
// a viewer (role-limited: no export steps), send to the beneficiary at 768 (the ⋯ menu), and the D4 «رجّعوا بيانات
// التجربة» path. Each starts from Help › «كل الجولات» and checks the done card + the progress saved in the store.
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
const card = (page) => page.locator('[data-tour-card]')

async function atStep(page, tour, step) {
  await expect(page.locator(`[data-tour-step="${tour}:${step}"]`)).toBeVisible({ timeout: 15000 })
}
async function next(page, name = 'التالي') {
  await card(page).getByRole('button', { name, exact: true }).click()
}
/** Help › «كل الجولات (N)» → the tour's «ابدأ». as = the dev ?as= view. */
async function startFromHelp(page, tour, as) {
  await page.goto(`ar/help/${as ? `?as=${as}` : ''}`)
  await page.locator('[data-tour="help-tours"]').getByRole('button', { name: /كل الجولات/ }).click()
  await page.locator(`[role=dialog] [data-tour-row="${tour}"]`).getByRole('button').click()
}
async function finish(page, tour) {
  await expect(page.locator('[data-tour-card="done"]')).toBeVisible()
  await expect.poll(async () => Object.values((await state(page)).tours).some((p) => p.done?.[tour])).toBe(true)
  await page.locator('[data-tour-card="done"]').getByRole('button', { name: 'إغلاق', exact: true }).click()
  await expect(card(page)).toHaveCount(0)
}

test.beforeEach(async ({ page }) => {
  await page.goto('ar/?reset=1')
  await expect(page).toHaveURL(/\/ar\/$/)
  await expect.poll(() => page.evaluate((k) => Boolean(localStorage.getItem(k)), KEY)).toBe(true)
})

test('help card lists the role’s tours with role badges; «جولة سريعة» starts the first suggested', async ({ page }, info) => {
  const errors = watchErrors(page)
  await page.goto('ar/help/?as=viewer')
  const tours = page.locator('[data-tour="help-tours"]')
  await expect(tours).toContainText('جولات تعرّفك على البوابة')
  await expect(tours.locator('[data-tour-row]')).toHaveCount(4)
  await expect(tours.locator('[data-tour-row="read-offers"]')).toContainText('مطّلع · قراءة')
  await expect(tours.locator('[data-tour-row="add-beneficiary"]')).toHaveCount(0)
  // «جولة سريعة» (page-secondary; in the ⋯ menu below 1024) → the viewer's first suggested tour.
  if (desktop(info)) await page.locator('[data-tour="page-secondary"]:visible').click()
  else {
    await page.locator('[data-tour="page-more"]:visible').click()
    await page.getByRole('menuitem', { name: 'جولة سريعة' }).click()
  }
  await expect(card(page)).toHaveAttribute('data-tour-step', /^read-offers:/)
  expect(errors).toEqual([])
})

test('T25 help: search, an article dialog, contact support (dialog), done', async ({ page }, info) => {
  test.skip(!desktop(info), 'walked at 1440')
  const errors = watchErrors(page)
  await startFromHelp(page, 'help')
  await atStep(page, 'help', 'search')
  await page.locator('[data-tour="help-search"] input').fill('العربون')
  await next(page)
  await atStep(page, 'help', 'article')
  await page.locator('[data-tour="help-article"]').click()
  await atStep(page, 'help', 'close')
  await page.locator('[role=dialog] [data-tour="dialog-cancel"]').click()
  await atStep(page, 'help', 'topics')
  await next(page)
  await atStep(page, 'help', 'contact')
  await page.locator('[data-tour="page-primary"]:visible').click()
  await atStep(page, 'help', 'message')
  const dialog = page.getByRole('dialog').filter({ has: page.locator('[data-tour="contact-message"]') })
  await dialog.getByLabel('الموضوع', { exact: true }).click()
  await page.getByRole('option').first().click()
  await dialog.locator('[data-tour="contact-message"] textarea').fill('عندي سؤال عن العربون')
  await next(page)
  await atStep(page, 'help', 'send')
  await dialog.locator('[data-tour="dialog-confirm"]').click()
  await atStep(page, 'help', 'tours')
  await next(page, 'إنهاء')
  await finish(page, 'help')
  expect(errors).toEqual([])
})

test('T9 vote: committee card → vote dialog (radio group) → result', async ({ page }, info) => {
  test.skip(!desktop(info), 'walked at 1440')
  const errors = watchErrors(page)
  await startFromHelp(page, 'vote')
  await atStep(page, 'vote', 'card')
  await page.locator('[data-row="CH-0322"]:visible').first().click()
  await atStep(page, 'vote', 'votes')
  await expect(page).toHaveURL(/cases\/CH-0322\/committee/)
  await next(page)
  await atStep(page, 'vote', 'vote')
  await page.locator('[data-tour="page-primary"]:visible').click()
  await atStep(page, 'vote', 'pick')
  await page.locator('[data-tour="vote-options"] [role=radio]').first().click()
  await atStep(page, 'vote', 'send')
  await page.locator('[role=dialog] [data-tour="dialog-confirm"]').click()
  await atStep(page, 'vote', 'result')
  await next(page, 'إنهاء')
  await finish(page, 'vote')
  const s = await state(page)
  expect(s.data.votes.some((v) => v.caseId === 'CH-0322' && v.userId === 'U-01')).toBe(true)
  expect(errors).toEqual([])
})

test('T7 compare offers: read-only, the ⋯ stands in for the folded actions below 1024', async ({ page }) => {
  const errors = watchErrors(page)
  await startFromHelp(page, 'compare-offers')
  await atStep(page, 'compare-offers', 'compare')
  await page.locator('[data-tour="offers-compare"]:visible').first().click()
  await atStep(page, 'compare-offers', 'summary')
  await expect(page).toHaveURL(/cases\/CH-0321\/compare/)
  await next(page)
  await atStep(page, 'compare-offers', 'table')
  await next(page)
  await atStep(page, 'compare-offers', 'actions')
  await expect(page.locator('[data-tour-ring]')).toBeVisible()
  await next(page, 'إنهاء')
  await finish(page, 'compare-offers')
  expect(errors).toEqual([])
})

/** Move the seed on: CH-0321 chosen (as after T10), so the only opened-offers case is CH-0322 with the committee. */
async function chooseDeciding(page) {
  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k))
    s.data.cases = s.data.cases.map((c) => (c.id === 'CH-0321' ? { ...c, status: 'awaitingDeposit' } : c))
    localStorage.setItem(k, JSON.stringify(s))
  }, KEY)
}

test('T6 / T7 after CH-0321 is chosen: the committee case, from the Committee tab and its compare page', async ({ page }, info) => {
  test.skip(!desktop(info), 'walked at 1440')
  const errors = watchErrors(page)
  await chooseDeciding(page)
  await startFromHelp(page, 'read-offers')
  await atStep(page, 'read-offers', 'sealed')
  await next(page)
  await atStep(page, 'read-offers', 'cards')
  await next(page)
  await atStep(page, 'read-offers', 'listCommittee')
  await expect(page).toHaveURL(/\/offers\/?\?tab=committee/)
  await expect(page.locator('[data-row="CH-0322"]')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(card(page)).toHaveCount(0)

  await startFromHelp(page, 'compare-offers')
  await atStep(page, 'compare-offers', 'summary')
  await expect(page).toHaveURL(/cases\/CH-0322\/compare/)
  await expect(page.locator('[data-tour="compare-table"]')).toBeVisible()
  await next(page)
  await atStep(page, 'compare-offers', 'table')
  expect(errors).toEqual([])
})

test('T20 on a charity with only the admin: the tour ends once the invite is sent', async ({ page }, info) => {
  test.skip(!desktop(info), 'walked at 1440')
  const errors = watchErrors(page)
  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k))
    s.data.users = s.data.users.filter((u) => u.id === s.session.userId)
    localStorage.setItem(k, JSON.stringify(s))
  }, KEY)
  await startFromHelp(page, 'invite-user')
  await atStep(page, 'invite-user', 'invite')
  await expect(card(page)).toContainText('خطوة 1 من 4')
  await page.locator('[data-tour="page-primary"]:visible').click()
  await atStep(page, 'invite-user', 'who')
  const dialog = page.getByRole('dialog').filter({ has: page.locator('#invite-form') })
  await dialog.locator('#invite-name').fill('لمى الزهراني')
  await dialog.locator('#invite-email').fill('lama@wasl.org.sa')
  await next(page) // an input step: «التالي» once the field is filled
  await atStep(page, 'invite-user', 'role')
  await dialog.locator('#invite-mobile').fill('55 421 9730')
  await dialog.getByLabel('الدور', { exact: true }).click()
  await page.getByRole('option', { name: 'مسؤول الحالات', exact: true }).click()
  await dialog.getByLabel('الجنس', { exact: true }).click()
  await page.getByRole('option', { name: 'أنثى', exact: true }).click()
  await next(page)
  await atStep(page, 'invite-user', 'send')
  await dialog.locator('[data-tour="dialog-confirm"]').click()
  await finish(page, 'invite-user')
  expect((await state(page)).data.users.some((u) => u.status === 'invited' && u.role === 'caseManager')).toBe(true)
  expect(errors).toEqual([])
})

test('T18 payments as a viewer: role-limited (no export steps), detail dialog, tabs, an invoice', async ({ page }, info) => {
  test.skip(!desktop(info), 'walked at 1440')
  const errors = watchErrors(page)
  await startFromHelp(page, 'payments', 'viewer')
  await atStep(page, 'payments', 'stats')
  await expect(card(page)).toContainText('خطوة 1 من 6')
  await expect(card(page)).toContainText('مطّلع · قراءة')
  await next(page)
  await atStep(page, 'payments', 'row')
  await page.locator('[data-row]:visible').first().click()
  await atStep(page, 'payments', 'close')
  await page.locator('[role=dialog] [data-tour="dialog-cancel"]').click()
  await atStep(page, 'payments', 'held')
  await page.locator('[data-tour="tab-held"]:visible').click()
  await atStep(page, 'payments', 'invoices')
  await page.locator('[data-tour="tab-invoices"]:visible').click()
  await atStep(page, 'payments', 'invoice')
  await page.locator('[data-row]:visible').first().click()
  await finish(page, 'payments')
  await expect(page).toHaveURL(/payments\/invoices\//)
  expect(errors).toEqual([])
})

test('T12 send to the beneficiary at 768: the ⋯ menu opens the dialog, then send', async ({ page }, info) => {
  test.skip(desktop(info), 'walked at 768')
  const errors = watchErrors(page)
  await startFromHelp(page, 'send-to-beneficiary')
  await atStep(page, 'send-to-beneficiary', 'card')
  await expect(page).toHaveURL(/cases\/CH-0312\/?\?tab=payment/)
  await next(page)
  await atStep(page, 'send-to-beneficiary', 'open')
  // Below 1024 «أرسل للمستفيد» sits in the ⋯ menu: the ring is on ⋯.
  await page.locator('[data-tour="page-more"]:visible').click()
  await atStep(page, 'send-to-beneficiary', 'what')
  await page.getByRole('menuitem', { name: 'أرسل للمستفيد' }).click()
  await expect(page.locator('[data-tour="send-item"]')).toBeVisible()
  await next(page)
  await atStep(page, 'send-to-beneficiary', 'channels')
  await next(page)
  await atStep(page, 'send-to-beneficiary', 'send')
  await page.locator('[data-tour="dialog-confirm"]:visible').click()
  await finish(page, 'send-to-beneficiary')
  const s = await state(page)
  expect(s.log.some((e) => /send/i.test(e.type) && JSON.stringify(e).includes('CH-0312'))).toBe(true)
  expect(errors).toEqual([])
})

test('D4: a seed case that moved on offers «رجّعوا بيانات التجربة», which restarts the tour (T14)', async ({ page }, info) => {
  test.skip(!desktop(info), 'walked at 1440')
  const errors = watchErrors(page)
  await page.goto('ar/help/?as=finance')
  await expect(page.locator('[data-tour="help-tours"]')).toBeVisible()
  // The invoice with extras is already settled (as after the final-payment tour).
  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k))
    s.data.cases = s.data.cases.map((c) => (c.id === 'CH-0309' ? { ...c, status: 'completed' } : c))
    localStorage.setItem(k, JSON.stringify(s))
  }, KEY)
  await page.reload()
  await page.locator('[data-tour="help-tours"]').getByRole('button', { name: /كل الجولات/ }).click()
  await page.locator('[role=dialog] [data-tour-row="approve-extra"]').getByRole('button').click()
  await atStep(page, 'approve-extra', 'lines')
  const explain = page.locator('[data-tour-explain]')
  await expect(explain).toContainText('ما فيه فاتورة فيها إضافات الحين')
  await explain.getByRole('button', { name: 'رجّعوا بيانات التجربة' }).click()
  await atStep(page, 'approve-extra', 'lines')
  await expect(page).toHaveURL(/cases\/CH-0309\/?\?tab=payment/)
  await expect(page.locator('[data-tour-explain]')).toHaveCount(0)
  await expect(page.locator('[data-tour-ring]')).toBeVisible()
  const s = await state(page)
  expect(s.session.asRole).toBe('finance')
  expect(s.data.cases.find((c) => c.id === 'CH-0309').status).toBe('invoice')
  // Walk it out: open the approve dialog and back out with «إلغاء».
  await next(page)
  await atStep(page, 'approve-extra', 'unapproved')
  await next(page)
  await atStep(page, 'approve-extra', 'cap')
  await next(page)
  await atStep(page, 'approve-extra', 'open')
  await page.locator('[data-tour="page-primary"]:visible').click()
  await atStep(page, 'approve-extra', 'transfer')
  await next(page)
  await atStep(page, 'approve-extra', 'back')
  await page.locator('[role=dialog] [data-tour="dialog-cancel"]').click()
  await finish(page, 'approve-extra')
  expect((await state(page)).data.cases.find((c) => c.id === 'CH-0309').status).toBe('invoice')
  expect(errors).toEqual([])
})

test('T2 sign-in: the tour runs on the auth pages (forgot password → sign in)', async ({ page }, info) => {
  test.skip(!desktop(info), 'walked at 1440')
  const errors = watchErrors(page)
  await startFromHelp(page, 'sign-in')
  await atStep(page, 'sign-in', 'identifier')
  await expect(page).toHaveURL(/forgot-password/)
  await page.locator('[data-tour="forgot-identifier"] input').fill('noura@albir.org.sa')
  await next(page)
  await atStep(page, 'sign-in', 'send')
  await page.locator('[data-tour="forgot-send"]').click()
  await atStep(page, 'sign-in', 'code')
  await page.locator('[data-tour="forgot-code"] input').first().pressSequentially('123456')
  await page.locator('[data-tour="forgot-code"] button[type=submit]').click()
  await atStep(page, 'sign-in', 'password')
  await page.locator('[data-tour="forgot-password-new"] input').fill('Nabdi@2026x')
  await page.locator('#confirm-password').fill('Nabdi@2026x')
  await next(page)
  await atStep(page, 'sign-in', 'save')
  await page.locator('[data-tour="forgot-save"]').click()
  await atStep(page, 'sign-in', 'signIn')
  await expect(page).toHaveURL(/sign-in/)
  await page.locator('#sign-in-identifier').fill('noura@albir.org.sa')
  await page.locator('#sign-in-password').fill('Nabdi@2026x')
  await page.locator('[data-tour="signin-submit"]').click()
  await finish(page, 'sign-in')
  await expect(page).toHaveURL(/\/ar\/$/)
  expect(errors).toEqual([])
})

test('D3: a Dashboard first-run row lands on its page and the tour carries on from there', async ({ page }) => {
  const errors = watchErrors(page)
  await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k))
    Object.assign(s.session, { firstRun: true, dataset: 'fresh' })
    s.data.users = s.data.users.filter((u) => u.id === s.session.userId)
    s.data.beneficiaries = []
    s.data.cases = []
    localStorage.setItem(k, JSON.stringify(s))
  }, KEY)
  await page.reload()
  await page.getByTestId('firstrun-checklist').getByRole('link', { name: 'أضف مستفيد', exact: true }).click()
  await atStep(page, 'add-beneficiary', 'name')
  await expect(page).toHaveURL(/\/ar\/beneficiaries\/new\/$/)
  await expect(page.locator('[data-tour-ring]')).toBeVisible()
  expect(errors).toEqual([])
})
