// Ledger history (Wave 6, WAVE6_PAYMENTS_BILLS_MAP §7): Nabdi's monthly ledger before and around the detailed seed.
// The seed details only the transactions the frames draw; earlier activity is kept as monthly ARCHIVE totals that are
// NOT in `transactions`. A month's figures = archive + every transaction dated in that month, so anything the demo
// does (release a deposit, approve an invoice) adds on top and every figure stays computed from the store.
//   spent        payouts to providers (out, paid), halalas — «صرفتوا في 1448» / Reports monthly spend
//   transactions count of ledger entries (in + out) — the monthly statement rows «14 عملية»
// Archive = drawn month total − the seeded transactions of that month (Reports months, brief §6b: 48,200 · 61,900 ·
// 55,300 · 72,400 · 64,100 · 68,350 · 42,400 = 412,650; statements Jum II 14 · Jum I 9 · Rabi II 11 · Rabi I 7).
// casesBefore = cases paid in 1448 that have no seeded transaction (23 drawn − CH-0295, CH-0288, CH-0309, CH-0312).
// years (Wave 7, WAVE7_REPORTS_MAP §7.3): the Reports archive per Hijri year, same rule ("before" = activity not in
// `transactions`; the live store adds on top). The case set behind every Reports card = cases with a payout in the
// period, so 1448 = 19 archived + the 4 seeded paid cases = 23. providers sum to the year's archived spend
// (1448: 359,920 = 412,650 − 52,730 seeded payouts; 1447: 538,900). saved = what choosing saved vs the highest offer.
import { sar } from './h'

const p = (cases, riyals) => ({ cases, amount: sar(riyals) })
const spent = (list) => Object.fromEntries(list.map((r, i) => [i + 1, { spent: sar(r), transactions: null }]))

export const ledger = {
  year: 1448,
  months: {
    1: { spent: sar(48200), transactions: null },
    2: { spent: sar(61900), transactions: null },
    3: { spent: sar(55300), transactions: 7 },
    4: { spent: sar(72400), transactions: 11 },
    5: { spent: sar(64100), transactions: 8 }, // 9 drawn − TR-48-2079
    6: { spent: sar(21290), transactions: 6 }, // 68,350 − 47,060 seeded payouts · 14 drawn − 8 seeded
    7: { spent: sar(36730), transactions: 0 }, // 42,400 so far − RL-48-0871 5,670
  },
  casesBefore: 19,
  years: {
    1448: {
      casesBefore: 19,
      beneficiariesBefore: 17,
      extras: sar(9870),
      saved: sar(96400),
      choose: { days: 114, cases: 19 },
      path: { direct: 11, committee: 8 },
      specialty: { ortho: 6, cardio: 4, eye: 4, dental: 2, physio: 3 },
      providers: { 'P-RAWA': p(3, 133140), 'P-SAMA': p(3, 84400), 'P-RUYA': p(4, 52800), 'P-NAJD': p(2, 26230), 'P-HARAKA': p(3, 18600), 'P-WATEEN': p(2, 18400), 'P-NAHAR': p(1, 14900), 'P-BASEERA': p(1, 11450) },
    }, // months = ledger.months
    1447: {
      months: spent([38500, 41200, 44800, 39600, 47300, 52100, 45900, 49400, 58700, 36200, 42600, 42600]), // 538,900
      casesBefore: 31,
      beneficiariesBefore: 28,
      extras: sar(12450),
      saved: sar(121300),
      choose: { days: 217, cases: 31 },
      path: { direct: 19, committee: 12 },
      specialty: { ortho: 8, cardio: 6, eye: 5, dental: 5, physio: 4, other: 3 },
      providers: { 'P-RAWA': p(7, 214300), 'P-SAMA': p(6, 131500), 'P-RUYA': p(5, 63900), 'P-NAJD': p(5, 48200), 'P-HARAKA': p(4, 27400), 'P-WATEEN': p(2, 26800), 'P-NAHAR': p(1, 14600), 'P-BASEERA': p(1, 12200) },
    },
  },
}
