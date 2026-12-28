'use client'

// Showcase F2 — Payments & execution compositions (Wave 0, brief §5a; WAVE0_MAP §4.2, §4.3, §4.10–§4.13).
// Demo data = the map's worked examples (brief §6b): CH-0321 Al-Ruya 8,900 (deposit 30% 2,670 / rest 6,230);
// CH-0309 62,400 + extras 1,800 approved + 950 without approval (cap 3,120, 4.4%); dispute DP-0047; held CH-0309 /
// CH-0312 / CH-0321. Copy word for word from Figma file B umwUYjxSMQg7m6QYwufJoZ and file C ILMw6edxq16ccii1aKF5tt.
import * as React from 'react'
import { useLocale } from 'next-intl'
import { formatMoney, sar } from '@/lib/money'
import { Section, Demo, useL } from '@/components/ds-showcase/kit'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { ActionGroup } from '@/components/nabdi/page-header'
import { StatCard } from '@/components/nabdi/stat-card'
import {
  StageCard,
  PaymentSteps,
  PayRow,
  PaymentsCard,
  PayStatusBadge,
  PAY_STATUS,
  InvoiceLines,
  ExtrasCap,
  Timeline,
  TimelineCard,
  ConversationThread,
  HeldAmountCard,
  HoldHowItWorks,
  depositSplit,
  stillHeld,
} from '@/components/portal/compositions/money'

const T = {
  ar: {
    steps: 'مؤشر الدفع، 5 خطوات',
    stage: 'بطاقة المرحلة',
    pay: 'صف الدفع وبطاقة الدفعات',
    invoice: 'الفاتورة النهائية وسقف الإضافات',
    timeline: 'الخط الزمني',
    thread: 'المحادثة',
    held: 'بطاقة المبلغ المحجوز',
  },
  en: {
    steps: 'Payment indicator, 5 steps',
    stage: 'Stage card',
    pay: 'Pay row and Payments card',
    invoice: 'Final invoice and extras cap',
    timeline: 'Timeline',
    thread: 'Conversation thread',
    held: 'Held-amount card',
  },
}

const CH0321 = sar(8900)
const CH0309 = sar(62400)

export function ShowcaseF2() {
  const locale = useLocale()
  const L = useL()
  const s = T[locale] ?? T.en
  const split = depositSplit(CH0321, 30)
  const m = (h) => formatMoney(h, locale, { decimals: 'auto' })

  const caseProgress = [
    { key: 'chosen', state: 'done', title: L({ ar: 'اخترتوا عرض عيون الرؤية', en: 'You chose Al-Ruya’s offer' }), desc: L({ ar: '6 رجب 1448 · نورة القحطاني', en: '6 Rajab 1448 · Noura Al-Qahtani' }) },
    { key: 'shared', state: 'done', title: L({ ar: 'شاركنا بيانات المستفيدة مع المزود', en: 'We shared the beneficiary’s details with the provider' }), desc: L({ ar: 'الاسم والجوال ورقم الهوية · 6 رجب', en: 'Name, mobile and ID · 6 Rajab' }) },
    { key: 'date', state: 'done', title: L({ ar: 'أكد المزود الموعد', en: 'The provider confirmed the date' }), desc: L({ ar: '7 رجب · العملية 12 رجب 1448، 8:00 ص', en: '7 Rajab · surgery 12 Rajab 1448, 8:00 AM' }) },
    { key: 'deposit', state: 'current', title: L({ ar: 'حرّروا العربون', en: 'Release the deposit' }), desc: L({ ar: 'قبل 9 رجب عشان ما ينلغي الحجز', en: 'By 9 Rajab, or the booking is released' }) },
    { key: 'surgery', state: 'future', title: L({ ar: 'العملية', en: 'Surgery' }), desc: L({ ar: '12 رجب 1448', en: '12 Rajab 1448' }) },
    { key: 'invoice', state: 'future', title: L({ ar: 'الفاتورة النهائية وتحرير الباقي', en: 'Final invoice and the rest' }), desc: L({ ar: 'بعد العملية', en: 'After the surgery' }) },
  ]

  const disputeSteps = [
    { key: 'opened', state: 'done', title: L({ ar: 'فتحتوا الاعتراض', en: 'You opened the dispute' }), desc: L({ ar: '7 رجب · 10:12 ص', en: '7 Rajab · 10:12 AM' }) },
    { key: 'replied', state: 'done', title: L({ ar: 'رد المستشفى', en: 'The hospital replied' }), desc: L({ ar: '7 رجب · 1:40 م', en: '7 Rajab · 1:40 PM' }) },
    { key: 'review', state: 'current', title: L({ ar: 'مراجعة نبضي', en: 'Nabdi review' }), desc: L({ ar: 'خلال 3 أيام عمل', en: 'Within 3 working days' }) },
    { key: 'decision', state: 'future', title: L({ ar: 'القرار', en: 'Decision' }), desc: L({ ar: 'نبلغكم والمستشفى برسالة وإيميل', en: 'We tell you and the hospital by SMS and email' }) },
  ]

  const messages = [
    {
      id: 'm1',
      side: 'charity',
      initials: L({ ar: 'نق', en: 'NQ' }),
      name: L({ ar: 'نورة القحطاني', en: 'Noura Al-Qahtani' }),
      org: L({ ar: 'جمعية وصل الصحية', en: 'Wasl Health Charity' }),
      time: L({ ar: '7 رجب · 10:12 ص', en: '7 Rajab · 10:12 AM' }),
      body: L({ ar: 'الدعامة ما انطلبت موافقتنا عليها قبل، وما كانت في العرض.', en: 'The brace wasn’t sent to us for approval, and it wasn’t in the offer.' }),
    },
    {
      id: 'm2',
      side: 'provider',
      initials: L({ ar: 'مح', en: 'MH' }),
      name: L({ ar: 'د. منصور الحربي', en: 'Dr Mansour Al-Harbi' }),
      org: L({ ar: 'مستشفى رواء التخصصي', en: 'Rawa Specialist Hospital' }),
      time: L({ ar: '7 رجب · 1:40 م', en: '7 Rajab · 1:40 PM' }),
      body: L({ ar: 'طلبها الجراح بعد العملية عشان ثبات الفقرات، ومرفق التقرير الطبي.', en: 'The surgeon prescribed it after surgery to stabilise the spine; the medical report is attached.' }),
    },
    {
      id: 'm3',
      side: 'nabdi',
      initials: L({ ar: 'سع', en: 'SO' }),
      name: L({ ar: 'سلمان العمري', en: 'Salman Al-Omari' }),
      org: L({ ar: 'نبضي · حل النزاعات', en: 'Nabdi · Disputes' }),
      time: L({ ar: '7 رجب · 3:05 م', en: '7 Rajab · 3:05 PM' }),
      body: L({ ar: 'استلمنا رد المستشفى. نراجع التقرير ونرجع لكم بقرار خلال 3 أيام عمل.', en: 'We have the hospital’s reply. We’ll review the report and come back with a decision within 3 working days.' }),
    },
  ]

  const held = [
    {
      caseId: 'CH-0309',
      title: L({ ar: 'تثبيت فقرات قطنية', en: 'Lumbar spinal fusion' }),
      meta: L({ ar: 'مستشفى رواء التخصصي · فاطمة الزهراني', en: 'Rawa Specialist Hospital · Fatimah Al-Zahrani' }),
      status: 'awaitingApproval',
      full: CH0309,
      paid: sar(18720),
      nextStep: L({ ar: 'تعتمدون الفاتورة النهائية، مرسلة 2 رجب', en: 'Approve the final invoice, sent 2 Rajab' }),
    },
    {
      caseId: 'CH-0312',
      title: L({ ar: 'زراعة أسنان (4 غرسات)', en: 'Dental implants (4 implants)' }),
      meta: L({ ar: 'مركز ابتسامة نجد · محمد العنزي', en: 'Najd Smile Dental Centre · Mohammed Al-Anazi' }),
      status: 'booked',
      full: sar(18900),
      paid: sar(5670),
      nextStep: L({ ar: 'الزراعة 13 رجب 1448 · 10:30 الصبح', en: 'Implants on 13 Rajab 1448 · 10:30 AM' }),
    },
    {
      caseId: 'CH-0321',
      title: L({ ar: 'عملية الماء الأبيض', en: 'Cataract surgery' }),
      meta: L({ ar: 'مركز الرؤية للعيون · هيلة العتيبي', en: 'Al-Ruya Eye Centre · Haila Al-Otaibi' }),
      status: 'depositDue',
      full: CH0321,
      paid: 0,
      nextStep: L({ ar: 'تصرفون العربون 2,670 قبل 9 رجب', en: 'Release the 2,670 deposit by 9 Rajab' }),
    },
  ]
  const funded = held.reduce((a, h) => a + h.full, 0)
  const stillHeldTotal = held.reduce((a, h) => a + stillHeld(h.full, h.paid), 0)
  const fundedN = formatMoney(funded, locale, { decimals: 'auto', currency: false })

  return (
    <>
      <Section id="f2-steps" title={s.steps} figma="B 2021:644 · 768 2021:831" code="compositions/money/stage-card.jsx › PaymentSteps">
        {['offerChosen', 'deposit', 'finalInvoice'].map((k) => (
          <Demo key={k} label={k}>
            <PaymentSteps step={k} />
          </Demo>
        ))}
      </Section>

      <Section id="f2-stage" title={s.stage} figma="B 2021:64 / EN 2023:3683 · 2021:2347 · 2021:3270" code="compositions/money/stage-card.jsx › StageCard">
        <Demo label={L({ ar: 'أزرار الصفحة', en: 'Page actions' })}>
          <ActionGroup>
            <Button variant="outline">
              <Icon name="message" size={16} />
              {L({ ar: 'راسل المزود', en: 'Message provider' })}
            </Button>
            <Button>
              <Icon name="wallet-money" size={16} />
              {L({ ar: 'حرّر العربون', en: 'Release deposit' })}
            </Button>
          </ActionGroup>
        </Demo>
        <div className="flex max-w-[736px] flex-col gap-4">
          <StageCard
            variant="deposit"
            step="deposit"
            title={L({ ar: 'تأكد الموعد · حرّروا العربون', en: 'Date confirmed · release the deposit' })}
            text={L({
              ar: 'أكد مستشفى عيون الرؤية العملية 12 رجب 1448 الساعة 8:00 ص. حرّروا العربون عشان يثبت الحجز، والباقي يبقى محجوز في نبضي.',
              en: 'Al-Ruya confirmed the surgery for 12 Rajab 1448 at 8:00 AM. Release the deposit to secure the booking; the rest stays held in Nabdi.',
            })}
            chip={{ icon: 'timer', label: L({ ar: 'حرّروه قبل 9 رجب', en: 'Release by 9 Rajab' }) }}
          />
          <StageCard
            variant="invoice"
            step="finalInvoice"
            title={L({ ar: 'الفاتورة النهائية تنتظر اعتمادكم', en: 'The final invoice is waiting for your approval' })}
            text={L({
              ar: 'خلّص المستشفى العملية 28 جمادى الآخرة وطلعت فاطمة 1 رجب. راجعوا الفاتورة واعتمدوها عشان نحرر الباقي للمستشفى.',
              en: 'Surgery was on 28 Jumada II and Fatimah went home on 1 Rajab. Review and approve the invoice so we release the rest to the hospital.',
            })}
            chip={{ icon: 'timer', label: L({ ar: 'وصلت 2 رجب', en: 'Arrived 2 Rajab' }) }}
          />
          <StageCard
            variant="dispute"
            step="finalInvoice"
            title={L({ ar: 'اعتراض على الفاتورة · تحت مراجعة نبضي', en: 'Invoice dispute · under Nabdi review' })}
            text={L({
              ar: 'فتحتوا اعتراض على دعامة الظهر 950 ر.س. حررنا المبلغ غير المعترض عليه، ونرد عليكم خلال 3 أيام عمل.',
              en: 'You disputed the back brace (SAR 950). We released the undisputed amount and will reply within 3 working days.',
            })}
            chip={{ icon: 'shield', label: 'DP-0047', ltr: true }}
          />
        </div>
      </Section>

      <Section id="f2-pay" title={s.pay} figma="B 2021:711 · dispute 2021:2940" code="compositions/money/pay-row.jsx › PayRow, PaymentsCard">
        <Demo label={L({ ar: 'الحالات', en: 'Statuses' })}>
          {Object.keys(PAY_STATUS).map((k) => (
            <PayStatusBadge key={k} status={k} />
          ))}
        </Demo>
        <div className="grid max-w-[1008px] gap-4 lg:grid-cols-2">
          <PaymentsCard
            description={L({ ar: 'المبلغ كله محجوز عندنا من يوم اخترتوا العرض.', en: 'The full amount has been held with us since you chose the offer.' })}
            rows={[
              { key: 'deposit', label: L({ ar: 'العربون 30%', en: 'Deposit 30%' }), sub: L({ ar: 'يروح للمزود أول ما تحررونه', en: 'Goes to the provider once you release it' }), status: 'waitingRelease', amount: split.deposit },
              { key: 'rest', label: L({ ar: 'الباقي 70%', en: 'The rest 70%' }), sub: L({ ar: 'يتحرر بعد ما تعتمدون الفاتورة النهائية', en: 'Released after you approve the final invoice' }), status: 'heldInNabdi', amount: split.rest },
            ]}
          />
          <PaymentsCard
            rows={[
              { key: 'deposit', label: L({ ar: 'العربون 30%', en: 'Deposit 30%' }), sub: L({ ar: '22 جمادى الآخرة 1448', en: '22 Jumada II 1448' }), status: 'released', amount: sar(18720), direction: 'toProvider' },
              { key: 'rest', label: L({ ar: 'الباقي والليلة الإضافية', en: 'The rest and the extra night' }), sub: L({ ar: '7 رجب 1448', en: '7 Rajab 1448' }), status: 'released', amount: sar(45480), direction: 'toProvider' },
              { key: 'brace', label: L({ ar: 'دعامة الظهر', en: 'Back brace' }), sub: L({ ar: 'لين قرار الاعتراض', en: 'Until the dispute is decided' }), status: 'onHold', amount: sar(950) },
            ]}
          />
        </div>
        <Demo label={L({ ar: 'اتجاه المبلغ', en: 'Money direction' })} className="max-w-[736px] flex-col items-stretch">
          <PayRow label={L({ ar: 'الإضافات', en: 'Extras' })} status="dueFromYou" amount={sar(2750)} direction="toNabdi" />
        </Demo>
      </Section>

      <Section id="f2-invoice" title={s.invoice} figma="B 2021:2756 in 2021:2347 / EN 2023:6840" code="compositions/money/invoice-lines.jsx › InvoiceLines, ExtrasCap">
        <div className="max-w-[736px]">
          <InvoiceLines
            invoiceId="INV-RW-48217"
            extras={{ offer: CH0309, capPct: 5 }}
            lines={[
              { key: 'offer', kind: 'offer', label: L({ ar: 'العرض المتفق عليه', en: 'Agreed offer' }), sub: L({ ar: 'جراحة التثبيت والتنويم 3 ليالي', en: 'Fusion surgery and a 3-night stay' }), amount: CH0309 },
              { key: 'night', kind: 'extra', label: L({ ar: 'ليلة تنويم إضافية', en: 'Extra night’s stay' }), sub: L({ ar: 'وافقت عليها نورة 29 جمادى الآخرة', en: 'Approved by Noura on 29 Jumada II' }), amount: sar(1800) },
              { key: 'brace', kind: 'unapproved', label: L({ ar: 'دعامة ظهر طبية', en: 'Medical back brace' }), sub: L({ ar: 'أضافها المستشفى بدون طلب موافقة', en: 'Added by the hospital without an approval request' }), amount: sar(950) },
            ]}
          />
        </div>
        <Demo label={L({ ar: 'سقف الإضافات لحاله', en: 'Extras cap on its own' })} className="max-w-[736px] flex-col items-stretch">
          <ExtrasCap offer={CH0309} used={sar(2750)} />
        </Demo>
      </Section>

      <Section id="f2-timeline" title={s.timeline} figma="B 2009:8754 · 2021:2820 · dispute 2021:2940" code="compositions/money/timeline.jsx › Timeline, TimelineCard">
        <div className="grid max-w-[1008px] items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_256px]">
          <TimelineCard title={L({ ar: 'سير الحالة', en: 'Case progress' })} steps={caseProgress} />
          <TimelineCard title={L({ ar: 'خطوات الاعتراض', en: 'Dispute steps' })} steps={disputeSteps} />
        </div>
        <Demo label={L({ ar: 'بدون بطاقة', en: 'Without a card' })}>
          <Timeline steps={disputeSteps} label={L({ ar: 'خطوات الاعتراض', en: 'Dispute steps' })} />
        </Demo>
      </Section>

      <Section id="f2-thread" title={s.thread} figma="B 2021:3366 in 2021:2940 / EN 2023:7675" code="compositions/money/conversation-thread.jsx › ConversationThread">
        <Demo label={L({ ar: 'أزرار الصفحة', en: 'Page actions' })}>
          <ActionGroup>
            <Button variant="outline">
              <Icon name="document-download" size={16} />
              {L({ ar: 'نزّل الفاتورة', en: 'Download invoice' })}
            </Button>
            <Button>
              <Icon name="message" size={16} />
              {L({ ar: 'أضف رد', en: 'Add a reply' })}
            </Button>
          </ActionGroup>
        </Demo>
        <div className="max-w-[736px]">
          <ConversationThread messages={messages} />
        </div>
      </Section>

      <Section id="f2-held" title={s.held} figma="C 2012:1591 in 2012:1185 / EN 2013:4907 · stat 2012:1492" code="compositions/money/held-amount-card.jsx › HeldAmountCard, HoldHowItWorks">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label={L({ ar: 'باقي محجوز في نبضي', en: 'Still held in Nabdi' })}
            icon="lock"
            value={m(stillHeldTotal)}
            caption={L({ ar: `من أصل ${fundedN} لـ 3 حالات`, en: `Of ${fundedN} for 3 cases` })}
          />
          <StatCard label={L({ ar: 'انصرف للمزودين', en: 'Paid to providers' })} icon="money" value={m(sar(44228))} caption={L({ ar: '4 دفعات · آخر 30 يوم', en: '4 payments · last 30 days' })} />
          <StatCard label={L({ ar: 'يحتاج إجراء منكم', en: 'Needs your action' })} icon="task-square" value="3" caption={L({ ar: 'فاتورة · عربون · تحويل إضافات', en: 'Invoice · deposit · extras' })} />
          <StatCard label={L({ ar: 'صرفتوا في 1448', en: 'Spent in 1448' })} icon="wallet-money" value={m(sar(412650))} caption={L({ ar: 'على 23 حالة', en: 'Across 23 cases' })} />
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,736px)_256px]">
          <div className="flex flex-col gap-4">
            {held.map((h) => (
              <HeldAmountCard key={h.caseId} {...h} href="/ds#f2-held" />
            ))}
          </div>
          <HoldHowItWorks />
        </div>
      </Section>
    </>
  )
}
