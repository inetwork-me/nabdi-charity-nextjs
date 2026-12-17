// Payments & bills (Wave 6, brief §5c/§6b/§6e; docs/WAVE6_PAYMENTS_BILLS_MAP.md). Pure: every number on
// /payments and /payments/invoices/[id] is computed here from the store (state.data), at the demo clock.
//   data.ledger = the 1448 archive before the seeded transactions (monthly spend + statement counts). A month's
//   figures = its archive + the store's transactions dated in that month, so a release in the demo moves them.
// Money in halalas; copy lives in messages (payments/*, portal.money.*): these helpers return keys, never text.
import { DEMO_TODAY } from '@/lib/clock'
import { addDays, fromHijri, toHijri } from '@/lib/dates'
import { holdTotals, caseHold } from './money-state'
import { caseSplit, isPaymentCase } from './payments'

export const PAYMENT_WINDOW_DAYS = 30 // the Payments tab lists the last 30 days (older → statements)
export const TX_KINDS = ['holdFunding', 'deposit', 'final', 'extras', 'extrasRelease', 'directFunding']
export const TX_STATUSES = ['received', 'paidOut', 'awaitingTransfer']
export const DOC_STATUSES = ['awaitingApproval', 'paid']
export const STATEMENT_INCLUDES = ['payments', 'held', 'invoices']
/** Provider → the code in its invoice / receipt numbers (INV-RW-…, RC-NJ-…). */
export const PROVIDER_CODES = { 'P-RAWA': 'RW', 'P-NAJD': 'NJ', 'P-SAMA': 'SM', 'P-HARAKA': 'HR', 'P-RUYA': 'RU' }

const day = (iso) => String(iso ?? '').slice(0, 10)
const byId = (list, id) => list.find((x) => x.id === id) ?? null
const norm = (v) => String(v ?? '').toLowerCase().trim()
const textOf = (t) => (t && typeof t === 'object' ? `${t.ar ?? ''} ${t.en ?? ''}` : String(t ?? ''))

/** 'toNabdi' (from the charity's account into the hold) or 'toProvider' (from the hold to the provider). */
export const txDirection = (t) => (t.direction === 'in' ? 'toNabdi' : 'toProvider')
/** Status key (portal.money.status): received · awaitingTransfer · paidOut. */
export const txStatus = (t) => (t.direction === 'out' ? 'paidOut' : t.status === 'received' ? 'received' : 'awaitingTransfer')

/** The first day (ISO) of the payments window: 30 days back from today (15 Nov = 5 Jumada II). */
export const windowStart = (days = PAYMENT_WINDOW_DAYS, today = DEMO_TODAY) => addDays(today, -days)

/** One payments-table row per transaction. */
export function paymentRow(state, t) {
  const c = byId(state.data.cases, t.caseId)
  return {
    id: t.id,
    tx: t,
    kind: t.kind,
    caseId: t.caseId,
    caseTitle: c?.title ?? null,
    provider: byId(state.data.providers, t.providerId),
    direction: txDirection(t),
    status: txStatus(t),
    amount: t.amount,
    at: t.at,
  }
}

/**
 * Payments tab rows, newest first: the last `days` days (null = all), filtered by type (TX_KINDS), status
 * (TX_STATUSES) and a query on the reference, the case id or the provider name.
 */
export function paymentRows(state, { days = PAYMENT_WINDOW_DAYS, type = 'all', status = 'all', q = '', from = null, to = null } = {}) {
  const start = from ?? (days == null ? null : windowStart(days))
  const query = norm(q)
  return state.data.transactions
    .filter((t) => (!start || day(t.at) >= start) && (!to || day(t.at) <= to))
    .map((t) => paymentRow(state, t))
    .filter((r) => type === 'all' || r.kind === type)
    .filter((r) => status === 'all' || r.status === status)
    .filter((r) => !query || norm(`${r.id} ${r.caseId} ${textOf(r.provider?.name)} ${textOf(r.provider?.short)}`).includes(query))
    .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
}

/** Paid to providers in the window: { amount, count }. */
export function paidOutStats(state, days = PAYMENT_WINDOW_DAYS) {
  const rows = paymentRows(state, { days }).filter((r) => r.status === 'paidOut')
  return { amount: rows.reduce((s, r) => s + r.amount, 0), count: rows.length }
}

/** Transactions dated in a Hijri month. */
const inMonth = (t, year, month) => {
  const h = toHijri(day(t.at))
  return h.year === year && h.month === month
}

/**
 * Spent in the ledger year (1448): the archive's monthly spend + every paid-out transaction of the year.
 * Cases = the archive's earlier cases + the distinct cases with a payout this year.
 */
export function spentInYear(state) {
  const ledger = state.data.ledger ?? { year: 1448, months: {}, casesBefore: 0 }
  let amount = Object.values(ledger.months).reduce((s, m) => s + (m.spent ?? 0), 0)
  const cases = new Set()
  for (const t of state.data.transactions) {
    if (t.direction !== 'out' || t.status !== 'paid' || toHijri(day(t.at)).year !== ledger.year) continue
    amount += t.amount
    cases.add(t.caseId)
  }
  return { year: ledger.year, amount, cases: (ledger.casesBefore ?? 0) + cases.size }
}

/**
 * What needs the charity: invoices awaiting approval, deposits due (date confirmed), extras transfers due.
 * [{ kind: 'invoice' | 'deposit' | 'extras', caseId, amount }], in that order.
 */
export function actionItems(state) {
  const out = []
  for (const c of state.data.cases) {
    if (c.status === 'invoice') {
      const inv = byId(state.data.invoices, c.invoiceId)
      if (inv?.status === 'awaitingApproval') out.push({ kind: 'invoice', caseId: c.id, amount: inv.amount })
    }
  }
  for (const c of state.data.cases) {
    if (c.status === 'awaitingDeposit' && c.dateConfirmedAt) out.push({ kind: 'deposit', caseId: c.id, amount: caseSplit(state, c).deposit })
  }
  for (const t of state.data.transactions) {
    if (t.kind === 'extras' && t.status === 'awaitingTransfer') out.push({ kind: 'extras', caseId: t.caseId, amount: t.amount })
  }
  return out
}

/** The 4 stat cards (same on every tab). */
export function payStats(state) {
  const items = actionItems(state)
  return {
    held: holdTotals(state), // { funded, held, cases }
    paid: paidOutStats(state), // { amount, count }
    action: { count: items.length, kinds: [...new Set(items.map((i) => i.kind))], items },
    spent: spentInYear(state), // { year, amount, cases }
  }
}

/** Held-card badge (PAY_STATUS key) and next step per case status. */
const HELD_BADGE = { invoice: 'awaitingApproval', booked: 'booked', awaitingDeposit: 'depositDue', dispute: 'onHold' }

/**
 * Held amounts tab: one card per case with money still held, oldest funding first.
 * step = { kind: 'approveInvoice', on } · { kind: 'appointment', at } · { kind: 'releaseDeposit', amount, by }
 *      · { kind: 'awaitingDate' } · { kind: 'dispute', amount } · { kind: 'none' }.
 */
export function heldCases(state) {
  const firstFunding = (id) => state.data.transactions.filter((t) => t.caseId === id && t.direction === 'in').map((t) => t.at).sort()[0] ?? ''
  return state.data.cases
    .map((c) => ({ c, hold: caseHold(state, c.id) }))
    .filter(({ hold }) => hold.held > 0)
    .sort((a, b) => (firstFunding(a.c.id) < firstFunding(b.c.id) ? -1 : 1))
    .map(({ c, hold }) => {
      const inv = byId(state.data.invoices, c.invoiceId)
      let step = { kind: 'none' }
      if (c.status === 'invoice' && inv) step = { kind: 'approveInvoice', on: inv.issuedOn }
      else if (c.status === 'booked' && c.appointment) step = { kind: 'appointment', at: c.appointment }
      else if (c.status === 'awaitingDeposit' && c.dateConfirmedAt) step = { kind: 'releaseDeposit', amount: caseSplit(state, c).deposit, by: c.depositDueBy }
      else if (c.status === 'awaitingDeposit') step = { kind: 'awaitingDate' }
      else if (c.status === 'dispute') step = { kind: 'dispute', amount: (state.data.disputes ?? []).find((d) => d.caseId === c.id)?.amount ?? 0 }
      return {
        case: c,
        provider: byId(state.data.providers, c.providerId),
        beneficiary: byId(state.data.beneficiaries, c.beneficiaryId),
        badge: HELD_BADGE[c.status] ?? null,
        full: hold.funded,
        paid: hold.paidOut,
        held: hold.held,
        ratio: hold.funded > 0 ? hold.paidOut / hold.funded : 0,
        step,
      }
    })
}

/** The receipt number for a payout: RC-{provider code}-1448-{the release number}. */
export const receiptIdFor = (t) => `RC-${PROVIDER_CODES[t.providerId] ?? 'NB'}-${toHijri(day(t.at)).year}-${String(t.id).split('-').pop()}`

/** A paid-out transaction's Nabdi receipt: the seeded one (txId) or one derived from the payout. */
export function receiptFor(state, t) {
  if (!t || t.direction !== 'out' || t.status !== 'paid') return null
  const seeded = state.data.invoices.find((i) => i.kind === 'receipt' && i.txId === t.id)
  const base = seeded ?? { id: receiptIdFor(t), kind: 'receipt', txId: t.id, caseId: t.caseId, providerId: t.providerId, issuedOn: day(t.at), amount: t.amount, status: 'paid', derived: true }
  return { ...base, receiptKind: t.kind }
}

/**
 * Invoices & receipts tab: providers' tax invoices + Nabdi deposit receipts (seeded, plus one per deposit released in
 * the demo, i.e. after RL-48-0871): awaiting approval first, then newest first. Filters: providerId, status (DOC_STATUSES), q (id / case).
 */
export function documents(state, { provider = 'all', status = 'all', q = '' } = {}) {
  const docs = [...state.data.invoices]
  for (const t of state.data.transactions) {
    if (t.kind !== 'deposit' || t.direction !== 'out' || docs.some((d) => d.txId === t.id)) continue
    if (Number(String(t.id).split('-').pop()) <= 871) continue // the seed's older deposits have no listed receipt (as drawn)
    docs.push(receiptFor(state, t))
  }
  const query = norm(q)
  return docs
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => provider === 'all' || d.providerId === provider)
    .filter(({ d }) => status === 'all' || d.status === status)
    .filter(({ d }) => !query || norm(`${d.id} ${d.caseId}`).includes(query))
    // Invoices awaiting your approval first (as drawn: INV-RW-1448-0912 tops the list), then newest first.
    .sort((a, b) => {
      const wait = Number(b.d.status === 'awaitingApproval') - Number(a.d.status === 'awaitingApproval')
      return wait || (a.d.issuedOn < b.d.issuedOn ? 1 : a.d.issuedOn > b.d.issuedOn ? -1 : b.i - a.i)
    })
    .map(({ d }) => ({ ...d, provider: byId(state.data.providers, d.providerId), case: byId(state.data.cases, d.caseId) }))
}

/** An invoice or receipt by id (derived receipts included), or null. */
export function findDocument(state, id) {
  const seeded = byId(state.data.invoices, id)
  if (seeded) return seeded.kind === 'receipt' ? { ...seeded, receiptKind: byId(state.data.transactions, seeded.txId)?.kind ?? 'deposit' } : seeded
  for (const t of state.data.transactions) {
    const r = receiptFor(state, t)
    if (r?.id === id) return r
  }
  return null
}

/**
 * Subtotal + VAT + total for an invoice. `linesNet` invoices (INV-RW-1448-0874) list lines before VAT; the others'
 * lines include VAT, so the split comes from the total. Invoices without lines show the total only (lines []).
 */
export function invoiceBreakdown(inv) {
  const lines = inv.lines ?? []
  const total = inv.amount
  const subtotal = inv.linesNet ? lines.reduce((s, l) => s + l.amount, 0) : Math.round(total / 1.15)
  return { lines, linesNet: !!inv.linesNet, subtotal, vat: total - subtotal, total }
}

/**
 * Payment trail for an invoice's case (done steps only, in order):
 * held { at, amount } · deposit { at, amount } · treatment { at } · approved { at, by } · rest { at, amount }.
 */
export function invoiceTrail(state, inv) {
  const c = byId(state.data.cases, inv.caseId)
  const txs = state.data.transactions.filter((t) => t.caseId === inv.caseId).sort((a, b) => (a.at < b.at ? -1 : 1))
  const steps = []
  const funding = txs.find((t) => t.kind === 'holdFunding' || t.kind === 'directFunding')
  if (funding) steps.push({ key: 'held', at: funding.at, amount: txs.filter((t) => t.direction === 'in' && t.status === 'received').reduce((s, t) => s + t.amount, 0) })
  const deposit = txs.find((t) => t.kind === 'deposit')
  if (deposit) steps.push({ key: 'deposit', at: deposit.at, amount: deposit.amount })
  const treated = c?.dates?.surgery ?? c?.treatmentDoneOn ?? (c?.appointment && inv.kind === 'taxInvoice' ? c.appointment : null)
  if (treated) steps.push({ key: 'treatment', at: treated })
  const approvedOn = inv.approvedOn ?? c?.dates?.approved ?? c?.invoiceApprovedAt ?? null
  if (inv.status === 'paid' && approvedOn) steps.push({ key: 'approved', at: approvedOn, by: inv.approvedBy ?? c?.invoiceApprovedBy ?? null })
  const finals = txs.filter((t) => t.kind === 'final' || t.kind === 'extrasRelease')
  if (finals.length) steps.push({ key: 'rest', at: finals[finals.length - 1].at, amount: finals.reduce((s, t) => s + t.amount, 0) })
  return steps
}

/** Nabdi receipts for the invoice's case: one per payout (deposit, final, extras), oldest first. */
export function invoiceReceipts(state, inv) {
  return state.data.transactions
    .filter((t) => t.caseId === inv.caseId && t.direction === 'out' && t.status === 'paid')
    .sort((a, b) => (a.at < b.at ? -1 : 1))
    .map((t) => receiptFor(state, t))
}

/** Hijri month bounds as ISO: { from, to }. */
export function monthRange(year, month) {
  const from = fromHijri(year, month, 1)
  const next = month === 12 ? fromHijri(year + 1, 1, 1) : fromHijri(year, month + 1, 1)
  return { from, to: addDays(next, -1) }
}

/**
 * Monthly statements, newest first: the current month («للحين», to today) and every earlier month of the ledger
 * year that has a statement. { year, month, current, from, to, transactions, spent }.
 */
export function monthlyStatements(state, today = DEMO_TODAY) {
  const ledger = state.data.ledger ?? { year: 1448, months: {} }
  const now = toHijri(today)
  const out = []
  for (let m = now.month; m >= 1; m--) {
    const arch = ledger.months?.[m]
    const current = m === now.month && now.year === ledger.year
    if (!current && (arch?.transactions == null)) continue
    const live = state.data.transactions.filter((t) => inMonth(t, ledger.year, m))
    const { from, to } = monthRange(ledger.year, m)
    out.push({
      year: ledger.year,
      month: m,
      current,
      from,
      to: current ? today : to,
      transactions: (arch?.transactions ?? 0) + live.length,
      spent: (arch?.spent ?? 0) + live.filter((t) => t.direction === 'out' && t.status === 'paid').reduce((s, t) => s + t.amount, 0),
    })
  }
  return out
}

/** Default export range: the first day of the previous Hijri month → today. */
export function defaultExportRange(today = DEMO_TODAY) {
  const h = toHijri(today)
  const prev = h.month === 1 ? { year: h.year - 1, month: 12 } : { year: h.year, month: h.month - 1 }
  return { from: fromHijri(prev.year, prev.month, 1), to: today }
}

/**
 * A statement's contents for [from, to] (ISO, inclusive): payments in the range, held amounts now, invoices and
 * receipts issued in the range, and totals. include = subset of STATEMENT_INCLUDES.
 */
export function statementData(state, { from, to, include = STATEMENT_INCLUDES } = {}) {
  const payments = include.includes('payments') ? paymentRows(state, { days: null, from, to }) : []
  const held = include.includes('held') ? heldCases(state) : []
  const invoices = include.includes('invoices') ? documents(state).filter((d) => d.issuedOn >= from && d.issuedOn <= to) : []
  const sum = (list, f) => list.filter(f).reduce((s, r) => s + r.amount, 0)
  return {
    from,
    to,
    include,
    payments,
    held,
    invoices,
    totals: {
      in: sum(payments, (r) => r.direction === 'toNabdi' && r.status === 'received'),
      out: sum(payments, (r) => r.status === 'paidOut'),
      held: held.reduce((s, r) => s + r.held, 0),
    },
  }
}

/** Who gets the monthly statement / an invoice sent to finance: active finance users, then the admin(s). */
export function financeRecipients(state) {
  const active = state.data.users.filter((u) => u.status === 'active')
  return [...active.filter((u) => u.role === 'finance'), ...active.filter((u) => u.role === 'admin')]
}

/** Is there anything on Payments & bills yet? (Empty state for a new charity.) */
export const hasPayments = (state) => state.data.transactions.length > 0 || state.data.invoices.length > 0 || state.data.cases.some(isPaymentCase)

/** The providers that have a document on the Invoices tab (the «كل المزودين» filter options), in list order. */
export function documentProviders(state) {
  const seen = new Map()
  for (const d of documents(state)) if (d.provider && !seen.has(d.provider.id)) seen.set(d.provider.id, d.provider)
  return [...seen.values()]
}

/**
 * A statement's headline figures for [from, to]: the store's transactions in the range + the ledger archive of every
 * whole Hijri month inside it (the same totals as the month rows). { count, out, archived } — archived = archive
 * entries counted (the PDF says older details live in Nabdi's records).
 */
export function statementTotals(state, { from, to }, today = DEMO_TODAY) {
  const rows = paymentRows(state, { days: null, from, to })
  const ledger = state.data.ledger ?? { year: 1448, months: {} }
  const now = toHijri(today)
  let count = rows.length
  let out = rows.filter((r) => r.status === 'paidOut').reduce((s, r) => s + r.amount, 0)
  let archived = 0
  // Walk the archive itself (not monthlyStatements, which skips months without a transaction count, e.g. Muharram /
  // Safar): every archived month wholly inside the range adds its spend; its count only when it has one. The current
  // month's archive is «so far», so it ends today.
  for (const [key, a] of Object.entries(ledger.months ?? {})) {
    const month = Number(key)
    const r = monthRange(ledger.year, month)
    const end = ledger.year === now.year && month === now.month ? today : r.to
    if (r.from < from || end > to) continue
    out += a?.spent ?? 0
    if (a?.transactions != null) archived += a.transactions
  }
  count += archived
  return { count, out, archived }
}
