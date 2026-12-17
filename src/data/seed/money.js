// Money (WAVE1_SEED_MAP §7), pre-choice: TR-48-2213 (CH-0321 hold funding) happens when the demo chooses Al-Ruya.
// transactions: direction in = from the charity to the Nabdi hold, out = from the hold to the provider.
// Held per case = funded (in) − paid out (out): CH-0309 43,680 + CH-0312 13,230 = 56,910 still held of 81,300 funded.
import { h, ht, JUM1, JUM2, RAJAB, sar, tx } from './h'

export const transactions = [
  { id: 'RL-48-0871', kind: 'deposit', caseId: 'CH-0312', providerId: 'P-NAJD', direction: 'out', amount: sar(5670), status: 'paid', at: ht(RAJAB, 4, '11:20'), approvedBy: 'U-01' },
  { id: 'CH-0309-EXT', kind: 'extras', caseId: 'CH-0309', providerId: 'P-RAWA', direction: 'in', amount: sar(2750), status: 'awaitingTransfer', at: ht(RAJAB, 2, '12:00') },
  { id: 'RL-48-0846', kind: 'deposit', caseId: 'CH-0309', providerId: 'P-RAWA', direction: 'out', amount: sar(18720), status: 'paid', at: ht(JUM2, 22, '12:00'), approvedBy: 'U-01' }, // «انحرر 22 جمادى الآخرة» (B 2021:2347)
  { id: 'TR-48-2187', kind: 'holdFunding', caseId: 'CH-0312', providerId: 'P-NAJD', direction: 'in', amount: sar(18900), status: 'received', at: ht(JUM2, 28, '12:00') },
  { id: 'TR-48-2164', kind: 'holdFunding', caseId: 'CH-0309', providerId: 'P-RAWA', direction: 'in', amount: sar(62400), status: 'received', at: ht(JUM2, 20, '12:00') }, // held on the choice (20 Jumada II)
  { id: 'RL-48-0832', kind: 'final', caseId: 'CH-0295', providerId: 'P-RAWA', direction: 'out', amount: sar(11578), status: 'paid', at: ht(JUM2, 23, '12:00'), approvedBy: 'U-01' },
  { id: 'RL-48-0815', kind: 'final', caseId: 'CH-0288', providerId: 'P-SAMA', direction: 'out', amount: sar(8260), status: 'paid', at: ht(JUM2, 15, '12:00'), approvedBy: 'U-01' },
  // Earlier, completed cases (inferred so their holds net to zero; not drawn in the 30-day list)
  { id: 'TR-48-2101', kind: 'holdFunding', caseId: 'CH-0295', providerId: 'P-RAWA', direction: 'in', amount: sar(16540), status: 'received', at: ht(JUM2, 2, '12:00') },
  { id: 'RL-48-0790', kind: 'deposit', caseId: 'CH-0295', providerId: 'P-RAWA', direction: 'out', amount: sar(4962), status: 'paid', at: ht(JUM2, 9, '12:00'), approvedBy: 'U-01' },
  { id: 'TR-48-2079', kind: 'holdFunding', caseId: 'CH-0288', providerId: 'P-SAMA', direction: 'in', amount: sar(11800), status: 'received', at: ht(JUM1, 28, '12:00') },
  { id: 'RL-48-0772', kind: 'deposit', caseId: 'CH-0288', providerId: 'P-SAMA', direction: 'out', amount: sar(3540), status: 'paid', at: ht(JUM2, 3, '12:00'), approvedBy: 'U-01' },
]

/** Invoices & receipts (§7c). CH-0309's final invoice keeps the list number (Conflict 17). */
export const invoices = [
  { id: 'INV-RW-1448-0912', kind: 'taxInvoice', caseId: 'CH-0309', providerId: 'P-RAWA', issuedOn: h(RAJAB, 2), amount: sar(65150), status: 'awaitingApproval',
    lines: [
      { label: tx('جراحة التثبيت والتنويم 3 ليالي', 'Fusion surgery and a 3-night stay'), sub: tx('العرض المتفق عليه', 'Agreed offer'), offer: true, amount: sar(62400) },
      { label: tx('ليلة تنويم إضافية', 'Extra night’s stay'), short: tx('الليلة الإضافية', 'extra night'), extra: 'approved', approvedBy: 'U-01', approvedOn: h(JUM2, 29), amount: sar(1800) },
      { label: tx('دعامة ظهر طبية', 'Medical back brace'), short: tx('دعامة الظهر', 'Back brace'), extra: 'notPreApproved', amount: sar(950),
        // The hospital's reply if the charity disputes it (simulated, B 2021:2940).
        disputeReply: tx('طلبها الجراح بعد العملية عشان ثبات الفقرات، ومرفق التقرير الطبي.', 'The surgeon prescribed it after surgery to stabilise the spine; the medical report is attached.') },
    ] },
  { id: 'RC-NJ-1448-0233', kind: 'receipt', txId: 'RL-48-0871', caseId: 'CH-0312', providerId: 'P-NAJD', issuedOn: h(RAJAB, 4), amount: sar(5670), status: 'paid' },
  { id: 'RC-RW-1448-0901', kind: 'receipt', txId: 'RL-48-0846', caseId: 'CH-0309', providerId: 'P-RAWA', issuedOn: h(JUM2, 22), amount: sar(18720), status: 'paid' },
  { id: 'INV-RW-1448-0874', kind: 'taxInvoice', caseId: 'CH-0295', providerId: 'P-RAWA', issuedOn: h(JUM2, 21), amount: sar(16540), status: 'paid',
    lines: [
      { label: tx('أجر العملية والجراح', 'Surgery and surgeon fee'), amount: sar(6800) },
      { label: tx('غرفة العمليات والتخدير', 'Operating room and anaesthesia'), amount: sar(4200) },
      { label: tx('تنويم ليلة وحدة', 'One night’s stay'), amount: sar(1450) },
      { label: tx('تحاليل وأشعة قبل العملية', 'Pre-op tests and imaging'), amount: 118261 },
      { label: tx('أدوية ومستلزمات', 'Medicines and supplies'), amount: sar(750) },
    ],
    // Lines here are NET (before VAT): subtotal 14,382.61 + VAT 2,157.39 = 16,540.00 (C 2012:4275). Other invoices'
    // lines are VAT-inclusive (INV-RW-1448-0912: they sum to its total).
    linesNet: true,
    approvedBy: 'U-01',
    approvedOn: h(JUM2, 22) },
  { id: 'INV-SM-1448-0412', kind: 'taxInvoice', caseId: 'CH-0288', providerId: 'P-SAMA', issuedOn: h(JUM2, 14), amount: sar(11800), status: 'paid' },
  { id: 'INV-HR-1448-0157', kind: 'taxInvoice', caseId: 'CH-0279', providerId: 'P-HARAKA', issuedOn: h(JUM1, 30), amount: sar(4800), status: 'paid' },
  { id: 'INV-SM-1448-0388', kind: 'taxInvoice', caseId: 'CH-0270', providerId: 'P-SAMA', issuedOn: h(JUM1, 17), amount: sar(7350), status: 'paid' },
]
