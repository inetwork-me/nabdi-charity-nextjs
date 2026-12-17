// Reports (Wave 7, docs/WAVE7_REPORTS_MAP.md §7). Pure: every figure on /reports is computed here from the store
// (state.data) at the demo clock. Money in halalas; copy lives in messages/reports.json (these helpers return keys).
//
// One case set per period (map §7.2): S = the cases with a payout (out, paid) in the period. «حالات مكتملة» counts S,
// so it ties to Payments' «صرفتوا في 1448 … على 23 حالة» (it includes CH-0309 / CH-0312, still in treatment).
//
// Archive (data.ledger.years, map §7.3): activity before the seed's `transactions`, per Hijri year. The live store is
// added on top, so the demo (release a deposit, approve an invoice) moves every figure.
//   - a year's archive (casesBefore, beneficiariesBefore, extras, saved, choose, path, specialty, providers) counts only
//     when the range covers the WHOLE year (the current year: 1 Muharram → today);
//   - an archived month's spend counts only when the range covers the whole month (the current month: 1st → today),
//     the same rule as the Payments statement totals. A custom range that cuts a month adds only the store's
//     transactions of that month (partial-month rule).
import { DEMO_TODAY } from '@/lib/clock'
import { addDays, fromHijri, toHijri } from '@/lib/dates'
import { monthRange } from './bills'
import { SPECIALTIES } from './cases'
import { caseCommittee, committeeRule } from './team'

/** Specialty tie order of the drawn rows (Cardio before Eye, Dental before Physio); other keys follow. */
export const REPORT_SPEC_ORDER = ['ortho', 'cardio', 'eye', 'dental', 'physio']
/** Specialty rows shown before «تخصصات ثانية». */
export const SPEC_ROWS = 5
/** Top providers shown. */
export const TOP_PROVIDERS = 5
/** The 4 ready-made reports (map §3.1): key + icon. Same list feeds the Export dialog's Select. */
export const READY_REPORTS = [
  { key: 'spending', icon: 'money' },
  { key: 'casesBeneficiaries', icon: 'health' },
  { key: 'providers', icon: 'hospital' },
  { key: 'committee', icon: 'security-user' },
]
export const REPORT_KEYS = READY_REPORTS.map((r) => r.key)

const day = (iso) => String(iso ?? '').slice(0, 10)
const byId = (list, id) => (list ?? []).find((x) => x.id === id) ?? null
const minIso = (a, b) => (a < b ? a : b)
const maxIso = (a, b) => (a > b ? a : b)
const isPayout = (t) => t.direction === 'out' && t.status === 'paid'
const ISO_RE = /^\d{4}-\d{2}-\d{2}$/
export const isIsoDay = (v) => typeof v === 'string' && ISO_RE.test(v) && !Number.isNaN(Date.parse(v))

/** A Hijri year's range: 1 Muharram → its last day (computed, 29 or 30 Dhu al-Hijjah), cut at today. */
export function yearRange(year, today = DEMO_TODAY) {
  const from = fromHijri(year, 1, 1)
  const last = addDays(fromHijri(year + 1, 1, 1), -1)
  return { from, to: minIso(last, today), last, soFar: last > today }
}

/** The two year tabs (map §2): the current Hijri year so far + the previous full year. Values = the years. */
export function reportPeriods(today = DEMO_TODAY) {
  const year = toHijri(today).year
  return {
    current: { value: String(year), year, ...yearRange(year, today) },
    previous: { value: String(year - 1), year: year - 1, ...yearRange(year - 1, today) },
  }
}

/**
 * `?period=` (+ from / to) → the range to report on. period = the current year (default), the previous year or
 * 'custom' (from / to ISO days; missing or invalid → the current year so far, swapped when reversed, cut at today).
 * → { period: <tab value>, custom, year (whole-year tabs), from, to }
 */
export function resolvePeriod({ period, from, to } = {}, today = DEMO_TODAY) {
  const p = reportPeriods(today)
  if (period === 'custom') {
    let a = isIsoDay(from) ? from : p.current.from
    let b = isIsoDay(to) ? to : p.current.to
    if (a > b) [a, b] = [b, a]
    return { period: 'custom', custom: true, year: null, from: a, to: minIso(b, today) }
  }
  const pick = period === p.previous.value ? p.previous : p.current
  return { period: pick.value, custom: false, year: pick.year, from: pick.from, to: pick.to }
}

/** Archived months of a Hijri year: data.ledger.years[y].months, or ledger.months for the ledger's own year. */
function archiveOf(ledger, year) {
  const y = ledger?.years?.[year] ?? null
  const months = y?.months ?? (Number(ledger?.year) === Number(year) ? (ledger?.months ?? {}) : {})
  return { year: y, months }
}

/** Hijri months touched by [from, to], in order: [{ year, month }]. */
export function monthsBetween(from, to) {
  const out = []
  let { year, month } = toHijri(from)
  const end = toHijri(to)
  while (year < end.year || (year === end.year && month <= end.month)) {
    out.push({ year, month })
    month += 1
    if (month > 12) {
      month = 1
      year += 1
    }
    if (out.length > 600) break
  }
  return out
}

const specRank = (key, specialties) => {
  const i = REPORT_SPEC_ORDER.indexOf(key)
  if (i >= 0) return i
  const j = (specialties ?? []).indexOf(key)
  return REPORT_SPEC_ORDER.length + (j >= 0 ? j : 99)
}

/**
 * Every figure of a report for [from, to] (ISO, inclusive). today = the demo clock (the current month's archive is
 * «so far»). → {
 *   from, to, empty: null | 'beforeJoining' | 'noData', joinedOn,
 *   stats: { cases, beneficiaries, spent, extras, saved, savedPct, chooseDays (null = no data) },
 *   months: [{ key, year, month, from, to, spent, partial, current }], highest: month | null, soFar: month | null,
 *   path: { direct, committee, total },
 *   specialty: [{ key, count }] (top 5 + 'other'), topSpecialty: key | null,
 *   providers: [{ id, provider, cases, amount }] (top 5 by amount), allProviders,
 *   threshold, live: { caseIds, payouts }, wholeYears: [year], partialYears: [year] (archived years the range only
 *   cuts: their cases / providers aren't counted), archived: { months: n, years: [year] },
 * }
 */
export function reportFor(state, { from, to }, today = DEMO_TODAY) {
  const data = state.data
  const joinedOn = data.charity?.accreditedOn ?? null
  const threshold = data.charity?.committee?.threshold ?? null
  const end = minIso(to, today)
  const base = { from, to: end, joinedOn, threshold }
  if (joinedOn && end < joinedOn) return { ...base, empty: 'beforeJoining' }
  const start = joinedOn ? maxIso(from, joinedOn) : from
  if (start > end) return { ...base, from: start, empty: 'noData' }

  const ledger = data.ledger ?? {}
  const archiveYears = new Set([...Object.keys(ledger.years ?? {}).map(Number), ...(ledger.year ? [Number(ledger.year)] : [])])

  // Months chart skeleton: every Hijri month the range touches.
  const now = toHijri(today)
  const months = monthsBetween(start, end).map(({ year, month }) => {
    const r = monthRange(year, month)
    const current = year === now.year && month === now.month
    const mEnd = current ? minIso(r.to, today) : r.to
    return { key: `${year}-${month}`, year, month, from: r.from, to: mEnd, spent: 0, partial: start > r.from || end < r.to, current }
  })
  const monthByKey = new Map(months.map((m) => [m.key, m]))

  let spent = 0
  let extras = 0
  let saved = 0
  let casesBefore = 0
  let beneficiariesBefore = 0
  let chooseDays = 0
  let chooseCases = 0
  const path = { direct: 0, committee: 0 }
  const spec = new Map()
  const prov = new Map()
  const addSpec = (k, n) => spec.set(k, (spec.get(k) ?? 0) + n)
  const addProv = (id, cases, amount) => {
    const p = prov.get(id) ?? { id, cases: 0, amount: 0, caseIds: new Set() }
    p.cases += cases
    p.amount += amount
    prov.set(id, p)
    return p
  }
  const wholeYears = []
  // Archived years the range only partly covers: their case counts / providers are left out (caption under the stats).
  const partialYears = []
  let archivedMonths = 0

  for (const year of [...archiveYears].sort()) {
    const { year: arch, months: aMonths } = archiveOf(ledger, year)
    // Archived months wholly inside the range.
    for (const [key, a] of Object.entries(aMonths ?? {})) {
      const month = Number(key)
      const r = monthRange(year, month)
      const mEnd = year === now.year && month === now.month ? minIso(r.to, today) : r.to
      if (r.from < start || mEnd > end) continue
      spent += a?.spent ?? 0
      archivedMonths += 1
      const m = monthByKey.get(`${year}-${month}`)
      if (m) m.spent += a?.spent ?? 0
    }
    // The year's archive: only for a range that covers the whole year (so far).
    const yr = yearRange(year, today)
    if (arch && (yr.from < start || yr.to > end) && yr.from <= end && yr.to >= start) partialYears.push(year)
    if (!arch || yr.from < start || yr.to > end) continue
    wholeYears.push(year)
    casesBefore += arch.casesBefore ?? 0
    beneficiariesBefore += arch.beneficiariesBefore ?? 0
    extras += arch.extras ?? 0
    saved += arch.saved ?? 0
    chooseDays += arch.choose?.days ?? 0
    chooseCases += arch.choose?.cases ?? 0
    path.direct += arch.path?.direct ?? 0
    path.committee += arch.path?.committee ?? 0
    for (const [k, n] of Object.entries(arch.specialty ?? {})) addSpec(k, n)
    for (const [id, p] of Object.entries(arch.providers ?? {})) addProv(id, p.cases ?? 0, p.amount ?? 0)
  }

  // Live store: payouts in the range.
  const payouts = (data.transactions ?? []).filter((t) => isPayout(t) && day(t.at) >= start && day(t.at) <= end)
  const caseIds = new Set()
  for (const t of payouts) {
    spent += t.amount
    if (t.kind === 'extrasRelease') extras += t.amount
    caseIds.add(t.caseId)
    const h = toHijri(day(t.at))
    const m = monthByKey.get(`${h.year}-${h.month}`)
    if (m) m.spent += t.amount
    if (t.providerId) {
      const p = addProv(t.providerId, 0, t.amount)
      p.caseIds.add(t.caseId)
    }
  }
  for (const p of prov.values()) {
    p.cases += p.caseIds.size
    delete p.caseIds
  }

  const liveCases = [...caseIds].map((id) => byId(data.cases, id)).filter(Boolean)
  const beneficiaries = new Set(liveCases.map((c) => c.beneficiaryId).filter(Boolean))
  for (const c of liveCases) {
    // Savings vs the highest opened offer (map §8): highest − chosen, never negative.
    const opened = (data.offers ?? []).filter((o) => o.caseId === c.id && o.status !== 'sealed' && o.total != null)
    if (opened.length) {
      const chosen = opened.find((o) => o.id === c.offerId)?.total ?? c.total ?? 0
      saved += Math.max(0, Math.max(...opened.map((o) => o.total)) - chosen)
    }
    const published = c.publishedOn ?? (c.publishedAt ? day(c.publishedAt) : null)
    if (published && c.chosenOn && c.chosenOn >= published) {
      chooseDays += Math.round((Date.parse(c.chosenOn) - Date.parse(published)) / 86400000)
      chooseCases += 1
    }
    if (c.viaCommittee) path.committee += 1
    else path.direct += 1
    if (c.specialty) addSpec(c.specialty, 1)
  }

  const cases = casesBefore + caseIds.size
  if (spent === 0 && cases === 0) return { ...base, from: start, empty: 'noData', months, wholeYears }

  // Specialty rows: top 5 by count (tie → REPORT_SPEC_ORDER), the rest + the archive's own 'other' → «تخصصات ثانية».
  const ranked = [...spec.entries()]
    .filter(([k, n]) => k !== 'other' && n > 0)
    .sort((a, b) => b[1] - a[1] || specRank(a[0], SPECIALTIES) - specRank(b[0], SPECIALTIES))
  const top = ranked.slice(0, SPEC_ROWS).map(([key, count]) => ({ key, count }))
  const other = (spec.get('other') ?? 0) + ranked.slice(SPEC_ROWS).reduce((s, [, n]) => s + n, 0)
  const specialty = other > 0 ? [...top, { key: 'other', count: other }] : top

  const allProviders = [...prov.values()]
    .filter((p) => p.amount > 0 || p.cases > 0)
    .sort((a, b) => b.amount - a.amount || b.cases - a.cases)
    .map((p) => ({ ...p, provider: byId(data.providers, p.id) }))

  let highest = null
  for (const m of months) if (m.spent > 0 && (!highest || m.spent > highest.spent)) highest = m
  const last = months.at(-1) ?? null

  return {
    ...base,
    from: start,
    empty: null,
    stats: {
      cases,
      beneficiaries: beneficiariesBefore + beneficiaries.size,
      spent,
      extras,
      saved,
      savedPct: spent + saved > 0 ? Math.round((saved / (spent + saved)) * 100) : 0,
      chooseDays: chooseCases > 0 ? Math.round(chooseDays / chooseCases) : null,
    },
    months,
    highest,
    soFar: last?.current && last.partial ? last : null,
    path: { ...path, total: path.direct + path.committee },
    specialty,
    topSpecialty: top[0]?.key ?? null,
    providers: allProviders.slice(0, TOP_PROVIDERS),
    allProviders,
    live: { caseIds: [...caseIds], payouts },
    wholeYears,
    partialYears,
    archived: { months: archivedMonths, years: wholeYears },
  }
}

/** Is [from, to] exactly a year tab (the whole year, or the current year so far)? → the year, or null. */
export function wholeYearOf(from, to, today = DEMO_TODAY) {
  const h = toHijri(from)
  const yr = yearRange(h.year, today)
  return from === yr.from && to === yr.to ? h.year : null
}

/* ---------------- ready-made report contents (map §10 gap 9) ---------------- */

/**
 * Spending: every payout in the range (date, reference, kind, case, provider, amount) + one line per archived month
 * (the details live in Nabdi's records) + totals.
 */
export function spendingRows(state, report) {
  const payouts = [...(report.live?.payouts ?? [])]
    .sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
    .map((t) => ({ id: t.id, at: t.at, kind: t.kind, caseId: t.caseId, provider: byId(state.data.providers, t.providerId), amount: t.amount }))
  const live = new Map()
  for (const t of payouts) {
    const h = toHijri(day(t.at))
    live.set(`${h.year}-${h.month}`, (live.get(`${h.year}-${h.month}`) ?? 0) + t.amount)
  }
  const archived = (report.months ?? [])
    .map((m) => ({ ...m, archived: m.spent - (live.get(m.key) ?? 0) }))
    .filter((m) => m.archived > 0)
  return { payouts, archived, total: report.stats?.spent ?? 0, extras: report.stats?.extras ?? 0 }
}

/**
 * Cases and beneficiaries: the store's cases in the period's set, file numbers only (case id · B-number · specialty ·
 * provider · chosen via · paid in the period · completed on). Archived cases are a count (no per-case data).
 */
export function caseRows(state, report) {
  const paid = new Map()
  for (const t of report.live?.payouts ?? []) paid.set(t.caseId, (paid.get(t.caseId) ?? 0) + t.amount)
  const rows = [...paid.keys()]
    .map((id) => byId(state.data.cases, id))
    .filter(Boolean)
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((c) => ({
      caseId: c.id,
      beneficiaryId: c.beneficiaryId ?? null,
      specialty: c.specialty ?? null,
      provider: byId(state.data.providers, c.providerId),
      via: c.viaCommittee ? 'committee' : 'direct',
      paid: paid.get(c.id) ?? 0,
      completedOn: c.status === 'completed' ? (c.completedOn ?? null) : null,
      status: c.status,
    }))
  return { rows, archivedCases: Math.max(0, (report.stats?.cases ?? 0) - rows.length) }
}

/** Provider performance: every provider of the period (cases · amount). No on-time data anywhere → no column. */
export const providerRows = (report) => report.allProviders ?? []

/**
 * Committee decisions from the store (live + seed): cases with a committee decision or a committee round dated in the
 * range. → { rows: [{ caseId, result: approved | declined | noMajority | open, votes, of, on }], archived } — archived
 * = the period's committee cases with no record in the store (count only).
 */
export function committeeRows(state, report) {
  // Seed decisions without `of` fall back to the charity rule's (active) members; a live round counts the members the
  // case went to (c.committee.memberIds), else the rule.
  const members = committeeRule(state).members || null
  const rows = []
  for (const c of state.data.cases ?? []) {
    let row = null
    if (c.committeeDecision) {
      const d = c.committeeDecision
      row = { caseId: c.id, result: d.result, votes: d.votes ?? null, of: d.of ?? members, on: d.on ?? c.chosenOn ?? null }
    } else if (c.committee) {
      const v = caseCommittee(state, c)
      const votes = v.votes.length
      const result = c.committee.result ?? (v.closed ? v.outcome.status : 'open')
      const of = c.committee.memberIds?.length || members
      row = { caseId: c.id, result: result === 'approved' ? 'approved' : result === 'open' ? 'open' : 'noMajority', votes, of, on: day(c.committee.closedAt ?? c.committee.sentAt) }
    }
    if (row && row.on && row.on >= report.from && row.on <= report.to) rows.push(row)
  }
  rows.sort((a, b) => (a.on < b.on ? -1 : a.on > b.on ? 1 : 0))
  const inSet = rows.filter((r) => (report.live?.caseIds ?? []).includes(r.caseId) && r.result === 'approved').length
  return { rows, archived: Math.max(0, (report.path?.committee ?? 0) - inSet) }
}
