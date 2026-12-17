// Wave 6 screenshots: Payments & bills list — the 4 tabs, Loading / Empty / no-results, the Payment detail dialog
// (out, in, awaiting transfer) and the Export statement dialog, in AR + EN at 1440 and 768, from the static build
// (`npm run serve:pages`). Every shot starts from a reseed.
// Usage: node scripts/screens-bills.mjs [name…]   Output: screenshots/bills-<name>-<locale>-<width>.png
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const BASE = `http://localhost:${process.env.PORT ?? 3501}${process.env.NEXT_PUBLIC_BASE_PATH ?? '/nabdi-charity-nextjs'}`
const KEY = 'nabdi-charity:v1'
const only = process.argv.slice(2)
mkdirSync('screenshots', { recursive: true })

const L = (l, ar, en) => (l === 'ar' ? ar : en)
/** Open a payments row (table at 1440, card below) by its title. */
const openRow = async (p, l, w, ar, en) => {
  const name = L(l, ar, en)
  if (w === 1440) return p.getByRole('row').filter({ hasText: name }).first().click()
  return p.getByRole('button', { name, exact: true }).first().click()
}
const chooseRuya = async (p, l) => {
  await p.goto(p.url().replace(/\/(ar|en)\/.*$/, `/${l}/cases/CH-0321/?tab=offers`), { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: L(l, 'اختر العرض', 'Choose offer'), exact: true }).first().click()
  await p.getByRole('dialog').getByRole('button', { name: L(l, 'اختر العرض', 'Choose offer'), exact: true }).click()
  await p.waitForURL(/tab=chosen/)
}
const go = (p, path) => p.goto(p.url().replace(/\/(ar|en)\/.*$/, (_, l) => `/${l}${path}`), { waitUntil: 'networkidle' })
const posted = (path) => async (p, l) => (await chooseRuya(p, l), go(p, path))
const emptyStore = async (p) => {
  await p.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k))
    s.data.transactions = []
    s.data.invoices = []
    s.data.cases = s.data.cases.filter((c) => !['awaitingDeposit', 'booked', 'invoice', 'dispute', 'completed'].includes(c.status))
    localStorage.setItem(k, JSON.stringify(s))
  }, KEY)
  await p.reload({ waitUntil: 'networkidle' })
}
const exportBtn = async (p, l, w) => {
  if (w === 1440) return p.getByRole('main').getByRole('button', { name: L(l, 'صدّر كشف', 'Export statement'), exact: true }).first().click()
  return p.locator('[data-tour="page-primary"]:visible').first().click()
}

const SHOTS = {
  payments: { path: '/payments/', act: posted('/payments/'), full: true },
  held: { path: '/payments/?tab=held', act: posted('/payments/?tab=held'), full: true },
  invoices: { path: '/payments/?tab=invoices', full: true },
  statements: { path: '/payments/?tab=statements', full: true },
  'pre-choice': { path: '/payments/', full: true },
  empty: { path: '/payments/', act: emptyStore },
  'no-results': {
    path: '/payments/',
    act: async (p, l) => {
      await p.getByRole('searchbox').first().fill('zzz')
    },
  },
  'detail-out': { path: '/payments/', act: async (p, l, w) => openRow(p, l, w, 'عربون CH-0312', 'Deposit CH-0312') },
  'detail-in': { path: '/payments/', act: async (p, l, w) => openRow(p, l, w, 'تمويل حجز CH-0312', 'Hold funding CH-0312') },
  'detail-transfer': { path: '/payments/', act: async (p, l, w) => openRow(p, l, w, 'إضافات CH-0309', 'Extras CH-0309') },
  export: { path: '/payments/', act: exportBtn },
  'export-viewer': { path: '/payments/?tab=statements&as=viewer', full: true },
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
        await page.screenshot({ path: `screenshots/bills-${name}-${locale}-${width}.png`, fullPage: Boolean(shot.full) })
      } catch (e) {
        failed.push(`${name} ${locale} ${width}: ${String(e).split('\n')[0]}`)
      }
      await page.close()
    }
  }
}
await browser.close()
console.log(failed.length ? `FAILED:\n${failed.join('\n')}` : 'screenshots/bills-* written')
