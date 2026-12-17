// Offers (WAVE1_SEED_MAP §5). total incl. VAT. CH-0318's 4 offers stay sealed until 10 Rajab: their provider and
// price are not drawn (the Offers wave fills them before they open). status: sealed · open · chosen · notChosen.
import { h, ht, RAJAB, JUM2, sar, tx } from './h'

const items = (surgeon, theatre, lens, tests, followUp) => [
  { key: 'surgeon', label: tx('أتعاب الجراح', 'Surgeon fee'), amount: sar(surgeon) },
  { key: 'theatre', label: tx('العملية وغرفة العمليات', 'Operation and theatre'), amount: sar(theatre) },
  { key: 'lens', label: tx('العدسة', 'Lens'), amount: sar(lens) },
  { key: 'tests', label: tx('الفحوصات قبل العملية', 'Pre-op tests'), amount: sar(tests) },
  { key: 'followUp', label: tx('المتابعة', 'Follow-up'), amount: sar(followUp) },
]

export const offers = [
  // CH-0318: sealed (arrival times as drawn)
  ...[ht(RAJAB, 3, '11:05'), ht(RAJAB, 3, '11:40'), ht(RAJAB, 5, '16:32'), ht(RAJAB, 6, '09:10')].map((at, i) => ({
    id: `OF-0318-${i + 1}`,
    caseId: 'CH-0318',
    status: 'sealed',
    receivedAt: at,
    providerId: null,
    total: null,
  })),

  // CH-0321: 3 opened 5 Rajab
  {
    id: 'OF-0321-ruya',
    caseId: 'CH-0321',
    providerId: 'P-RUYA',
    status: 'open',
    total: sar(8900),
    earliest: h(RAJAB, 12),
    validUntil: h(8, 5),
    distanceKm: 8,
    items: items(3200, 2100, 2400, 600, 600),
    lens: tx('ممتازة أحادية البؤرة', 'Premium monofocal'),
    lensShort: tx('ممتازة', 'premium'), // Nabdi summary wording (B 2015:2106)
    followUps: 3,
    stay: 'day',
    note: tx('نجري العملية بالموجات فوق الصوتية، والمستفيدة ترجع بيتها نفس اليوم.', 'We use phacoemulsification, and she goes home the same day.'),
    // «يشمل وما يشمل» (B 2015:3202): as drawn. The extras-cap line is built from the cap, not stored.
    includes: [tx('الجراح والتخدير وغرفة العمليات', 'Surgeon, anaesthesia and theatre'), tx('عدسة ممتازة أحادية البؤرة', 'Premium monofocal lens'), tx('الفحوصات قبل العملية و3 زيارات متابعة', 'Pre-op tests and 3 follow-up visits')],
    excludes: [tx('النظارة بعد العملية', 'Glasses after surgery')],
  },
  {
    id: 'OF-0321-baseera',
    caseId: 'CH-0321',
    providerId: 'P-BASEERA',
    status: 'open',
    total: sar(9350),
    earliest: h(RAJAB, 9),
    validUntil: h(RAJAB, 28),
    distanceKm: 14,
    items: items(3000, 2300, 2900, 550, 600),
    lens: tx('توريك تصحّح الاستجماتيزم', 'Toric, corrects astigmatism'),
    lensShort: tx('توريك تصحّح الاستجماتيزم', 'toric (corrects astigmatism)'),
    followUps: 2,
    stay: 'day',
    note: tx('عدسة التوريك تقلّل حاجتها للنظارة، لأن التقرير فيه استجماتيزم بسيط.', 'The toric lens reduces her need for glasses, as the report shows mild astigmatism.'),
    // Not drawn (only Al-Ruya's detail is): written in the same pattern from this offer's items.
    includes: [tx('الجراح والتخدير وغرفة العمليات', 'Surgeon, anaesthesia and theatre'), tx('عدسة توريك تصحّح الاستجماتيزم', 'Toric lens that corrects astigmatism'), tx('الفحوصات قبل العملية وزيارتين متابعة', 'Pre-op tests and 2 follow-up visits')],
    excludes: [tx('النظارة بعد العملية', 'Glasses after surgery')],
  },
  {
    id: 'OF-0321-nahar',
    caseId: 'CH-0321',
    providerId: 'P-NAHAR',
    status: 'open',
    total: sar(7950),
    earliest: h(RAJAB, 20),
    validUntil: h(8, 20),
    distanceKm: 5,
    items: items(2800, 2250, 1500, 800, 600),
    lens: tx('أساسية أحادية البؤرة', 'Standard monofocal'),
    lensShort: tx('أساسية', 'standard'),
    followUps: 1,
    stay: 'day',
    note: tx('الزيارات الزيادة بعد الأولى بـ 200 ر.س للزيارة.', 'Extra visits after the first are SAR 200 each.'),
    includes: [tx('الجراح والتخدير وغرفة العمليات', 'Surgeon, anaesthesia and theatre'), tx('عدسة أساسية أحادية البؤرة', 'Standard monofocal lens'), tx('الفحوصات قبل العملية وزيارة متابعة وحدة', 'Pre-op tests and 1 follow-up visit')],
    excludes: [tx('النظارة بعد العملية', 'Glasses after surgery'), tx('زيارات المتابعة بعد الأولى', 'Follow-up visits after the first')],
  },

  // CH-0322: with the committee
  { id: 'OF-0322-wateen', caseId: 'CH-0322', providerId: 'P-WATEEN', status: 'open', total: sar(13200), earliest: h(RAJAB, 9), stay: 'night' },
  { id: 'OF-0322-sama', caseId: 'CH-0322', providerId: 'P-SAMA', status: 'open', total: sar(12400), earliest: h(RAJAB, 15), stay: 'none' },

  // Chosen
  { id: 'OF-0309-rawa', caseId: 'CH-0309', providerId: 'P-RAWA', status: 'chosen', total: sar(62400), chosenOn: h(JUM2, 20), line: tx('جراحة التثبيت والتنويم 3 ليالي', 'Fusion surgery and a 3-night stay') },
  { id: 'OF-0312-najd', caseId: 'CH-0312', providerId: 'P-NAJD', status: 'chosen', total: sar(18900), chosenOn: h(RAJAB, 2) },
]

/**
 * Committee votes. CH-0322 at the seed moment: 3 of 4 voted, Noura's vote left (vote page B 2016:4359; Conflict 11).
 * Her vote for Wateen makes the 3-of-4 majority drawn after the vote.
 */
export const votes = [
  { caseId: 'CH-0322', userId: 'U-03', offerId: 'OF-0322-wateen', at: ht(RAJAB, 6, '10:30'), comment: tx('وتين أقرب موعد، والفرق 800 ر.س بس.', 'Wateen is sooner, and only SAR 800 more.') },
  { caseId: 'CH-0322', userId: 'U-04', offerId: 'OF-0322-sama', at: ht(RAJAB, 6, '11:15'), comment: tx('سما أرخص بـ 800 ر.س، وموعدها مناسب.', 'Sama is SAR 800 cheaper and the date works.') },
  { caseId: 'CH-0322', userId: 'U-05', offerId: 'OF-0322-wateen', at: ht(RAJAB, 6, '13:40'), comment: tx('المستفيد يحتاج متابعة ليلة بعد القسطرة.', 'He needs an overnight watch after the procedure.') },
]
