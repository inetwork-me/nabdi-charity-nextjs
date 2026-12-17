// Team (WAVE1_SEED_MAP §2). role = base role (admin · caseManager · finance · viewer); committee = add-on.
// U-05 Abdulrahman has no base role in Figma (role cell «عضو اللجنة»): role null + committee (Conflict 15).
// title = the role as drawn for that person (gendered Arabic).
// Wave 7 (WAVE7_TEAM_SETTINGS_MAP §7, all fictional): joinedOn, mobile, twoStepVia ('sms' | 'app'), lastSignInCity,
// votesBefore = committee votes on cases before this seed (the live `votes` add to it: «صوّتت على 9 حالات»),
// activity = a short history the seed records don't hold (Amal's note time, who added a file); it never contradicts
// the records (CH-0318 was published and CH-0322 sent by Noura, so those stay hers — derived, not listed here).
import { h, ht, RAJAB, JUM2, tx } from './h'

const RIYADH = tx('الرياض', 'Riyadh')

const u = (id, ar, en, iniAr, iniEn, role, committee, title, extra = {}) => ({
  id,
  name: tx(ar, en),
  initials: tx(iniAr, iniEn),
  role,
  committee,
  title,
  // Arabic verbs agree with the person («نورة نشرت» / «فهد نشر»): f · m.
  gender: ['U-03', 'U-05', 'U-06', 'U-08'].includes(id) ? 'm' : 'f',
  status: 'active',
  twoStepVia: 'sms',
  lastSignInCity: RIYADH,
  votesBefore: 0,
  activity: [],
  ...extra,
})

export const users = [
  u('U-01', 'نورة القحطاني', 'Noura Al-Qahtani', 'نق', 'NQ', 'admin', true, tx('مديرة الجمعية', 'Charity admin'), {
    committeeTitle: tx('مديرة الجمعية', 'Charity admin'), // as drawn on the committee (B 2016:4359)
    email: 'noura@wasl.org.sa',
    mobile: '0551 234 876',
    lastSignIn: ht(RAJAB, 6, '16:30'),
    joinedOn: h(10, 2, 1446),
    twoStep: true,
    votesBefore: 9,
  }),
  u('U-02', 'أمل الغامدي', 'Amal Al-Ghamdi', 'أغ', 'AG', 'caseManager', false, tx('مسؤولة حالات', 'Case manager'), {
    email: 'amal@wasl.org.sa',
    mobileMasked: '05•• ••• 618',
    lastSignIn: ht(RAJAB, 6, '09:40'),
    joinedOn: h(1, 3, 1447),
    twoStep: true,
    activity: [
      { type: 'beneficiaryNote', beneficiaryId: 'B-0128', at: ht(RAJAB, 4, '14:15') },
      { type: 'beneficiaryAdded', beneficiaryId: 'B-0155', at: ht(RAJAB, 3, '11:05') },
    ],
  }),
  u('U-03', 'فهد العتيبي', 'Fahad Al-Otaibi', 'فع', 'FO', 'caseManager', true, tx('مسؤول حالات', 'Case manager'), {
    committeeTitle: tx('عضو اللجنة', 'Committee member'), // as drawn on the committee (B 2016:4359)
    email: 'fahad@wasl.org.sa',
    mobileMasked: '05•• ••• 247',
    lastSignIn: ht(RAJAB, 5, '18:20'),
    joinedOn: h(11, 20, 1446),
    twoStep: true,
    votesBefore: 8,
  }),
  u('U-04', 'سارة المطيري', 'Sarah Al-Mutairi', 'سم', 'SM', 'finance', true, tx('مسؤولة مالية', 'Finance officer'), {
    committeeTitle: tx('المسؤولة المالية', 'Finance officer'), // as drawn on the committee (B 2016:4359)
    email: 'sarah@wasl.org.sa',
    mobileMasked: '05•• ••• 531',
    lastSignIn: ht(RAJAB, 6, '08:15'),
    joinedOn: h(12, 8, 1446),
    twoStep: true,
    twoStepVia: 'app',
    votesBefore: 7,
  }),
  u('U-05', 'عبدالرحمن الشهري', 'Abdulrahman Al-Shehri', 'عش', 'AS', null, true, tx('عضو اللجنة', 'Committee member'), {
    committeeTitle: tx('عضو اللجنة', 'Committee member'), // as drawn on the committee (B 2016:4359)
    email: 'abdulrahman@wasl.org.sa',
    mobileMasked: '05•• ••• 093',
    lastSignIn: ht(RAJAB, 3, '12:00'),
    lastSignInCity: tx('الخرج', 'Al-Kharj'),
    joinedOn: h(2, 15, 1447),
    twoStep: true,
    votesBefore: 6,
  }),
  u('U-06', 'ماجد الحربي', 'Majed Al-Harbi', 'مح', 'MH', 'caseManager', false, tx('مسؤول حالات', 'Case manager'), {
    email: 'majed@wasl.org.sa',
    mobileMasked: '05•• ••• 772',
    lastSignIn: ht(RAJAB, 2, '12:00'),
    joinedOn: h(4, 10, 1447),
    twoStep: true,
    activity: [{ type: 'beneficiaryAdded', beneficiaryId: 'B-0151', at: ht(JUM2, 18, '10:40') }],
  }),
  u('U-07', 'ريم السبيعي', 'Reem Al-Subaie', 'رس', 'RS', 'viewer', false, tx('مطّلعة', 'Viewer'), {
    email: 'reem@wasl.org.sa',
    mobileMasked: '05•• ••• 360',
    status: 'paused',
    pausedOn: ht(JUM2, 24, '10:00'),
    lastSignIn: ht(JUM2, 20, '12:00'),
    joinedOn: h(5, 1, 1447),
    twoStep: true,
  }),
  u('U-08', 'خالد الدوسري', 'Khalid Al-Dosari', 'خد', 'KD', 'finance', false, tx('مسؤول مالي', 'Finance officer'), {
    email: 'khalid@wasl.org.sa',
    mobile: '0558 640 211',
    status: 'invited',
    invitedOn: ht(RAJAB, 5, '12:00'),
    invitedBy: 'U-01',
    remindedAt: ht(RAJAB, 5, '16:10'),
    lastSignIn: null,
    lastSignInCity: null,
    twoStep: false,
    twoStepVia: null,
  }),
]
