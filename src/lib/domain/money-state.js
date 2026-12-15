// Store-level money: what is funded, paid out and still held in Nabdi per case (brief §6b).
import { stillHeld } from './money'

/** { funded, paidOut, held } in halalas for one case. Only received funding counts. */
export function caseHold(state, caseId) {
  let funded = 0
  let paidOut = 0
  for (const t of state.data.transactions) {
    if (t.caseId !== caseId) continue
    if (t.direction === 'in' && t.status === 'received') funded += t.amount
    if (t.direction === 'out' && t.status === 'paid') paidOut += t.amount
  }
  return { funded, paidOut, held: stillHeld(funded, paidOut) }
}

/** Totals over every case with money still held: { funded, held, cases }. */
export function holdTotals(state) {
  const ids = [...new Set(state.data.transactions.map((t) => t.caseId))]
  let funded = 0
  let held = 0
  let cases = 0
  for (const id of ids) {
    const x = caseHold(state, id)
    if (x.held > 0) {
      funded += x.funded
      held += x.held
      cases += 1
    }
  }
  return { funded, held, cases }
}
