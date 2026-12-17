// Wave 7 screenshots: Reports — 1448 so far, 1447, the custom period Empty (before joining), Loading-free views, the
// Export report and Custom period dialogs, in AR + EN at 1440 and 768, from the static build (`npm run serve:pages`).
// Every shot starts from a reseed.
// Usage: node scripts/screens-reports.mjs [name…]   Output: screenshots/reports-<name>-<locale>-<width>.png
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const BASE = `http://localhost:${process.env.PORT ?? 3501}${process.env.NEXT_PUBLIC_BASE_PATH ?? '/nabdi-charity-nextjs'}`
const KEY = 'nabdi-charity:v1'
const only = process.argv.slice(2)
mkdirSync('screenshots', { recursive: true })

const L = (l, ar, en) => (l === 'ar' ? ar : en)
const exportBtn = async (p, l, w) => {
  if (w === 1440) return p.getByRole('main').getByRole('button', { name: L(l, 'صدّر التقرير', 'Export report'), exact: true }).first().click()
  return p.locator('[data-tour="page-primary"]:visible').first().click()
}

const SHOTS = {
  y1448: { path: '/reports/', full: true },
  y1447: { path: '/reports/?period=1447', full: true },
  empty: { path: '/reports/?period=custom&from=2025-03-01&to=2025-04-08', full: true },
  'custom-data': { path: '/reports/?period=custom&from=2026-11-01&to=2026-12-15', full: true },
  export: { path: '/reports/', act: exportBtn },
  custom: { path: '/reports/', act: async (p, l) => p.getByRole('tab', { name: L(l, 'فترة مخصّصة', 'Custom period') }).click() },
  'no-access': { path: '/reports/?as=caseManager' },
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
        await page.waitForTimeout(500)
        if (shot.act) await shot.act(page, locale, width)
        await page.waitForTimeout(500)
        await page.screenshot({ path: `screenshots/reports-${name}-${locale}-${width}.png`, fullPage: Boolean(shot.full) })
      } catch (e) {
        failed.push(`${name} ${locale} ${width}: ${String(e).split('\n')[0]}`)
      }
      await page.close()
    }
  }
}
await browser.close()
console.log(failed.length ? `FAILED:\n${failed.join('\n')}` : 'screenshots/reports-* written')
