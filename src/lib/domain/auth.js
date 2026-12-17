// Auth simulation, browser only (brief §6g; Figma A 4:2). No server: every step writes the store.
//   Sign in: any identifier + a password of 8+ characters opens the seeded Wasl Health Charity. A shorter password is
//            the drawn "wrong password" state (20:8697): 3 more tries after the first miss, then a 15-minute lock (real minutes).
//   Register: 1 charity details → 2 four documents (PDF/photo ≤ 10 MB; «كمّل» needs 4 of 4) → 3 review & submit.
//            «احفظ وكمّل بعدين» keeps the draft. Submit → request CR-1448-0418, under review; the steps advance on
//            their own (~3 s, the page's timer) → approved. «ادخلوا البوابة» → Dashboard FIRST RUN with an empty charity.
//   Forgot password: email or mobile → 6-digit code (Input OTP; resend after 0:45) → new password (3 rules) → Sign in.
import { write, logEvent } from '@/lib/store/store'
import { SEED } from '@/data/seed'
import { DEMO_NOW } from '@/lib/clock'
import { addDays } from '@/lib/dates'

export const MAX_TRIES = 3
export const LOCK_MINUTES = 15
export const MIN_PASSWORD = 8
export const MAX_DOC_BYTES = 10 * 1024 * 1024
export const DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/heic', 'image/webp']
export const REG_DOCS = ['licence', 'vat', 'authLetter', 'authId']
export const REQUEST_ID = 'CR-1448-0418'
export const RESEND_SECONDS = 45
/** Register cities (ResponsiveSelect; keys → messages auth.register.details.cities). */
export const CITIES = ['riyadh', 'jeddah', 'makkah', 'madinah', 'dammam', 'qassim', 'abha', 'tabuk', 'hail', 'jazan']

/**
 * The register form starts with the values drawn in Figma (16:5086; all fictional demo data), so the demo flow is quick.
 * Bilingual values hold { ar, en }; the form shows the current locale's one and stores what the user types as-is.
 */
export const DEMO_DETAILS = {
  name: { ar: 'جمعية وصل الصحية الخيرية', en: 'Wasl Health Charity' },
  licence: '4410',
  licenceExpiry: '2028-02-08', // 12 Ramadan 1449 (Umm al-Qura); Figma's caption «2 Feb 2028» is 6 Ramadan, reported
  city: 'riyadh',
  vat: '300000000000003',
  fullName: { ar: 'نورة القحطاني', en: 'Noura Al-Qahtani' },
  jobTitle: { ar: 'مديرة الجمعية', en: 'Charity director' },
  mobile: '0551 234 876',
  email: 'noura@wasl.org.sa',
  nationalId: '1087654321',
  password: 'wasl2026pass',
  confirm: 'wasl2026pass',
}

/** Field checks for step 1 (no error look is drawn; messages auth.register.errors.*). → { field: errorKey } */
export function detailErrors(d) {
  const e = {}
  const text = (v) => (typeof v === 'object' && v ? Object.values(v).find(Boolean) : v)?.toString().trim()
  for (const k of ['name', 'licence', 'licenceExpiry', 'city', 'vat', 'fullName', 'jobTitle', 'mobile', 'email', 'nationalId', 'password', 'confirm'])
    if (!text(d[k])) e[k] = 'required'
  if (!e.vat && !/^3\d{13}3$/.test(text(d.vat))) e.vat = 'vat'
  if (!e.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(d.email))) e.email = 'email'
  if (!e.mobile && !/^05\d{8}$/.test(text(d.mobile).replace(/\s/g, ''))) e.mobile = 'mobile'
  if (!e.nationalId && !/^\d{10}$/.test(text(d.nationalId))) e.nationalId = 'nationalId'
  if (!e.password && !passwordOk(d.password)) e.password = 'password'
  if (!e.confirm && d.confirm !== d.password) e.confirm = 'confirm'
  return e
}

/** The last 3 digits of a mobile («آخره 876»), or null for an email. */
export const mobileEnd = (identifier) => {
  const v = String(identifier ?? '').trim()
  if (v.includes('@')) return null
  const digits = v.replace(/\D/g, '')
  return digits.length >= 3 ? digits.slice(-3) : null
}

const clone = (v) => JSON.parse(JSON.stringify(v))

const CITY_NAMES = {
  riyadh: ['الرياض', 'Riyadh'], jeddah: ['جدة', 'Jeddah'], makkah: ['مكة المكرمة', 'Makkah'], madinah: ['المدينة المنورة', 'Madinah'],
  dammam: ['الدمام', 'Dammam'], qassim: ['القصيم', 'Qassim'], abha: ['أبها', 'Abha'], tabuk: ['تبوك', 'Tabuk'], hail: ['حائل', 'Hail'], jazan: ['جازان', 'Jazan'],
}

/** «نورة القحطاني» → «نق»; "Noura Al-Qahtani" → "NQ" (first letter of the first and last word; Al- dropped). */
const initialsOf = (name) => {
  const one = (v) => {
    const w = String(v ?? '').trim().split(/\s+/).filter(Boolean)
    const first = w[0] ?? ''
    const last = (w.length > 1 ? w.at(-1) : '').replace(/^(ال|Al-)/i, '')
    return (first.slice(0, 1) + last.slice(0, 1)).toUpperCase()
  }
  return { ar: one(name.ar), en: one(name.en) }
}

/* ---------------- sign in ---------------- */

/** Is sign-in locked right now? → ms left (0 = not locked). `nowMs` = Date.now() (real minutes for the lock). */
export const lockLeft = (session, nowMs = Date.now()) => Math.max(0, (session.signIn?.lockedUntil ?? 0) - nowMs)

/**
 * Try to sign in. Returns { ok: true } | { ok: false, reason: 'wrong', triesLeft } | { ok: false, reason: 'locked', msLeft }.
 * A good sign-in opens the seeded charity (the fresh first-run charity is replaced by the seed, brief §6g).
 */
export function attemptSignIn({ identifier, password }, nowMs = Date.now()) {
  let result
  write((s) => {
    s.session.signIn ??= { failed: 0, lockedUntil: null }
    const left = lockLeft(s.session, nowMs)
    if (left > 0) {
      result = { ok: false, reason: 'locked', msLeft: left }
      return
    }
    if (!identifier?.trim() || String(password ?? '').length < MIN_PASSWORD) {
      // Old misses expire: a miss more than LOCK_MINUTES ago doesn't count towards the next lock.
      if (s.session.signIn.lastFailedAt && nowMs - s.session.signIn.lastFailedAt > LOCK_MINUTES * 60000) s.session.signIn.failed = 0
      s.session.signIn.failed += 1
      s.session.signIn.lastFailedAt = nowMs
      // Figma 20:8697: the first wrong password already reads «باقي لكم 3 محاولات» → 3 more tries, the 4th miss locks.
      const triesLeft = Math.max(0, MAX_TRIES + 1 - s.session.signIn.failed)
      if (triesLeft === 0) {
        s.session.signIn = { failed: 0, lockedUntil: nowMs + LOCK_MINUTES * 60000 }
        result = { ok: false, reason: 'locked', msLeft: LOCK_MINUTES * 60000 }
      } else result = { ok: false, reason: 'wrong', triesLeft }
      return
    }
    if (s.session.dataset !== 'seed') {
      s.data = clone(SEED.data)
      s.session.dataset = 'seed'
    }
    s.session.signIn = { failed: 0, lockedUntil: null }
    s.session.signedIn = true
    s.session.userId = SEED.session.userId
    s.session.firstRun = false
    logEvent(s, { type: 'signIn', identifier: identifier.trim() })
    result = { ok: true }
  })
  return result
}

/* ---------------- register ---------------- */

export const emptyRegistration = () => ({
  status: 'draft', // draft · submitted · returned · approved
  step: 1,
  details: clone(DEMO_DETAILS),
  documents: {}, // key → { name, size, type, uploadedAt }
  acceptedTerms: true, // drawn ticked on 16:5086 (Figma wins; reported as a question)
  requestId: null,
  submittedAt: null,
  returnedReason: null,
  savedAt: null,
})

export const registration = (s) => s.registration ?? emptyRegistration()

function draft(s) {
  s.registration ??= emptyRegistration()
  return s.registration
}

export const saveDetails = (details) => write((s) => void Object.assign(draft(s).details, details))
export const goToStep = (step) => write((s) => void (draft(s).step = step))

/** «احفظ وكمّل بعدين»: keep the draft (the store already persists; this stamps it for the saved alert). */
export function saveForLater(details) {
  write((s) => {
    const r = draft(s)
    if (details) Object.assign(r.details, details)
    r.savedAt = DEMO_NOW
    logEvent(s, { type: 'registrationSaved' })
  })
}

/** Check a picked file: null = fine, else 'type' | 'size' (Upload failed state 20:8909: over 10 MB). */
export function checkDoc(file) {
  if (!file) return 'type'
  if (file.size > MAX_DOC_BYTES) return 'size'
  if (file.type && !DOC_TYPES.includes(file.type)) return 'type'
  return null
}

export function uploadDoc(key, file) {
  const problem = checkDoc(file)
  if (problem) return { ok: false, reason: problem }
  write((s) => {
    draft(s).documents[key] = { name: file.name, size: file.size, type: file.type || null, uploadedAt: DEMO_NOW }
  })
  return { ok: true }
}

export const removeDoc = (key) => write((s) => void delete draft(s).documents[key])

export const docsDone = (r) => REG_DOCS.filter((k) => r.documents?.[k]).length

export const acceptTerms = (yes) => write((s) => void (draft(s).acceptedTerms = Boolean(yes)))

export function submitRegistration() {
  write((s) => {
    const r = draft(s)
    r.status = 'submitted'
    r.requestId = REQUEST_ID
    r.submittedAt = DEMO_NOW
    r.returnedReason = null
    logEvent(s, { type: 'registrationSubmitted', requestId: REQUEST_ID })
  })
}

/** Nabdi's review result (the under-review page timer calls approve; the returned state is reachable for the demo). */
export const approveRegistration = () => write((s) => void (draft(s).status = 'approved'))
export const returnRegistration = (reason) =>
  write((s) => {
    const r = draft(s)
    r.status = 'returned'
    r.returnedReason = reason ?? 'authLetterStamp'
    r.returnedAt = new Date(Date.parse(r.submittedAt ?? DEMO_NOW) + 3000).toISOString()
  })

/** «عدّلوا المستند» (Request returned): back to a draft on step 2 with the returned document taken out. */
export function reopenForFix() {
  write((s) => {
    const r = draft(s)
    if (r.returnedReason === 'authLetterStamp') delete r.documents.authLetter
    r.status = 'draft'
    r.step = 2
  })
}

/**
 * «ادخلوا البوابة»: sign in to a FRESH charity (first run, checklist 1 of 4): the charity from the registration
 * details, the contact as the only user (charity admin), no beneficiaries, cases or money yet.
 */
export function enterFreshPortal() {
  write((s) => {
    const r = draft(s)
    const seedCharity = SEED.data.charity
    const seedAdmin = SEED.data.users.find((u) => u.id === SEED.session.userId)
    const d = r.details ?? {}
    const both = (v) => (v && typeof v === 'object' ? { ar: v.ar || v.en, en: v.en || v.ar } : v ? { ar: v, en: v } : null)
    const cityName = (key) => ({ ar: CITY_NAMES[key]?.[0] ?? key, en: CITY_NAMES[key]?.[1] ?? key })
    s.data = {
      charity: {
        ...clone(seedCharity),
        ...(d.name ? { name: both(d.name) } : {}),
        ...(d.city ? { city: cityName(d.city) } : {}),
        ...(d.licence ? { licence: { no: d.licence, expires: d.licenceExpiry ?? seedCharity.licence.expires } } : {}),
        ...(d.vat ? { vatNo: d.vat } : {}),
        ...(d.email ? { email: d.email } : {}),
        accreditedOn: DEMO_NOW.slice(0, 10),
        status: 'approved',
        // Same shape as the seed's charity documents (Settings › Documents reads no / expires).
        documents: seedCharity.documents.map((doc) => ({
          ...clone(doc),
          ...(doc.key === 'licence' ? { no: d.licence ?? doc.no, expires: d.licenceExpiry ?? doc.expires } : {}),
          ...(doc.key === 'vat' ? { no: d.vat ?? doc.no } : {}),
          // Uploaded today: a fresh authorisation letter runs a year (no «جدّد» item right after approval).
          ...(doc.key === 'authLetter' ? { expires: addDays(DEMO_NOW.slice(0, 10), 365), review: null } : {}),
          file: r.documents?.[doc.key]?.name ?? null,
        })),
      },
      users: [
        {
          ...clone(seedAdmin),
          ...(d.fullName ? { name: both(d.fullName), initials: initialsOf(both(d.fullName)) } : {}),
          ...(d.jobTitle ? { title: both(d.jobTitle) } : {}),
          ...(d.email ? { email: d.email } : {}),
          ...(d.mobile ? { mobile: d.mobile } : {}),
          committee: false,
          lastSignIn: DEMO_NOW,
        },
      ],
      providers: clone(SEED.data.providers),
      beneficiaries: [],
      cases: [],
      offers: [],
      votes: [],
      transactions: [],
      invoices: [],
      notifications: [],
    }
    s.session = { ...s.session, signedIn: true, userId: seedAdmin.id, asRole: null, firstRun: true, dataset: 'fresh' }
    logEvent(s, { type: 'enteredPortal', requestId: r.requestId })
  })
}

/* ---------------- forgot password ---------------- */

export function requestReset(identifier) {
  write((s) => {
    s.session.reset = { identifier: identifier.trim(), codeSentAt: Date.now(), verified: false }
    logEvent(s, { type: 'resetCodeSent', channel: identifier.includes('@') ? 'email' : 'sms' })
  })
}

/** The demo accepts any 6 digits. */
export const isCodeShape = (code) => /^\d{6}$/.test(String(code ?? ''))

export function verifyResetCode(code) {
  if (!isCodeShape(code)) return false
  write((s) => {
    if (s.session.reset) s.session.reset.verified = true
  })
  return true
}

export const resendCode = () => write((s) => void (s.session.reset && (s.session.reset.codeSentAt = Date.now())))

/** Password rules drawn on «اختاروا كلمة مرور جديدة» (names; copy in messages). */
export const PASSWORD_RULES = {
  length: (p) => String(p).length >= MIN_PASSWORD,
  number: (p) => /[0-9٠-٩]/.test(p),
  letter: (p) => /[A-Za-z\u0621-\u064A]/.test(p),
}
export const passwordOk = (p) => Object.values(PASSWORD_RULES).every((rule) => rule(p ?? ''))

export function setNewPassword() {
  write((s) => {
    s.session.reset = null
    s.session.signIn = { failed: 0, lockedUntil: null }
    logEvent(s, { type: 'passwordChanged' })
  })
}
