'use client'

// Showcase F1 — Cases & offers compositions (Wave 0, brief §5a; WAVE0_MAP §4.1, §4.4–§4.9).
// Component copy lives in messages/*/portal/cases.json. Demo data below is word for word from file B
// (umwUYjxSMQg7m6QYwufJoZ) and file A (register); node ids are in each Section's `figma`.
// Demo-only labels (state captions) are showcase text, not product copy.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Icon } from '@/components/icons'
import { Section, Demo, useL } from '@/components/ds-showcase/kit'
import { Button } from '@/components/ui/button'
import { sar } from '@/lib/money'
import { primaryRightmost } from '@/lib/reading-order'
import { StepIndicator } from '@/components/portal/compositions/shared/step-indicator'
import {
  CaseCard,
  Dropzone,
  DocList,
  RequiredDocsHead,
  DocsCardHead,
  AnonymisationCheck,
  CountdownBanner,
  CommitteeStatusBanner,
  SealedOfferGrid,
  SealedExplainer,
  OfferCard,
  OfferGrid,
  CompareTable,
  MoneyCell,
  compareTags,
  NabdiSummary,
  VotesCard,
  voteTally,
} from '@/components/portal/compositions/cases'

/* ---------- demo data (Figma copy) ---------- */

const REGISTER_STEPS = [
  { key: 'charity', label: { ar: 'بيانات الجمعية', en: 'Charity details' } },
  { key: 'docs', label: { ar: 'المستندات', en: 'Documents' } },
  { key: 'review', label: { ar: 'المراجعة والإرسال', en: 'Review' } },
]

const REGISTER_DOCS = [
  { id: 'licence', state: 'uploaded', name: { ar: 'ترخيص الجمعية', en: 'Charity licence' }, meta: { ar: 'ملف PDF · 1.2 ميجا · ساري لين 12 رمضان 1449', en: 'PDF · 1.2 MB · valid until 12 Ramadan 1449' } },
  { id: 'vat', state: 'uploaded', name: { ar: 'شهادة التسجيل الضريبي', en: 'VAT registration certificate' }, meta: { ar: 'ملف PDF · 640 ك.ب', en: 'PDF · 640 KB' } },
  { id: 'letter', state: 'missing', name: { ar: 'خطاب تفويض المسؤول', en: 'Authorisation letter' }, meta: { ar: 'على ورق الجمعية، موقّع ومختوم من رئيس مجلس الإدارة', en: 'On charity letterhead, signed and stamped by the board chair' } },
  { id: 'id', state: 'uploaded', name: { ar: 'الهوية الوطنية للمفوّض', en: 'Authorised person’s national ID' }, meta: { ar: 'صورة JPG · 820 ك.ب', en: 'JPG · 820 KB' } },
]

const REPORT_FILES = [
  { id: 'r1', icon: 'document-text', state: 'anonymised', name: { ar: 'تقرير-العظام.pdf', en: 'orthopaedic-report.pdf' }, meta: { ar: 'ملف PDF · صفحتين · 1.1 ميجا', en: 'PDF · 2 pages · 1.1 MB' } },
  { id: 'r2', icon: 'gallery', state: 'anonymised', name: { ar: 'أشعة-الركبة.jpg', en: 'knee-x-ray.jpg' }, meta: { ar: 'صورة JPG · 2.4 ميجا', en: 'JPG · 2.4 MB' } },
]

const CASE_DOCS = [
  { id: 'c1', icon: 'document-text', state: 'anonymised', name: { ar: 'تقرير-العظام.pdf', en: 'orthopaedic-report.pdf' }, meta: { ar: 'ملف PDF · صفحتين · يشوفه المزود', en: 'PDF · 2 pages · shared with providers' } },
  { id: 'c2', icon: 'gallery', state: 'anonymised', name: { ar: 'أشعة-الركبة.jpg', en: 'knee-x-ray.jpg' }, meta: { ar: 'صورة JPG · يشوفها المزود', en: 'JPG · shared with providers' } },
  { id: 'c3', icon: 'profile-circle', state: 'internal', name: { ar: 'هوية المستفيد', en: 'Beneficiary ID' }, meta: { ar: 'صورة JPG · للجمعية بس', en: 'JPG · charity only' } },
  { id: 'c4', icon: 'document-text', state: 'internal', name: { ar: 'دراسة الحالة الاجتماعية', en: 'Social assessment' }, meta: { ar: 'ملف PDF · للجمعية بس', en: 'PDF · charity only' } },
]

// CH-0318 (sealed)
const SEALED = {
  title: { ar: 'العروض مغلقة لين 10 رجب 1448', en: 'Offers are sealed until 10 Rajab 1448' },
  text: {
    ar: 'وصلتكم 4 عروض من مزودين معتمدين. تنفتح كلها مع بعض بعد 4 أيام، وما أحد يقدر يشوفها قبل.',
    en: 'You have 4 offers from approved providers. They all open together in 4 days, and nobody can see them before.',
  },
  left: { ar: 'باقي 4 أيام', en: '4 days left' },
  published: { ar: 'انتشرت 1 رجب 1448', en: 'Published 1 Rajab 1448' },
  opens: { ar: 'تنفتح 10 رجب 1448', en: 'Opens 10 Rajab 1448' },
  tabTitle: { ar: '4 عروض مغلقة لين 10 رجب 1448', en: '4 offers sealed until 10 Rajab 1448' },
  tabText: { ar: 'تنفتح كلها مع بعض، وتقارنونها بعدها مع ملخص نبضي.', en: 'They all open together, then you compare them with a Nabdi summary.' },
  arrivals: [
    { ar: 'وصل 3 رجب · 11:05 ص', en: 'Arrived 3 Rajab · 11:05 AM' },
    { ar: 'وصل 3 رجب · 11:40 ص', en: 'Arrived 3 Rajab · 11:40 AM' },
    { ar: 'وصل 5 رجب · 4:32 م', en: 'Arrived 5 Rajab · 4:32 PM' },
    { ar: 'وصل 6 رجب · 9:10 ص', en: 'Arrived 6 Rajab · 9:10 AM' },
  ],
}

// CH-0321 (offers open) — Al-Ruya 8,900 · Baseera 9,350 · Al-Nahar 7,950 (itemised lines sum to the totals)
const ROW_LABELS = {
  date: { ar: 'أقرب موعد', en: 'Earliest date' },
  lens: { ar: 'العدسة', en: 'Lens' },
  follow: { ar: 'المتابعة', en: 'Follow-up' },
  cap: { ar: 'سقف الإضافات', en: 'Extras cap' },
  valid: { ar: 'صلاحية العرض', en: 'Valid' },
}

const OFFERS = [
  {
    id: 'ruya',
    n: 1,
    name: { ar: 'مستشفى عيون الرؤية التخصصي', en: 'Al-Ruya Eye Specialist Hospital' },
    rating: 4.8,
    reviews: 212,
    total: sar(8900),
    earliestDate: '1448-07-12',
    values: {
      date: { ar: '12 رجب 1448', en: '12 Rajab 1448' },
      lens: { ar: 'ممتازة أحادية البؤرة', en: 'Premium monofocal' },
      follow: { ar: '3 زيارات', en: '3 visits' },
      cap: { ar: '5% · لين 445 ر.س', en: '5% · up to SAR 445' },
      valid: { ar: 'لين 5 شعبان 1448', en: 'Until 5 Shaban 1448' },
    },
    note: { ar: 'نجري العملية بالموجات فوق الصوتية، والمستفيدة ترجع بيتها نفس اليوم.', en: 'We use phacoemulsification, and she goes home the same day.' },
    items: [sar(3200), sar(2100), sar(2400), sar(600), sar(600)],
  },
  {
    id: 'baseera',
    n: 2,
    name: { ar: 'مركز بصيرة لطب العيون', en: 'Baseera Eye Centre' },
    rating: 4.6,
    reviews: 148,
    total: sar(9350),
    earliestDate: '1448-07-09',
    values: {
      date: { ar: '9 رجب 1448', en: '9 Rajab 1448' },
      lens: { ar: 'توريك تصحّح الاستجماتيزم', en: 'Toric, corrects astigmatism' },
      follow: { ar: 'زيارتين', en: '2 visits' },
      cap: { ar: '5% · لين 467 ر.س', en: '5% · up to SAR 467' },
      valid: { ar: 'لين 28 رجب 1448', en: 'Until 28 Rajab 1448' },
    },
    note: { ar: 'عدسة التوريك تقلّل حاجتها للنظارة، لأن التقرير فيه استجماتيزم بسيط.', en: 'The toric lens reduces her need for glasses, as the report shows mild astigmatism.' },
    items: [sar(3000), sar(2300), sar(2900), sar(550), sar(600)],
  },
  {
    id: 'nahar',
    n: 3,
    name: { ar: 'مستشفى النهار العام', en: 'Al-Nahar General Hospital' },
    rating: 4.2,
    reviews: 96,
    total: sar(7950),
    earliestDate: '1448-07-20',
    values: {
      date: { ar: '20 رجب 1448', en: '20 Rajab 1448' },
      lens: { ar: 'أساسية أحادية البؤرة', en: 'Standard monofocal' },
      follow: { ar: 'زيارة وحدة', en: '1 visit' },
      cap: { ar: '5% · لين 397 ر.س', en: '5% · up to SAR 397' },
      valid: { ar: 'لين 20 شعبان 1448', en: 'Until 20 Shaban 1448' },
    },
    note: { ar: 'الزيارات الزيادة بعد الأولى بـ 200 ر.س للزيارة.', en: 'Extra visits after the first are SAR 200 each.' },
    items: [sar(2800), sar(2250), sar(1500), sar(800), sar(600)],
  },
]

const COMPARE_LABELS = {
  total: { ar: 'الإجمالي', en: 'Total' },
  date: { ar: 'أقرب موعد', en: 'Earliest date' },
  rating: { ar: 'التقييم', en: 'Rating' },
  items: [
    { ar: 'أتعاب الجراح', en: 'Surgeon fee' },
    { ar: 'العملية وغرفة العمليات', en: 'Operation and theatre' },
    { ar: 'العدسة', en: 'Lens' },
    { ar: 'الفحوصات قبل العملية', en: 'Pre-op tests' },
    { ar: 'المتابعة', en: 'Follow-up' },
  ],
  lensType: { ar: 'نوع العدسة', en: 'Lens type' },
  visits: { ar: 'زيارات المتابعة', en: 'Follow-up visits' },
  stay: { ar: 'الإقامة', en: 'Stay' },
  stayValue: { ar: 'يوم واحد بدون تنويم', en: 'Day surgery' },
}

const SUMMARY_0321 = [
  { icon: 'wallet-money', text: { ar: 'الأقل سعر مستشفى النهار بـ 7,950 ر.س، والأعلى مركز بصيرة بـ 9,350 ر.س. الفرق 1,400 ر.س.', en: 'Lowest price: Al-Nahar at SAR 7,950. Highest: Baseera at SAR 9,350. SAR 1,400 apart.' } },
  { icon: 'calendar', text: { ar: 'أقرب موعد عند بصيرة 9 رجب، وأبعد موعد عند النهار 20 رجب.', en: 'Earliest date: Baseera on 9 Rajab. Latest: Al-Nahar on 20 Rajab.' } },
  { icon: 'eye', text: { ar: 'العدسة تختلف: بصيرة توريك تصحّح الاستجماتيزم، الرؤية ممتازة، النهار أساسية.', en: 'Lenses differ: Baseera toric (corrects astigmatism), Al-Ruya premium, Al-Nahar standard.' } },
  { icon: 'calendar-tick', text: { ar: 'المتابعة: الرؤية 3 زيارات، بصيرة زيارتين، النهار زيارة وحدة.', en: 'Follow-up: Al-Ruya 3 visits, Baseera 2, Al-Nahar 1.' } },
  { icon: 'tick-circle', text: { ar: 'كل العروض داخل ميزانيتكم التقديرية 9,500 ر.س.', en: 'All offers are within your estimated budget of SAR 9,500.' } },
]

// CH-0322 (committee) — Wateen 13,200 vs Sama 12,400
const COMMITTEE_OFFERS = [
  {
    id: 'wateen',
    name: { ar: 'مركز وتين للقلب', en: 'Wateen Heart Centre' },
    short: { ar: 'وتين', en: 'Wateen' },
    rating: 4.7,
    reviews: 180,
    total: sar(13200),
    date: { ar: '9 رجب 1448', en: '9 Rajab 1448' },
    stay: { ar: 'ليلة تنويم بعد القسطرة', en: 'One night after the procedure' },
  },
  {
    id: 'sama',
    name: { ar: 'مستشفى سما الطبي', en: 'Sama Medical Hospital' },
    short: { ar: 'سما', en: 'Sama' },
    rating: 4.4,
    reviews: 131,
    total: sar(12400),
    date: { ar: '15 رجب 1448', en: '15 Rajab 1448' },
    stay: { ar: 'بدون تنويم', en: 'No overnight stay' },
  },
]

const MEMBERS = [
  { id: 'fahad', gender: 'male', voteKey: 'wateen', name: { ar: 'فهد العتيبي', en: 'Fahad Al-Otaibi' }, role: { ar: 'عضو اللجنة', en: 'Committee member' }, initials: { ar: 'فع', en: 'FO' }, comment: { ar: 'وتين أقرب موعد، والفرق 800 ر.س بس.', en: 'Wateen is sooner, and only SAR 800 more.' } },
  { id: 'sarah', gender: 'female', voteKey: 'sama', name: { ar: 'سارة المطيري', en: 'Sarah Al-Mutairi' }, role: { ar: 'المسؤولة المالية', en: 'Finance officer' }, initials: { ar: 'سم', en: 'SM' }, comment: { ar: 'سما أرخص بـ 800 ر.س، وموعدها مناسب.', en: 'Sama is SAR 800 cheaper and the date works.' } },
  { id: 'abdulrahman', gender: 'male', voteKey: 'wateen', name: { ar: 'عبدالرحمن الغامدي', en: 'Abdulrahman Al-Ghamdi' }, role: { ar: 'عضو اللجنة', en: 'Committee member' }, initials: { ar: 'عغ', en: 'AG' }, comment: { ar: 'المستفيد يحتاج متابعة ليلة بعد القسطرة.', en: 'He needs an overnight watch after the procedure.' } },
  { id: 'noura', gender: 'female', voteKey: null, name: { ar: 'نورة القحطاني (أنتِ)', en: 'Noura Al-Qahtani (you)' }, role: { ar: 'مديرة الجمعية', en: 'Charity admin' }, initials: { ar: 'نق', en: 'NQ' }, comment: null },
]
const NOURA_CLOSED = { voteKey: 'wateen', comment: { ar: 'وتين أقرب، والليلة بعد القسطرة أأمن له.', en: 'Wateen is sooner, and the night after is safer for him.' } }

const SUMMARY_0322 = [
  { icon: 'wallet-money', text: { ar: 'سما أقل بـ 800 ر.س (12,400 مقابل 13,200).', en: 'Sama is SAR 800 less (12,400 vs 13,200).' } },
  { icon: 'calendar', text: { ar: 'وتين أقرب بـ 6 أيام (9 رجب مقابل 15 رجب).', en: 'Wateen is 6 days sooner (9 vs 15 Rajab).' } },
  { icon: 'hospital', text: { ar: 'وتين فيها ليلة تنويم بعد القسطرة، وسما بدون تنويم.', en: 'Wateen includes one night’s stay after the procedure; Sama has none.' } },
]

const CAPTION = {
  registerCurrent: { ar: 'التسجيل · الخطوة 2 حالية', en: 'Register · step 2 current' },
  publishFirst: { ar: 'نشر حالة · الخطوة 1 حالية', en: 'Publish a case · step 1 current' },
  publishSecond: { ar: 'نشر حالة · الخطوة 2 حالية', en: 'Publish a case · step 2 current' },
  allDone: { ar: 'كل الخطوات مكتملة', en: 'All steps done' },
  idle: { ar: 'عادي', en: 'Default' },
  drag: { ar: 'سحب فوقه', en: 'Drag over' },
  error: { ar: 'خطأ', en: 'Error' },
  register: { ar: 'التسجيل · المستندات المطلوبة', en: 'Register · required documents' },
  report: { ar: 'نشر حالة 2 · التقرير الطبي', en: 'Publish 2 · medical report' },
  caseDocs: { ar: 'تفاصيل الحالة · المستندات', en: 'Case · documents' },
  withProgress: { ar: 'الملخص · مع التقدم', en: 'Summary tab · with progress' },
  tab: { ar: 'تبويب العروض · بدون تقدم', en: 'Offers tab · no progress' },
  open: { ar: 'التصويت مفتوح', en: 'Voting open' },
  closed: { ar: 'اكتمل التصويت', en: 'Voting closed' },
  picked: { ar: 'آخر ملفات اخترتوها', en: 'Last picked files' },
}

const noop = () => {}

/* ---------- sections ---------- */

function StepsSection() {
  const L = useL()
  const t = useTranslations('portal.cases.steps')
  const register = REGISTER_STEPS.map((s) => ({ key: s.key, label: L(s.label) }))
  const publish = ['details', 'report', 'payment'].map((k) => ({ key: k, label: t(k) }))
  return (
    <Section id="cases-steps" title="Step indicator · 3 steps" figma="A 16:5086 / 23:8334 · B 2009:5458 / 2013:14986" code="compositions/shared/step-indicator.jsx">
      <Demo label={L(CAPTION.registerCurrent)} className="block">
        <StepIndicator steps={register} current={1} label={L({ ar: 'خطوات التسجيل', en: 'Registration steps' })} />
      </Demo>
      {[
        [CAPTION.publishFirst, 0],
        [CAPTION.publishSecond, 1],
        [CAPTION.allDone, 3],
      ].map(([cap, current]) => (
        <Demo key={current} label={L(cap)} className="block">
          <CaseCard className="py-4 md:py-4">
            <StepIndicator steps={publish} current={current} label={t('label')} />
          </CaseCard>
        </Demo>
      ))}
    </Section>
  )
}

function DocumentsSection() {
  const L = useL()
  const t = useTranslations('portal.cases.docs')
  const [picked, setPicked] = React.useState([])
  const loc = (docs) => docs.map((d) => ({ ...d, name: L(d.name), meta: L(d.meta) }))
  const done = REGISTER_DOCS.filter((d) => d.state !== 'missing').length
  return (
    <Section id="cases-documents" title="Dropzone + document rows" figma="B 2009:6452 / 2013:15674 · A 17:5267 / 23:9038 · B 2009:8799 / 2013:19521" code="compositions/cases/documents.jsx">
      <div className="grid gap-4 md:grid-cols-3">
        <Demo label={L(CAPTION.idle)} className="block">
          <Dropzone onFiles={(files) => setPicked(files.map((f) => f.name))} />
        </Demo>
        <Demo label={L(CAPTION.drag)} className="block">
          <Dropzone demoState="drag" />
        </Demo>
        <Demo label={L(CAPTION.error)} className="block">
          <Dropzone error="size" />
        </Demo>
      </div>
      {picked.length > 0 && (
        <p className="type-caption text-muted-foreground">
          {L(CAPTION.picked)}: <bdi>{picked.join(', ')}</bdi>
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Demo label={L(CAPTION.register)} className="block">
          <CaseCard>
            <RequiredDocsHead done={done} total={REGISTER_DOCS.length} />
            <DocList docs={loc(REGISTER_DOCS)} onAction={noop} className="border-t border-border" />
          </CaseCard>
        </Demo>
        <Demo label={L(CAPTION.report)} className="block">
          <CaseCard>
            <DocsCardHead title={t('reportTitle')} description={t('reportDesc')} />
            <Dropzone />
            <DocList docs={loc(REPORT_FILES)} onAction={noop} className="border-y border-border" />
            <AnonymisationCheck />
          </CaseCard>
        </Demo>
        <Demo label={L(CAPTION.caseDocs)} className="block">
          <CaseCard>
            <DocsCardHead
              title={t('caseTitle')}
              description={t('caseDesc')}
              action={
                <Button type="button" variant="outline" size="sm">
                  <Icon name="document-upload" size={16} aria-hidden="true" />
                  {t('add')}
                </Button>
              }
            />
            <DocList docs={loc(CASE_DOCS)} dense />
          </CaseCard>
        </Demo>
      </div>
    </Section>
  )
}

function CountdownSection() {
  const L = useL()
  return (
    <Section id="cases-countdown" title="Countdown banner + sealed-offer card" figma="B 2009:8608 / 2013:18771 · 2017:22443 / 2019:30783 · 2017:22455" code="compositions/cases/countdown-banner.jsx · sealed-offer-card.jsx">
      <Demo label={L(CAPTION.withProgress)} className="block">
        <CountdownBanner title={L(SEALED.title)} text={L(SEALED.text)} timeLeft={L(SEALED.left)} progress={60} publishedLabel={L(SEALED.published)} opensLabel={L(SEALED.opens)} />
      </Demo>
      <Demo label={L(CAPTION.tab)} className="block">
        <div className="flex flex-col gap-4">
          <CountdownBanner title={L(SEALED.tabTitle)} text={L(SEALED.tabText)} timeLeft={L(SEALED.left)} />
          <SealedOfferGrid offers={SEALED.arrivals.map((a, i) => ({ n: i + 1, arrival: L(a) }))} />
          <SealedExplainer />
        </div>
      </Demo>
    </Section>
  )
}

function OffersSection() {
  const L = useL()
  return (
    <Section id="cases-offer-card" title="Offer card" figma="B 2015:2493 in 2015:2106 / EN 2019:7911" code="compositions/cases/offer-card.jsx">
      <OfferGrid>
        {OFFERS.map((o) => (
          <OfferCard
            key={o.id}
            n={o.n}
            name={L(o.name)}
            rating={o.rating}
            reviews={o.reviews}
            total={o.total}
            rows={Object.keys(ROW_LABELS).map((k) => ({ key: k, label: L(ROW_LABELS[k]), value: L(o.values[k]) }))}
            note={L(o.note)}
            onDetails={noop}
            onChoose={noop}
          />
        ))}
      </OfferGrid>
    </Section>
  )
}

function CompareSection() {
  const L = useL()
  const tags = compareTags(OFFERS)
  const money = (v) => <MoneyCell halalas={v} />
  const rows = [
    { key: 'total', label: L(COMPARE_LABELS.total), emphasis: 'total', values: OFFERS.map((o) => money(o.total)), tag: { index: tags.total, kind: 'lowest' } },
    { key: 'date', label: L(COMPARE_LABELS.date), values: OFFERS.map((o) => L(o.values.date)), tag: { index: tags.date, kind: 'soonest' } },
    {
      key: 'rating',
      label: L(COMPARE_LABELS.rating),
      values: OFFERS.map((o) => L({ ar: `${o.rating} · ${o.reviews} تقييم`, en: `${o.rating} · ${o.reviews} reviews` })),
      tag: { index: tags.rating, kind: 'highest' },
    },
    ...COMPARE_LABELS.items.map((label, i) => ({ key: `item-${i}`, label: L(label), values: OFFERS.map((o) => money(o.items[i])) })),
    { key: 'lens-type', label: L(COMPARE_LABELS.lensType), values: OFFERS.map((o) => L(o.values.lens)) },
    { key: 'visits', label: L(COMPARE_LABELS.visits), values: OFFERS.map((o) => L(o.values.follow)) },
    { key: 'stay', label: L(COMPARE_LABELS.stay), values: OFFERS.map(() => L(COMPARE_LABELS.stayValue)) },
    { key: 'cap', label: L(ROW_LABELS.cap), values: OFFERS.map((o) => L(o.values.cap)) },
    { key: 'valid', label: L(ROW_LABELS.valid), values: OFFERS.map((o) => L(o.values.valid)) },
  ]
  return (
    <Section id="cases-compare" title="Compare table" figma="B 2016:2935 in 2016:2413 / EN 2019:8731" code="compositions/cases/compare-table.jsx">
      <CompareTable offers={OFFERS.map((o) => ({ id: o.id, n: o.n, name: L(o.name), rating: o.rating, reviews: o.reviews }))} rows={rows} onChoose={noop} />
    </Section>
  )
}

function SummarySection() {
  const L = useL()
  return (
    <Section id="cases-summary" title="Nabdi summary" figma="B 2015:2457 · 2016:5137" code="compositions/cases/nabdi-summary.jsx">
      <NabdiSummary points={SUMMARY_0321.map((p) => ({ icon: p.icon, text: L(p.text) }))} />
    </Section>
  )
}

function CommitteeVariant({ closed }) {
  const L = useL()
  const locale = useLocale()
  const t = useTranslations('portal.cases.committee')
  const members = MEMBERS.map((m) => {
    const src = closed && m.id === 'noura' ? { ...m, ...NOURA_CLOSED } : m
    const offer = COMMITTEE_OFFERS.find((o) => o.id === src.voteKey)
    return {
      id: m.id,
      gender: m.gender,
      voteKey: src.voteKey,
      name: L(m.name),
      role: L(m.role),
      initials: L(m.initials),
      vote: offer ? L(offer.short) : null,
      comment: src.comment ? L(src.comment) : null,
    }
  })
  const tally = voteTally(members, 3)
  const wateen = COMMITTEE_OFFERS[0]
  const rowLabels = { date: { ar: 'أقرب موعد', en: 'Earliest date' }, stay: { ar: 'الإقامة', en: 'Stay' } }
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end gap-2">
        {primaryRightmost(
          [
            <Button key="primary" type="button">
              <Icon name={closed ? 'tick-circle' : 'tick-square'} size={16} aria-hidden="true" />
              {closed ? t('chooseApproved', { provider: L(wateen.short) }) : t('vote')}
            </Button>,
          ],
          locale,
        )}
      </div>
      <CommitteeStatusBanner
        state={closed ? 'closed' : 'open'}
        until={L({ ar: '8 رجب 1448', en: '8 Rajab 1448' })}
        voted={tally.voted}
        total={tally.total}
        majority={3}
        provider={L(wateen.name)}
        votes={tally.byChoice.wateen}
      />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="grid gap-4 md:grid-cols-2">
            {COMMITTEE_OFFERS.map((o) => (
              <OfferCard
                key={o.id}
                name={L(o.name)}
                rating={o.rating}
                reviews={o.reviews}
                total={o.total}
                votes={tally.byChoice[o.id] ?? 0}
                showVatCaption={false}
                rows={[
                  { key: 'date', label: L(rowLabels.date), value: L(o.date) },
                  { key: 'stay', label: L(rowLabels.stay), value: L(o.stay) },
                ]}
              />
            ))}
          </div>
          <NabdiSummary points={SUMMARY_0322.map((p) => ({ icon: p.icon, text: L(p.text) }))} />
        </div>
        <VotesCard members={members} description={L({ ar: 'أرسلتها نورة القحطاني 6 رجب 1448', en: 'Sent by Noura Al-Qahtani on 6 Rajab 1448' })} />
      </div>
    </div>
  )
}

function CommitteeSection() {
  const L = useL()
  return (
    <Section id="cases-committee" title="Committee vote card" figma="B 2016:4359 / 2019:12049 · closed 2016:4798 / 2019:12738 · votes 2016:4787" code="compositions/cases/countdown-banner.jsx · committee-votes.jsx">
      <Demo label={L(CAPTION.open)} className="block">
        <CommitteeVariant closed={false} />
      </Demo>
      <Demo label={L(CAPTION.closed)} className="block">
        <CommitteeVariant closed />
      </Demo>
    </Section>
  )
}

export function ShowcaseF1() {
  return (
    <>
      <StepsSection />
      <DocumentsSection />
      <CountdownSection />
      <OffersSection />
      <CompareSection />
      <SummarySection />
      <CommitteeSection />
    </>
  )
}
