// Settings model (Wave 7, WAVE7_TEAM_SETTINGS_MAP §3.5–3.9, §10). Pure helpers over the store document: the charity
// info form, document status (valid · expiring ≤ 30 days · expired · under review), IBAN checks + masking, the bank
// change OTP rule, case policy options, and each user's notification preferences (defaults + own saved choice).
import { daysFromToday } from '@/lib/clock'
import { latinDigits, normalizeMobile } from './beneficiaries'
import { DEPOSIT_OPTIONS } from './cases'

export const SECTION_ICONS = { info: 'building-3', documents: 'document-text', bank: 'wallet-money', policy: 'setting-4', notifications: 'notification' }

/** Cities + districts for Charity info (text-only, fictional subset). */
export const INFO_CITIES = [
  {
    key: 'riyadh',
    name: { ar: 'الرياض', en: 'Riyadh' },
    districts: [
      { key: 'malqa', name: { ar: 'الملقا', en: 'Al-Malqa' } },
      { key: 'yasmin', name: { ar: 'الياسمين', en: 'Al-Yasmin' } },
      { key: 'narjis', name: { ar: 'النرجس', en: 'Al-Narjis' } },
      { key: 'olaya', name: { ar: 'العليا', en: 'Al-Olaya' } },
      { key: 'sulaimaniyah', name: { ar: 'السليمانية', en: 'Al-Sulaimaniyah' } },
    ],
  },
  {
    key: 'jeddah',
    name: { ar: 'جدة', en: 'Jeddah' },
    districts: [
      { key: 'rawdah', name: { ar: 'الروضة', en: 'Al-Rawdah' } },
      { key: 'salamah', name: { ar: 'السلامة', en: 'Al-Salamah' } },
    ],
  },
  {
    key: 'dammam',
    name: { ar: 'الدمام', en: 'Dammam' },
    districts: [
      { key: 'faisaliyah', name: { ar: 'الفيصلية', en: 'Al-Faisaliyah' } },
      { key: 'shati', name: { ar: 'الشاطئ', en: 'Al-Shati' } },
    ],
  },
]

const keyOf = (list, text) => list.find((x) => x.name.ar === text?.ar || x.name.en === text?.en)?.key ?? ''

/** Charity record → the Info form. */
export function charityInfoForm(charity) {
  const city = INFO_CITIES.find((c) => c.key === keyOf(INFO_CITIES, charity.city))
  return {
    name: charity.name?.ar ?? '',
    nameEn: charity.name?.en ?? '',
    licenceNo: charity.licence?.no ?? '',
    licenceExpires: charity.licence?.expires ?? '',
    city: city?.key ?? '',
    district: city ? keyOf(city.districts, charity.district) : '',
    vatNo: charity.vatNo ?? '',
    email: charity.email ?? '',
    phone: charity.phone ?? '',
    website: charity.website ?? '',
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Info form errors: keys of settings.json info.errors. */
export function charityInfoErrors(form) {
  const e = {}
  if (String(form.name ?? '').trim().length < 3) e.name = 'name'
  if (!/^\d{3,10}$/.test(latinDigits(form.licenceNo).trim())) e.licenceNo = 'licenceNo'
  if (!form.licenceExpires || daysFromToday(form.licenceExpires) <= 0) e.licenceExpires = 'licenceExpires'
  if (!form.city) e.city = 'city'
  if (!/^3\d{13}3$/.test(latinDigits(form.vatNo).replace(/\s/g, ''))) e.vatNo = 'vatNo'
  if (!EMAIL.test(String(form.email ?? '').trim())) e.email = 'email'
  const phone = latinDigits(form.phone).replace(/\D/g, '')
  if (!/^0\d{8,9}$/.test(phone)) e.phone = 'phone'
  if (!/^[^\s.]+(\.[^\s.]+)+$/.test(String(form.website ?? '').trim().replace(/^https?:\/\//, ''))) e.website = 'website'
  return e
}

/* ---------------- documents ---------------- */

export const EXPIRING_DAYS = 30

/** valid · expiring (≤ 30 days) · expired · review (a renewal Nabdi is checking). */
export function docStatus(doc) {
  if (doc.review) return 'review'
  if (!doc.expires) return 'valid'
  const days = daysFromToday(doc.expires)
  if (days < 0) return 'expired'
  if (days <= EXPIRING_DAYS) return 'expiring'
  return 'valid'
}

/** Documents with status + days left (authLetter first warning). */
export function documentsView(state) {
  return (state.data.charity.documents ?? []).map((d) => ({ ...d, status: docStatus(d), days: d.expires ? daysFromToday(d.expires) : null }))
}

/** The first document expiring soon (or expired) without a renewal under review → the page Alert. */
export const expiringDocument = (state) => documentsView(state).find((d) => d.status === 'expiring' || d.status === 'expired') ?? null

/* ---------------- bank ---------------- */

export const BANKS = [
  { key: 'snb', name: { ar: 'البنك الأهلي السعودي', en: 'Saudi National Bank' } },
  { key: 'rajhi', name: { ar: 'مصرف الراجحي', en: 'Al Rajhi Bank' } },
  { key: 'riyad', name: { ar: 'بنك الرياض', en: 'Riyad Bank' } },
  { key: 'sab', name: { ar: 'البنك السعودي الأول', en: 'Saudi Awwal Bank' } },
  { key: 'alinma', name: { ar: 'مصرف الإنماء', en: 'Alinma Bank' } },
  { key: 'albilad', name: { ar: 'بنك البلاد', en: 'Bank Albilad' } },
  { key: 'aljazira', name: { ar: 'بنك الجزيرة', en: 'Bank AlJazira' } },
  { key: 'anb', name: { ar: 'البنك العربي الوطني', en: 'Arab National Bank' } },
]

/** «sa03 1000 …» → 'SA0310000…' (Latin, no spaces). */
export const normalizeIban = (v) => latinDigits(v).replace(/[\s-]/g, '').toUpperCase()
/** Saudi IBAN: SA + 22 digits. */
export const validIban = (v) => /^SA\d{22}$/.test(normalizeIban(v))
/** 'SA0310000000482190071135' → 'SA03 1000 0000 4821 9007 1135'. */
export const formatIban = (v) => normalizeIban(v).replace(/(.{4})/g, '$1 ').trim()
/** 'SA03 1000 •••• •••• 1135' (as the bank card draws it). */
export function maskIban(v) {
  const n = normalizeIban(v)
  if (n.length < 12) return n
  return `${n.slice(0, 4)} ${n.slice(4, 8)} •••• •••• ${n.slice(-4)}`
}

/** The new IBAN is the verified account itself (full IBAN when stored, else its mask). */
export function sameIban(iban, bank) {
  if (!bank || !validIban(iban)) return false
  if (bank.iban) return normalizeIban(bank.iban) === normalizeIban(iban)
  return Boolean(bank.ibanMasked) && maskIban(iban) === bank.ibanMasked
}

/** Bank-change form errors (keys of settings.json bank.errors). current = the verified charity.bank («same» account). */
export function bankErrors(form, current = null) {
  const e = {}
  if (!BANKS.some((b) => b.key === form.bank)) e.bank = 'bank'
  if (!validIban(form.iban)) e.iban = 'iban'
  else if (sameIban(form.iban, current)) e.iban = 'same'
  if (String(form.accountName ?? '').trim().length < 3) e.accountName = 'accountName'
  if (!form.proof) e.proof = 'proof'
  return e
}

/** Demo OTP: any 6 digits except 000000 (the "wrong code" path). */
export const OTP_RESEND_SECONDS = 42
export const otpValid = (code) => /^\d{6}$/.test(latinDigits(code)) && latinDigits(code) !== '000000'

/** The admin's mobile ending for «‪05•• ••• 876‬». */
export const mobileOf = (u) => (u?.mobile ? normalizeMobile(u.mobile) : null)

/* ---------------- case policy ---------------- */

export { DEPOSIT_OPTIONS }
export const OFFER_WINDOWS = [3, 5, 7, 10, 14]

export function policyForm(charity) {
  const p = charity.policy ?? {}
  return {
    holdByDefault: p.holdByDefault ?? true,
    depositPct: p.depositPct ?? 30,
    offerWindowDays: p.offerWindowDays ?? 7,
    neutralSummary: p.neutralSummary ?? true,
  }
}

/* ---------------- notification preferences ---------------- */

export const NOTIFICATION_EVENTS = ['offersArrived', 'decisionNeeded', 'committeeVote', 'dateConfirmed', 'approvalWaiting', 'paymentMade', 'documentExpiring', 'monthlyStatement']
export const CHANNELS = ['portal', 'email', 'sms']
export const QUIET_HOURS = ['22-07', '23-06', 'off']

const FALLBACK = {
  events: Object.fromEntries(NOTIFICATION_EVENTS.map((k) => [k, { portal: true, email: true, sms: false }])),
  quietHours: '22-07',
}

/** A user's preferences: their saved choice, else the charity defaults (as drawn). */
export function notificationPrefsFor(state, userId) {
  const np = state.data.charity.notificationPrefs ?? {}
  const base = np.defaults ?? FALLBACK
  const own = np.byUser?.[userId]
  const src = own ?? base
  return {
    events: Object.fromEntries(NOTIFICATION_EVENTS.map((k) => [k, { ...(base.events?.[k] ?? FALLBACK.events[k]), ...(src.events?.[k] ?? {}) }])),
    quietHours: QUIET_HOURS.includes(src.quietHours) ? src.quietHours : base.quietHours ?? '22-07',
    saved: Boolean(own),
  }
}
