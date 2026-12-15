// Wave 2 screenshots: every auth screen / state / overlay in AR + EN at 1440 and 768, from the static build
// (`npm run serve:pages`). The store is set up per shot through localStorage, like a user who got there.
// Usage: node scripts/screens-auth.mjs [name…]   Output: screenshots/auth-<name>-<locale>-<width>.png
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const BASE = `http://localhost:${process.env.PORT ?? 3501}${process.env.NEXT_PUBLIC_BASE_PATH ?? '/nabdi-charity-nextjs'}`
const KEY = 'nabdi-charity:v1'
const only = process.argv.slice(2)
mkdirSync('screenshots', { recursive: true })

const doc = (name, size, type = 'application/pdf') => ({ name, size, type, uploadedAt: '2026-12-15T16:30:00+03:00' })
const DOCS4 = { licence: doc('licence.pdf', 1258291), vat: doc('vat.pdf', 655360), authLetter: doc('authorisation-letter.pdf', 317440), authId: doc('id.jpg', 839680, 'image/jpeg') }
const DOCS3 = { licence: DOCS4.licence, vat: DOCS4.vat, authId: DOCS4.authId }

// The drawn demo values (lib/domain/auth.js DEMO_DETAILS).
const DETAILS = {
  name: { ar: 'جمعية وصل الصحية الخيرية', en: 'Wasl Health Charity' }, licence: '4410', licenceExpiry: '2028-02-08', city: 'riyadh',
  vat: '300000000000003', fullName: { ar: 'نورة القحطاني', en: 'Noura Al-Qahtani' }, jobTitle: { ar: 'مديرة الجمعية', en: 'Charity director' },
  mobile: '0551 234 876', email: 'noura@wasl.org.sa', nationalId: '1087654321', password: 'wasl2026pass', confirm: 'wasl2026pass',
}

/** Patch the stored state (after a reseed) before the shot. */
const reg = (patch) => (s) => {
  s.session.signedIn = false
  s.registration = { ...(s.registration ?? {}), status: 'draft', step: 1, details: DETAILS, acceptedTerms: true, requestId: null, submittedAt: null, returnedReason: null, savedAt: null, documents: {}, ...patch }
}
const out = (s) => void (s.session.signedIn = false)

// name → { path, setup(state), act(page, locale) }
const SHOTS = {
  'sign-in': { path: '/sign-in/', setup: out },
  'sign-in-error': {
    path: '/sign-in/',
    setup: out,
    act: async (p, l) => {
      await p.getByLabel(l === 'ar' ? 'كلمة المرور' : 'Password', { exact: true }).fill('123')
      await p.locator('form button[type="submit"]').click()
      await p.locator('[data-slot="alert"]').waitFor()
    },
  },
  'register-1': { path: '/register/?step=1', setup: reg({}), full: true },
  'register-2-empty': { path: '/register/?step=2', setup: reg({ step: 2 }), full: true },
  'register-2': { path: '/register/?step=2', setup: reg({ step: 2, documents: DOCS3 }), full: true },
  'register-2-failed': {
    path: '/register/?step=2',
    setup: reg({ step: 2, documents: DOCS3 }),
    full: true,
    act: async (p) => {
      await p.locator('[data-slot="doc-row"][data-state="missing"]').getByRole('button').click()
      const d = p.getByRole('dialog')
      await d.locator('input[type="file"]').setInputFiles({ name: 'big.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(11 * 1024 * 1024, 1) })
      await d.getByRole('button', { name: /^(ارفع|Upload)$/ }).click()
      await d.waitFor({ state: 'hidden' })
    },
  },
  'register-2-complete': { path: '/register/?step=2', setup: reg({ step: 2, documents: DOCS4 }), full: true },
  'register-3': { path: '/register/?step=3', setup: reg({ step: 3, documents: DOCS4 }), full: true },
  'upload-dialog': {
    path: '/register/?step=2',
    setup: reg({ step: 2, documents: DOCS3 }),
    act: async (p) => {
      await p.locator('[data-slot="doc-row"][data-state="missing"]').getByRole('button').click()
      await p.getByRole('dialog').locator('input[type="file"]').setInputFiles({ name: 'authorisation-letter.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(317440, 1) })
    },
  },
  terms: { path: '/register/?step=1', setup: reg({}), act: async (p, l) => p.getByRole('button', { name: l === 'ar' ? 'اقرأ الشروط' : 'Read the terms' }).click() },
  saved: { path: '/register/?step=1', setup: reg({}), act: async (p, l) => p.getByRole('button', { name: l === 'ar' ? 'احفظ وكمّل بعدين' : 'Save and continue later' }).click() },
  'status-review': { path: '/register/status/', setup: reg({ status: 'submitted', step: 3, documents: DOCS4, requestId: 'CR-1448-0418', submittedAt: '2026-12-15T16:30:00+03:00' }), full: true },
  'status-approved': { path: '/register/status/', setup: reg({ status: 'approved', step: 3, documents: DOCS4, requestId: 'CR-1448-0418', submittedAt: '2026-12-15T16:30:00+03:00' }), full: true },
  'status-returned': {
    path: '/register/status/',
    setup: reg({ status: 'returned', step: 3, documents: DOCS4, requestId: 'CR-1448-0418', submittedAt: '2026-12-15T16:30:00+03:00', returnedReason: 'authLetterStamp', returnedAt: '2026-12-15T14:15:00+03:00' }),
    full: true,
  },
  forgot: { path: '/forgot-password/', setup: out },
  verify: { path: '/forgot-password/?step=verify', setup: (s) => { out(s); s.session.reset = { identifier: '0551 234 876', codeSentAt: Date.now(), verified: false } } },
  'new-password': {
    path: '/forgot-password/?step=new',
    setup: (s) => { out(s); s.session.reset = { identifier: '0551 234 876', codeSentAt: Date.now(), verified: true } },
    act: async (p) => {
      const inputs = p.locator('input[type="password"]')
      await inputs.nth(0).fill('wasl2026pass')
      await inputs.nth(1).fill('wasl2026pass')
    },
  },
}

const browser = await chromium.launch()
for (const width of [1440, 768]) {
  for (const locale of ['ar', 'en']) {
    for (const [name, shot] of Object.entries(SHOTS)) {
      if (only.length && !only.includes(name)) continue
      const page = await browser.newPage({ viewport: { width, height: width === 1440 ? 900 : 1024 }, reducedMotion: 'reduce' })
      await page.goto(`${BASE}/${locale}/?reset=1`, { waitUntil: 'networkidle' })
      await page.waitForFunction((k) => Boolean(localStorage.getItem(k)), KEY)
      const state = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY)
      shot.setup(state)
      await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(state)])
      await page.goto(`${BASE}/${locale}${shot.path}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(400)
      if (shot.act) await shot.act(page, locale)
      await page.waitForTimeout(300)
      await page.screenshot({ path: `screenshots/auth-${name}-${locale}-${width}.png`, fullPage: Boolean(shot.full) })
      await page.close()
    }
  }
}
await browser.close()
console.log('screenshots/auth-* written')
