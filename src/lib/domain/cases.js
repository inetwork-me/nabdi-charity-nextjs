import { SPECIALTIES } from '@/data/seed/cases'
import { daysBetween } from '@/lib/format'
import { addDays } from '@/lib/dates'
import { DEMO_TODAY } from '@/lib/clock'
import { holdTotals } from './money-state'
import { COMMITTEE_THRESHOLD } from './money'

// Case status → My cases tab (brief §5c ?tab=active|in-progress|completed|drafts).
export const CASE_TAB = {
  receiving: 'active',
  deciding: 'active',
  committee: 'active',
  awaitingDeposit: 'in-progress',
  booked: 'in-progress',
  invoice: 'in-progress',
  dispute: 'in-progress',
  completed: 'completed',
  draft: 'drafts',
  cancelled: 'drafts',
  noOffers: 'drafts',
}

export const caseTab = (c) => CASE_TAB[c.status] ?? null
export const casesInTab = (cases, tab) => cases.filter((c) => caseTab(c) === tab)

/** Cases whose offers wait for the charity's decision (Pending offers): opened offers or with the committee. */
export const NEEDS_DECISION = ['deciding', 'committee']
export const needsDecision = (c) => NEEDS_DECISION.includes(c.status)

/* ---------------- Wave 3: list, badges, stats, detail (pure; docs/WAVE3_CASES_MAP.md) ---------------- */

export { SPECIALTIES }
export const CASE_CITIES = ['riyadh', 'jeddah', 'makkah', 'madinah', 'dammam', 'qassim', 'abha', 'tabuk', 'hail', 'jazan']
export const PRIORITIES = ['normal', 'urgent']
export const PAYMENT_METHODS = ['bankNabdi']
export const DEPOSIT_OPTIONS = [20, 30, 40, 50]
export const EXTEND_REASONS = ['moreOffers', 'beneficiaryAsked', 'moreTime']
export const EXTEND_MAX_DAYS = 14 // «تقدرون تمدّدون لين 14 يوم», counted from the current deadline (B 2011:7072: 10 → 15 Rajab)
export const DEFAULT_OFFER_WINDOW = 7 // charity policy offerWindowDays

export const offersOf = (state, caseId) => state.data.offers.filter((o) => o.caseId === caseId)

/** Status badge: { key, tone, count } → messages cases.status.<key> ({count}), Badge variant `tone`, soft. */
export function caseBadge(state, c) {
  const offers = offersOf(state, c.id)
  switch (c.status) {
    case 'receiving': {
      const n = offers.filter((o) => o.status === 'sealed').length
      return n ? { key: 'sealed', tone: 'info', count: n } : { key: 'awaitingOffers', tone: 'info', count: 0 }
    }
    case 'deciding':
      return { key: 'waiting', tone: 'warning', count: offers.filter((o) => o.status === 'open').length }
    case 'committee':
      return { key: 'committee', tone: 'primary' }
    case 'awaitingDeposit':
      return { key: 'awaitingDate', tone: 'info' }
    case 'booked':
      return { key: 'booked', tone: 'info' }
    case 'invoice':
      return { key: 'awaitingConfirmation', tone: 'warning' }
    case 'dispute':
      return { key: 'dispute', tone: 'destructive' }
    case 'completed':
      return { key: 'completed', tone: 'success' }
    case 'draft':
      return { key: 'draft', tone: 'secondary' }
    case 'cancelled':
      return { key: 'cancelled', tone: 'destructive' }
    case 'noOffers':
      return { key: 'noOffers', tone: 'warning' }
    default:
      return { key: c.status, tone: 'secondary' }
  }
}

/** Per-tab columns (B 2008:3172 …): who = beneficiary | provider; date; amount (halalas or null). */
export function caseRow(state, c, tab = caseTab(c)) {
  const provider = c.providerId ? state.data.providers.find((p) => p.id === c.providerId) : null
  const beneficiary = state.data.beneficiaries.find((b) => b.id === c.beneficiaryId) ?? null
  const byTab = {
    active: { who: 'beneficiary', date: c.deadline, amount: c.budget ?? null },
    'in-progress': { who: 'provider', date: c.appointment?.slice(0, 10) ?? c.dates?.surgery ?? c.dates?.treatment ?? null, amount: c.total ?? null },
    completed: { who: 'provider', date: c.completedOn ?? null, amount: c.total ?? null },
    drafts: { who: 'beneficiary', date: c.updatedOn ?? null, amount: c.budget ?? null },
  }[tab] ?? { who: 'beneficiary', date: null, amount: null }
  // Meta line: Active / Drafts = specialty · city (cancelled → the reason); In progress / Completed = specialty · beneficiary.
  const meta = tab === 'in-progress' || tab === 'completed' ? 'beneficiary' : c.status === 'cancelled' && c.cancelReason ? 'reason' : 'city'
  return { ...byTab, whoRecord: byTab.who === 'provider' ? provider : beneficiary, beneficiary, provider, meta, badge: caseBadge(state, c) }
}

/** The 4 stat cards (same on every tab), all from the store. */
export function caseStats(state) {
  const cases = state.data.cases
  const active = casesInTab(cases, 'active')
  const deciding = cases.filter(needsDecision)
  const toDecide = deciding.map((c) => offersOf(state, c.id).filter((o) => o.status === 'open').length)
  const inProgress = casesInTab(cases, 'in-progress')
  const lastPublished = active.map((c) => c.publishedAt).filter(Boolean).sort().at(-1) ?? null
  const hold = holdTotals(state)
  return {
    active: { value: active.length, lastPublished },
    toDecide: { value: toDecide.reduce((a, b) => a + b, 0), cases: toDecide.filter(Boolean).length },
    inProgress: { value: inProgress.length, awaiting: inProgress.filter((c) => c.status === 'invoice').length },
    held: { value: hold.held, cases: hold.cases },
  }
}

/** Search (case id / title / procedure, both languages) + specialty + status-badge filters. */
export function filterCases(state, cases, { q = '', specialty = '', status = '' } = {}) {
  const needle = q.trim().toLowerCase()
  return cases.filter((c) => {
    if (specialty && c.specialty !== specialty) return false
    if (status && caseBadge(state, c).key !== status) return false
    if (!needle) return true
    const hay = [c.id, c.title?.ar, c.title?.en, c.procedure?.ar, c.procedure?.en].filter(Boolean).join(' ').toLowerCase()
    return hay.includes(needle)
  })
}

/** Sealed-offers countdown (Summary banner): elapsed share of published → deadline, days left. */
export function sealedProgress(c, today = DEMO_TODAY) {
  const start = (c.publishedAt ?? today).slice(0, 10)
  const total = Math.max(1, daysBetween(start, c.deadline))
  const done = Math.min(total, Math.max(0, daysBetween(start, today)))
  return { percent: Math.round((done / total) * 100), daysLeft: Math.max(0, daysBetween(today, c.deadline)) }
}

/** Case log, newest first: the stored events, or (older seed cases) the publish event derived from the case. */
export function caseLog(c) {
  const events = c.log?.length ? c.log : c.publishedAt ? [{ type: 'published', at: c.publishedAt, by: c.publishedBy ?? null }] : []
  return [...events].sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
}

/** Case stages (Summary side card) for a case still collecting offers. */
export function caseStages(state, c) {
  const sealed = offersOf(state, c.id).filter((o) => o.status === 'sealed').length
  return [
    { key: 'published', state: 'done', date: c.publishedAt?.slice(0, 10) ?? null },
    { key: 'collecting', state: c.status === 'receiving' ? 'current' : 'done', count: sealed },
    { key: 'open', state: c.status === 'receiving' ? 'future' : 'done', date: c.deadline },
    { key: 'choose', state: c.status === 'deciding' || c.status === 'committee' ? 'current' : 'future' },
    { key: 'payment', state: 'future' },
  ]
}

/* ---------------- publish form ---------------- */

export const emptyCaseForm = (state, today = DEMO_TODAY) => ({
  beneficiaryId: '',
  specialty: '',
  city: 'riyadh',
  procedure: '',
  description: '',
  priority: 'normal',
  deadline: addDays(today, state?.data.charity.policy?.offerWindowDays ?? DEFAULT_OFFER_WINDOW),
  budget: null, // halalas
  files: [], // { id, name, kind, pages?, size, shared: true, anonymised }
  age: '',
  sex: '',
  diagnosis: '',
  chronic: '',
  reportDeclared: true, // drawn checked (B 2009:6185)
  hold: state?.data.charity.policy?.holdByDefault ?? true,
  depositPct: state?.data.charity.policy?.depositPct ?? 30,
  paymentMethod: 'bankNabdi',
  committee: false,
  consent: true, // drawn checked (B 2009:6709)
})

/** A stored case (edit / draft / copy) → form values in the current locale. */
export function caseToForm(state, c, locale, { copy = false } = {}) {
  const text = (v) => (v == null ? '' : typeof v === 'string' ? v : (v[locale] ?? v.ar ?? ''))
  const b = state.data.beneficiaries.find((x) => x.id === c.beneficiaryId)
  return {
    ...emptyCaseForm(state),
    beneficiaryId: c.beneficiaryId ?? '',
    specialty: c.specialty ?? '',
    city: c.city ?? 'riyadh',
    procedure: text(c.procedure ?? c.title),
    description: text(c.description),
    priority: c.priority ?? 'normal',
    deadline: copy ? emptyCaseForm(state).deadline : (c.deadline ?? emptyCaseForm(state).deadline),
    budget: c.budget ?? null,
    files: copy ? [] : (c.files ?? []).filter((f) => f.shared),
    age: c.medical?.age ?? b?.age ?? '',
    sex: c.medical?.sex ?? b?.sex ?? '',
    diagnosis: text(c.medical?.diagnosis),
    chronic: text(c.medical?.chronic),
    hold: c.hold ?? true,
    depositPct: c.depositPct ?? emptyCaseForm(state).depositPct,
    paymentMethod: c.paymentMethod ?? 'bankNabdi',
    committee: Boolean(c.committeeRequested),
  }
}

/** Step 1 checks (B 2009:11219 draws procedure + deadline). → { field: errorKey } (messages cases.errors.*). */
export function caseDetailErrors(f, today = DEMO_TODAY) {
  const e = {}
  if (!f.beneficiaryId) e.beneficiaryId = 'beneficiary'
  if (!f.specialty) e.specialty = 'specialty'
  if (!f.city) e.city = 'city'
  if (!String(f.procedure ?? '').trim()) e.procedure = 'procedure'
  if (!f.deadline) e.deadline = 'deadline'
  else if (f.deadline <= today) e.deadline = 'deadlinePast'
  if (f.budget != null && f.budget < 0) e.budget = 'budget'
  return e
}

/** Step 2 checks: at least one file, every file anonymised; age + sex + diagnosis; the declaration. */
export function caseReportErrors(f) {
  const e = {}
  if (!f.files?.length) e.files = 'files'
  else if (f.files.some((x) => !x.anonymised)) e.files = 'filesNotChecked'
  if (!(Number(f.age) > 0)) e.age = 'age'
  if (!f.sex) e.sex = 'sex'
  if (!String(f.diagnosis ?? '').trim()) e.diagnosis = 'diagnosis'
  if (!f.reportDeclared) e.reportDeclared = 'declaration'
  return e
}

/** The committee rule: required above the threshold (50,000 SAR), optional below (brief §6c). */
/** Over the charity's committee threshold (Settings › Committee rule; default 50,000)? */
export const committeeRequired = (budget, threshold = COMMITTEE_THRESHOLD) => budget != null && budget > (threshold ?? COMMITTEE_THRESHOLD)

/** Latest allowed new deadline when extending (EXTEND_MAX_DAYS after the current one). */
export const extendLimit = (c) => addDays(c.deadline, EXTEND_MAX_DAYS)
export const canExtend = (c) => c.status === 'receiving'
export const canCancel = (c) => ['receiving', 'deciding', 'committee', 'draft'].includes(c.status)
export const canEdit = (c) => ['receiving', 'draft'].includes(c.status)
