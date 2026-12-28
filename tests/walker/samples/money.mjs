// Walker values + hints. Format:
//   '<data-tour id or raw selector>': 'text' | ({ locale, rnd, url }) => 'text'   → what to type in that field (default:
//                                                                                its current value, else '10')
//   '$step:<tour key>:<step key>': async ({ page, target, locale, rnd }) => {}   → do the step yourself (the walker's
//                                                                                generic press / fill can't), then return
// One object for all samples files: a selector gets ONE value. If two groups need different text in the same field,
// make it a function of url.
export default {
  // The /payments filter bar search (Payments: case or reference; Invoices & receipts: invoice or case).
  'main [data-slot="filter-bar"] input': () => 'CH-03',
  // Message the provider (booked case).
  'message-text': ({ locale }) => (locale === 'ar' ? 'نبي نتأكد من موعد التجهيز قبل الزيارة' : 'Please confirm the preparation before the visit'),
}
