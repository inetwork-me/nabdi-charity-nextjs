// Team (WAVE1_SEED_MAP §2). role = base role (admin · caseManager · finance · viewer); committee = add-on.
// U-05 Abdulrahman has no base role in Figma (role cell «عضو اللجنة»): role null + committee (Conflict 15).
// title = the role as drawn for that person (gendered Arabic).
import { h, ht, RAJAB, JUM2, tx } from './h'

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
  ...extra,
})

export const users = [
  u('U-01', 'نورة القحطاني', 'Noura Al-Qahtani', 'نق', 'NQ', 'admin', true, tx('مديرة الجمعية', 'Charity admin'), {
    committeeTitle: tx('مديرة الجمعية', 'Charity admin'), // as drawn on the committee (B 2016:4359)
    email: 'noura@wasl.org.sa',
    mobile: '0551 234 876',
    lastSignIn: ht(RAJAB, 6, '16:30'),
    twoStep: true,
  }),
  u('U-02', 'أمل الغامدي', 'Amal Al-Ghamdi', 'أغ', 'AG', 'caseManager', false, tx('مسؤولة حالات', 'Case manager'), {
    email: 'amal@wasl.org.sa',
    mobileMasked: '05•• ••• 618',
    lastSignIn: ht(RAJAB, 6, '09:40'),
    joinedOn: h(1, 3, 1447),
    twoStep: true,
  }),
  u('U-03', 'فهد العتيبي', 'Fahad Al-Otaibi', 'فع', 'FO', 'caseManager', true, tx('مسؤول حالات', 'Case manager'), {
    committeeTitle: tx('عضو اللجنة', 'Committee member'), // as drawn on the committee (B 2016:4359)
    email: 'fahad@wasl.org.sa',
    lastSignIn: ht(RAJAB, 5, '18:20'),
    twoStep: true,
  }),
  u('U-04', 'سارة المطيري', 'Sarah Al-Mutairi', 'سم', 'SM', 'finance', true, tx('مسؤولة مالية', 'Finance officer'), {
    committeeTitle: tx('المسؤولة المالية', 'Finance officer'), // as drawn on the committee (B 2016:4359)
    email: 'sarah@wasl.org.sa',
    lastSignIn: ht(RAJAB, 6, '08:15'),
    twoStep: true,
  }),
  u('U-05', 'عبدالرحمن الشهري', 'Abdulrahman Al-Shehri', 'عش', 'AS', null, true, tx('عضو اللجنة', 'Committee member'), {
    committeeTitle: tx('عضو اللجنة', 'Committee member'), // as drawn on the committee (B 2016:4359)
    email: 'abdulrahman@wasl.org.sa',
    lastSignIn: ht(RAJAB, 3, '12:00'),
    twoStep: true,
  }),
  u('U-06', 'ماجد الحربي', 'Majed Al-Harbi', 'مح', 'MH', 'caseManager', false, tx('مسؤول حالات', 'Case manager'), {
    email: 'majed@wasl.org.sa',
    lastSignIn: ht(RAJAB, 2, '12:00'),
    twoStep: true,
  }),
  u('U-07', 'ريم السبيعي', 'Reem Al-Subaie', 'رس', 'RS', 'viewer', false, tx('مطّلعة', 'Viewer'), {
    email: 'reem@wasl.org.sa',
    status: 'paused',
    lastSignIn: ht(JUM2, 20, '12:00'),
    twoStep: true,
  }),
  u('U-08', 'خالد الدوسري', 'Khalid Al-Dosari', 'خد', 'KD', 'finance', false, tx('مسؤول مالي', 'Finance officer'), {
    email: 'khalid@wasl.org.sa',
    status: 'invited',
    invitedOn: ht(RAJAB, 5, '12:00'),
    remindedAt: ht(RAJAB, 5, '16:10'),
    lastSignIn: null,
    twoStep: false,
  }),
]
