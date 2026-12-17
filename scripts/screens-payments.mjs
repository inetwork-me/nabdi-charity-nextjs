// Wave 5 screenshots: the Payment & execution tab per status (CH-0321 after choosing, CH-0312 booked, CH-0309 invoice,
// dispute, completed), its states (loading, release failed), the five dialogs and the after-states, in AR + EN at
// 1440 and 768, from the static build (`npm run serve:pages`). Every shot starts from a reseed.
// Usage: node scripts/screens-payments.mjs [name…]   Output: screenshots/payments-<name>-<locale>-<width>.png
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const BASE = `http://localhost:${process.env.PORT ?? 3501}${process.env.NEXT_PUBLIC_BASE_PATH ?? '/nabdi-charity-nextjs'}`
const KEY = 'nabdi-charity:v1'
const only = process.argv.slice(2)
mkdirSync('screenshots', { recursive: true })

const L = (l, ar, en) => (l === 'ar' ? ar : en)
/** A page action: full button at 1440; below 1024 the round primary or the ⋯ menu. */
const action = async (p, l, w, ar, en, { primary = false } = {}) => {
  const name = L(l, ar, en)
  if (w === 1440) return p.getByRole('main').getByRole('button', { name, exact: true }).first().click()
  if (primary) return p.locator('[data-tour="page-primary"]:visible').first().click()
  await p.getByRole('button', { name: L(l, 'المزيد', 'More actions'), exact: true }).last().click()
  await p.getByRole('menuitem', { name }).click()
}
const chooseRuya = async (p, l) => {
  await p.goto(p.url().replace(/\/cases\/.*$/, '/cases/CH-0321/?tab=offers'), { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: L(l, 'اختر العرض', 'Choose offer'), exact: true }).first().click()
  await p.getByRole('dialog').getByRole('button', { name: L(l, 'اختر العرض', 'Choose offer'), exact: true }).click()
  await p.waitForURL(/tab=chosen/)
}
const go = (p, path) => p.goto(p.url().replace(/\/(ar|en)\/.*$/, (_, l) => `/${l}${path}`), { waitUntil: 'networkidle' })
const release = async (p, l, w) => {
  await action(p, l, w, 'حرّر العربون', 'Release deposit', { primary: true })
  await p.getByRole('dialog').getByRole('button', { name: L(l, 'حرّر العربون', 'Release deposit') }).click()
  await p.getByRole('dialog').waitFor({ state: 'hidden' })
}
const dispute = async (p, l, w) => {
  await action(p, l, w, 'افتح اعتراض', 'Open a dispute')
  const d = p.getByRole('dialog')
  await d.getByRole('checkbox', { name: L(l, /دعامة ظهر طبية/, /Medical back brace/) }).click()
  await d.getByRole('combobox').first().click()
  await p.getByRole('option').first().click()
  await d.getByRole('textbox').fill(L(l, 'الدعامة ما انطلبت موافقتنا عليها قبل، وما كانت في العرض.', 'The brace wasn’t sent to us for approval, and it wasn’t in the offer.'))
  await d.getByRole('button', { name: L(l, 'افتح الاعتراض', 'Open dispute') }).click()
  await d.waitFor({ state: 'hidden' })
}

const SHOTS = {
  deposit: { path: '/cases/CH-0312/', act: async (p, l) => (await chooseRuya(p, l), go(p, '/cases/CH-0321/?tab=payment')), full: true },
  booked: { path: '/cases/CH-0312/?tab=payment', full: true },
  'booked-0321': { path: '/cases/CH-0312/', act: async (p, l, w) => (await chooseRuya(p, l), await go(p, '/cases/CH-0321/?tab=payment'), release(p, l, w)), full: true },
  invoice: { path: '/cases/CH-0309/?tab=payment', full: true },
  dispute: { path: '/cases/CH-0309/?tab=payment', act: dispute, full: true },
  completed: {
    path: '/cases/CH-0309/?tab=payment',
    act: async (p, l, w) => {
      await action(p, l, w, 'اعتمد الفاتورة', 'Approve invoice', { primary: true })
      const d = p.getByRole('dialog')
      await d.getByRole('checkbox').click()
      await d.getByRole('button', { name: L(l, 'اعتمد الفاتورة', 'Approve invoice') }).click()
      await d.waitFor({ state: 'hidden' })
    },
    full: true,
  },
  'completed-0295': { path: '/cases/CH-0295/?tab=payment', full: true },
  'not-started': { path: '/cases/CH-0318/?tab=payment' },
  'release-failed': {
    path: '/cases/CH-0312/',
    act: async (p, l, w) => {
      await chooseRuya(p, l)
      await go(p, '/cases/CH-0321/?tab=payment&sim=releaseFail')
      await action(p, l, w, 'حرّر العربون', 'Release deposit', { primary: true })
      await p.getByRole('dialog').getByRole('button', { name: L(l, 'حرّر العربون', 'Release deposit') }).click()
    },
  },
  'dialog-release': { path: '/cases/CH-0312/', act: async (p, l, w) => (await chooseRuya(p, l), await go(p, '/cases/CH-0321/?tab=payment'), action(p, l, w, 'حرّر العربون', 'Release deposit', { primary: true })) },
  'dialog-approve': {
    path: '/cases/CH-0309/?tab=payment',
    act: async (p, l, w) => {
      await action(p, l, w, 'اعتمد الفاتورة', 'Approve invoice', { primary: true })
      await p.getByRole('dialog').getByRole('checkbox').click()
    },
  },
  'dialog-dispute': { path: '/cases/CH-0309/?tab=payment', act: (p, l, w) => action(p, l, w, 'افتح اعتراض', 'Open a dispute') },
  'dialog-message': { path: '/cases/CH-0312/?tab=payment', act: (p, l, w) => action(p, l, w, 'راسل المزود', 'Message provider', { primary: true }) },
  'dialog-reply': { path: '/cases/CH-0309/?tab=payment', act: async (p, l, w) => (await dispute(p, l, w), action(p, l, w, 'أضف رد', 'Add a reply', { primary: true })) },
  'dialog-send': { path: '/cases/CH-0312/?tab=payment', act: (p, l, w) => action(p, l, w, 'أرسل للمستفيد', 'Send to beneficiary') },
  'documents-log': { path: '/cases/CH-0309/?tab=payment', act: async (p, l, w) => (await dispute(p, l, w), go(p, '/cases/CH-0309/?tab=documents')), full: true },
}

const browser = await chromium.launch()
const failed = []
for (const width of [1440, 768]) {
  for (const locale of ['ar', 'en']) {
    for (const [name, shot] of Object.entries(SHOTS)) {
      if (only.length && !only.includes(name)) continue
      const page = await browser.newPage({ viewport: { width, height: width === 1440 ? 900 : 1024 }, reducedMotion: 'reduce' })
      try {
        await page.goto(`${BASE}/${locale}/?reset=1`, { waitUntil: 'networkidle' })
        await page.waitForFunction((k) => Boolean(localStorage.getItem(k)), KEY)
        await page.evaluate(() => sessionStorage.clear())
        await page.goto(`${BASE}/${locale}${shot.path}`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(400)
        if (shot.act) await shot.act(page, locale, width)
        await page.waitForTimeout(500)
        await page.screenshot({ path: `screenshots/payments-${name}-${locale}-${width}.png`, fullPage: Boolean(shot.full) })
      } catch (e) {
        failed.push(`${name} ${locale} ${width}: ${String(e).split('\n')[0]}`)
      }
      await page.close()
    }
  }
}
await browser.close()
console.log(failed.length ? `FAILED:\n${failed.join('\n')}` : 'screenshots/payments-* written')
