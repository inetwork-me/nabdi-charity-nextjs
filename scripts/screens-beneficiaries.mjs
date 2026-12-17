// Wave 6 screenshots: the Beneficiaries list (tabs, no results), the profile tabs (B-0128), Add + its errors state,
// Edit, and the Send / Archive dialogs, in AR + EN at 1440 and 768, from the static build (`npm run serve:pages`).
// Every shot starts from a reseed.
// Usage: node scripts/screens-beneficiaries.mjs [name…]   Output: screenshots/beneficiaries-<name>-<locale>-<width>.png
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

const SHOTS = {
  all: { path: '/beneficiaries/', full: true },
  active: { path: '/beneficiaries/?tab=active', full: true },
  archived: { path: '/beneficiaries/?tab=archived', full: true },
  'no-results': {
    path: '/beneficiaries/',
    act: (p, l) => p.locator(`input[placeholder="${L(l, 'دوّر بالاسم أو رقم الملف', 'Search by name or file number')}"]:visible`).first().fill('zzzz'),
  },
  details: { path: '/beneficiaries/B-0128/', full: true },
  cases: { path: '/beneficiaries/B-0128/?tab=cases', full: true },
  documents: { path: '/beneficiaries/B-0128/?tab=documents', full: true },
  add: { path: '/beneficiaries/new/', full: true },
  'add-errors': {
    path: '/beneficiaries/new/',
    act: async (p, l) => {
      await p.getByRole('checkbox').first().click()
      await p.getByRole('button', { name: L(l, 'احفظ المستفيد', 'Save beneficiary') }).click()
    },
    full: true,
  },
  edit: { path: '/beneficiaries/B-0128/edit/', full: true },
  'dialog-send': { path: '/beneficiaries/B-0128/', act: (p, l, w) => action(p, l, w, 'أرسل له', 'Send to him', { primary: true }) },
  'dialog-archive': {
    path: '/beneficiaries/B-0120/',
    act: async (p, l, w) => {
      await action(p, l, w, 'أرشف الملف', 'Archive file')
      await p.getByRole('alertdialog').getByRole('combobox').click()
      await p.getByRole('option').first().click()
    },
  },
  'archived-profile': { path: '/beneficiaries/B-0074/' },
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
        await page.screenshot({ path: `screenshots/beneficiaries-${name}-${locale}-${width}.png`, fullPage: Boolean(shot.full) })
      } catch (e) {
        failed.push(`${name} ${locale} ${width}: ${String(e).split('\n')[0]}`)
      }
      await page.close()
    }
  }
}
await browser.close()
console.log(failed.length ? `FAILED:\n${failed.join('\n')}` : 'screenshots/beneficiaries-* written')
