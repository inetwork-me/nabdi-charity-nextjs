// Money rules (brief §6b, DESIGN_LOG Decisions). All amounts in halalas (integer); VAT 15% lives in src/lib/money.js.
// The pure maths sits here so the store, the pages and the money compositions share one source.
export { VAT_RATE, vat, withVat, netFromGross, vatFromGross, sar, toRiyals, formatMoney } from '@/lib/money'

export const DEPOSIT_PCT = 30 // released to the provider after they confirm the date
export const EXTRAS_CAP_PCT = 5 // extras need approval and are capped at 5% of the chosen offer
export const COMMITTEE_THRESHOLD = 5_000_000 // 50,000 SAR in halalas: above it the choice goes to the committee
export const COMMITTEE_MAJORITY = 3 // of
export const COMMITTEE_MEMBERS = 4
export const COMMITTEE_HOURS = 48

/** Deposit split: { deposit, rest } (deposit rounded to the halala, rest = total − deposit). */
export function depositSplit(totalHalalas, depositPct = DEPOSIT_PCT) {
  const deposit = Math.round((totalHalalas * depositPct) / 100)
  return { deposit, rest: totalHalalas - deposit }
}

/**
 * Extras against the cap. Returns
 * { cap, used, ofOfferPct (one decimal, e.g. 4.4), ratio (used / cap, 0–1+), within (used ≤ cap) }.
 */
export function extrasCap(offerHalalas, usedHalalas, capPct = EXTRAS_CAP_PCT) {
  const cap = Math.round((offerHalalas * capPct) / 100)
  const ofOfferPct = offerHalalas > 0 ? Math.round((usedHalalas / offerHalalas) * 1000) / 10 : 0
  return { cap, used: usedHalalas, ofOfferPct, ratio: cap > 0 ? usedHalalas / cap : 0, within: usedHalalas <= cap }
}

/** Would approving `extraHalalas` more stay within the cap? */
export const fitsCap = (offerHalalas, usedHalalas, extraHalalas, capPct = EXTRAS_CAP_PCT) =>
  usedHalalas + extraHalalas <= Math.round((offerHalalas * capPct) / 100)

/** Still held in Nabdi = funded − released − (refunded) (never below 0). */
export const stillHeld = (fundedHalalas, releasedHalalas, refundedHalalas = 0) => Math.max(0, fundedHalalas - releasedHalalas - refundedHalalas)

/** A dispute holds only its own amount: what can still be released while it is open. */
export const releasableDuringDispute = (dueHalalas, disputedHalalas) => Math.max(0, dueHalalas - disputedHalalas)

/** Does this offer total need the committee? (strictly above 50,000 SAR) */
export const needsCommittee = (offerHalalas, threshold = COMMITTEE_THRESHOLD) => offerHalalas > threshold

/** Committee outcome from votes [{ vote: 'approve'|'reject'|null }]: 'approved' | 'rejected' | 'open'. */
export function committeeOutcome(votes, { majority = COMMITTEE_MAJORITY, members = COMMITTEE_MEMBERS } = {}) {
  const approve = votes.filter((v) => v.vote === 'approve').length
  const reject = votes.filter((v) => v.vote === 'reject').length
  if (approve >= majority) return 'approved'
  if (reject > members - majority) return 'rejected'
  return 'open'
}

/** 0–100 share for a 6 px meter bar. */
export const percentOf = (part, whole) => (whole > 0 ? Math.max(0, Math.min(100, (part / whole) * 100)) : 0)
