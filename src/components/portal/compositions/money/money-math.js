// Pure money helpers for the payments & execution compositions (brief §6b). All amounts in halalas.
// Worked examples (unit-test them): CH-0321 8,900 → deposit 30% 2,670 / rest 6,230;
// CH-0309 62,400 → cap 5% 3,120; extras 1,800 + 950 = 2,750 = 4.4% of the offer, 88.1% of the cap.

/** Deposit split: { deposit, rest } (deposit rounded to the halala, rest = total − deposit). */
export function depositSplit(totalHalalas, depositPct = 30) {
  const deposit = Math.round((totalHalalas * depositPct) / 100)
  return { deposit, rest: totalHalalas - deposit }
}

/**
 * Extras against the cap. Returns
 * { cap, used, ofOfferPct (one decimal, e.g. 4.4), ratio (used / cap, 0–1+), within (used ≤ cap) }.
 */
export function extrasCap(offerHalalas, usedHalalas, capPct = 5) {
  const cap = Math.round((offerHalalas * capPct) / 100)
  const ofOfferPct = offerHalalas > 0 ? Math.round((usedHalalas / offerHalalas) * 1000) / 10 : 0
  return { cap, used: usedHalalas, ofOfferPct, ratio: cap > 0 ? usedHalalas / cap : 0, within: usedHalalas <= cap }
}

/** Still held in Nabdi = funded − released (never below 0). */
export const stillHeld = (fundedHalalas, releasedHalalas) => Math.max(0, fundedHalalas - releasedHalalas)

/** 0–100 share for a 6 px meter bar. */
export const percentOf = (part, whole) => (whole > 0 ? Math.max(0, Math.min(100, (part / whole) * 100)) : 0)
