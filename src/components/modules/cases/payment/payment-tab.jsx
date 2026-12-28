'use client'

// Payment & execution tab body (Wave 5, B 2004:4; docs/WAVE5_PAYMENTS_MAP.md §3). The page actions and dialogs are
// payment-top.jsx (builder B); this file only renders the body for the case status:
//   awaitingDeposit (CH-0321 after choosing, 2021:64) · booked (CH-0312, 2021:1437; CH-0321 after release) ·
//   invoice (CH-0309, 2021:2347) · dispute (2021:2940) · completed (2021:3515) · any other status → Empty (not drawn).
// States: Loading (store not hydrated, 2022:3047) → StateSkeleton "payment"; Release failed (2022:3463) → Destructive
// alert + Outline «جرّبوا مرة ثانية» that asks the page top to open the Release dialog again.
// Layout: 1440 two columns, Main (flex, 736) + Side 360, gap 24, top-aligned; below lg one column (Main cards, then
// Side cards, then the alert last). Every amount comes from paymentView / invoiceView; every date from the store.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useHydrated } from '@/lib/store/use-store'
import { daysFromToday } from '@/lib/clock'
import { arTo, pick } from '@/lib/format'
import { DISPUTE_REPLY_DAYS, caseDispute, invoiceView, isPaymentCase, paymentStage, paymentView } from '@/lib/domain/payments'
import { Icon } from '@/components/icons'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Empty } from '@/components/ui/empty'
import { InfoRows } from '@/components/portal/compositions/cases/case-card'
import { ConversationThread, InvoiceLines, PaymentsCard, StageCard, TimelineCard } from '@/components/portal/compositions/money'
import { StateSkeleton } from '@/components/portal/pages/states'
import { requestDialog, useReleaseFailed } from './payment-ui'
import { usePaymentSim } from './use-payment-sim'
import { usePaymentFiles } from './files'
import { caseParties, channelsLine, disputeSteps, hijri, initialsOf, midNoun, money, planSteps, procedureNoun, progressSteps, time, userOf } from './tab/model'
import { AppointmentCard, BeneficiaryCard, DocumentsCard, NoticeAlert, ProviderCard, TabCard } from './tab/side-cards'

/* ---------------- layout ---------------- */

function Columns({ main, side }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-4">{main}</div>
      <div className="flex flex-col gap-4 lg:w-[360px] lg:shrink-0">{side}</div>
    </div>
  )
}

// The short name where the seed has one (B 2021:2940 «دعامة الظهر», «الليلة الإضافية»).
const disputeItem = (d, locale, { full = false } = {}) => (d?.items ?? []).map((i) => pick(full ? i.label : (i.short ?? i.label), locale)).join(locale === 'ar' ? '، ' : ', ')

/* ---------------- stage card ---------------- */

function Stage({ state, c, view, iv, dispute }) {
  const t = useTranslations('cases.paymentTab')
  const locale = useLocale()
  const { providerName, providerFull, providerShort, bGender, bFirst } = caseParties(state, c, locale)
  const noun = procedureNoun(t, c)
  const step = paymentStage(c)
  switch (c.status) {
    case 'awaitingDeposit':
      if (!c.dateConfirmedAt) {
        // Not drawn: the provider hasn't confirmed the date yet (current step = 2nd).
        return (
          <StageCard
            data-tour="payment-stage"
            variant="deposit"
            icon="calendar-2"
            tone="info"
            title={t('stage.waitTitle')}
            text={t('stage.waitText', { provider: providerShort })}
            chip={{ label: t('stage.waitChip'), icon: 'clock', tone: 'info' }}
            step={step}
          />
        )
      }
      return (
        <StageCard
            data-tour="payment-stage"
          variant="deposit"
          title={t('stage.depositTitle')}
          text={t('stage.depositText', { provider: providerName, what: midNoun(noun, locale), date: hijri(c.appointment, locale), time: time(c.appointment, locale) })}
          chip={c.depositDueBy ? { label: t('stage.depositChip', { date: hijri(c.depositDueBy, locale, false) }), icon: 'timer' } : null}
          step={step}
        />
      )
    case 'booked': {
      const days = c.appointment ? daysFromToday(c.appointment) : null
      const chip = days == null ? null : { label: days < 0 ? t('stage.bookedPast') : t('stage.bookedChip', { count: days }), icon: 'calendar-tick', tone: 'info' }
      return (
        <StageCard
            data-tour="payment-stage"
          variant="booked"
          title={c.appointment ? t('stage.bookedTitle', { what: noun, date: hijri(c.appointment, locale), time: time(c.appointment, locale) }) : noun}
          text={t('stage.bookedText', { provider: providerShort, toProvider: arTo(providerShort) })}
          chip={chip}
          step={step}
        />
      )
    }
    case 'invoice': {
      const d = c.dates ?? {}
      const text =
        d.surgery && d.discharged
          ? t('stage.invoiceText', { what: noun, surgery: hijri(d.surgery, locale, false), gender: bGender, name: bFirst, discharged: hijri(d.discharged, locale, false) })
          : t('stage.invoiceTextShort', { date: hijri(d.treatmentDone ?? d.invoice ?? iv?.invoice.issuedOn, locale, false), provider: providerShort, toProvider: arTo(providerShort) })
      const arrived = d.invoice ?? iv?.invoice.issuedOn
      return (
        <StageCard
            data-tour="payment-stage"
          variant="invoice"
          title={t('stage.invoiceTitle')}
          text={text}
          chip={arrived ? { label: t('stage.invoiceChip', { date: hijri(arrived, locale, false) }), icon: 'timer' } : null}
          step={step}
        />
      )
    }
    case 'dispute':
      return (
        <StageCard
            data-tour="payment-stage"
          variant="dispute"
          title={t('stage.disputeTitle')}
          text={t('stage.disputeText', { item: midNoun(disputeItem(dispute, locale), locale), amount: money(dispute?.amount ?? view.onHold?.amount ?? 0, locale), days: String(DISPUTE_REPLY_DAYS) })}
          chip={dispute ? { label: dispute.id, icon: 'shield', ltr: true } : null}
          step={step}
        />
      )
    default: {
      const approvedOn = c.dates?.approved ?? iv?.invoice.approvedOn ?? null
      const total = money(view.total, locale)
      // AR names the hospital in full («لمستشفى رواء التخصصي»), EN by its short name ("to Rawa"), as drawn.
      const provider = locale === 'ar' ? providerFull : providerShort
      return (
        <StageCard
            data-tour="payment-stage"
          variant="completed"
          title={t('stage.completedTitle')}
          text={approvedOn ? t('stage.completedText', { date: hijri(approvedOn, locale, false), provider, toProvider: arTo(provider), total }) : t('stage.completedTextPlain', { provider, toProvider: arTo(provider), total })}
          chip={{ label: t('stage.completedChip'), icon: 'tick-circle', tone: 'success' }}
          step={5}
        />
      )
    }
  }
}

/* ---------------- payments ---------------- */

function Payments({ state, c, view, iv, dispute }) {
  const t = useTranslations('cases.paymentTab')
  const locale = useLocale()
  const pct = c.depositPct ?? state.data.charity?.policy?.depositPct ?? 30
  const deposit = { key: 'deposit', label: t('payments.deposit', { pct: String(pct) }), amount: view.split.deposit }
  const rest = { key: 'rest', label: t('payments.rest', { pct: String(100 - pct) }), amount: view.split.rest }
  const date = (iso) => hijri(iso, locale)
  const extrasRow = (sub, status) => (view.extras ? { key: 'extras', label: t('payments.extras'), sub, status, amount: view.extras.amount } : null)
  let rows
  let description
  switch (c.status) {
    case 'awaitingDeposit':
      description = t('payments.depositDesc')
      rows = [
        { ...deposit, sub: t('payments.depositSubWaiting'), status: 'waitingRelease' },
        { ...rest, sub: t('payments.restSubHeld'), status: 'heldInNabdi' },
      ]
      break
    case 'booked': {
      const by = userOf(state, view.deposit.by, locale)
      rows = [
        {
          ...deposit,
          sub: by ? t('payments.releasedBy', { gender: by.gender, name: by.name, date: date(view.deposit.at) }) : t('payments.releasedOn', { date: date(view.deposit.at) }),
          status: 'released',
        },
        { ...rest, sub: t('payments.restSubHeld'), status: 'heldInNabdi' },
      ]
      break
    }
    case 'invoice':
      rows = [
        { ...deposit, sub: t('payments.releasedOn', { date: date(view.deposit.at) }), status: 'released' },
        { ...rest, sub: t('payments.restSubInvoice'), status: 'heldInNabdi' },
        view.extras?.status === 'due' ? extrasRow(t('payments.extrasSubDue'), 'dueFromYou') : extrasRow(t('payments.extrasSubArrived', { date: date(view.extras?.at) }), 'heldInNabdi'),
      ]
      break
    case 'dispute': {
      const disputed = new Set((dispute?.items ?? []).map((i) => i.index))
      const others = (iv?.extras ?? []).filter((l) => !disputed.has(l.index))
      const restLabel =
        others.length === 1 ? t('payments.restAndItem', { item: midNoun(pick(others[0].short ?? others[0].label, locale), locale) }) : others.length > 1 ? t('payments.restAndExtras') : rest.label
      rows = [
        { ...deposit, sub: date(view.deposit.at), status: 'released' },
        { key: 'released', label: restLabel, sub: date(view.rest.at), status: 'released', amount: view.releasedDuringDispute },
        view.onHold && { key: 'onHold', label: disputeItem(dispute, locale), sub: t('payments.onHoldSub'), status: 'onHold', amount: view.onHold.amount },
      ]
      break
    }
    default: {
      // completed: everything went out. Older seed cases have no release records → the completion date.
      const done = c.completedOn
      rows = [
        { ...deposit, sub: date(view.deposit.at ?? c.dates?.deposit ?? done), status: 'released' },
        { ...rest, sub: date(view.rest.at ?? c.dates?.approved ?? done), status: 'released' },
        view.extras && extrasRow(t('payments.extrasSubArrived', { date: date(view.extras.at ?? done) }), 'released'),
      ]
    }
  }
  return <PaymentsCard description={description} rows={rows.filter(Boolean)} total={view.total} className="h-auto" data-tour="payments-card" />
}

/* ---------------- final invoice ---------------- */

function FinalInvoice({ state, c, iv }) {
  const t = useTranslations('cases.paymentTab')
  const locale = useLocale()
  if (!iv?.lines.length) return null
  const hasOffer = iv.lines.some((l) => l.offer)
  const lines = iv.lines.map((l) => {
    const key = `l${l.index}`
    // The seed line carries the procedure as its label; the frame shows «العرض المتفق عليه» with the procedure as sub.
    if (l.offer) return { key, label: t('invoice.agreedOffer'), sub: pick(l.label, locale), amount: l.amount, kind: 'offer' }
    if (!l.extra) return { key, label: pick(l.label, locale), sub: pick(l.sub, locale) || undefined, amount: l.amount }
    if (l.extra === 'notPreApproved') return { key, label: pick(l.label, locale), sub: t('invoice.notPreApproved'), amount: l.amount, kind: 'unapproved' }
    let sub
    if (l.extra === 'approvedWithInvoice') sub = t('invoice.approvedWithInvoice')
    else {
      const u = userOf(state, l.approvedBy, locale)
      sub = u ? t('invoice.approvedBy', { gender: u.gender, name: u.first, date: hijri(l.approvedOn, locale, false) }) : undefined
    }
    return { key, label: pick(l.label, locale), sub, amount: l.amount, kind: 'extra' }
  })
  return (
    <InvoiceLines
      data-tour="invoice-lines"
      invoiceId={iv.invoice.id}
      lines={lines}
      total={iv.total}
      extras={hasOffer ? { offer: c.total, used: iv.used, capPct: state.data.charity?.policy?.extrasCapPct ?? 5 } : undefined}
      className="h-auto"
    />
  )
}

/* ---------------- dispute ---------------- */

function DisputeCard({ state, dispute }) {
  const t = useTranslations('cases.paymentTab')
  const locale = useLocale()
  const who = userOf(state, dispute.openedBy, locale)
  const contact = state.data.nabdi?.disputes
  const review = dispute.status === 'review'
  const rows = [
    { key: 'item', label: t('dispute.item'), value: disputeItem(dispute, locale, { full: true }) }, // the card names the invoice line in full (B 2021:2940)
    { key: 'amount', label: t('dispute.amount'), value: money(dispute.amount, locale) },
    { key: 'reason', label: t('dispute.reason'), value: t(`dispute.reasons.${dispute.reason}`) },
    { key: 'openedBy', label: t('dispute.openedBy'), value: t('dispute.openedByValue', { name: who?.name ?? '', date: hijri(dispute.openedAt, locale) }) },
    contact && { key: 'contact', label: t('dispute.contact'), value: t('dispute.contactValue', { name: pick(contact.name, locale), team: pick(contact.team, locale) }) },
  ].filter(Boolean)
  const title = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="type-title text-foreground">{t.rich('dispute.title', { id: dispute.id, ltr: (chunks) => <bdi dir="ltr">{chunks}</bdi> })}</h3>
      <Badge variant={review ? 'warning' : 'success'} tone="soft">
        {t(review ? 'dispute.review' : 'dispute.decided')}
      </Badge>
    </div>
  )
  return (
    <TabCard title={title} data-slot="payment-dispute" data-tour="dispute-card">
      <InfoRows rows={rows} />
    </TabCard>
  )
}

function Thread({ state, c, dispute }) {
  const t = useTranslations('cases.paymentTab')
  const locale = useLocale()
  const charityName = pick(state.data.charity?.name, locale)
  const provider = state.data.providers.find((p) => p.id === c.providerId)
  const nabdi = state.data.nabdi?.disputes
  const at = (iso) => t('dateTime', { date: hijri(iso, locale, false), time: time(iso, locale) })
  const messages = (dispute.thread ?? []).map((m, i) => {
    const base = { id: `${i}-${m.at}`, time: at(m.at), side: m.from }
    if (m.from === 'provider') {
      const name = pick(provider?.contact, locale) || pick(provider?.name, locale)
      return { ...base, name, initials: initialsOf(name), org: pick(provider?.name, locale), body: pick(m.text, locale) }
    }
    if (m.from === 'nabdi') {
      return { ...base, name: pick(nabdi?.name, locale), initials: pick(nabdi?.initials, locale), org: t('dispute.nabdiOrg', { team: pick(nabdi?.team, locale) }), body: pick(m.text ?? nabdi?.ack, locale) }
    }
    const u = userOf(state, m.userId, locale)
    return { ...base, side: 'charity', name: u?.name ?? charityName, initials: u?.initials ?? initialsOf(charityName), org: charityName, body: pick(m.text, locale) }
  })
  if (!messages.length) return null
  return <ConversationThread messages={messages} className="h-auto" />
}

/* ---------------- documents ---------------- */

function Documents({ c, iv, view }) {
  const t = useTranslations('cases.paymentTab')
  const files = usePaymentFiles(c)
  const d = c.dates ?? {}
  const docs = []
  if (d.discharged) docs.push({ key: 'discharge', name: t('documents.discharge'), date: d.discharged, onView: () => files.discharge() })
  else if (d.report) docs.push({ key: 'discharge', name: t('documents.report'), date: d.report, onView: () => files.discharge() })
  if (iv) docs.push({ key: 'invoice', name: t('documents.invoice', { id: iv.invoice.id }), date: d.invoice ?? iv.invoice.issuedOn, onView: () => files.invoice() })
  if (c.status === 'completed' && view.extras) docs.push({ key: 'receipt', name: t('documents.receipt'), date: view.extras.at, onView: () => files.extrasReceipt() })
  return <DocumentsCard docs={docs} />
}

/* ---------------- states ---------------- */

function ReleaseFailed({ c }) {
  const t = useTranslations('cases.paymentTab')
  return (
    <div className="flex flex-col items-start gap-3" data-slot="payment-release-failed">
      <Alert variant="destructive" icon="info-circle" live className="w-full">
        <AlertTitle>{t('releaseFailed.title')}</AlertTitle>
        <AlertDescription>{t('releaseFailed.body')}</AlertDescription>
      </Alert>
      <Button type="button" variant="outline" className="max-lg:min-h-11" onClick={() => requestDialog(c.id, 'release')}>
        <Icon name="refresh" size={16} aria-hidden="true" />
        {t('releaseFailed.retry')}
      </Button>
    </div>
  )
}

/** Not a payment status (draft, receiving, deciding, committee, cancelled, noOffers): not drawn, short Saudi copy. */
function NotStarted({ c }) {
  const t = useTranslations('cases.paymentTab')
  const closed = c.status === 'cancelled' || c.status === 'noOffers'
  const body = c.status === 'cancelled' ? t('empty.cancelledBody') : c.status === 'noOffers' ? t('empty.noOffersBody') : c.status === 'draft' ? t('empty.draftBody') : t('empty.body')
  return (
    <Card className="items-center justify-center py-10 shadow-none md:py-12" data-slot="payment-empty">
      <Empty icon="wallet-money" title={t(closed ? 'empty.closedTitle' : 'empty.title')} description={body} />
    </Card>
  )
}

/* ---------------- the tab ---------------- */

export function PaymentTab({ state, c }) {
  usePaymentSim(c)
  const hydrated = useHydrated()
  const failed = useReleaseFailed(c?.id)
  if (!hydrated) return <StateSkeleton kind="payment" />
  if (!c || !isPaymentCase(c)) return <NotStarted c={c ?? {}} />
  if (failed && c.status === 'awaitingDeposit') return <ReleaseFailed c={c} />
  return <PaymentBody state={state} c={c} />
}

function PaymentBody({ state, c }) {
  const t = useTranslations('cases.paymentTab')
  const tm = useTranslations('portal.money.timeline')
  const locale = useLocale()
  const view = paymentView(state, c)
  if (!view) return <NotStarted c={c} />
  const iv = invoiceView(state, c)
  const dispute = c.status === 'dispute' ? caseDispute(state, c.id) : null
  const { provider, beneficiary, bGender, bFirst, providerShort } = caseParties(state, c, locale)

  const stage = <Stage state={state} c={c} view={view} iv={iv} dispute={dispute} />
  const payments = <Payments state={state} c={c} view={view} iv={iv} dispute={dispute} />
  const progress = <TimelineCard data-tour="payment-timeline" title={tm('caseProgress')} steps={progressSteps(state, c, view, iv, t, locale)} className="h-auto" />
  const providerCard = <ProviderCard provider={provider} />

  if (c.status === 'awaitingDeposit') {
    const channels = c.beneficiaryNotified?.channels ?? []
    const notified = c.dateConfirmedAt && channels.length ? t('alerts.notified', { name: bFirst, channels: channelsLine(t, channels) }) : null
    return (
      <Columns
        main={
          <>
            {stage}
            {payments}
            {progress}
          </>
        }
        side={
          <>
            {providerCard}
            <AppointmentCard c={c} beneficiary={beneficiary} gender={bGender} />
            <NoticeAlert>{notified}</NoticeAlert>
          </>
        }
      />
    )
  }

  if (c.status === 'booked') {
    const line = channelsLine(t, beneficiary?.channels ?? beneficiary?.prefers ?? ['sms', 'whatsapp'])
    const plan = c.treatmentPlan?.length ? <TimelineCard data-tour="payment-timeline" title={t('plan.title')} description={t('plan.desc')} steps={planSteps(c, t, locale)} className="h-auto" /> : progress
    return (
      <Columns
        main={
          <>
            {stage}
            {payments}
            {plan}
          </>
        }
        side={
          <>
            {providerCard}
            <BeneficiaryCard c={c} beneficiary={beneficiary} gender={bGender} providerShort={providerShort} />
            <NoticeAlert>{line ? t('alerts.remind', { name: bFirst, channels: line }) : null}</NoticeAlert>
          </>
        }
      />
    )
  }

  if (c.status === 'dispute' && dispute) {
    return (
      <Columns
        main={
          <>
            {stage}
            <DisputeCard state={state} dispute={dispute} />
            <Thread state={state} c={c} dispute={dispute} />
            {payments}
          </>
        }
        side={
          <>
            <TimelineCard data-tour="dispute-steps" title={tm('disputeSteps')} steps={disputeSteps(dispute, t, locale)} className="h-auto" />
            {providerCard}
            <Documents c={c} iv={iv} view={view} />
          </>
        }
      />
    )
  }

  // invoice · completed (a dispute whose record is missing falls back to the invoice layout)
  return (
    <Columns
      main={
        <>
          {stage}
          <FinalInvoice state={state} c={c} iv={iv} />
          {payments}
          {progress}
        </>
      }
      side={
        <>
          {providerCard}
          <Documents c={c} iv={iv} view={view} />
        </>
      }
    />
  )
}
