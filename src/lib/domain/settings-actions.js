// Settings store actions (Wave 7, WAVE7_TEAM_SETTINGS_MAP §5–§8). All writes go through write(), refuse the wrong role
// ({ ok: false, reason: 'role' }) and log an event (`by` = the acting user):
//   saveCharityInfo · changeLogo · renewDocument · confirmBankChange       → editCharity (admin)
//   savePolicy                                                             → casePolicy (admin; finance reads)
//   saveNotificationPrefs (the signed-in user's own)                       → everyone (ownNotificationPrefs)
// Bank change = two steps: checkBankChange (form valid → «أرسل الرمز») then confirmBankChange (OTP, any 6 digits but
// 000000) → the new account waits for Nabdi's review (bank.status 'review', bank.pending); refunds keep going to the
// verified one until then.
import { write, logEvent } from '@/lib/store/store'
import { DEMO_NOW } from '@/lib/clock'
import { userCan } from './offers'
import { latinDigits } from './beneficiaries'
import { DEPOSIT_OPTIONS } from './cases'
import {
  BANKS,
  CHANNELS,
  INFO_CITIES,
  NOTIFICATION_EVENTS,
  OFFER_WINDOWS,
  QUIET_HOURS,
  bankErrors,
  charityInfoErrors,
  formatIban,
  maskIban,
  normalizeIban,
  otpValid,
} from './settings'

/** «احفظ التغييرات» on Charity info → { ok } | { ok: false, reason: 'role' | 'invalid', errors } */
export function saveCharityInfo(form) {
  let out
  write((s) => {
    if (!userCan(s, 'editCharity')) return void (out = { ok: false, reason: 'role' })
    const errors = charityInfoErrors(form)
    if (Object.keys(errors).length) return void (out = { ok: false, reason: 'invalid', errors })
    const c = s.data.charity
    const city = INFO_CITIES.find((x) => x.key === form.city)
    const district = city?.districts.find((d) => d.key === form.district)
    const name = String(form.name).trim()
    c.name = { ar: name, en: c.name?.ar === name ? c.name.en : (String(form.nameEn ?? '').trim() || c.name?.en || name) }
    c.licence = { ...(c.licence ?? {}), no: latinDigits(form.licenceNo).trim(), expires: form.licenceExpires }
    const lic = c.documents?.find((d) => d.key === 'licence')
    if (lic) Object.assign(lic, { no: c.licence.no, expires: form.licenceExpires })
    c.city = city ? { ...city.name } : c.city
    c.district = district ? { ...district.name } : null
    c.vatNo = latinDigits(form.vatNo).replace(/\s/g, '')
    const vat = c.documents?.find((d) => d.key === 'vat')
    if (vat) vat.no = c.vatNo
    c.email = String(form.email).trim().toLowerCase()
    c.phone = latinDigits(form.phone).trim()
    c.website = String(form.website).trim().replace(/^https?:\/\//, '')
    logEvent(s, { type: 'charityInfoSaved', section: 'info' })
    out = { ok: true }
  })
  return out
}

/** «غيّر الشعار»: a square PNG ≤ 2 MB (meta only; the demo keeps no image bytes). */
export function changeLogo(file) {
  let out
  write((s) => {
    if (!userCan(s, 'editCharity')) return void (out = { ok: false, reason: 'role' })
    if (!file?.name) return void (out = { ok: false, reason: 'invalid' })
    s.data.charity.logo = { name: file.name, size: file.size ?? 0, on: DEMO_NOW }
    logEvent(s, { type: 'charityInfoSaved', section: 'logo' })
    out = { ok: true }
  })
  return out
}

/** «ارفع الخطاب»: the renewal waits for Nabdi (doc.review); the current one stays valid. */
export function renewDocument(key, { file, expires } = {}) {
  let out
  write((s) => {
    if (!userCan(s, 'editCharity')) return void (out = { ok: false, reason: 'role' })
    const doc = s.data.charity.documents?.find((d) => d.key === key)
    if (!doc) return void (out = { ok: false, reason: 'notFound' })
    if (!file?.name || !expires) return void (out = { ok: false, reason: 'invalid' })
    if (doc.expires && expires <= doc.expires) return void (out = { ok: false, reason: 'invalid', errors: { expires: 'expiresAfter' } })
    doc.review = { file: { name: file.name, size: file.size ?? 0, type: file.type ?? '' }, expires, sentAt: DEMO_NOW }
    logEvent(s, { type: 'documentRenewed', doc: key })
    out = { ok: true }
  })
  return out
}

/** Step 1 «أرسل الرمز»: validate the new account (no write but the log). → { ok } | { ok: false, reason, errors } */
export function checkBankChange(form) {
  let out
  write((s) => {
    if (!userCan(s, 'editCharity')) return void (out = { ok: false, reason: 'role' })
    const errors = bankErrors(form, s.data.charity.bank)
    if (Object.keys(errors).length) return void (out = { ok: false, reason: 'invalid', errors })
    logEvent(s, { type: 'bankCodeSent' })
    out = { ok: true }
  })
  return out
}

/** Step 2 «أكّد التغيير» → { ok } | { ok: false, reason: 'role' | 'invalid' | 'code' } */
export function confirmBankChange(form, code) {
  let out
  write((s) => {
    if (!userCan(s, 'editCharity')) return void (out = { ok: false, reason: 'role' })
    const errors = bankErrors(form, s.data.charity.bank)
    if (Object.keys(errors).length) return void (out = { ok: false, reason: 'invalid', errors })
    if (!otpValid(code)) return void (out = { ok: false, reason: 'code' })
    const bank = BANKS.find((b) => b.key === form.bank)
    const name = String(form.accountName).trim()
    s.data.charity.bank = {
      ...s.data.charity.bank,
      status: 'review',
      pending: {
        name: { ...bank.name },
        iban: formatIban(form.iban),
        ibanMasked: maskIban(form.iban),
        accountName: { ar: name, en: name },
        proof: form.proof ? { name: form.proof.name, size: form.proof.size ?? 0 } : null,
        sentAt: DEMO_NOW,
      },
    }
    logEvent(s, { type: 'bankChangeRequested', iban: maskIban(normalizeIban(form.iban)) })
    out = { ok: true }
  })
  return out
}

/** «احفظ التغييرات» on Case policy. Extras cap (5%, Nabdi) and anonymisation (always on) can't change. */
export function savePolicy(form) {
  let out
  write((s) => {
    if (!userCan(s, 'casePolicy')) return void (out = { ok: false, reason: 'role' })
    if (!DEPOSIT_OPTIONS.includes(Number(form.depositPct)) || !OFFER_WINDOWS.includes(Number(form.offerWindowDays))) return void (out = { ok: false, reason: 'invalid' })
    const p = s.data.charity.policy ?? {}
    s.data.charity.policy = {
      ...p,
      holdByDefault: Boolean(form.holdByDefault),
      depositPct: Number(form.depositPct),
      offerWindowDays: Number(form.offerWindowDays),
      neutralSummary: Boolean(form.neutralSummary),
      extrasCapPct: p.extrasCapPct ?? 5,
      anonymisation: true,
    }
    logEvent(s, { type: 'policySaved', section: 'policy' })
    out = { ok: true }
  })
  return out
}

/** «احفظ التغييرات» on Notifications: the signed-in user's own channels per event + SMS quiet hours. */
export function saveNotificationPrefs({ events, quietHours }) {
  let out
  write((s) => {
    // Everyone sets their own (roles.js lists the 4 base roles; a committee-only member has none, so: any signed-in user).
    if (!s.data.users.some((u) => u.id === s.session.userId)) return void (out = { ok: false, reason: 'role' })
    if (!QUIET_HOURS.includes(quietHours)) return void (out = { ok: false, reason: 'invalid' })
    const clean = Object.fromEntries(NOTIFICATION_EVENTS.map((k) => [k, Object.fromEntries(CHANNELS.map((c) => [c, Boolean(events?.[k]?.[c])]))]))
    const np = s.data.charity.notificationPrefs ?? (s.data.charity.notificationPrefs = { defaults: null, byUser: {} })
    np.byUser = { ...(np.byUser ?? {}), [s.session.userId]: { events: clean, quietHours, savedAt: DEMO_NOW } }
    logEvent(s, { type: 'notificationPrefsSaved' })
    out = { ok: true }
  })
  return out
}
