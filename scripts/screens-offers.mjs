// Wave 4 screenshots: Pending offers (3 tabs + states), opened Offers tab, Compare, Offer detail, Committee (open,
// closed), the four offer dialogs and the list after choosing, in AR + EN at 1440 and 768, from the static build
// (`npm run serve:pages`). Every shot starts from a reseed.
// Usage: node scripts/screens-offers.mjs [name…]   Output: screenshots/offers-<name>-<locale>-<width>.png
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const BASE = `http://localhost:${process.env.PORT ?? 3501}${process.env.NEXT_PUBLIC_BASE_PATH ?? '/nabdi-charity-nextjs'}`
const KEY = 'nabdi-charity:v1'
const only = process.argv.slice(2)
mkdirSync('screenshots', { recursive: true })

const L = (l, ar, en) => (l === 'ar' ? ar : en)
const pdf = { name: 'تقرير-العظام.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(300 * 1024, 1) }
const cont = (p, l) => p.getByRole('button', { name: L(l, 'كمّل', 'Continue'), exact: true }).click()
const toStep2 = async (p, l) => {
  await cont(p, l)
  await p.waitForURL(/step=2/)
}
const upload = async (p) => {
  await p.locator('input[type="file"]').first().setInputFiles(pdf)
  await p.getByRole('dialog').waitFor()
}
const hide = async (p, l) => {
  await upload(p)
  await p.getByRole('dialog').getByRole('button', { name: L(l, 'اخفها وكمّل', 'Hide it and continue') }).click()
  await p.getByRole('dialog').waitFor({ state: 'hidden' })
}
// At 768 the tabs-row actions fold into «المزيد».
const action = async (p, l, w, ar, en) => {
  const name = L(l, ar, en)
  if (w === 1440) return p.getByRole('button', { name }).first().click()
  await p.getByRole('button', { name: L(l, 'المزيد', 'More actions'), exact: true }).last().click()
  await p.getByRole('menuitem', { name }).click()
}

const choose = (name) => async (p, l) => p.getByRole('button', { name: L(l, 'اختر العرض', 'Choose offer'), exact: true }).nth(name).click()
const more = async (p, l) => p.getByRole('button', { name: L(l, 'المزيد', 'More actions'), exact: true }).last().click()
const SHOTS = {
  waiting: { path: '/offers/?tab=waiting', full: true },
  committee: { path: '/offers/?tab=committee', full: true },
  chosen: { path: '/offers/?tab=chosen', full: true },
  loading: { path: '/offers/?state=loading' },
  empty: { path: '/offers/?state=empty' },
  error: { path: '/offers/?state=error' },
  'case-offers': { path: '/cases/CH-0321/?tab=offers', full: true },
  'case-offers-committee': { path: '/cases/CH-0322/?tab=offers', full: true },
  compare: { path: '/cases/CH-0321/compare/', full: true },
  detail: { path: '/cases/CH-0321/offers/OF-0321-ruya/', full: true },
  'detail-baseera': { path: '/cases/CH-0321/offers/OF-0321-baseera/', full: true },
  'committee-vote': { path: '/cases/CH-0322/committee/', full: true },
  'dialog-send': {
    path: '/cases/CH-0321/?tab=offers',
    act: async (p, l, w) => {
      if (w === 1440) return p.getByRole('button', { name: L(l, 'أرسل للجنة', 'Send to committee') }).first().click()
      await p.goto(p.url().replace('/cases/CH-0321/?tab=offers', '/offers/'))
      await p.getByRole('button', { name: L(l, 'أرسل للجنة', 'Send to committee') }).first().click()
    },
  },
  'dialog-vote': { path: '/cases/CH-0322/committee/', act: (p, l, w) => (w === 1440 ? p.getByRole('button', { name: L(l, 'صوّتي', 'Cast your vote'), exact: true }).first().click() : p.locator('[data-tour="page-primary"]').last().click()) },
  'dialog-choose': { path: '/cases/CH-0321/?tab=offers', act: choose(0) },
  'dialog-none-suit': {
    path: '/cases/CH-0321/compare/',
    act: async (p, l, w) => {
      if (w === 1440) return p.getByRole('button', { name: L(l, 'ما ناسبنا أي عرض', 'None suit us') }).first().click()
      await more(p, l)
      await p.getByRole('menuitem', { name: L(l, 'ما ناسبنا أي عرض', 'None suit us') }).click()
    },
  },
  'committee-closed': {
    path: '/cases/CH-0322/committee/',
    act: async (p, l, w) => {
      if (w === 1440) await p.getByRole('button', { name: L(l, 'صوّتي', 'Cast your vote'), exact: true }).first().click()
      else await p.locator('[data-tour="page-primary"]').last().click()
      const d = p.getByRole('dialog')
      await d.getByRole('radio').first().click()
      await d.getByRole('button', { name: L(l, 'أرسل صوتي', 'Submit vote') }).click()
      await d.waitFor({ state: 'hidden' })
    },
    full: true,
  },
  'after-choose': {
    path: '/cases/CH-0321/?tab=offers',
    act: async (p, l) => {
      await choose(0)(p, l)
      await p.getByRole('dialog').getByRole('button', { name: L(l, 'اختر العرض', 'Choose offer'), exact: true }).click()
      await p.waitForURL(/tab=chosen/)
    },
    full: true,
  },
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
        await page.waitForTimeout(400)
        await page.screenshot({ path: `screenshots/offers-${name}-${locale}-${width}.png`, fullPage: Boolean(shot.full) })
      } catch (e) {
        failed.push(`${name} ${locale} ${width}: ${String(e).split('\n')[0]}`)
      }
      await page.close()
    }
  }
}
await browser.close()
console.log(failed.length ? `FAILED:\n${failed.join('\n')}` : 'screenshots/offers-* written')
