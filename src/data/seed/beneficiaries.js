// Beneficiaries (WAVE1_SEED_MAP §3): the 11 drawn rows + the two case beneficiaries Figma draws without a B-number
// (ids B-0136 / B-0137 assigned here, below B-0155 so the next new file is B-0156 as drawn). The other drawn totals (46 all) are aggregates: the rest of the list arrives
// with the Beneficiaries wave (Wave 6). status: active (has an open case) · inTreatment · none · archived.
import { h, JUM1, JUM2, RAJAB, tx } from './h'

const b = (id, ar, en, iniAr, iniEn, age, sex, city, district, status, updated, extra = {}) => ({
  id,
  name: tx(ar, en),
  initials: tx(iniAr, iniEn),
  age,
  sex,
  city,
  district,
  status,
  updatedOn: updated,
  ...extra,
})
const RIYADH = tx('الرياض', 'Riyadh')

export const beneficiaries = [
  b('B-0142', 'سعد الدوسري', 'Saad Al-Dosari', 'سد', 'SD', 64, 'm', RIYADH, tx('السويدي', 'Al-Suwaidi'), 'active', h(RAJAB, 1), {
    mobileMasked: '05•• ••• 412', // as drawn on CH-0318 (B 2009:8287); the same ending as Haila's is a Figma coincidence
  }),
  b('B-0151', 'هيلة العتيبي', 'Haila Al-Otaibi', 'هع', 'HO', 58, 'f', RIYADH, tx('النسيم', 'Al-Naseem'), 'active', h(RAJAB, 5), {
    mobileMasked: '05•• ••• 412',
    channels: ['sms', 'whatsapp'],
  }),
  b('B-0155', 'عبدالعزيز الشهري', 'Abdulaziz Al-Shehri', 'عش', 'AS', 52, 'm', RIYADH, tx('بدر', 'Badr'), 'active', h(RAJAB, 6), { addedOn: h(RAJAB, 3) }),
  b('B-0117', 'فاطمة الزهراني', 'Fatimah Al-Zahrani', 'فز', 'FZ', 47, 'f', tx('الخرج', 'Al-Kharj'), tx('الخالدية', 'Al-Khalidiyah'), 'inTreatment', h(RAJAB, 2)),
  b('B-0128', 'محمد العنزي', 'Mohammed Al-Anazi', 'مع', 'MA', 39, 'm', RIYADH, tx('الشفا', 'Al-Shifa'), 'inTreatment', h(RAJAB, 4), {
    fullName: tx('محمد سعد العنزي', 'Mohammed Saad Al-Anazi'),
    nationalId: '1087421437',
    dob: h(10, 9, 1408),
    nationality: tx('سعودي', 'Saudi'),
    marital: tx('متزوج · 3 أطفال', 'Married · 3 children'),
    mobile: '0559 214 237',
    whatsappSameAsMobile: true,
    email: null,
    prefers: ['whatsapp', 'sms'],
    altContact: { name: tx('زوجته نورة', 'His wife Noura'), mobile: '0551 330 902' },
    address: 'RSFA 3127',
    social: { monthlyIncome: 380000, household: 5, insurance: false, assessedOn: h(JUM1, 14), assessedBy: 'U-02' },
    eligibleUntil: h(9, 29), // Figma «30 رمضان 1448» doesn't exist (29 days): last day of Ramadan (Conflict 9)
    hasAppAccount: false,
    note: { by: 'U-02', on: h(RAJAB, 4), text: tx('يخاف من التخدير، طلب يكون معه زوجته يوم الزراعة. نسّقنا مع المركز.', 'He’s anxious about anaesthesia and asked for his wife to be with him on the day. We arranged it with the centre.') },
  }),
  b('B-0096', 'نوال الحربي', 'Nawal Al-Harbi', 'نح', 'NH', 44, 'f', RIYADH, tx('العزيزية', 'Al-Aziziyah'), 'none', h(JUM2, 23)),
  b('B-0102', 'ريان المالكي', 'Rayan Al-Malki', 'رم', 'RM', 9, 'm', RIYADH, tx('الملز', 'Al-Malaz'), 'none', h(JUM1, 17), { guardian: tx('عبدالله', 'Abdullah') }),
  b('B-0089', 'منيرة الشمري', 'Munirah Al-Shammari', 'مش', 'MS', 71, 'f', tx('الدرعية', 'Diriyah'), tx('العمارية', 'Al-Ammariyah'), 'none', h(JUM1, 30)),
  b('B-0074', 'خالد السبيعي', 'Khalid Al-Subaie', 'خس', 'KS', 36, 'm', null, null, 'archived', h(JUM2, 20), { archiveReason: tx('صار عنده تأمين', 'Now has insurance') }),
  b('B-0061', 'سلطان القرني', 'Sultan Al-Qarni', 'سق', 'SQ', 55, 'm', null, null, 'archived', h(JUM1, 3), {
    archiveReason: tx('انتقل خارج منطقة الجمعية', 'Moved outside the charity’s area'),
    completedCasesNotDrawn: 2,
  }),
  b('B-0048', 'لطيفة الدوسري', 'Latifah Al-Dosari', 'لد', 'LD', 62, 'f', null, null, 'archived', h(4, 12), { archiveReason: tx('طلبت إيقاف الدعم', 'Asked to stop support') }),
  // Drawn on cases without a B-number:
  b('B-0136', 'عبدالله القرني', 'Abdullah Al-Qarni', 'عق', 'AQ', null, 'm', RIYADH, null, 'active', h(RAJAB, 5)),
  b('B-0137', 'سلطان الحربي', 'Sultan Al-Harbi', 'سح', 'SH', null, 'm', RIYADH, null, 'none', h(JUM2, 10)),
]
