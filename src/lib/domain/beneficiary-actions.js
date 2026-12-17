// Beneficiary store actions (Wave 6, WAVE6_BENEFICIARIES_MAP §4–§7). Every change goes through write(); each action
// refuses a user without the ability ({ ok: false, reason: 'role' }) so a role-blocked button can't be bypassed:
//   addBeneficiary · updateBeneficiary · archiveBeneficiary · restoreBeneficiary   → editBeneficiaries
//   sendToBeneficiaryDirect (profile «أرسل له», never app-only)                     → sendToBeneficiary
//   exportBeneficiaries (log only; the file is built client-side)                   → exportBeneficiaries
//   addBeneficiaryDocument                                                          → editBeneficiaries
import { getState, write, logEvent } from '@/lib/store/store'
import { DEMO_NOW, DEMO_TODAY } from '@/lib/clock'
import { userCan } from './offers'
import { scanFile } from './case-actions'
import {
  ARCHIVE_REASONS,
  BEN_CITIES,
  altContactText,
  beneficiaryErrors,
  currentCase,
  formatMobile,
  hijriAge,
  initialsOf,
  latinDigits,
  nextBeneficiaryId,
  normalizeMobile,
  parseAltContact,
  prefersFromKey,
  shortName,
} from './beneficiaries'

const find = (s, id) => s.data.beneficiaries.find((b) => b.id === id) ?? null
const bothLangs = (v) => ({ ar: v, en: v })

function place(form) {
  const c = BEN_CITIES.find((x) => x.key === form.city)
  const d = c?.districts.find((x) => x.key === form.district)
  return { city: c ? { ...c.name } : null, district: d ? { ...d.name } : null }
}

function social(form, prev, userId) {
  const household = String(form.household ?? '').trim() ? Number(latinDigits(form.household).trim()) : null
  const next = {
    monthlyIncome: form.income ?? null,
    household,
    insurance: form.insurance === 'has' ? true : form.insurance === 'none' ? false : null,
  }
  const empty = next.monthlyIncome == null && next.household == null && next.insurance == null
  if (empty && !prev) return undefined
  const changed = !prev || prev.monthlyIncome !== next.monthlyIncome || prev.household !== next.household || prev.insurance !== next.insurance
  return changed ? { ...next, assessedOn: DEMO_TODAY, assessedBy: userId } : prev
}

/** Fields of the form → record fields (the parts both Add and Edit write). */
function fromForm(form) {
  const alt = parseAltContact(form.alt)
  const mobile = normalizeMobile(form.mobile)
  return {
    nationalId: latinDigits(form.nationalId).replace(/\s/g, ''),
    dob: form.dob,
    sex: form.sex === 'm' ? 'm' : 'f',
    nationality: form.nationality === 'other' ? 'other' : 'saudi',
    mobile: mobile ? formatMobile(mobile) : null,
    prefers: prefersFromKey(form.prefers),
    altContact: alt ? { name: alt.name, mobile: alt.mobile } : null,
    ...place(form),
    address: String(form.address ?? '').trim().toUpperCase() || null,
  }
}

/** Add a beneficiary (Add page «احفظ المستفيد»). → { ok, id } | { ok: false, reason: 'role' | 'consent' | 'invalid', errors } */
export function addBeneficiary(form) {
  let out
  write((s) => {
    if (!userCan(s, 'editBeneficiaries')) return void (out = { ok: false, reason: 'role' })
    if (!form.consent) return void (out = { ok: false, reason: 'consent' })
    const errors = beneficiaryErrors(s, form)
    if (Object.keys(errors).length) return void (out = { ok: false, reason: 'invalid', errors })
    const id = nextBeneficiaryId(s)
    const full = String(form.fullName).trim().replace(/\s+/g, ' ')
    const short = shortName(full)
    const record = {
      id,
      name: bothLangs(short),
      fullName: bothLangs(full),
      initials: bothLangs(initialsOf(short)),
      ...fromForm(form),
      age: hijriAge(form.dob),
      social: social(form, null, s.session.userId),
      consent: { on: DEMO_TODAY, by: s.session.userId },
      addedOn: DEMO_TODAY,
      addedBy: s.session.userId,
      updatedOn: DEMO_TODAY,
    }
    if (!record.social) delete record.social
    s.data.beneficiaries.unshift(record)
    logEvent(s, { type: 'beneficiaryAdded', beneficiaryId: id })
    out = { ok: true, id }
  })
  return out
}

/** Save the Edit form. locale = the language it was typed in (the other language keeps its own spelling). */
export function updateBeneficiary(id, form, locale = 'ar') {
  let out
  write((s) => {
    const b = find(s, id)
    if (!b) return void (out = { ok: false, reason: 'notFound' })
    if (!userCan(s, 'editBeneficiaries')) return void (out = { ok: false, reason: 'role' })
    if (!form.consent) return void (out = { ok: false, reason: 'consent' })
    const errors = beneficiaryErrors(s, form, { editingId: id })
    if (Object.keys(errors).length) return void (out = { ok: false, reason: 'invalid', errors })
    const full = String(form.fullName).trim().replace(/\s+/g, ' ')
    const prevFull = b.fullName ?? b.name
    if (full !== prevFull?.[locale]) {
      const other = locale === 'ar' ? 'en' : 'ar'
      const same = prevFull?.ar === prevFull?.en
      const short = shortName(full)
      b.fullName = { ...prevFull, [locale]: full, ...(same ? { [other]: full } : {}) }
      b.name = { ...b.name, [locale]: short, ...(same ? { [other]: short } : {}) }
      b.initials = { ...b.initials, [locale]: initialsOf(short), ...(same ? { [other]: initialsOf(short) } : {}) }
    }
    const next = fromForm(form)
    // An alternative contact left as it was keeps its bilingual wording («زوجته نورة» / "His wife Noura").
    if (String(form.alt ?? '').trim() === altContactText(b.altContact, locale)) next.altContact = b.altContact ?? null
    // A drawn record that only had a masked mobile keeps it until a real number is typed.
    if (next.mobile) delete b.mobileMasked
    Object.assign(b, next)
    // A drawn record's `channels` (sms / whatsapp + app / email) would outlive the edit: the text channels now follow
    // `prefers`; the app / email entries stay (review #9: beneficiaryContacts reads them).
    if (Array.isArray(b.channels)) b.channels = [...next.prefers, ...b.channels.filter((k) => k !== 'sms' && k !== 'whatsapp')]
    const sv = social(form, b.social, s.session.userId)
    if (sv) b.social = sv
    // Other modules (case summary, publish) read `age`: keep it in step with the birth date.
    if (b.dob) b.age = hijriAge(b.dob)
    b.updatedOn = DEMO_TODAY
    logEvent(s, { type: 'beneficiaryEdited', beneficiaryId: id })
    out = { ok: true, id }
  })
  return out
}

/** «أرشف الملف»: keep the file and its cases; hidden from Publish a case; an open case carries on. */
export function archiveBeneficiary(id, { reason } = {}) {
  let out
  write((s) => {
    const b = find(s, id)
    if (!b) return void (out = { ok: false, reason: 'notFound' })
    if (!userCan(s, 'editBeneficiaries')) return void (out = { ok: false, reason: 'role' })
    if (b.archived) return void (out = { ok: false, reason: 'archived' })
    if (!ARCHIVE_REASONS.includes(reason)) return void (out = { ok: false, reason: 'noReason' })
    b.archived = { on: DEMO_TODAY, by: s.session.userId, reason }
    b.updatedOn = DEMO_TODAY
    logEvent(s, { type: 'beneficiaryArchived', beneficiaryId: id, reason })
    out = { ok: true }
  })
  return out
}

/** «رجّع الملف»: back on the list (and in Publish a case). */
export function restoreBeneficiary(id) {
  let out
  write((s) => {
    const b = find(s, id)
    if (!b) return void (out = { ok: false, reason: 'notFound' })
    if (!userCan(s, 'editBeneficiaries')) return void (out = { ok: false, reason: 'role' })
    if (!b.archived) return void (out = { ok: false, reason: 'notArchived' })
    delete b.archived
    b.updatedOn = DEMO_TODAY
    logEvent(s, { type: 'beneficiaryRestored', beneficiaryId: id })
    out = { ok: true }
  })
  return out
}

/**
 * Send from the profile (or the list ⋯): goes out about the beneficiary's CURRENT case (appointment / code).
 * Never app-only. Mocked: logged on the case and in the demo log.
 */
export function sendToBeneficiaryDirect(id, { item, channels = [] } = {}) {
  let out
  write((s) => {
    const b = find(s, id)
    if (!b) return void (out = { ok: false, reason: 'notFound' })
    if (!userCan(s, 'sendToBeneficiary')) return void (out = { ok: false, reason: 'role' })
    if (!channels.some((k) => k !== 'app')) return void (out = { ok: false, reason: 'appOnly' })
    const c = currentCase(s, b)
    if (!c) return void (out = { ok: false, reason: 'noCase' })
    c.log = [...(c.log ?? []), { type: 'sentToBeneficiary', at: DEMO_NOW, by: s.session.userId, item, channels }]
    logEvent(s, { type: 'beneficiarySend', caseId: c.id, beneficiaryId: id, item, channels, from: 'profile' })
    out = { ok: true, caseId: c.id }
  })
  return out
}

/** The list export (the file itself is built in the browser). */
export function exportBeneficiaries({ tab, count }) {
  if (!userCan(getState(), 'exportBeneficiaries')) return { ok: false, reason: 'role' }
  write((s) => void logEvent(s, { type: 'beneficiariesExported', tab, count }))
  return { ok: true }
}

/** Add a document to the file: internal (charity only) or shared (anonymised, with the current case). */
export function addBeneficiaryDocument(id, file, { visibility = 'internal' } = {}) {
  const scan = scanFile(file)
  if (!scan.ok) return scan
  let out
  write((s) => {
    const b = find(s, id)
    if (!b) return void (out = { ok: false, reason: 'notFound' })
    if (!userCan(s, 'editBeneficiaries')) return void (out = { ok: false, reason: 'role' })
    const shared = visibility === 'shared'
    const c = shared ? currentCase(s, b) : null
    b.documents = [
      ...(b.documents ?? []),
      { id: scan.record.id.replace(/^F-/, 'BD-'), name: bothLangs(file.name), kind: scan.record.kind, size: file.size, on: DEMO_TODAY, visibility: shared ? 'shared' : 'internal', caseId: c?.id ?? null },
    ]
    b.updatedOn = DEMO_TODAY
    logEvent(s, { type: 'beneficiaryDocAdded', beneficiaryId: id, visibility })
    out = { ok: true }
  })
  return out
}
