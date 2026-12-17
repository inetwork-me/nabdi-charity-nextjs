// Payments & execution (Wave 5, brief §6b/§6d; docs/WAVE5_PAYMENTS_MAP.md). Pure reads over the store document:
// the Payment tab, its page actions and the payment actions all use this one model, so every number is computed.
//   statuses  awaitingDeposit → booked → invoice → (dispute) → completed
//   stage     0 offer chosen · 1 date confirmed · 2 deposit · 3 treatment · 4 final invoice · 5 = all done
import { addDays } from '@/lib/dates'
import { DEMO_TODAY } from '@/lib/clock'
import { DEPOSIT_PCT, depositSplit, extrasCap, releasableDuringDispute } from './money'
import { caseHold } from './money-state'
import { userCan } from './offers'

export const PAYMENT_STATUSES = ['awaitingDeposit', 'booked', 'invoice', 'dispute', 'completed']
export const isPaymentCase = (c) => PAYMENT_STATUSES.includes(c?.status)

export const DEPOSIT_DUE_DAYS = 3 // «حرّروه قبل 9 رجب» for a 12 Rajab surgery: the deposit is due 3 days before
export const ARRIVE_BEFORE_MIN = 120 // «الحضور: قبلها بساعتين» (B 2021:64)
export const DEFAULT_SLOT = '09:00' // a provider without a usual slot time
export const DISPUTE_REPLY_DAYS = 3 // «خلال 3 أيام عمل»
export const DISPUTE_ID_FLOOR = 46 // the first dispute opened in the demo is DP-0047 (B 2021:2940)
export const RELEASE_ID_FLOOR = 871 // releases after the seed start at RL-48-0872
export const DISPUTE_REASONS = ['notApproved', 'notInOffer', 'wrongAmount', 'notDone', 'other']
export const MESSAGE_SUBJECTS = ['datePrep', 'documents', 'payment', 'other']

/** The case's deposit % (chosen when publishing: 20/30/40/50), else the charity policy, else 30. */
export const caseDepositPct = (state, c) => c?.depositPct ?? state?.data?.charity?.policy?.depositPct ?? DEPOSIT_PCT
/** Deposit / rest of a case at its own deposit %. */
export const caseSplit = (state, c) => depositSplit(c.total, caseDepositPct(state, c))

/** Stage index for the 5-step indicator (5 = every step done). */
export function paymentStage(c) {
  switch (c?.status) {
    case 'awaitingDeposit':
      return c.dateConfirmedAt ? 2 : 1
    case 'booked':
      return 3
    case 'invoice':
    case 'dispute':
      return 4
    case 'completed':
      return 5
    default:
      return 0
  }
}

/** The date the deposit must be released by: appointment − 3 days, never before tomorrow. */
export function depositDueBy(appointmentIso, today = DEMO_TODAY) {
  const due = addDays(String(appointmentIso).slice(0, 10), -DEPOSIT_DUE_DAYS)
  const floor = addDays(today, 1)
  return due < floor ? floor : due
}

/** The appointment a provider confirms for its chosen offer: the offer's earliest date at the provider's slot time. */
export function confirmedAppointment(offer, provider) {
  const day = offer?.earliest ?? addDays(DEMO_TODAY, 7)
  return `${day}T${provider?.slotTime ?? DEFAULT_SLOT}:00+03:00`
}

const txOf = (state, caseId) => state.data.transactions.filter((t) => t.caseId === caseId)
const sum = (list) => list.reduce((s, x) => s + x.amount, 0)

/** The case's invoice (when one arrived) and its extras against the 5% cap. */
export function invoiceView(state, c) {
  const inv = c?.invoiceId ? (state.data.invoices.find((i) => i.id === c.invoiceId) ?? null) : null
  if (!inv) return null
  const lines = (inv.lines ?? []).map((l, index) => ({ ...l, index }))
  const extras = lines.filter((l) => l.extra)
  const used = sum(extras)
  return { invoice: inv, lines, extras, used, cap: extrasCap(c.total, used), total: inv.amount }
}

/** The open (or decided) dispute of a case, if any. */
export const caseDispute = (state, caseId) => (state.data.disputes ?? []).find((d) => d.caseId === caseId) ?? null

/**
 * The money model of one case for the Payment tab.
 * → { split: { deposit, rest }, hold: { funded, paidOut, held }, deposit: { amount, status: 'waiting'|'released', at, by },
 *     rest: { amount, status: 'held'|'released', at }, extras: null | { amount, status: 'due'|'released', id, at },
 *     onHold: null | { amount, items } (dispute), total, approve: { fromHold, extras, toProvider } }
 */
export function paymentView(state, c) {
  if (!c || c.total == null) return null
  const split = caseSplit(state, c)
  const txs = txOf(state, c.id)
  const depTx = txs.find((t) => t.kind === 'deposit' && t.direction === 'out')
  const finals = txs.filter((t) => t.kind === 'final' && t.direction === 'out' && t.status === 'paid')
  const extIn = txs.find((t) => t.kind === 'extras' && t.direction === 'in')
  const extOut = txs.find((t) => t.kind === 'extrasRelease' && t.direction === 'out' && t.status === 'paid')
  const dispute = caseDispute(state, c.id)
  const open = dispute && dispute.status === 'review' ? dispute : null
  const deposit = { amount: split.deposit, status: depTx?.status === 'paid' ? 'released' : 'waiting', at: depTx?.at ?? null, by: depTx?.approvedBy ?? null }
  const restPaid = sum(finals)
  const rest = { amount: split.rest, status: restPaid > 0 ? 'released' : 'held', at: finals[0]?.at ?? null }
  const extras = extIn ? { id: extIn.id, amount: extIn.amount, status: extOut ? 'released' : extIn.status === 'received' ? 'arrived' : 'due', at: extOut?.at ?? (extIn.status === 'received' ? extIn.at : null) } : null
  const extrasDue = extras && extras.status === 'due' ? extras.amount : 0
  const fromHold = rest.status === 'held' ? split.rest : 0
  return {
    split,
    hold: caseHold(state, c.id),
    deposit,
    rest,
    extras,
    onHold: open ? { amount: open.amount, items: open.items } : null,
    // While a dispute is open the undisputed part of rest + extras is released; the disputed amount stays held.
    releasedDuringDispute: open ? releasableDuringDispute(split.rest + (extras?.amount ?? 0), open.amount) : 0,
    total: c.total + (extras?.amount ?? 0),
    approve: { fromHold, extras: extrasDue, toProvider: fromHold + extrasDue },
  }
}

/* ---------------- guards: { ok } | { ok: false, reason } (reason → a disabled tooltip / an action refusal) ---------------- */

export function canReleaseDeposit(state, c) {
  if (!c || c.status !== 'awaitingDeposit') return { ok: false, reason: 'notAwaiting' }
  if (!c.dateConfirmedAt) return { ok: false, reason: 'notConfirmed' }
  if (!userCan(state, 'releasePayments')) return { ok: false, reason: 'role' }
  return { ok: true }
}

export function canApproveInvoice(state, c) {
  const iv = c?.status === 'invoice' ? invoiceView(state, c) : null
  if (!iv) return { ok: false, reason: 'noInvoice' }
  if (!userCan(state, 'approveInvoices')) return { ok: false, reason: 'role' }
  // Extras over the 5% cap can't be approved with the invoice: they go to a dispute.
  if (!iv.cap.within) return { ok: false, reason: 'overCap' }
  return { ok: true }
}

/** Only extras can be disputed (the agreed offer can't), and it's a money dispute: admin and finance. */
export function canOpenDispute(state, c) {
  const iv = c?.status === 'invoice' ? invoiceView(state, c) : null
  if (!iv) return { ok: false, reason: 'noInvoice' }
  if (!iv.extras.length) return { ok: false, reason: 'noExtras' }
  if (!userCan(state, 'openDispute')) return { ok: false, reason: 'role' }
  return { ok: true }
}

/** Replying in the thread isn't a money action: the case manager may too (matrix «غير مالي»). */
export function canReplyDispute(state, c) {
  const d = c?.status === 'dispute' ? caseDispute(state, c.id) : null
  if (!d || d.status !== 'review') return { ok: false, reason: 'noDispute' }
  if (!userCan(state, 'replyDispute')) return { ok: false, reason: 'role' }
  return { ok: true }
}

export function canMessageProvider(state, c) {
  if (!c?.providerId || !isPaymentCase(c)) return { ok: false, reason: 'noProvider' }
  if (!userCan(state, 'messageProvider')) return { ok: false, reason: 'role' }
  return { ok: true }
}

/** Approving one extra before the invoice (flow 14): it must fit the 5% cap. */
export function canApproveExtra(state, c, lineIndex) {
  const iv = invoiceView(state, c)
  const line = iv?.lines[lineIndex]
  if (!iv || c.status !== 'invoice' || !line?.extra) return { ok: false, reason: 'noExtra' }
  if (line.extra === 'approved') return { ok: false, reason: 'approved' }
  if (!userCan(state, 'approveInvoices')) return { ok: false, reason: 'role' }
  // The pending line is already counted in `used`; the cap check is on the whole set.
  if (!iv.cap.within) return { ok: false, reason: 'overCap' }
  return { ok: true }
}

/* ---------------- ids ---------------- */

export const nextReleaseId = (s) => {
  const max = Math.max(RELEASE_ID_FLOOR, ...s.data.transactions.map((t) => Number(/^RL-48-(\d+)$/.exec(t.id)?.[1] ?? 0)))
  return `RL-48-${String(max + 1).padStart(4, '0')}`
}
export const nextDisputeId = (s) => {
  const max = Math.max(DISPUTE_ID_FLOOR, ...(s.data.disputes ?? []).map((d) => Number(/^DP-(\d+)$/.exec(d.id)?.[1] ?? 0)))
  return `DP-${String(max + 1).padStart(4, '0')}`
}
