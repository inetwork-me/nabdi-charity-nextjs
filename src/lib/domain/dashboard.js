// Dashboard `/` (Wave 8, docs/WAVE8_DASHBOARD_MAP.md §3, §7, §9). Pure: every figure comes from the store at the demo
// clock (never the Figma numbers); copy lives in messages/<locale>/dashboard.json (these helpers return keys + values).
//   stats         receiving offers · with the committee · in treatment (= the Cases «في التنفيذ» tab) · held in Nabdi
//   todos         «يحتاج قراركم» = the Notifications "needs action" set (notesForTab 'action'), one row per item, drawn
//                 order vote → review → release → renew (then by due date). Every row is shown; a user who can't act
//                 gets the button disabled with the role tooltip (allowed = actionState().allowed).
//   appointments  in-treatment cases with an appointment still ahead, soonest first.
//   openCases     every case not closed, by stage (receiving → draft → deciding / committee → deposit → booked →
//                 invoice → dispute), with the Dashboard's own badge map (map §10.7, not caseBadge).
//   spend         reportFor(the current Hijri year so far): total, cases, one bar per month (thousands of SAR).
//   first run     firstRunChecklist(state): approved · team · beneficiary · first published case; the first-run view
//                 lasts while the charity is the fresh one AND the list is under 4 of 4.
import { DEMO_NOW } from '@/lib/clock'
import { toHijri } from '@/lib/dates'
import { daysBetween } from '@/lib/format'
import { caseHref } from '@/components/modules/cases/list/list-model'
import { casesInTab } from './cases'
import { committeeView, openOffers, sealedOffers } from './offers'
import { holdTotals } from './money-state'
import { caseSplit } from './payments'
import { reportFor, yearRange } from './reports'
import { actionHref, actionState, notesForTab, riyadhDay } from './notifications'
import { currentUser } from './session'
import { can } from './roles'

const enc = encodeURIComponent
const byId = (list, id) => (list ?? []).find((x) => x.id === id) ?? null
const time = (iso) => new Date(iso).getTime()

/** Cases that are no longer open (never on the Dashboard list). */
export const CLOSED_STATUSES = ['completed', 'cancelled', 'noOffers', 'republished']

/** Open-case order on the Dashboard (drawn 28:5616). */
export const OPEN_ORDER = ['receiving', 'draft', 'deciding', 'committee', 'awaitingDeposit', 'booked', 'invoice', 'dispute']

/** «يحتاج قراركم» order (drawn): vote → invoice review → deposit release → document renew. */
export const TODO_ORDER = ['vote', 'review', 'release', 'renew']

/** Where each stat card goes (map §9). ability = the role needed to open it (no link otherwise). */
export const STAT_LINKS = {
  receiving: { href: '/offers?tab=waiting' },
  committee: { href: '/offers?tab=committee' },
  inProgress: { href: '/cases?tab=in-progress' },
  held: { href: '/payments?tab=held', ability: 'seePayments' },
}

/** The checklist steps' targets and the guided tour each one starts (tours: src/lib/domain/tours.js). */
export const CHECKLIST = [
  { key: 'approved' },
  { key: 'team', href: '/team', tour: 'invite-user', ability: 'manageTeam', icon: 'user-add' },
  { key: 'beneficiary', href: '/beneficiaries/new', tour: 'add-beneficiary', ability: 'editBeneficiaries', icon: 'profile-2-user' },
  { key: 'case', href: '/cases/new', tour: 'publish-case', ability: 'publishCase', icon: 'add', primary: true },
]

/** Dashboard-only badge per open case: { key (dashboard.openCases.badges.*), tone (Badge variant, soft) }. */
export function openCaseBadge(c) {
  switch (c.status) {
    case 'receiving':
      return { key: 'receiving', tone: 'info' }
    case 'draft':
      return { key: 'draft', tone: 'secondary' }
    case 'deciding':
      return { key: 'deciding', tone: 'warning' }
    case 'committee':
      return { key: 'committee', tone: 'warning' }
    case 'awaitingDeposit':
      return c.dateConfirmedAt ? { key: 'depositDue', tone: 'warning' } : { key: 'awaitingDate', tone: 'info' }
    case 'booked':
      return { key: 'booked', tone: 'success' }
    case 'invoice':
      return { key: 'invoice', tone: 'warning' }
    case 'dispute':
      return { key: 'dispute', tone: 'destructive' }
    default:
      return { key: 'draft', tone: 'secondary' }
  }
}

/** The four stat cards. */
export function dashboardStats(state, nowIso = DEMO_NOW) {
  const cases = state.data.cases
  const receiving = cases.filter((c) => c.status === 'receiving').sort((a, b) => String(a.deadline).localeCompare(String(b.deadline)))
  const committee = cases
    .filter((c) => c.status === 'committee')
    .map((c) => ({ c, closesAt: committeeView(state, c, nowIso).closesAt }))
    .sort((a, b) => time(a.closesAt) - time(b.closesAt))
  const inProgress = casesInTab(cases, 'in-progress')
  const next = inProgress
    .map((c) => c.appointment)
    .filter((a) => a && time(a) >= time(nowIso))
    .sort((a, b) => time(a) - time(b))[0] ?? null
  const hold = holdTotals(state)
  return {
    receiving: { count: receiving.length, caseId: receiving[0]?.id ?? null, date: receiving[0]?.deadline ?? null },
    committee: { count: committee.length, caseId: committee[0]?.c.id ?? null, date: committee[0]?.closesAt ?? null },
    inProgress: { count: inProgress.length, date: next },
    held: { amount: hold.held, cases: hold.cases },
  }
}

/** One «يحتاج قراركم» row from an open action notification. */
function todoOf(state, n, me, nowIso) {
  const c = byId(state.data.cases, n.caseId)
  const today = riyadhDay(nowIso)
  const base = { kind: n.action, noteId: n.id, caseId: n.caseId ?? null, href: actionHref(n), allowed: actionState(state, n).allowed }
  switch (n.action) {
    case 'vote': {
      const v = committeeView(state, c, nowIso)
      const voters = v.members.filter((m) => m.vote && m.user && m.user.id !== me?.id).map((m) => ({ name: m.user.name, gender: m.user.gender }))
      return { ...base, voters, closesAt: v.closesAt, daysLeft: daysBetween(today, riyadhDay(v.closesAt)), due: v.closesAt }
    }
    case 'review': {
      const inv = byId(state.data.invoices, c?.invoiceId ?? n.invoiceId)
      const extras = (inv?.lines ?? []).filter((l) => l.extra).reduce((s, l) => s + (l.amount ?? 0), 0)
      // Arrival = when the invoice notification came in (the invoice itself carries only a date). arrivedDays = Riyadh
      // days from arrival to the view's clock (0 today, 1 yesterday), so the row's meta uses the same nowIso.
      const arrivedDays = n.at ? daysBetween(riyadhDay(n.at), today) : null
      return { ...base, invoiceId: inv?.id ?? null, amount: inv?.amount ?? c?.total ?? 0, extras, arrivedAt: n.at, arrivedDays, due: n.at }
    }
    case 'release': {
      const provider = byId(state.data.providers, c?.providerId)
      return { ...base, provider: provider?.short ?? provider?.name ?? null, amount: c ? caseSplit(state, c).deposit : 0, dueBy: c?.depositDueBy ?? null, appointment: c?.appointment ?? null, due: c?.depositDueBy ?? n.at }
    }
    case 'renew': {
      const doc = state.data.charity?.documents?.find((d) => d.key === (n.docKey ?? 'authLetter')) ?? null
      return { ...base, docKey: doc?.key ?? n.docKey ?? 'authLetter', expires: doc?.expires ?? null, daysLeft: doc?.expires ? daysBetween(today, doc.expires) : null, due: doc?.expires ?? n.at }
    }
    default:
      return null
  }
}

/** «يحتاج قراركم»: the open action items (same set as Notifications › Needs action), one row per item. */
export function dashboardTodos(state, nowIso = DEMO_NOW) {
  const me = currentUser(state)
  const seen = new Set()
  const out = []
  for (const n of notesForTab(state, 'action')) {
    const key = `${n.action}:${n.caseId ?? n.docKey ?? 'authLetter'}`
    if (seen.has(key)) continue
    seen.add(key)
    const row = todoOf(state, n, me, nowIso)
    if (row) out.push(row)
  }
  const rank = (k) => (TODO_ORDER.includes(k) ? TODO_ORDER.indexOf(k) : TODO_ORDER.length)
  return out.sort((a, b) => rank(a.kind) - rank(b.kind) || String(a.due).localeCompare(String(b.due)))
}

/** Upcoming appointments: in-treatment cases with an appointment still ahead, soonest first. */
export function dashboardAppointments(state, nowIso = DEMO_NOW) {
  return casesInTab(state.data.cases, 'in-progress')
    .filter((c) => c.appointment && time(c.appointment) >= time(nowIso))
    .sort((a, b) => time(a.appointment) - time(b.appointment))
    .map((c) => {
      const provider = byId(state.data.providers, c.providerId)
      return { caseId: c.id, title: c.title, provider: provider?.name ?? null, at: c.appointment, href: `/cases/${enc(c.id)}?tab=payment` }
    })
}

/** The meta line of an open case: { kind (dashboard.openCases.meta.*), ...values }. */
function openCaseMeta(state, c, nowIso) {
  const provider = byId(state.data.providers, c.providerId)?.name ?? null
  switch (c.status) {
    case 'receiving':
      return { kind: 'receiving', date: c.deadline ?? null, count: sealedOffers(state, c.id).length }
    case 'draft':
      return { kind: 'draft', date: c.updatedOn ?? null }
    case 'deciding':
      return { kind: 'deciding', date: c.offersOpenedOn ?? null, count: openOffers(state, c.id).length }
    case 'committee': {
      const v = committeeView(state, c, nowIso)
      return { kind: 'committee', voted: v.voted, size: v.size, date: v.closesAt }
    }
    case 'awaitingDeposit':
    case 'booked':
      return c.appointment ? { kind: 'appointment', provider, date: c.appointment } : { kind: 'awaitingDate', provider }
    case 'invoice':
      return { kind: 'invoice', provider }
    case 'dispute':
      return { kind: 'dispute', provider }
    default:
      return { kind: 'draft', date: c.updatedOn ?? null }
  }
}

/** Your open cases, by stage then id. limit = rows shown (the card links to /cases for the rest). */
export function dashboardOpenCases(state, { limit = 6, nowIso = DEMO_NOW } = {}) {
  const rank = (s) => (OPEN_ORDER.includes(s) ? OPEN_ORDER.indexOf(s) : OPEN_ORDER.length)
  const open = state.data.cases.filter((c) => !CLOSED_STATUSES.includes(c.status)).sort((a, b) => rank(a.status) - rank(b.status) || a.id.localeCompare(b.id))
  return {
    total: open.length,
    rows: open.slice(0, limit).map((c) => ({ id: c.id, title: c.title, status: c.status, badge: openCaseBadge(c), meta: openCaseMeta(state, c, nowIso), href: caseHref(c) })),
  }
}

/**
 * Spending in the current Hijri year so far: { year, amount, cases, months: [{ key, month, value (thousands), current }] }.
 * nowIso = the view's clock (an ISO instant or a Riyadh day).
 */
export function dashboardSpend(state, nowIso = DEMO_NOW) {
  const today = riyadhDay(nowIso)
  const year = toHijri(today).year
  const r = reportFor(state, yearRange(year, today), today)
  const months = (r.months ?? []).map((m) => ({ key: m.key, month: m.month, year: m.year, value: Math.round(m.spent / 10000) / 10, current: Boolean(m.current) }))
  return { year, amount: r.stats?.spent ?? 0, cases: r.stats?.cases ?? 0, months }
}

/** Everything the running dashboard shows. */
export function dashboardView(state, nowIso = DEMO_NOW) {
  const user = currentUser(state)
  return {
    stats: dashboardStats(state, nowIso),
    statLinks: Object.fromEntries(Object.entries(STAT_LINKS).map(([k, v]) => [k, !v.ability || can(user, v.ability) ? v.href : null])),
    todos: dashboardTodos(state, nowIso),
    appointments: dashboardAppointments(state, nowIso),
    openCases: dashboardOpenCases(state, { nowIso }),
    spend: dashboardSpend(state, nowIso),
    canReports: can(user, 'reports'),
  }
}

/**
 * The first-run checklist (A 28:6816): every step done from the store, never from a finished tour.
 *   approved     the charity is approved (always, once in the portal) · on = accreditedOn
 *   team         any other user (invited or active)
 *   beneficiary  at least one beneficiary
 *   case         at least one published case (a draft doesn't count)
 * → { steps: [{ key, done, href?, tour?, ability?, allowed, on? }], done, total, percent }
 */
export function firstRunChecklist(state) {
  const d = state.data
  const user = currentUser(state)
  const doneOf = {
    approved: d.charity?.status === 'approved' || Boolean(d.charity?.accreditedOn),
    team: (d.users ?? []).length > 1,
    beneficiary: (d.beneficiaries ?? []).length > 0,
    case: (d.cases ?? []).some((c) => Boolean(c.publishedAt) || !['draft', 'cancelled'].includes(c.status)),
  }
  const steps = CHECKLIST.map((s) => ({ ...s, done: Boolean(doneOf[s.key]), allowed: s.ability ? can(user, s.ability) : true, ...(s.key === 'approved' ? { on: d.charity?.accreditedOn ?? null } : {}) }))
  const done = steps.filter((s) => s.done).length
  return { steps, done, total: steps.length, percent: Math.round((done / steps.length) * 100) }
}

/** The Dashboard shows the first run while the charity is the fresh one and the checklist isn't finished. */
export function isFirstRunView(state) {
  if (state.session?.dataset !== 'fresh') return false
  return firstRunChecklist(state).done < CHECKLIST.length
}
