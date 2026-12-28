'use client'

// Invoice / receipt detail `/payments/invoices/[id]` (C 2012:4275 / 768 2012:4737 · EN 2013:8458 / 2013:9175;
// WAVE6_PAYMENTS_BILLS_MAP §2, §3.5, §6). No tabs; actions-only row (routes.js): export = Print, secondary = Send to
// finance (ability sendToFinance: admin + finance, others disabled with the role tooltip), primary = Download.
// Below 1024 the row folds to the round primary + ⋯ («اطبع» · «أرسلها للمالية»), handled by PageActions.
// Main 736: head card (provider, VAT no., status) → «بيانات الفاتورة» rows → «البنود» (lines, subtotal, VAT, total).
// Side 360: «مسار الدفع» (Timeline, all done) → «إيصالات من نبضي» (Outline sm «نزّل»). 768: one column, same order.
// Not drawn, decided: an invoice awaiting approval keeps the layout, warning badge, the lines' extra tags and an Info
// alert pointing to the case Payment tab; a receipt (RC-…) shows «بيانات الإيصال» instead of the invoice rows and
// items, with the case trail on the side. The id comes from the pathname (`_` placeholder for browser-made records).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { pick } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { findUser } from '@/lib/domain/records'
import { invoiceBreakdown, invoiceReceipts } from '@/lib/domain/bills'
import { sendToFinance } from '@/lib/domain/bill-actions'
import { notify } from '@/components/nabdi/notify'
import { Icon } from '@/components/icons'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { IconTile } from '@/components/portal/icon-tile'
import { InfoRows } from '@/components/portal/compositions/cases/case-card'
import { MONEY_CARD, TimelineCard } from '@/components/portal/compositions/money'
import { PageStack } from '@/components/portal/pages/module-page'
import { RouteTop } from '@/components/portal/pages/route-top'
import { matchRoute } from '@/components/portal/pages/routes'
import { NoAccess, StateSkeleton } from '@/components/portal/pages/states'
import { PayStatusBadge } from '@/components/portal/compositions/money/pay-row'
import { useCan } from '@/lib/domain/session'
import { NotFoundView } from '@/components/portal/pages/not-found-view'
import { useDocPrint, useInvoiceDownload, useReceiptDownload } from '../files/receipts'
import { docContext, greg, hijri, money, money2, providerKind, receiptKind, time, trailSteps } from './model'

const Ltr = ({ children }) => (
  <bdi dir="ltr" className="tabular-nums">
    {children}
  </bdi>
)
/** A translated line with one LTR value (id / VAT no.) isolated in a <bdi>. */
function withLtr(text, value) {
  const i = text.indexOf(value)
  if (i < 0) return text
  return (
    <>
      {text.slice(0, i)}
      <Ltr>{value}</Ltr>
      {text.slice(i + value.length)}
    </>
  )
}
const LINK = 'rounded-sm text-foreground underline underline-offset-4 decoration-border hover:decoration-current outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring'

function Columns({ main, side }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-4 lg:gap-6">{main}</div>
      <div className="flex flex-col gap-4 lg:w-[360px] lg:shrink-0 lg:gap-6">{side}</div>
    </div>
  )
}

function BillCard({ title, description, children, className, ...props }) {
  return (
    <Card className={cn(MONEY_CARD, 'gap-2', className)} {...props}>
      {description ? (
        <div className="flex flex-col gap-1">
          <CardTitle as="h3">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
      ) : (
        <CardTitle as="h3">{title}</CardTitle>
      )}
      {children}
    </Card>
  )
}

/* ---------------- main ---------------- */

function HeadCard({ ctx }) {
  const t = useTranslations('payments.invoice')
  const locale = useLocale()
  const { provider, doc } = ctx
  const city = pick(provider?.city, locale)
  const paid = doc.status === 'paid'
  return (
    <Card className={cn(MONEY_CARD, 'flex-row items-center gap-3')} data-slot="bill-head">
      <IconTile icon="hospital" tone="primary" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="type-title text-foreground">{pick(provider?.name, locale)}</span>
        {provider?.vatNo ? (
          <span className="type-caption text-muted-foreground">{withLtr(t('headMeta', { city, vat: provider.vatNo }), provider.vatNo)}</span>
        ) : (
          city && <span className="type-caption text-muted-foreground">{city}</span>
        )}
      </div>
      <PayStatusBadge status={{ label: t(`status.${paid ? 'paid' : 'awaitingApproval'}`), variant: paid ? 'success' : 'warning' }} />
    </Card>
  )
}

function CaseLink({ c }) {
  const t = useTranslations('payments.invoice')
  const locale = useLocale()
  return (
    <Link href={`/cases/${c.id}`} className={LINK} aria-label={t('caseAria', { id: c.id })} data-tour="invoice-case-link">
      <Ltr>{c.id}</Ltr> · {pick(c.title, locale)}
    </Link>
  )
}

function InvoiceDetails({ ctx }) {
  const t = useTranslations('payments.invoice')
  const locale = useLocale()
  const { doc, c, beneficiary, charity } = ctx
  const name = beneficiary ? pick(beneficiary.name, locale) : ''
  const rows = [
    { key: 'number', label: t('rows.number'), value: <Ltr>{doc.id}</Ltr> },
    { key: 'type', label: t('rows.type'), value: t('typeValue') },
    { key: 'issued', label: t('rows.issued'), value: hijri(doc.issuedOn, locale) },
    { key: 'gregorian', label: t('rows.gregorian'), value: greg(doc.issuedOn, locale) },
    {
      key: 'to',
      label: t('rows.to'),
      value: charity.vatNo ? (
        <>
          {pick(charity.name, locale)} · <Ltr>{charity.vatNo}</Ltr>
        </>
      ) : (
        pick(charity.name, locale)
      ),
    },
    c && { key: 'case', label: t('rows.case'), value: <CaseLink c={c} /> },
    beneficiary && {
      key: 'beneficiary',
      label: t('rows.beneficiary'),
      value: (
        <Link href={`/beneficiaries/${beneficiary.id}`} className={LINK} aria-label={t('beneficiaryAria', { name })}>
          {name} · <Ltr>{beneficiary.id}</Ltr>
        </Link>
      ),
    },
  ].filter(Boolean)
  return (
    <BillCard title={t('details')} data-slot="invoice-details">
      <InfoRows rows={rows} />
    </BillCard>
  )
}

const LINE_TAG = { approved: 'extra', approvedWithInvoice: 'extra', notPreApproved: 'unapproved' }

function ItemsCard({ state, ctx }) {
  const t = useTranslations('payments.invoice.items')
  const tm = useTranslations('portal.money.invoice')
  const tp = useTranslations('cases.paymentTab')
  const locale = useLocale()
  const b = invoiceBreakdown(ctx.doc)
  const hasExtras = b.lines.some((l) => l.extra)
  const lines = b.lines.map((l, i) => {
    if (l.offer) return { key: i, label: t('agreedOffer'), sub: pick(l.label, locale), amount: l.amount }
    if (!l.extra) return { key: i, label: pick(l.label, locale), sub: pick(l.sub, locale) || undefined, amount: l.amount }
    const tag = LINE_TAG[l.extra] ?? 'extra'
    let sub
    if (l.extra === 'notPreApproved') sub = tp('invoice.notPreApproved')
    else if (l.extra === 'approvedWithInvoice') sub = tp('invoice.approvedWithInvoice')
    else {
      const u = l.approvedBy ? findUser(state, l.approvedBy) : null
      if (u) sub = tp('invoice.approvedBy', { gender: u.gender === 'm' ? 'm' : 'f', name: pick(u.name, locale).split(' ')[0], date: hijri(l.approvedOn, locale, false) })
    }
    return { key: i, label: pick(l.label, locale), sub, amount: l.amount, tag }
  })
  const note = b.lines.length ? t(hasExtras ? 'noteExtras' : 'noteSame') : undefined
  const totals = [
    { key: 'subtotal', label: t('subtotal'), amount: b.subtotal },
    { key: 'vat', label: t('vat'), amount: b.vat },
  ]
  return (
    <BillCard title={t('title')} description={note} data-slot="invoice-items">
      {lines.length === 0 && (
        <p className="type-body-sm text-muted-foreground" data-slot="invoice-no-lines">
          {t('noLines', { kind: providerKind(ctx.provider) })}
        </p>
      )}
      <ul className="flex flex-col divide-y divide-border">
        {[...lines, ...totals].map((l) => (
          <li key={l.key} className="flex items-center gap-3 py-2.5">
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="type-body-sm text-muted-foreground">{l.label}</span>
              {l.sub && <span className="type-caption text-muted-foreground">{l.sub}</span>}
            </div>
            {l.tag && <Badge variant={l.tag === 'unapproved' ? 'destructive' : 'secondary'}>{tm(l.tag)}</Badge>}
            <span className="whitespace-nowrap type-label-sm text-foreground tabular-nums">{money2(l.amount, locale)}</span>
          </li>
        ))}
      </ul>
      <Separator />
      <div data-slot="invoice-total" className="flex items-center gap-3 pt-1">
        <span className="flex-1 type-title text-foreground">{t('total')}</span>
        <span className="whitespace-nowrap type-title text-foreground tabular-nums">{money2(b.total, locale)}</span>
      </div>
    </BillCard>
  )
}

function AwaitingAlert({ c }) {
  const t = useTranslations('payments.invoice.awaiting')
  if (!c) return null
  return (
    <Alert
      variant="info"
      action={
        <Button asChild variant="outline" size="sm" className="max-lg:min-h-11">
          <Link href={`/cases/${c.id}?tab=payment`} data-tour="invoice-awaiting-open">{t('action')}</Link>
        </Button>
      }
    >
      <AlertTitle>{t('title')}</AlertTitle>
      <AlertDescription>{t('body')}</AlertDescription>
    </Alert>
  )
}

function ReceiptDetails({ ctx }) {
  const t = useTranslations('payments.receipt')
  const locale = useLocale()
  const { doc, c, provider, tx, approver } = ctx
  const at = tx?.at ?? doc.issuedOn
  const issued = time(at, locale) ? t('dateTime', { date: hijri(at, locale), time: time(at, locale) }) : hijri(at, locale)
  const rows = [
    { key: 'number', label: t('rows.number'), value: <Ltr>{doc.id}</Ltr> },
    { key: 'kind', label: t('rows.kind'), value: t(`kinds.${receiptKind(doc)}`) },
    { key: 'issued', label: t('rows.issued'), value: issued },
    { key: 'gregorian', label: t('rows.gregorian'), value: greg(doc.issuedOn, locale) },
    { key: 'from', label: t('rows.from'), value: withLtr(t('fromValue', { case: doc.caseId }), doc.caseId) },
    {
      key: 'to',
      label: t('rows.to'),
      value: (
        <>
          {pick(provider?.name, locale)}
          {provider?.ibanMasked && (
            <>
              {' · '}
              <Ltr>{provider.ibanMasked}</Ltr>
            </>
          )}
        </>
      ),
    },
    tx && { key: 'ref', label: t('rows.ref'), value: <Ltr>{tx.id}</Ltr> },
    approver && { key: 'approvedBy', label: t('rows.approvedBy'), value: pick(approver.name, locale) },
    c && { key: 'case', label: t('rows.case'), value: <CaseLink c={c} /> },
    { key: 'amount', label: t('rows.amount'), value: <span className="tabular-nums">{money(doc.amount, locale)}</span> },
  ].filter(Boolean)
  return (
    <BillCard title={t('details')} data-slot="receipt-details">
      <InfoRows rows={rows} />
    </BillCard>
  )
}

/* ---------------- side ---------------- */

function ReceiptsCard({ receipts }) {
  const t = useTranslations('payments.receipt.side')
  const locale = useLocale()
  const download = useReceiptDownload()
  const [busy, setBusy] = React.useState(null)
  if (!receipts.length) return null
  return (
    <BillCard title={t('title')} data-slot="invoice-receipts" data-tour="invoice-receipts">
      <ul className="flex flex-col divide-y divide-border">
        {receipts.map((r, i) => {
          const name = t(`names.${receiptKind(r)}`)
          return (
            <li key={r.id} className="flex items-center gap-3 py-3">
              <IconTile icon="document-text" tone="primary" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate type-label-sm text-foreground">{name}</span>
                <span className="type-caption text-muted-foreground">{t('meta', { date: hijri(r.issuedOn, locale, locale === 'ar') })}</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="max-lg:min-h-11"
                aria-label={t('downloadAria', { name })}
                data-tour={i === 0 ? 'receipt-download' : undefined}
                loading={busy === r.id}
                onClick={async () => {
                  setBusy(r.id)
                  await download(r.id)
                  setBusy(null)
                }}
              >
                <Icon name="document-download" size={16} />
                {t('download')}
              </Button>
            </li>
          )
        })}
      </ul>
    </BillCard>
  )
}

/* ---------------- page ---------------- */

function useSendToFinance() {
  const t = useTranslations('payments.toasts')
  const locale = useLocale()
  return React.useCallback(
    (id, kind, state) => {
      const res = sendToFinance(id)
      if (!res?.ok) {
        notify.error(t('sentFailed.title'), { description: t('sentFailed.body', { reason: res?.reason ?? 'other' }) })
        return
      }
      const users = res.to.map((uid) => findUser(state, uid)).filter(Boolean)
      const names = users.map((u) => pick(u.name, locale)).join(locale === 'ar' ? ' و' : ' and ')
      const gender = users.length === 1 && users[0].gender === 'm' ? 'm' : 'f'
      notify.success(t('sent.title', { kind }), { description: t(kind === 'receipt' ? 'sent.bodyReceipt' : 'sent.body', { count: users.length, gender, names }) })
    },
    [t, locale],
  )
}

export function InvoicePage() {
  const pathname = usePathname()
  const locale = useLocale()
  const t = useTranslations('payments')
  const hydrated = useHydrated()
  const state = useStore()
  const m = matchRoute(pathname)
  const id = m?.params.id
  const ctx = id ? docContext(state, id) : null
  const download = useInvoiceDownload()
  const print = useDocPrint()
  const send = useSendToFinance()
  const [busy, setBusy] = React.useState(null) // 'download' | 'print'
  const { allowed: canSee } = useCan('seePayments')

  if (!m) return <NotFoundView />
  // seePayments (review #4): without it, the page top without actions + the no-access state (nothing of the bill).
  if (hydrated && !canSee) {
    return (
      <PageStack>
        <RouteTop crumbLabels={{}} noActions />
        <NoAccess ns="payments" />
      </PageStack>
    )
  }
  if (!ctx) {
    if (!hydrated) return <StateSkeleton kind="cards" />
    return <NotFoundView />
  }

  const receipt = ctx.kind === 'receipt'
  const run = (key, fn) => async () => {
    setBusy(key)
    await fn(ctx.doc.id)
    setBusy(null)
  }
  const actionOverrides = {
    export: { onClick: run('print', print), loading: busy === 'print' },
    secondary: { onClick: () => send(ctx.doc.id, ctx.kind, state) },
    primary: { onClick: run('download', download), loading: busy === 'download', ...(receipt ? { label: t('invoice.downloadReceipt') } : {}) },
  }
  const steps = trailSteps(state, ctx, locale, t)
  const receipts = receipt ? [] : invoiceReceipts(state, ctx.doc)

  return (
    <PageStack>
      <RouteTop crumbLabels={{}} actionOverrides={actionOverrides} />
      <Columns
        main={
          <>
            <HeadCard ctx={ctx} />
            {!receipt && ctx.doc.status === 'awaitingApproval' && <AwaitingAlert c={ctx.c} />}
            {receipt ? <ReceiptDetails ctx={ctx} /> : <InvoiceDetails ctx={ctx} />}
            {!receipt && <ItemsCard state={state} ctx={ctx} />}
          </>
        }
        side={
          <>
            {steps.length > 0 && <TimelineCard title={t('trail.title')} steps={steps} className="h-auto" />}
            <ReceiptsCard receipts={receipts} />
          </>
        }
      />
    </PageStack>
  )
}
