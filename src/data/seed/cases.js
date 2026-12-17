// Cases (WAVE1_SEED_MAP §4) at DEMO_TODAY, pre-choice (brief §6a): CH-0321 has 3 opened offers waiting for a decision.
// status → My cases tab (src/lib/domain/cases.js CASE_TAB):
//   receiving (sealed until the deadline) · deciding (offers opened) · committee              → active
//   awaitingDeposit · booked · invoice · dispute                                               → in-progress
//   completed                                                                                  → completed
//   draft · cancelled · noOffers                                                               → drafts
//   republished (CH-0274, history only; no tab)
import { h, ht, JUM1, JUM2, RAJAB, sar, tx } from './h'

export const SPECIALTIES = ['ortho', 'eye', 'cardio', 'neuro', 'dental', 'general', 'physio', 'ent', 'gastro', 'audio']

// specialty / city are keys: labels in messages cases.specialties.* / cases.cities.* (filters and the publish form use them).
const SPEC = { ortho: 'ortho', eye: 'eye', cardio: 'cardio', neuro: 'neuro', dental: 'dental', general: 'general', physio: 'physio', ent: 'ent', gastro: 'gastro', audio: 'audio' }
const RIYADH = 'riyadh'

export const cases = [
  {
    id: 'CH-0318',
    title: tx('استبدال مفصل الركبة الكامل', 'Total knee replacement'),
    procedure: tx('استبدال مفصل الركبة الكامل (اليسرى)', 'Total knee replacement (left)'),
    shortTitle: tx('استبدال مفصل الركبة', 'Knee replacement'), // row-menu label (B 2011:7956)
    description: tx(
      'يعاني من خشونة متقدمة في الركبة اليسرى، ويحتاج استبدال كامل للمفصل مع تنويم وعلاج طبيعي بعد العملية.',
      'Advanced osteoarthritis in the left knee. Needs a full joint replacement with a hospital stay and physiotherapy after surgery.',
    ),
    medical: {
      age: 64,
      sex: 'm',
      diagnosis: tx(
        'خشونة متقدمة في الركبة اليسرى (الدرجة الرابعة) مع تشوّه بسيط. جرّب العلاج الدوائي والطبيعي 8 شهور بدون تحسّن.',
        'Advanced left knee osteoarthritis (grade 4) with mild deformity. 8 months of medication and physiotherapy without improvement.',
      ),
      chronic: tx('سكري النوع الثاني، ضغط الدم', 'Type 2 diabetes, high blood pressure'),
    },
    // shared = goes to providers (anonymised copy); internal = charity only, never sent (brief §6c).
    files: [
      { id: 'F-0318-1', name: tx('تقرير-العظام.pdf', 'orthopaedic-report.pdf'), kind: 'pdf', pages: 2, size: 1153434, shared: true, anonymised: true },
      { id: 'F-0318-2', name: tx('أشعة-الركبة.jpg', 'knee-x-ray.jpg'), kind: 'image', size: 2516582, shared: true, anonymised: true },
      { id: 'F-0318-3', name: tx('هوية المستفيد', 'Beneficiary ID'), kind: 'image', size: 412000, shared: false },
      { id: 'F-0318-4', name: tx('دراسة الحالة الاجتماعية', 'Social assessment'), kind: 'pdf', size: 268000, shared: false },
    ],
    depositPct: 30,
    paymentMethod: 'bankNabdi',
    filesCheckedAt: ht(RAJAB, 1, '13:12'),
    sentAt: ht(RAJAB, 2, '08:40'),
    // Case log as drawn (B 2009:8799). Newer events are appended by the case actions.
    log: [
      { type: 'filesChecked', at: ht(RAJAB, 1, '13:12') },
      { type: 'published', at: ht(RAJAB, 1, '13:15'), by: 'U-01' },
      { type: 'sent', at: ht(RAJAB, 2, '08:40'), count: 9 },
      { type: 'offersArrived', at: ht(RAJAB, 3, '11:05'), n: 2, first: true },
      { type: 'offerArrived', at: ht(RAJAB, 5, '16:32'), ordinal: 3 },
      { type: 'offerArrived', at: ht(RAJAB, 6, '09:10'), ordinal: 4 },
    ],
    specialty: SPEC.ortho,
    city: RIYADH,
    beneficiaryId: 'B-0142',
    status: 'receiving',
    priority: 'normal',
    deadline: h(RAJAB, 10),
    budget: sar(48000),
    hold: true,
    publishedAt: ht(RAJAB, 1, '13:15'),
    publishedBy: 'U-01',
    sentToProviders: 9,
  },
  {
    id: 'CH-0321',
    title: tx('عملية الماء الأبيض (العين اليمنى)', 'Cataract surgery (right eye)'),
    specialty: SPEC.eye,
    city: RIYADH,
    beneficiaryId: 'B-0151',
    status: 'deciding',
    deadline: h(RAJAB, 5),
    budget: sar(9500),
    hold: true,
    offersOpenedOn: h(RAJAB, 5),
  },
  {
    id: 'CH-0322',
    title: tx('قسطرة قلبية تشخيصية', 'Diagnostic cardiac catheterisation'),
    specialty: SPEC.cardio,
    city: RIYADH,
    beneficiaryId: 'B-0155',
    status: 'committee',
    deadline: h(RAJAB, 3),
    budget: sar(14000),
    hold: true,
    // The rule the vote was sent with (charity rule at the time): 4 active members, 3 of 4, admin decides if unfinished.
    committee: {
      sentAt: ht(RAJAB, 6, '09:52'),
      sentBy: 'U-01',
      closesAt: ht(RAJAB, 8, '09:52'),
      memberIds: ['U-01', 'U-03', 'U-04', 'U-05'],
      majority: 3,
      decision: 'majority',
      onIncomplete: 'admin',
    },
  },
  {
    id: 'CH-0309',
    title: tx('تثبيت فقرات قطنية', 'Lumbar spinal fusion'),
    specialty: SPEC.neuro,
    beneficiaryId: 'B-0117',
    status: 'invoice',
    providerId: 'P-RAWA',
    offerId: 'OF-0309-rawa',
    total: sar(62400),
    chosenOn: h(JUM2, 20),
    viaCommittee: true,
    committeeDecision: { result: 'approved', votes: 4, of: 4 }, // «اعتمدته اللجنة 4 من 4» (B 2015:1060)
    dates: { surgery: h(JUM2, 28), discharged: h(RAJAB, 1), invoice: h(RAJAB, 2) },
    invoiceId: 'INV-RW-1448-0912',
    revealedTo: 'P-RAWA',
    dateConfirmedAt: ht(JUM2, 21, '10:00'),
  },
  {
    id: 'CH-0312',
    title: tx('زراعة أسنان (4 غرسات)', 'Dental implants (4 implants)'),
    specialty: SPEC.dental,
    beneficiaryId: 'B-0128',
    status: 'booked',
    providerId: 'P-NAJD',
    offerId: 'OF-0312-najd',
    total: sar(18900),
    chosenOn: h(RAJAB, 2),
    appointment: ht(RAJAB, 13, '10:30'),
    attendanceCode: '4827',
    revealedTo: 'P-NAJD',
    dateConfirmedAt: ht(RAJAB, 3, '10:00'),
    dates: { checkup: h(RAJAB, 4), followUp: h(RAJAB, 20) },
    // «خطة العلاج» (B 2021:1437): the provider updates it after each visit. state: done | now | todo.
    treatmentPlan: [
      { title: tx('الكشف والأشعة المقطعية', 'Check-up and CT scan'), on: h(RAJAB, 4), state: 'done' },
      { title: tx('زراعة الغرسات الأربع', 'Placing the four implants'), at: ht(RAJAB, 13, '10:30'), state: 'now' },
      { title: tx('مراجعة بعد أسبوع', 'Check after one week'), on: h(RAJAB, 20), state: 'todo' },
      { title: tx('تركيب التيجان', 'Fitting the crowns'), note: tx('بعد 3 شهور تقريبًا · ضمن العرض', 'In about 3 months · included in the offer'), state: 'todo' },
    ],
  },
  {
    id: 'CH-0295',
    title: tx('استئصال المرارة بالمنظار', 'Laparoscopic gallbladder removal'),
    specialty: SPEC.general,
    beneficiaryId: 'B-0096',
    status: 'completed',
    providerId: 'P-RAWA',
    total: sar(16540),
    invoiceId: 'INV-RW-1448-0874',
    dates: { held: h(JUM2, 2), deposit: h(JUM2, 9), surgery: h(JUM2, 16), discharged: h(JUM2, 17), invoice: h(JUM2, 21), approved: h(JUM2, 22) },
    completedOn: h(JUM2, 23),
  },
  {
    id: 'CH-0288',
    title: tx('إصلاح الفتق الإربي', 'Inguinal hernia repair'),
    specialty: SPEC.general,
    beneficiaryId: 'B-0074',
    status: 'completed',
    providerId: 'P-SAMA',
    total: sar(11800),
    invoiceId: 'INV-SM-1448-0412',
    completedOn: h(JUM2, 15),
  },
  {
    id: 'CH-0279',
    title: tx('علاج طبيعي بعد جلطة (12 جلسة)', 'Post-stroke physiotherapy (12 sessions)'),
    specialty: SPEC.physio,
    beneficiaryId: 'B-0089',
    status: 'completed',
    providerId: 'P-HARAKA',
    total: sar(4800),
    invoiceId: 'INV-HR-1448-0157',
    completedOn: h(JUM1, 30),
  },
  {
    id: 'CH-0270',
    title: tx('استئصال اللوزتين واللحمية', 'Tonsil and adenoid removal'),
    specialty: SPEC.ent,
    beneficiaryId: 'B-0102',
    status: 'completed',
    providerId: 'P-SAMA',
    total: sar(7350),
    invoiceId: 'INV-SM-1448-0388',
    completedOn: h(JUM1, 17),
  },
  {
    id: 'CH-0236',
    title: tx('علاج عصب وتلبيسة', 'Root canal and crown'),
    specialty: SPEC.dental,
    beneficiaryId: 'B-0128',
    status: 'completed',
    providerId: 'P-NAJD',
    total: sar(2350), // not drawn: 21,250 spent on B-0128 − 18,900 (CH-0312)
    publishedOn: h(12, 2, 1447), // «أول حالة 2 ذو الحجة 1447» (C 2007:2629)
    completedOn: h(2, 8),
  },
  {
    id: 'CH-0324',
    title: tx('تنظير القولون التشخيصي', 'Diagnostic colonoscopy'),
    specialty: SPEC.gastro,
    city: RIYADH,
    beneficiaryId: 'B-0136',
    status: 'draft',
    budget: null,
    updatedOn: h(RAJAB, 5),
  },
  {
    id: 'CH-0290',
    title: tx('عملية الماء الأبيض (العين اليسرى)', 'Cataract surgery (left eye)'),
    specialty: SPEC.eye,
    beneficiaryId: 'B-0151',
    status: 'cancelled',
    budget: sar(9000),
    cancelReason: tx('تكفّلت فيها جهة ثانية', 'Covered by another body'),
    updatedOn: h(JUM2, 21),
  },
  {
    id: 'CH-0283',
    title: tx('سماعات طبية للأذنين', 'Hearing aids (both ears)'),
    specialty: SPEC.audio,
    city: RIYADH,
    beneficiaryId: 'B-0137',
    status: 'noOffers',
    budget: sar(12000),
    updatedOn: h(JUM2, 10),
  },
  {
    id: 'CH-0274',
    title: tx('تغيير مفصل الورك', 'Hip replacement'),
    status: 'republished',
    committeeDecision: { on: h(JUM1, 9), result: 'declined', votes: 3 },
  },
]
