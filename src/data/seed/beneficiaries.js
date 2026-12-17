// Beneficiaries (WAVE1_SEED_MAP §3, WAVE6_BENEFICIARIES_MAP §6; brief §6a: 46 records). All people, IDs and numbers are
// FICTIONAL. 13 records are drawn in Figma (the 11 list rows + B-0136 / B-0137 drawn on cases without a B-number); the
// other 33 fill the drawn totals: All 46 · with active cases 5 · treatment completed since 1448 = 21 · archived 9 ·
// 6 new this month. Every count is COMPUTED (src/lib/domain/beneficiaries.js), never stored:
//   status       = from the cases (an open non-draft case before the choice → «حالة نشطة»; chosen, not completed →
//                  «في التنفيذ»; none open → «بدون حالة») or `archived: { on, by, reason }` («مؤرشف»).
//   age          = Hijri age from `dob` when present, else the stored `age` (drawn rows without a birth date).
//   history      = older completed cases kept on the file only (no case page): { caseId, title, providerId,
//                  completedOn, total } — they count for «اكتمل علاجهم» and the profile's Cases tab.
//   addedOn      = when the file was added (Rajab 1448 → «جدد هالشهر»).
// The next file number is B-0156 (as the saved toast draws it): no id here is above B-0155.
import { h, JUM1, JUM2, RAJAB, sar, tx } from './h'

/* ---------- cities and districts of the charity's area (Riyadh region) — form Selects + list filter ---------- */
const d = (key, ar, en) => ({ key, name: tx(ar, en) })
export const BEN_CITIES = [
  {
    key: 'riyadh',
    name: tx('الرياض', 'Riyadh'),
    districts: [
      d('suwaidi', 'السويدي', 'Al-Suwaidi'),
      d('naseem', 'النسيم', 'Al-Naseem'),
      d('badr', 'بدر', 'Badr'),
      d('shifa', 'الشفا', 'Al-Shifa'),
      d('aziziyah', 'العزيزية', 'Al-Aziziyah'),
      d('malaz', 'الملز', 'Al-Malaz'),
      d('uraija', 'العريجاء', 'Al-Uraija'),
      d('olaya', 'العليا', 'Al-Olaya'),
      d('rawdah', 'الروضة', 'Al-Rawdah'),
      d('sulay', 'السلي', 'Al-Sulay'),
      d('yarmouk', 'اليرموك', 'Al-Yarmouk'),
      d('dhahratLaban', 'ظهرة لبن', 'Dhahrat Laban'),
      d('fayha', 'الفيحاء', 'Al-Fayha'),
      d('manar', 'المنار', 'Al-Manar'),
      d('khaleej', 'الخليج', 'Al-Khaleej'),
      d('namar', 'نمار', 'Namar'),
      d('hamra', 'الحمراء', 'Al-Hamra'),
      d('murabba', 'المربع', 'Al-Murabba'),
      d('darAlBaida', 'الدار البيضاء', 'Al-Dar Al-Baida'),
    ],
  },
  {
    key: 'kharj',
    name: tx('الخرج', 'Al-Kharj'),
    districts: [d('khalidiyah', 'الخالدية', 'Al-Khalidiyah'), d('yamamah', 'اليمامة', 'Al-Yamamah'), d('andalus', 'الأندلس', 'Al-Andalus'), d('salam', 'السلام', 'Al-Salam')],
  },
  {
    key: 'diriyah',
    name: tx('الدرعية', 'Diriyah'),
    districts: [d('ammariyah', 'العمارية', 'Al-Ammariyah'), d('awdah', 'العودة', 'Al-Awdah'), d('samhaniyah', 'السمحانية', 'Al-Samhaniyah')],
  },
  { key: 'majmaah', name: tx('المجمعة', 'Al-Majmaah'), districts: [d('faisaliyah', 'الفيصلية', 'Al-Faisaliyah'), d('matar', 'المطار', 'Al-Matar')] },
  { key: 'muzahimiyah', name: tx('المزاحمية', 'Al-Muzahimiyah'), districts: [d('nakheel', 'النخيل', 'Al-Nakheel'), d('zuhur', 'الزهور', 'Al-Zuhur')] },
  { key: 'zulfi', name: tx('الزلفي', 'Al-Zulfi'), districts: [d('rawdah', 'الروضة', 'Al-Rawdah'), d('hamra', 'الحمراء', 'Al-Hamra')] },
]
const city = (key) => BEN_CITIES.find((c) => c.key === key).name
const district = (cityKey, key) => BEN_CITIES.find((c) => c.key === cityKey).districts.find((x) => x.key === key).name
/** Archive reasons (seed + «سبب ثاني»): labels in messages beneficiaries.archiveReasons.* (gendered). */
export const ARCHIVE_REASONS = ['insurance', 'moved', 'stopped', 'other']

const b = (id, ar, en, iniAr, iniEn, age, sex, cityKey, districtKey, updated, extra = {}) => ({
  id,
  name: tx(ar, en),
  initials: tx(iniAr, iniEn),
  age,
  sex,
  city: cityKey ? city(cityKey) : null,
  district: cityKey && districtKey ? district(cityKey, districtKey) : null,
  updatedOn: updated,
  ...extra,
})
const archived = (on, reason, by = 'U-02') => ({ archived: { on, by, reason } })
const done = (caseId, ar, en, providerId, total, completedOn) => ({ caseId, title: tx(ar, en), providerId, total: sar(total), completedOn })

/* ---------- the 13 drawn records ---------- */
const DRAWN = [
  b('B-0142', 'سعد الدوسري', 'Saad Al-Dosari', 'سد', 'SD', 64, 'm', 'riyadh', 'suwaidi', h(RAJAB, 1), {
    mobileMasked: '05•• ••• 412', // as drawn on CH-0318 (B 2009:8287); the same ending as Haila's is a Figma coincidence
    addedOn: h(RAJAB, 1),
  }),
  b('B-0151', 'هيلة العتيبي', 'Haila Al-Otaibi', 'هع', 'HO', 58, 'f', 'riyadh', 'naseem', h(RAJAB, 5), {
    mobileMasked: '05•• ••• 412',
    channels: ['sms', 'whatsapp'],
    addedOn: h(JUM2, 18),
  }),
  b('B-0155', 'عبدالعزيز الشهري', 'Abdulaziz Al-Shehri', 'عش', 'AS', 52, 'm', 'riyadh', 'badr', h(RAJAB, 6), { addedOn: h(RAJAB, 3) }),
  b('B-0117', 'فاطمة الزهراني', 'Fatimah Al-Zahrani', 'فز', 'FZ', 47, 'f', 'kharj', 'khalidiyah', h(RAJAB, 2), { addedOn: h(4, 22) }),
  b('B-0128', 'محمد العنزي', 'Mohammed Al-Anazi', 'مع', 'MA', 39, 'm', 'riyadh', 'shifa', h(RAJAB, 4), {
    fullName: tx('محمد سعد العنزي', 'Mohammed Saad Al-Anazi'),
    nationalId: '1087421437',
    dob: h(10, 9, 1408),
    nationality: 'saudi',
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
    addedOn: h(7, 3, 1447),
    note: { by: 'U-02', on: h(RAJAB, 4), text: tx('يخاف من التخدير، طلب يكون معه زوجته يوم الزراعة. نسّقنا مع المركز.', 'He’s anxious about anaesthesia and asked for his wife to be with him on the day. We arranged it with the centre.') },
    // Documents (C 2007:3029): internal = charity only; shared = goes to the chosen provider anonymised.
    documents: [
      { id: 'BD-0128-1', name: tx('الهوية الوطنية', 'National ID'), kind: 'pdf', on: h(7, 3, 1447), visibility: 'internal' },
      { id: 'BD-0128-2', name: tx('التقييم الاجتماعي', 'Social assessment'), kind: 'pdf', on: h(JUM1, 14), visibility: 'internal' },
      { id: 'BD-0128-3', name: tx('تعريف بالراتب', 'Salary certificate'), kind: 'image', on: h(JUM1, 14), visibility: 'internal' },
      { id: 'BD-0128-4', name: tx('تقرير الأسنان والأشعة المقطعية', 'Dental report and CT scan'), kind: 'pdf', on: h(JUM2, 28), visibility: 'shared', caseId: 'CH-0312' },
    ],
  }),
  b('B-0096', 'نوال الحربي', 'Nawal Al-Harbi', 'نح', 'NH', 44, 'f', 'riyadh', 'aziziyah', h(JUM2, 23), { addedOn: h(4, 30) }),
  b('B-0102', 'ريان المالكي', 'Rayan Al-Malki', 'رم', 'RM', 9, 'm', 'riyadh', 'malaz', h(JUM1, 17), { guardian: tx('عبدالله', 'Abdullah'), addedOn: h(3, 9) }),
  b('B-0089', 'منيرة الشمري', 'Munirah Al-Shammari', 'مش', 'MS', 71, 'f', 'diriyah', 'ammariyah', h(JUM1, 30), { addedOn: h(2, 25) }),
  b('B-0074', 'خالد السبيعي', 'Khalid Al-Subaie', 'خس', 'KS', 36, 'm', null, null, h(JUM2, 20), { ...archived(h(JUM2, 20), 'insurance'), addedOn: h(1, 12) }),
  b('B-0061', 'سلطان القرني', 'Sultan Al-Qarni', 'سق', 'SQ', 55, 'm', null, null, h(JUM1, 3), {
    ...archived(h(JUM1, 3), 'moved'),
    addedOn: h(4, 2, 1447),
    history: [
      done('CH-0155', 'علاج طبيعي للركبة (8 جلسات)', 'Knee physiotherapy (8 sessions)', 'P-HARAKA', 3600, h(6, 10, 1447)),
      done('CH-0179', 'تنظير المعدة', 'Gastroscopy', 'P-NAHAR', 2900, h(9, 1, 1447)),
    ],
  }),
  b('B-0048', 'لطيفة الدوسري', 'Latifah Al-Dosari', 'لد', 'LD', 62, 'f', null, null, h(4, 12), { ...archived(h(4, 12), 'stopped'), addedOn: h(1, 20, 1447) }),
  // Drawn on cases without a B-number (B-0136 was renumbered from B-0160 so the next file is B-0156):
  b('B-0136', 'عبدالله القرني', 'Abdullah Al-Qarni', 'عق', 'AQ', null, 'm', 'riyadh', null, h(RAJAB, 5), { addedOn: h(JUM2, 4) }),
  b('B-0137', 'سلطان الحربي', 'Sultan Al-Harbi', 'سح', 'SH', null, 'm', 'riyadh', null, h(JUM2, 10), { addedOn: h(JUM2, 6) }),
]

/* ---------- the 33 extras (fictional; not drawn) ---------- */
// x(id, ar, en, iniAr, iniEn, sex, dob [y, m, d], city, district, extra)
const x = (id, ar, en, iniAr, iniEn, sex, [y, m, day], cityKey, districtKey, { nationalId, mobile, prefers = ['sms'], addedOn, updatedOn, ...extra }) =>
  b(id, ar, en, iniAr, iniEn, null, sex, cityKey, districtKey, updatedOn ?? extra.history?.at(-1)?.completedOn ?? addedOn, {
    dob: h(m, day, y),
    nationality: String(nationalId).startsWith('2') ? 'other' : 'saudi',
    nationalId,
    mobile,
    prefers,
    addedOn,
    ...extra,
  })
const WA = ['whatsapp', 'sms']

const EXTRAS = [
  // With a completed case in 1448 (15)
  x('B-0052', 'إبراهيم الشهراني', 'Ibrahim Al-Shahrani', 'إش', 'IS', 'm', [1385, 3, 12], 'riyadh', 'sulay', {
    nationalId: '1034871926', mobile: '0503 418 772', prefers: WA, addedOn: h(11, 4, 1447),
    history: [done('CH-0241', 'قسطرة قلبية علاجية', 'Therapeutic cardiac catheterisation', 'P-WATEEN', 23500, h(3, 14))],
  }),
  x('B-0057', 'حصة القحطاني', 'Hessa Al-Qahtani', 'حق', 'HQ', 'f', [1380, 7, 2], 'riyadh', 'rawdah', {
    nationalId: '1019736254', mobile: '0541 207 395', addedOn: h(12, 1, 1447),
    history: [done('CH-0247', 'عملية الماء الأبيض (العين اليسرى)', 'Cataract surgery (left eye)', 'P-RUYA', 8700, h(3, 22))],
  }),
  x('B-0066', 'ناصر العمري', 'Nasser Al-Omari', 'نع', 'NO', 'm', [1392, 11, 20], 'kharj', 'yamamah', {
    nationalId: '1052398417', mobile: '0558 630 184', prefers: WA, addedOn: h(1, 18),
    history: [done('CH-0252', 'علاج طبيعي للظهر (10 جلسات)', 'Back physiotherapy (10 sessions)', 'P-HARAKA', 4000, h(4, 5))],
  }),
  x('B-0069', 'موضي السهلي', 'Modhi Al-Sahli', 'مس', 'MS', 'f', [1378, 1, 15], 'riyadh', 'dhahratLaban', {
    nationalId: '1008452731', mobile: '0505 922 461', addedOn: h(1, 25),
    history: [done('CH-0255', 'تبديل مفصل الورك', 'Hip replacement', 'P-RAWA', 41200, h(4, 19))],
  }),
  x('B-0071', 'تركي الرشيدي', 'Turki Al-Rashidi', 'تر', 'TR', 'm', [1400, 5, 8], 'riyadh', 'yarmouk', {
    nationalId: '1068213590', mobile: '0536 714 028', prefers: WA, addedOn: h(2, 3),
    history: [done('CH-0258', 'تنظير المعدة', 'Gastroscopy', 'P-NAHAR', 3100, h(4, 27))],
  }),
  x('B-0078', 'جواهر الدوسري', 'Jawaher Al-Dosari', 'جد', 'JD', 'f', [1395, 9, 1], 'riyadh', 'fayha', {
    nationalId: '1072954318', mobile: '0547 381 650', addedOn: h(2, 14),
    history: [done('CH-0261', 'سماعة طبية (أذن وحدة)', 'Hearing aid (one ear)', 'P-SAMA', 6400, h(JUM1, 6))],
  }),
  x('B-0081', 'فيصل المطيري', 'Faisal Al-Mutairi', 'فم', 'FM', 'm', [1388, 2, 25], 'diriyah', 'awdah', {
    nationalId: '1041627385', mobile: '0559 803 217', prefers: WA, addedOn: h(2, 20),
    history: [done('CH-0263', 'تفتيت حصوة الكلى بالمنظار', 'Endoscopic kidney stone removal', 'P-NAHAR', 12900, h(JUM1, 11))],
  }),
  x('B-0085', 'مها الحارثي', 'Maha Al-Harithi', 'مح', 'MH', 'f', [1403, 10, 3], 'riyadh', 'manar', {
    nationalId: '1079310462', mobile: '0532 146 908', addedOn: h(3, 1),
    history: [done('CH-0265', 'علاج عصب وتلبيسة', 'Root canal and crown', 'P-NAJD', 2600, h(JUM1, 20))],
  }),
  x('B-0091', 'سليمان الغامدي', 'Sulaiman Al-Ghamdi', 'سغ', 'SG', 'm', [1372, 6, 14], 'riyadh', 'murabba', {
    nationalId: '1003185947', mobile: '0504 275 813', addedOn: h(3, 8),
    history: [done('CH-0267', 'عملية الماء الأبيض (العين اليمنى)', 'Cataract surgery (right eye)', 'P-BASEERA', 7900, h(JUM1, 24))],
  }),
  x('B-0093', 'عبير الشمري', 'Abeer Al-Shammari', 'عش', 'AS', 'f', [1410, 4, 19], 'majmaah', 'faisaliyah', {
    nationalId: '1096402871', mobile: '0566 590 342', prefers: WA, addedOn: h(3, 15),
    history: [done('CH-0271', 'استئصال الزائدة الدودية', 'Appendix removal', 'P-SAMA', 9800, h(JUM2, 2))],
  }),
  x('B-0099', 'يوسف العنزي', 'Yousef Al-Anazi', 'يع', 'YA', 'm', [1436, 8, 7], 'riyadh', 'naseem', {
    nationalId: '1145820693', mobile: '0550 318 476', prefers: WA, addedOn: h(3, 26), guardian: tx('خالد', 'Khalid'),
    history: [done('CH-0273', 'تصحيح حَوَل العين', 'Squint correction', 'P-RUYA', 11300, h(JUM2, 4))],
  }),
  x('B-0104', 'سارة القرشي', 'Sarah Al-Qurashi', 'سق', 'SQ', 'f', [1398, 12, 10], 'riyadh', 'khaleej', {
    nationalId: '1063574129', mobile: '0548 962 107', addedOn: h(4, 6),
    history: [done('CH-0277', 'علاج طبيعي بعد كسر (8 جلسات)', 'Physiotherapy after a fracture (8 sessions)', 'P-HARAKA', 3200, h(JUM2, 9))],
  }),
  x('B-0108', 'حمد السبيعي', 'Hamad Al-Subaie', 'حس', 'HS', 'm', [1366, 3, 3], 'riyadh', 'hamra', {
    nationalId: '1000927364', mobile: '0505 641 239', addedOn: h(4, 14),
    history: [done('CH-0281', 'جهاز تنظيم ضربات القلب', 'Pacemaker', 'P-WATEEN', 38000, h(JUM2, 12))],
  }),
  x('B-0111', 'لمياء العتيبي', 'Lamya Al-Otaibi', 'لع', 'LO', 'f', [1405, 7, 22], 'riyadh', 'sulay', {
    nationalId: '1082641735', mobile: '0533 870 524', prefers: WA, addedOn: h(4, 25),
    history: [done('CH-0285', 'حشوات وخلع (4 أسنان)', 'Fillings and extractions (4 teeth)', 'P-NAJD', 1850, h(JUM2, 18))],
  }),
  x('B-0113', 'بندر الحربي', 'Bandar Al-Harbi', 'بح', 'BH', 'm', [1394, 1, 28], 'muzahimiyah', 'nakheel', {
    nationalId: '1058316270', mobile: '0569 205 731', addedOn: h(JUM1, 1),
    history: [done('CH-0287', 'إصلاح الفتق السري', 'Umbilical hernia repair', 'P-SAMA', 10400, h(JUM2, 20))],
  }),
  // No completed case in 1448 (8)
  x('B-0120', 'منى الزهراني', 'Muna Al-Zahrani', 'مز', 'MZ', 'f', [1390, 5, 5], 'riyadh', 'olaya', {
    nationalId: '1047259803', mobile: '0542 718 360', addedOn: h(8, 20, 1447),
    history: [done('CH-0198', 'تنظير القولون', 'Colonoscopy', 'P-NAHAR', 4200, h(10, 14, 1447))],
    updatedOn: h(JUM1, 8),
  }),
  x('B-0123', 'أحمد عبدالرحيم', 'Ahmed Abdulraheem', 'أع', 'AA', 'm', [1401, 8, 16], 'riyadh', 'namar', {
    nationalId: '2391046587', mobile: '0570 433 918', prefers: WA, addedOn: h(JUM1, 12),
  }),
  x('B-0125', 'غادة الشهري', 'Ghada Al-Shehri', 'غش', 'GS', 'f', [1412, 2, 2], 'kharj', 'andalus', {
    nationalId: '1103875246', mobile: '0551 962 735', addedOn: h(JUM1, 16),
  }),
  x('B-0131', 'عادل الدوسري', 'Adel Al-Dosari', 'عد', 'AD', 'm', [1383, 11, 9], 'riyadh', 'darAlBaida', {
    nationalId: '1026493158', mobile: '0507 384 625', addedOn: h(10, 2, 1447),
    history: [done('CH-0211', 'قسطرة قلبية تشخيصية', 'Diagnostic cardiac catheterisation', 'P-WATEEN', 13600, h(11, 26, 1447))],
    updatedOn: h(JUM1, 22),
  }),
  x('B-0133', 'رحمة عبدالقادر', 'Rahma Abdulqader', 'رع', 'RA', 'f', [1397, 3, 27], 'riyadh', 'malaz', {
    nationalId: '2418730965', mobile: '0538 517 049', addedOn: h(JUM1, 26),
  }),
  x('B-0139', 'سعود العتيبي', 'Saud Al-Otaibi', 'سع', 'SO', 'm', [1408, 6, 6], 'zulfi', 'rawdah', {
    nationalId: '1089254631', mobile: '0563 140 872', prefers: WA, addedOn: h(JUM2, 7),
  }),
  x('B-0144', 'أسماء السهلي', 'Asma Al-Sahli', 'أس', 'AS', 'f', [1393, 10, 11], 'riyadh', 'uraija', {
    nationalId: '1056087342', mobile: '0546 293 581', addedOn: h(JUM2, 14),
  }),
  x('B-0146', 'طلال الشمري', 'Talal Al-Shammari', 'طش', 'TS', 'm', [1376, 12, 1], 'diriyah', 'samhaniyah', {
    nationalId: '1011649027', mobile: '0502 857 316', addedOn: h(JUM2, 22),
  }),
  // New this month (Rajab 1448), no case yet (4)
  x('B-0150', 'مشعل القحطاني', 'Mishal Al-Qahtani', 'مق', 'MQ', 'm', [1399, 4, 4], 'riyadh', 'badr', {
    nationalId: '1065932814', mobile: '0555 806 193', prefers: WA, addedOn: h(RAJAB, 1),
  }),
  x('B-0152', 'نوف العنزي', 'Nouf Al-Anazi', 'نع', 'NA', 'f', [1415, 9, 9], 'riyadh', 'shifa', {
    nationalId: '1112470583', mobile: '0539 624 780', prefers: WA, addedOn: h(RAJAB, 2),
  }),
  x('B-0153', 'عبدالمجيد السبيعي', 'Abdulmajeed Al-Subaie', 'عس', 'AS', 'm', [1369, 7, 17], 'kharj', 'khalidiyah', {
    nationalId: '1002713859', mobile: '0508 471 362', addedOn: h(RAJAB, 4),
  }),
  x('B-0154', 'وفاء الغامدي', 'Wafa Al-Ghamdi', 'وغ', 'WG', 'f', [1386, 1, 23], 'riyadh', 'aziziyah', {
    nationalId: '1037805126', mobile: '0544 159 627', prefers: WA, addedOn: h(RAJAB, 5),
  }),
  // Archived (6)
  x('B-0040', 'صالح المطيري', 'Saleh Al-Mutairi', 'صم', 'SM', 'm', [1361, 5, 5], 'riyadh', 'murabba', {
    nationalId: '1000384152', mobile: '0503 762 914', addedOn: h(5, 10, 1447),
    history: [done('CH-0172', 'جراحة الشبكية', 'Retina surgery', 'P-RUYA', 19800, h(8, 3, 1447))],
    ...archived(h(1, 20), 'stopped'),
    updatedOn: h(1, 20),
  }),
  x('B-0044', 'هند القرني', 'Hind Al-Qarni', 'هق', 'HQ', 'f', [1384, 8, 8], 'riyadh', 'rawdah', {
    nationalId: '1029647381', mobile: '0549 381 205', addedOn: h(6, 2, 1447),
    ...archived(h(2, 11), 'insurance'),
    updatedOn: h(2, 11),
  }),
  x('B-0055', 'زياد الحربي', 'Ziyad Al-Harbi', 'زح', 'ZH', 'm', [1404, 2, 14], 'majmaah', 'matar', {
    nationalId: '1073518420', mobile: '0565 208 473', addedOn: h(7, 15, 1447),
    history: [done('CH-0186', 'تنظير الركبة', 'Knee arthroscopy', 'P-RAWA', 14500, h(9, 10, 1447))],
    ...archived(h(3, 2), 'moved'),
    updatedOn: h(3, 2),
  }),
  x('B-0064', 'بدرية العمري', 'Badriyah Al-Omari', 'بع', 'BO', 'f', [1370, 10, 2], 'riyadh', 'sulay', {
    nationalId: '1004271698', mobile: '0531 604 287', addedOn: h(8, 6, 1447),
    ...archived(h(4, 8), 'other'),
    updatedOn: h(4, 8),
  }),
  x('B-0083', 'مساعد الرشيدي', 'Musaed Al-Rashidi', 'مر', 'MR', 'm', [1391, 6, 18], 'zulfi', 'hamra', {
    nationalId: '1049735216', mobile: '0557 920 316', prefers: WA, addedOn: h(2, 22),
    ...archived(h(JUM1, 2), 'insurance'),
    updatedOn: h(JUM1, 2),
  }),
  x('B-0098', 'شيخة الدوسري', 'Shaikha Al-Dosari', 'شد', 'SD', 'f', [1374, 3, 9], 'riyadh', 'naseem', {
    nationalId: '1006529473', mobile: '0540 863 129', addedOn: h(12, 18, 1447),
    history: [done('CH-0238', 'عملية الماء الأبيض', 'Cataract surgery', 'P-BASEERA', 7600, h(2, 20))],
    ...archived(h(JUM2, 1), 'stopped'),
    updatedOn: h(JUM2, 1),
  }),
]

export const beneficiaries = [...DRAWN, ...EXTRAS]
