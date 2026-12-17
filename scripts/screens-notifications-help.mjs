// Wave 7 screenshots: Notifications (All post-choice, Needs action, Unread Empty, viewer) and Help (page, topic,
// search no results, article dialog, contact support dialog), in AR + EN at 1440 and 768, from the static build
// (`npm run serve:pages`). Every shot starts from a reseed.
// Usage: node scripts/screens-notifications-help.mjs [name…]   Output: screenshots/nh-<name>-<locale>-<width>.png
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const BASE = `http://localhost:${process.env.PORT ?? 3501}${process.env.NEXT_PUBLIC_BASE_PATH ?? '/nabdi-charity-nextjs'}`
const KEY = 'nabdi-charity:v1'
const only = process.argv.slice(2)
mkdirSync('screenshots', { recursive: true })

const L = (l, ar, en) => (l === 'ar' ? ar : en)
const go = (p, path) => p.goto(p.url().replace(/\/(ar|en)\/.*$/, (_, l) => `/${l}${path}`), { waitUntil: 'networkidle' })
const chooseRuya = async (p, l) => {
  await go(p, '/cases/CH-0321/?tab=offers')
  await p.getByRole('button', { name: L(l, 'اختر العرض', 'Choose offer'), exact: true }).first().click()
  await p.getByRole('dialog').getByRole('button', { name: L(l, 'اختر العرض', 'Choose offer'), exact: true }).click()
  await p.waitForURL(/tab=chosen/)
}
const posted = (path) => async (p, l) => (await chooseRuya(p, l), go(p, path))
const markAll = async (p, l, w) => {
  if (w === 1440) await p.getByRole('main').getByRole('button', { name: L(l, 'علّم الكل كمقروء', 'Mark all as read'), exact: true }).first().click()
  else await p.locator('[data-tour="page-primary"]:visible').first().click()
}

const SHOTS = {
  all: { path: '/notifications/', act: posted('/notifications/'), full: true },
  'all-pre': { path: '/notifications/', full: true },
  action: { path: '/notifications/?tab=action', act: posted('/notifications/?tab=action'), full: true },
  'read-toast': { path: '/notifications/', act: markAll },
  empty: { path: '/notifications/', act: async (p, l, w) => (await markAll(p, l, w), go(p, '/notifications/?tab=unread')) },
  viewer: { path: '/notifications/?as=viewer', full: true },
  help: { path: '/help/', full: true },
  topic: { path: '/help/', act: async (p, l) => p.getByRole('main').getByRole('button', { name: L(l, 'الحجز والدفعات', 'Hold and payments') }).click(), full: true },
  'no-results': { path: '/help/', act: async (p) => p.getByRole('main').getByRole('searchbox').fill('zzz') },
  article: { path: '/help/', act: async (p) => p.locator('[data-article="hold"]').click() },
  contact: { path: '/help/?support=1&topic=billing&case=CH-0309' },
  sent: {
    path: '/help/',
    act: async (p, l) => {
      await p.getByRole('main').getByRole('button', { name: L(l, 'أرسلوا رسالة', 'Send a message') }).click()
      const d = p.getByRole('dialog')
      await d.getByRole('combobox').first().click()
      await p.getByRole('option', { name: L(l, 'الدفعات والفواتير', 'Payments and invoices') }).click()
      await d.getByRole('textbox').fill(L(l, 'الفاتورة النهائية فيها دعامة ظهر 950 ر.س ما وافقنا عليها قبل. وش الخطوة الصح؟', 'The final invoice has a SAR 950 back brace we didn’t approve. What’s the right next step?'))
      await d.getByRole('button', { name: L(l, 'أرسل', 'Send'), exact: true }).click()
    },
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
        await page.waitForTimeout(500)
        await page.screenshot({ path: `screenshots/nh-${name}-${locale}-${width}.png`, fullPage: Boolean(shot.full) })
      } catch (e) {
        failed.push(`${name} ${locale} ${width}: ${String(e).split('\n')[0]}`)
      }
      await page.close()
    }
  }
}
await browser.close()
console.log(failed.length ? `FAILED:\n${failed.join('\n')}` : 'screenshots/nh-* written')
