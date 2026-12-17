// Ledger history (Wave 6, WAVE6_PAYMENTS_BILLS_MAP §7): Nabdi's monthly ledger before and around the detailed seed.
// The seed details only the transactions the frames draw; earlier activity is kept as monthly ARCHIVE totals that are
// NOT in `transactions`. A month's figures = archive + every transaction dated in that month, so anything the demo
// does (release a deposit, approve an invoice) adds on top and every figure stays computed from the store.
//   spent        payouts to providers (out, paid), halalas — «صرفتوا في 1448» / Reports monthly spend
//   transactions count of ledger entries (in + out) — the monthly statement rows «14 عملية»
// Archive = drawn month total − the seeded transactions of that month (Reports months, brief §6b: 48,200 · 61,900 ·
// 55,300 · 72,400 · 64,100 · 68,350 · 42,400 = 412,650; statements Jum II 14 · Jum I 9 · Rabi II 11 · Rabi I 7).
// casesBefore = cases paid in 1448 that have no seeded transaction (23 drawn − CH-0295, CH-0288, CH-0309, CH-0312).
import { sar } from './h'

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
}
