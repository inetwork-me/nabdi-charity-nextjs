// Wave 8 screenshots: Dashboard — after choosing Al-Ruya (the drawn moment), pre-choice (seed), first run (fresh
// charity, checklist 1 of 4) and Loading, in AR + EN at 1440 and 768, from the static build (`npm run serve:pages`).
// Every shot starts from a reseed.
// Usage: node scripts/screens-dashboard.mjs [name…]   Output: screenshots/dashboard-<name>-<locale>-<width>.png
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const BASE = `http://localhost:${process.env.PORT ?? 3501}${process.env.NEXT_PUBLIC_BASE_PATH ?? '/nabdi-charity-nextjs'}`
const KEY = 'nabdi-charity:v1'
const only = process.argv.slice(2)
mkdirSync('screenshots', { recursive: true })

const L = (l, ar, en) => (l === 'ar' ? ar : en)
const chooseRuya = async (p, l) => {
  await p.goto(p.url().replace(/\/(ar|en)\/.*$/, `/${l}/cases/CH-0321/?tab=offers`), { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: L(l, 'اختر العرض', 'Choose offer'), exact: true }).first().click()
  await p.getByRole('dialog').getByRole('button', { name: L(l, 'اختر العرض', 'Choose offer'), exact: true }).click()
  await p.waitForURL(/tab=chosen/)
}
const go = (p, path) => p.goto(p.url().replace(/\/(ar|en)\/.*$/, (_, l) => `/${l}${path}`), { waitUntil: 'networkidle' })
const fresh = async (p) => {
  await p.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k))
    s.session.firstRun = true
    s.session.dataset = 'fresh'
    s.data.users = s.data.users.filter((u) => u.id === s.session.userId)
    s.data.beneficiaries = []
    s.data.cases = []
    s.data.notifications = []
    s.data.charity.documents = s.data.charity.documents.map((d) => (d.key === 'authLetter' ? { ...d, expires: '2027-12-15' } : d))
    localStorage.setItem(k, JSON.stringify(s))
  }, KEY)
  await p.reload({ waitUntil: 'networkidle' })
}
/** Loading = the pre-hydration frame: hold the page on the skeleton by blocking the JS chunks. */
const loading = async (p, l) => {
  await p.route('**/_next/static/**', (r) => (r.request().resourceType() === 'script' ? r.abort() : r.continue()))
  await p.goto(p.url().replace(/\/(ar|en)\/.*$/, `/${l}/`), { waitUntil: 'domcontentloaded' })
}

const SHOTS = {
  dashboard: { path: '/', act: async (p, l) => (await chooseRuya(p, l), go(p, '/')), full: true },
  'pre-choice': { path: '/', full: true },
  'first-run': { path: '/', act: fresh, full: true },
  loading: { path: '/', act: loading },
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
        await page.waitForTimeout(600)
        await page.screenshot({ path: `screenshots/dashboard-${name}-${locale}-${width}.png`, fullPage: Boolean(shot.full) })
      } catch (e) {
        failed.push(`${name} ${locale} ${width}: ${String(e).split('\n')[0]}`)
      }
      await page.close()
    }
  }
}
await browser.close()
console.log(failed.length ? `FAILED:\n${failed.join('\n')}` : 'screenshots/dashboard-* written')
