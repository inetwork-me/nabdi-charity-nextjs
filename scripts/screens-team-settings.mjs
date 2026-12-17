// Wave 7 screenshots: Team & roles (Users · Roles · Committee · user pages: Amal, paused Reem, invited Khalid, yourself)
// and Settings (5 sections) + the dialogs (invite, change role, pause, committee rule, renew, change bank, OTP), in AR
// + EN at 1440 and 768, from the static build (`npm run serve:pages`). Every shot starts from a reseed.
// Usage: node scripts/screens-team-settings.mjs [name…]   Output: screenshots/team-<name>-<locale>-<width>.png
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const BASE = `http://localhost:${process.env.PORT ?? 3501}${process.env.NEXT_PUBLIC_BASE_PATH ?? '/nabdi-charity-nextjs'}`
const KEY = 'nabdi-charity:v1'
const only = process.argv.slice(2)
mkdirSync('screenshots', { recursive: true })

const L = (l, ar, en) => (l === 'ar' ? ar : en)
/** A page action: the full button at 1440; below 1024 the round primary or the ⋯ menu. */
const action = async (p, l, w, ar, en, { primary = false } = {}) => {
  const name = L(l, ar, en)
  if (w >= 1024) return p.getByRole('main').getByRole('button', { name, exact: true }).first().click()
  if (primary) return p.locator('[data-tour="page-primary"]:visible').first().click()
  await p.getByRole('button', { name: L(l, 'المزيد', 'More actions'), exact: true }).last().click()
  await p.getByRole('menuitem', { name }).click()
}
const button = (ar, en) => async (p, l) => p.getByRole('main').getByRole('button', { name: L(l, ar, en) }).first().click()

const SHOTS = {
  users: { path: '/team/', full: true },
  roles: { path: '/team/?tab=roles', full: true },
  committee: { path: '/team/?tab=committee', full: true },
  amal: { path: '/team/users/U-02/', full: true },
  reem: { path: '/team/users/U-07/', full: true },
  khalid: { path: '/team/users/U-08/', full: true },
  noura: { path: '/team/users/U-01/', full: true },
  invite: { path: '/team/', act: (p, l, w) => action(p, l, w, 'ادعُ مستخدم', 'Invite a user', { primary: true }) },
  role: { path: '/team/users/U-02/', act: (p, l, w) => action(p, l, w, 'غيّر الدور', 'Change role', { primary: true }) },
  pause: { path: '/team/users/U-02/', act: (p, l, w) => action(p, l, w, 'أوقف الحساب', 'Pause account') },
  rule: { path: '/team/?tab=committee', act: button('عدّل القاعدة', 'Edit rule') },
  'users-viewer': { path: '/team/?as=viewer', full: true },
  info: { path: '/settings/info/', full: true },
  documents: { path: '/settings/documents/', full: true },
  bank: { path: '/settings/bank/', full: true },
  policy: { path: '/settings/policy/', full: true },
  notifications: { path: '/settings/notifications/', full: true },
  'info-finance': { path: '/settings/info/?as=finance', full: true },
  renew: { path: '/settings/documents/', act: button('جدّد', 'Renew') },
  'change-bank': { path: '/settings/bank/', act: button('غيّر الحساب', 'Change account') },
  otp: {
    path: '/settings/bank/',
    act: async (p, l) => {
      await button('غيّر الحساب', 'Change account')(p, l)
      const d = p.getByRole('dialog')
      await d.getByRole('combobox').first().click()
      await p.getByRole('option').first().click()
      await d.locator('#settings-iban').fill('SA03 1000 0000 4821 9007 1135')
      await d.locator('input[type=file]').setInputFiles({ name: 'iban.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') })
      await d.getByRole('button', { name: L(l, 'أرسل الرمز', 'Send code') }).click()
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
        await page.screenshot({ path: `screenshots/team-${name}-${locale}-${width}.png`, fullPage: Boolean(shot.full) })
      } catch (e) {
        failed.push(`${name} ${locale} ${width}: ${String(e).split('\n')[0]}`)
      }
      await page.close()
    }
  }
}
await browser.close()
console.log(failed.length ? `FAILED:\n${failed.join('\n')}` : 'screenshots/team-* written')
