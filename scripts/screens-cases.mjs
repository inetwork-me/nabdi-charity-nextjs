// Wave 3 screenshots: cases list (4 tabs, row menu), publish steps 1–3 (+ errors, personal-data dialog), case detail
// tabs and the Extend / Cancel / Add-document dialogs, in AR + EN at 1440 and 768, from the static build
// (`npm run serve:pages`). Every shot starts from a reseed.
// Usage: node scripts/screens-cases.mjs [name…]   Output: screenshots/cases-<name>-<locale>-<width>.png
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

const NEW = '/cases/new/?step=1&copy=CH-0318'
const SHOTS = {
  'list-active': { path: '/cases/?tab=active', full: true },
  'list-in-progress': { path: '/cases/?tab=in-progress', full: true },
  'list-completed': { path: '/cases/?tab=completed', full: true },
  'list-drafts': { path: '/cases/?tab=drafts', full: true },
  'list-search-empty': {
    path: '/cases/?tab=active',
    act: (p) => p.locator('main').getByRole('searchbox').locator('visible=true').first().fill('zzz'),
  },
  'list-menu': { path: '/cases/?tab=active', act: (p) => p.getByRole('button', { name: /CH-0318$/ }).first().click() },
  'publish-new': { path: '/cases/new/?step=1', full: true },
  'publish-1': { path: NEW, full: true },
  'publish-1-errors': {
    path: '/cases/new/?step=1',
    full: true,
    act: (p, l) => cont(p, l),
  },
  'publish-2': { path: NEW, full: true, act: toStep2 },
  'publish-2-dialog': { path: NEW, act: async (p, l) => (await toStep2(p, l), upload(p)) },
  'publish-2-hidden': { path: NEW, full: true, act: async (p, l) => (await toStep2(p, l), hide(p, l)) },
  'publish-3': {
    path: NEW,
    full: true,
    act: async (p, l) => {
      await toStep2(p, l)
      await hide(p, l)
      await cont(p, l)
      await p.waitForURL(/step=3/)
    },
  },
  'detail-summary': { path: '/cases/CH-0318/', full: true },
  'detail-documents': { path: '/cases/CH-0318/?tab=documents', full: true },
  'detail-offers': { path: '/cases/CH-0318/?tab=offers', full: true },
  'detail-committee': { path: '/cases/CH-0322/', full: true },
  'detail-deciding': { path: '/cases/CH-0321/', full: true },
  'detail-draft': { path: '/cases/CH-0324/', full: true },
  'dialog-extend': { path: '/cases/CH-0318/', act: (p, l, w) => action(p, l, w, 'مدّد الموعد', 'Extend deadline') },
  'dialog-cancel': { path: '/cases/CH-0318/', act: (p, l, w) => action(p, l, w, 'ألغِ الحالة', 'Cancel case') },
  'dialog-add-document': {
    path: '/cases/CH-0318/?tab=documents',
    act: (p, l) => p.getByRole('button', { name: L(l, 'أضف مستند', 'Add document'), exact: true }).first().click(),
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
        await page.screenshot({ path: `screenshots/cases-${name}-${locale}-${width}.png`, fullPage: Boolean(shot.full) })
      } catch (e) {
        failed.push(`${name} ${locale} ${width}: ${String(e).split('\n')[0]}`)
      }
      await page.close()
    }
  }
}
await browser.close()
console.log(failed.length ? `FAILED:\n${failed.join('\n')}` : 'screenshots/cases-* written')
