// Beneficiaries (Wave 6, docs/WAVE6_BENEFICIARIES_MAP.md). Pure helpers over the store document — no React here.
// Everything the list / profile shows is computed from the beneficiary record + the cases:
//   status    archived → 'archived' · a chosen case not completed → 'inTreatment' («في التنفيذ») · an open non-draft
//             case before the choice → 'active' («حالة نشطة») · otherwise 'none' («بدون حالة»)
//   age       Hijri age from `dob` (Umm al-Qura) when present, else the stored `age`
//   cases     live cases (state.data.cases) + `history` (older completed cases kept on the file)
import { BEN_CITIES, ARCHIVE_REASONS } from '@/data/seed/beneficiaries'
import { pick } from '@/lib/format'
import { toHijri } from '@/lib/dates'
import { DEMO_TODAY } from '@/lib/clock'

export { BEN_CITIES, ARCHIVE_REASONS }

export const OPEN_STATUSES = ['receiving', 'deciding', 'committee']
export const TREATMENT_STATUSES = ['awaitingDeposit', 'booked', 'invoice', 'dispute']
export const BEN_STATUSES = ['active', 'inTreatment', 'none', 'archived']
export const STATUS_TONE = { active: 'primary', inTreatment: 'info', none: 'secondary', archived: 'secondary' }
export const BEN_TABS = ['all', 'active', 'archived']
export const PAGE_SIZE = 10
export const PREFERS = ['whatsappSms', 'smsWhatsapp', 'sms', 'whatsapp']
export const NATIONALITIES = ['saudi', 'other']
const LRE = '‪'
const PDF = '‬'

export const isArchived = (b) => Boolean(b?.archived)
export const genderOf = (b) => (b?.sex === 'f' ? 'female' : 'male')

/* ---------------- people ---------------- */

/** Hijri age (whole years) on `today` from an ISO birth date. */
export function hijriAge(dobIso, today = DEMO_TODAY) {
  if (!dobIso) return null
  const b = toHijri(dobIso)
  const t = toHijri(today)
  let age = t.year - b.year
  if (t.month < b.month || (t.month === b.month && t.day < b.day)) age -= 1
  return age < 0 ? null : age
}
export const ageOf = (b, today = DEMO_TODAY) => (b?.dob ? hijriAge(b.dob, today) : (b?.age ?? null))

/** «1•••••••437» in an LTR embed (as drawn: first digit + 7 dots + last 3). '' without an ID. */
export function maskNationalId(id) {
  const d = String(id ?? '').replace(/\D/g, '')
  if (d.length < 4) return ''
  return `${LRE}${d[0]}•••••••${d.slice(-3)}${PDF}`
}

/** «عائشة محمد البقمي» → «عائشة البقمي» (first + last word). */
export function shortName(full) {
  const parts = String(full ?? '').trim().split(/\s+/).filter(Boolean)
  return parts.length > 2 ? `${parts[0]} ${parts.at(-1)}` : parts.join(' ')
}
export const firstName = (name) => String(name ?? '').trim().split(/\s+/)[0] ?? ''

/** Avatar initials: first letter of the first and the last word, skipping «ال» / "Al-" (as drawn: «هيلة العتيبي» → «هع»). */
export function initialsOf(name) {
  const parts = String(name ?? '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return ''
  const letter = (w) => w.replace(/^(ال|Al-|al-|El-)/, '').charAt(0) || w.charAt(0)
  const out = parts.length > 1 ? letter(parts[0]) + letter(parts.at(-1)) : letter(parts[0])
  return /[a-z]/i.test(out) ? out.toUpperCase() : out
}

/** City key of a record (records keep the bilingual name). */
export function cityKeyOf(b) {
  const name = pick(b?.city, 'en') || pick(b?.city, 'ar')
  return BEN_CITIES.find((c) => c.name.en === name || c.name.ar === name)?.key ?? null
}
export function districtKeyOf(b) {
  const c = BEN_CITIES.find((x) => x.key === cityKeyOf(b))
  const name = pick(b?.district, 'en') || pick(b?.district, 'ar')
  return c?.districts.find((x) => x.name.en === name || x.name.ar === name)?.key ?? null
}

/** prefers array ↔ the form's Preferred channel key. */
export function prefersKey(prefers) {
  const [a, b] = prefers ?? []
  if (a === 'whatsapp') return b === 'sms' ? 'whatsappSms' : 'whatsapp'
  if (a === 'sms') return b === 'whatsapp' ? 'smsWhatsapp' : 'sms'
  return null
}
export const prefersFromKey = (k) => ({ whatsappSms: ['whatsapp', 'sms'], smsWhatsapp: ['sms', 'whatsapp'], sms: ['sms'], whatsapp: ['whatsapp'] })[k] ?? []

/* ---------------- cases ---------------- */

export const casesOf = (state, id) => state.data.cases.filter((c) => c.beneficiaryId === id && c.status !== 'republished')

/** The case the beneficiary is in now: a chosen case first (in treatment), else an open one; lowest id first. */
export function currentCase(state, b) {
  const list = casesOf(state, b.id).sort((x, y) => x.id.localeCompare(y.id))
  return list.find((c) => TREATMENT_STATUSES.includes(c.status)) ?? list.find((c) => OPEN_STATUSES.includes(c.status)) ?? null
}

export function beneficiaryStatus(state, b) {
  if (isArchived(b)) return 'archived'
  const c = currentCase(state, b)
  if (!c) return 'none'
  return TREATMENT_STATUSES.includes(c.status) ? 'inTreatment' : 'active'
}

/** Completed cases: live (status completed) + history. [{ id, title, providerId, completedOn, total, live }] */
export function completedCases(state, b) {
  const live = casesOf(state, b.id)
    .filter((c) => c.status === 'completed')
    .map((c) => ({ id: c.id, title: c.title, providerId: c.providerId, completedOn: c.completedOn, total: c.total ?? null, live: true }))
  const old = (b.history ?? []).map((x) => ({ id: x.caseId, title: x.title, providerId: x.providerId, completedOn: x.completedOn, total: x.total ?? null, live: false }))
  return [...live, ...old]
}

/** Status phrase of a case (cell / meta): key in messages beneficiaries.caseState.* (+ date for booked / completed). */
export function caseState(c) {
  switch (c.status) {
    case 'receiving':
      return { key: 'sealed' }
    case 'deciding':
      return { key: 'waiting' }
    case 'committee':
      return { key: 'committee' }
    case 'awaitingDeposit':
      return { key: 'awaitingDeposit' }
    case 'booked':
      return c.appointment ? { key: 'booked', date: c.appointment.slice(0, 10) } : { key: 'awaitingDeposit' }
    case 'invoice':
      return { key: 'invoice' }
    case 'dispute':
      return { key: 'dispute' }
    case 'completed':
      return { key: 'completed', date: c.completedOn ?? null }
    case 'draft':
      return { key: 'draft' }
    case 'cancelled':
      return { key: 'cancelled' }
    case 'noOffers':
      return { key: 'noOffers' }
    default:
      return { key: 'other' }
  }
}

/**
 * The list's «الحالات» cell:
 *   { kind: 'current', caseId, state }  — the case they're in now («‏CH-0312 · محجوز 13 رجب»)
 *   { kind: 'completed', count }        — «حالة مكتملة» / «حالتين مكتملة»
 *   { kind: 'other', caseId, state }    — only a draft / cancelled / no-offers case («‏CH-0324 · مسودة»)
 *   { kind: 'none' }                    — «ما عنده حالات»
 */
export function casesCell(state, b) {
  const cur = currentCase(state, b)
  if (cur) return { kind: 'current', caseId: cur.id, state: caseState(cur) }
  const done = completedCases(state, b).length
  if (done) return { kind: 'completed', count: done }
  const other = casesOf(state, b.id).sort((x, y) => y.id.localeCompare(x.id))[0]
  if (other) return { kind: 'other', caseId: other.id, state: caseState(other) }
  return { kind: 'none' }
}

const hijriYear = (iso) => (iso ? toHijri(String(iso).slice(0, 10)).year : null)
const sameHijriMonth = (iso, today) => {
  if (!iso) return false
  const a = toHijri(String(iso).slice(0, 10))
  const t = toHijri(today)
  return a.year === t.year && a.month === t.month
}

/** The 4 stat cards (same on every tab). */
export function beneficiaryStats(state, today = DEMO_TODAY) {
  const list = state.data.beneficiaries
  const year = toHijri(today).year
  let active = 0
  let inTreatment = 0
  let archived = 0
  let completed = 0
  let fresh = 0
  for (const b of list) {
    const s = beneficiaryStatus(state, b)
    if (s === 'active') active += 1
    if (s === 'inTreatment') inTreatment += 1
    if (s === 'archived') archived += 1
    if (completedCases(state, b).some((c) => hijriYear(c.completedOn) === year)) completed += 1
    if (sameHijriMonth(b.addedOn, today)) fresh += 1
  }
  return {
    all: { value: list.length, newThisMonth: fresh },
    active: { value: active + inTreatment, awaiting: active, inTreatment },
    completed: { value: completed, year },
    archived: { value: archived },
  }
}

/* ---------------- list ---------------- */

const STATUS_RANK = { active: 0, inTreatment: 1, none: 2, archived: 3 }

export function inTab(state, b, tab) {
  const s = beneficiaryStatus(state, b)
  if (tab === 'active') return s === 'active' || s === 'inTreatment'
  if (tab === 'archived') return s === 'archived'
  return true
}

/** Search (name both languages, full name, B-number, national ID digits) + city + status. */
/** byNationalId: match national-ID digits too (only for users who can see the full ID: `editBeneficiaries`). */
export function filterBeneficiaries(state, list, { q = '', city = '', status = '', byNationalId = true } = {}) {
  const needle = q.trim().toLowerCase()
  const digits = needle.replace(/\D/g, '')
  return list.filter((b) => {
    if (city && cityKeyOf(b) !== city) return false
    if (status && beneficiaryStatus(state, b) !== status) return false
    if (!needle) return true
    const hay = [b.id, b.name?.ar, b.name?.en, b.fullName?.ar, b.fullName?.en].filter(Boolean).join(' ').toLowerCase()
    if (hay.includes(needle)) return true
    return byNationalId && digits.length >= 3 && String(b.nationalId ?? '').includes(digits)
  })
}

/** Order: active → in treatment (by case id) → no open case (latest update first) → archived (latest archive first). */
export function sortBeneficiaries(state, list) {
  const key = (b) => {
    const s = beneficiaryStatus(state, b)
    const cur = s === 'active' || s === 'inTreatment' ? currentCase(state, b)?.id : ''
    const date = s === 'archived' ? b.archived?.on : b.updatedOn
    return { rank: STATUS_RANK[s], cur: cur ?? '', date: date ?? '' }
  }
  return [...list]
    .map((b) => ({ b, k: key(b) }))
    .sort((x, y) => x.k.rank - y.k.rank || x.k.cur.localeCompare(y.k.cur) || y.k.date.localeCompare(x.k.date) || y.b.id.localeCompare(x.b.id))
    .map((x) => x.b)
}

/** The tab's rows after the filters, ordered. */
export function beneficiaryRows(state, tab, filters = {}) {
  const list = state.data.beneficiaries.filter((b) => inTab(state, b, tab))
  return sortBeneficiaries(state, filterBeneficiaries(state, list, filters))
}

/** Statuses a tab can show (for the status Select). */
export const tabStatuses = (tab) => (tab === 'active' ? ['active', 'inTreatment'] : tab === 'archived' ? ['archived'] : BEN_STATUSES)

/* ---------------- profile ---------------- */

/** Everything the profile tabs need (computed). */
export function profileView(state, b) {
  const status = beneficiaryStatus(state, b)
  const current = currentCase(state, b)
  const live = casesOf(state, b.id)
  const done = completedCases(state, b)
  const history = done.filter((c) => !c.live)
  const rows = [
    ...live.map((c) => ({ id: c.id, title: c.title, providerId: c.providerId ?? null, status: c.status, state: caseState(c), amount: c.total ?? c.budget ?? null, live: true, case: c })),
    ...history.map((c) => ({ id: c.id, title: c.title, providerId: c.providerId, status: 'completed', state: { key: 'completed', date: c.completedOn }, amount: c.total, live: false })),
  ].sort((x, y) => y.id.localeCompare(x.id))
  // Spent by the charity on them: chosen cases (in treatment or completed) at their agreed totals + the history.
  const spentCases = [...live.filter((c) => c.providerId && c.total != null && c.status !== 'cancelled'), ...history]
  const spent = spentCases.reduce((a, c) => a + (c.total ?? 0), 0)
  const starts = [
    ...live.map((c) => c.publishedAt?.slice(0, 10) ?? c.publishedOn ?? c.chosenOn ?? c.completedOn ?? c.updatedOn),
    ...history.map((c) => c.completedOn),
  ].filter(Boolean)
  const firstOn = starts.sort()[0] ?? null
  const spentFrom = spentCases
    .map((c) => (c.live === false ? c.completedOn : (c.publishedAt?.slice(0, 10) ?? c.publishedOn ?? c.chosenOn ?? c.completedOn)))
    .filter(Boolean)
    .sort()[0]
  return {
    status,
    current,
    rows,
    counts: {
      total: rows.length,
      inTreatment: rows.filter((r) => TREATMENT_STATUSES.includes(r.status)).length,
      active: rows.filter((r) => OPEN_STATUSES.includes(r.status)).length,
      completed: rows.filter((r) => r.status === 'completed').length,
    },
    spent,
    spentSinceYear: spentFrom ? hijriYear(spentFrom) : null,
    firstOn,
    age: ageOf(b),
  }
}

/* ---------------- ids + form ---------------- */

export function nextBeneficiaryId(state) {
  const max = Math.max(0, ...state.data.beneficiaries.map((b) => Number(/^B-(\d+)$/.exec(b.id)?.[1] ?? 0)))
  return `B-${String(max + 1).padStart(4, '0')}`
}

/** Latin digits only (Arabic-Indic converted). */
export const latinDigits = (v) => String(v ?? '').replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))

/** Mobile as typed («0553 718 044», «553718044», «+966 55…») → '05xxxxxxxx', or null when it isn't a Saudi mobile. */
export function normalizeMobile(v) {
  let d = latinDigits(v).replace(/\D/g, '')
  if (d.startsWith('966')) d = d.slice(3)
  if (d.startsWith('0')) d = d.slice(1)
  return /^5\d{8}$/.test(d) ? `0${d}` : null
}
/** '0553718044' → '0553 718 044' (as drawn). */
export const formatMobile = (m) => (m && /^05\d{8}$/.test(m) ? `${m.slice(0, 4)} ${m.slice(4, 7)} ${m.slice(7)}` : (m ?? ''))
/** Stored mobile → the Phone Input's national part «55 371 8044». */
export function phoneInputValue(m) {
  const n = normalizeMobile(m)
  if (!n) return ''
  const d = n.slice(1)
  return `${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}`
}

/** «زوجته نورة · 0551 330 902» ↔ { name, mobile }. */
export function parseAltContact(text) {
  const raw = String(text ?? '').trim()
  if (!raw) return null
  const m = /(\+?\d[\d\s]{7,}\d)/.exec(latinDigits(raw))
  const mobile = m ? normalizeMobile(m[1]) : null
  const name = (m ? latinDigits(raw).replace(m[1], '') : raw).replace(/[·,،\-–]+\s*$/, '').replace(/^\s*[·,،\-–]+/, '').trim()
  return { name: name || null, mobile: mobile ? formatMobile(mobile) : m ? m[1].trim() : null }
}
export const altContactText = (alt, locale) => (alt ? [pick(alt.name, locale), alt.mobile].filter(Boolean).join(' · ') : '')

/** An empty Add form. */
export function emptyBeneficiaryForm() {
  return {
    fullName: '',
    nationalId: '',
    dob: null,
    sex: 'f',
    nationality: 'saudi',
    mobile: '',
    prefers: 'sms',
    alt: '',
    city: 'riyadh',
    district: '',
    address: '',
    income: null,
    household: '',
    insurance: '',
    consent: false,
  }
}

/** A record → the Edit form (full values, unmasked). */
export function formFromBeneficiary(b, locale) {
  return {
    fullName: pick(b.fullName ?? b.name, locale),
    nationalId: b.nationalId ?? '',
    dob: b.dob ?? null,
    sex: b.sex ?? 'm',
    nationality: b.nationality === 'other' ? 'other' : 'saudi',
    mobile: phoneInputValue(b.mobile),
    prefers: prefersKey(b.prefers ?? b.channels) ?? 'sms',
    alt: altContactText(b.altContact, locale),
    city: cityKeyOf(b) ?? '',
    district: districtKeyOf(b) ?? '',
    address: b.address ?? '',
    income: b.social?.monthlyIncome ?? null,
    household: b.social?.household != null ? String(b.social.household) : '',
    insurance: b.social?.insurance == null ? '' : b.social.insurance ? 'has' : 'none',
    // The beneficiary agreed when the file was added: an edit keeps that consent.
    consent: true,
  }
}

/** Field errors { field: errorKey } — keys in messages beneficiaries.form.errors.* (field order = FORM_ORDER). */
export const FORM_ORDER = ['fullName', 'nationalId', 'dob', 'mobile', 'income', 'household']
export function beneficiaryErrors(state, form, { editingId = null } = {}) {
  const e = {}
  if (!String(form.fullName ?? '').trim()) e.fullName = 'nameRequired'
  const id = latinDigits(form.nationalId).replace(/\s/g, '')
  if (!/^[12]\d{9}$/.test(id)) e.nationalId = 'idFormat'
  else if (state.data.beneficiaries.some((b) => b.id !== editingId && String(b.nationalId ?? '') === id)) e.nationalId = 'idDuplicate'
  if (!form.dob) e.dob = 'dobRequired'
  else if (form.dob > DEMO_TODAY) e.dob = 'dobFuture'
  if (!String(form.mobile ?? '').trim()) e.mobile = 'mobileRequired'
  else if (!normalizeMobile(form.mobile)) e.mobile = 'mobileFormat'
  // The income box keeps what was typed (incomeText); a value that isn't a number («.») is flagged, never saved as NaN.
  if (form.income != null && !Number.isFinite(form.income)) e.income = 'income'
  else if (String(form.incomeText ?? '').trim() && form.income == null) e.income = 'income'
  if (String(form.household ?? '').trim() && !/^\d{1,2}$/.test(latinDigits(form.household).trim())) e.household = 'household'
  return e
}
