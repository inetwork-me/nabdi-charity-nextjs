// Wave 6 screenshots: the invoice / receipt detail `/payments/invoices/[id]` (C 2012:4275 / 2012:4737, EN 2013:8458 /
// 2013:9175) — the paid invoice as drawn, the awaiting-approval invoice, an invoice without items, a receipt, the ⋯ menu
// and the three toasts — in AR + EN at 1440 and 768, from the static build (`npm run serve:pages`).
// Usage: node scripts/screens-invoice.mjs [name…]   Output: screenshots/invoice-<name>-<locale>-<width>.png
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
const toast = (p) => p.locator('[data-sonner-toast]').first().waitFor()

const SHOTS = {
  paid: { path: '/payments/invoices/INV-RW-1448-0874/', full: true },
  awaiting: { path: '/payments/invoices/INV-RW-1448-0912/', full: true },
  'no-lines': { path: '/payments/invoices/INV-HR-1448-0157/', full: true },
  receipt: { path: '/payments/invoices/RC-NJ-1448-0233/', full: true },
  'receipt-derived': { path: '/payments/invoices/RC-RW-1448-0790/', full: true },
  more: { path: '/payments/invoices/INV-RW-1448-0874/', width: 768, act: (p, l) => p.getByRole('button', { name: L(l, 'المزيد', 'More actions'), exact: true }).last().click() },
  downloaded: { path: '/payments/invoices/INV-RW-1448-0874/', act: async (p, l, w) => (await action(p, l, w, 'نزّل الفاتورة', 'Download invoice', { primary: true }), toast(p)) },
  sent: { path: '/payments/invoices/INV-RW-1448-0874/', act: async (p, l, w) => (await action(p, l, w, 'أرسلها للمالية', 'Send to finance'), toast(p)) },
  print: { path: '/payments/invoices/INV-RW-1448-0874/', act: async (p, l, w) => (await action(p, l, w, 'اطبع', 'Print'), toast(p)) },
  'viewer': { path: '/payments/invoices/INV-RW-1448-0874/?as=viewer', width: 1440 },
  'not-found': { path: '/payments/invoices/INV-XX-0000/', width: 1440 },
}

const browser = await chromium.launch()
const failed = []
for (const width of [1440, 768]) {
  for (const locale of ['ar', 'en']) {
    for (const [name, shot] of Object.entries(SHOTS)) {
      if (only.length && !only.includes(name)) continue
      if (shot.width && shot.width !== width) continue
      const context = await browser.newContext({ viewport: { width, height: width === 1440 ? 900 : 1024 }, reducedMotion: 'reduce', acceptDownloads: true })
      const page = await context.newPage()
      try {
        await page.goto(`${BASE}/${locale}/?reset=1`, { waitUntil: 'networkidle' })
        await page.waitForFunction((k) => Boolean(localStorage.getItem(k)), KEY)
        await page.evaluate(() => sessionStorage.clear())
        await page.goto(`${BASE}/${locale}${shot.path}`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(400)
        if (shot.act) await shot.act(page, locale, width)
        await page.waitForTimeout(500)
        await page.screenshot({ path: `screenshots/invoice-${name}-${locale}-${width}.png`, fullPage: Boolean(shot.full) })
      } catch (e) {
        failed.push(`${name} ${locale} ${width}: ${String(e).split('\n')[0]}`)
      }
      await context.close()
    }
  }
}
await browser.close()
console.log(failed.length ? `FAILED:\n${failed.join('\n')}` : 'screenshots/invoice-* written')
