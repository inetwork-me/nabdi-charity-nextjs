'use client'

// Offer detail `/cases/[id]/offers/[offerId]` (B 2015:3202 / 768 2016:3992 · EN 2019:9510 / 2019:11514;
// WAVE4_OFFERS_MAP §3.4). Main column: Offer items («شامل الضريبة», VAT-inclusive items + total) · Provider note ·
// Included / not included (+ the extras-cap line built from the cap). Side column 360 (under the main cards below lg):
// Provider (rating, location with the gendered «المستفيدة», on Nabdi since, cases with your charity) · Dates and
// payment (earliest, valid, extras cap, deposit %, rest) · Info alert (provider doesn't know her name yet).
// Page top (routes.js): Primary «اختر هالعرض» (Choose dialog; disabled with the reason when it can't be chosen) ·
// Outline «أرسل للجنة» · Outline «قارن العروض». Crumb «عرض عيون الرؤية» (labels.js).
// A sealed offer (or an unknown / other case's id) → Not found: never a provider or a price before opening.
// A closed case's offer (chosen / not chosen) stays readable without actions.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { useRouter, usePathname } from '@/i18n/navigation'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { findCase, findOffer, recordExists } from '@/lib/domain/records'
import { crumbLabels as labelsFor } from '@/lib/domain/labels'
import { isVisible, offerMoney, providerHistory, providerOf } from '@/lib/domain/offers'
import { Icon } from '@/components/icons'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { PageStack } from '@/components/portal/pages/module-page'
import { RouteTop } from '@/components/portal/pages/route-top'
import { matchRoute } from '@/components/portal/pages/routes'
import { StateSkeleton } from '@/components/portal/pages/states'
import { NotFoundView } from '@/components/portal/pages/not-found-view'
import { CaseCard, InfoRows } from '@/components/portal/compositions/cases/case-card'
import { MoneyCell } from '@/components/portal/compositions/cases/compare-table'
import { OfferHead } from '@/components/portal/compositions/cases/offer-card'
import { SideCardHead } from '@/components/modules/cases/detail/parts'
import { beneficiaryGender, isOpenedCase, useChooseReason, useOfferDialogs, useOfferFormat } from './shared'

function ItemsCard({ o }) {
  const t = useTranslations('offers.case.detail.items')
  const f = useOfferFormat()
  const items = o.items ?? []
  return (
    <CaseCard data-tour="offer-items">
      <div className="flex flex-col gap-1">
        <SideCardHead title={t('title')} badge={t('badge')} />
        <p className="type-body-sm text-muted-foreground">{t('desc')}</p>
      </div>
      {items.length > 0 && <InfoRows rows={items.map((i) => ({ key: i.key, label: f.pick(i.label), value: <MoneyCell halalas={i.amount} /> }))} />}
      <div className={cn('flex items-center justify-between gap-2 type-title text-foreground', items.length > 0 && 'border-t border-border pt-3')}>
        <span>{t('total')}</span>
        <MoneyCell halalas={o.total} />
      </div>
    </CaseCard>
  )
}

function IncludedCard({ c, o, policyPct }) {
  const t = useTranslations('offers.case.detail.included')
  const f = useOfferFormat()
  const cap = offerMoney(c, o, policyPct).cap
  const rows = [
    ...(o.includes ?? []).map((x) => ({ yes: true, text: f.pick(x) })),
    ...(o.excludes ?? []).map((x) => ({ yes: false, text: f.pick(x) })),
    { yes: false, text: t('capLine', { amount: f.money(cap) }) },
  ]
  return (
    <CaseCard data-tour="offer-included">
      <SideCardHead title={t('title')} />
      <ul className="flex flex-col divide-y divide-border">
        {rows.map((r, i) => (
          <li key={i} className="flex items-start gap-2.5 py-2.5">
            <Icon name={r.yes ? 'tick-circle' : 'close-circle'} size={16} aria-hidden="true" className={cn('mt-1 shrink-0', r.yes ? 'text-success' : 'text-destructive')} />
            <span className="min-w-0 flex-1 type-body-sm text-foreground">
              <span className="sr-only">{`${r.yes ? t('yes') : t('no')}: `}</span>
              {r.text}
            </span>
          </li>
        ))}
      </ul>
    </CaseCard>
  )
}

function ProviderCard({ state, c, o }) {
  const t = useTranslations('offers.case.detail.provider')
  const f = useOfferFormat()
  const p = providerOf(state, o)
  const history = providerHistory(state, o.providerId)
  const gender = beneficiaryGender(state, c)
  const rows = [
    o.distanceKm != null && {
      key: 'location',
      label: t('location'),
      value: t('locationValue', { city: f.pick(p?.city) || f.dash, km: String(o.distanceKm), gender }),
    },
    history.since && { key: 'since', label: t('since'), value: <bdi>{history.since}</bdi> },
    { key: 'history', label: t('history'), value: t('historyValue', { n: history.completed }) },
  ].filter(Boolean)
  return (
    <CaseCard data-tour="offer-provider">
      <SideCardHead title={t('title')} />
      <OfferHead name={f.pick(p?.name)} rating={p?.rating} reviews={p?.reviews} />
      <InfoRows rows={rows} />
    </CaseCard>
  )
}

function DatesCard({ c, o, policyPct }) {
  const t = useTranslations('offers.case')
  const f = useOfferFormat()
  const { pct, deposit, rest } = offerMoney(c, o, policyPct)
  const rows = [
    { key: 'earliest', label: t('rows.earliest'), value: <bdi>{f.date(o.earliest)}</bdi> },
    o.validUntil && { key: 'valid', label: t('rows.valid'), value: f.until(o.validUntil) },
    { key: 'extrasCap', label: t('rows.extrasCap'), value: <bdi>{f.cap(c, o, policyPct)}</bdi> },
    { key: 'deposit', label: t('detail.dates.deposit', { pct: String(pct) }), value: <MoneyCell halalas={deposit} /> },
    { key: 'rest', label: t('detail.dates.rest'), value: <MoneyCell halalas={rest} /> },
  ].filter(Boolean)
  return (
    <CaseCard data-tour="offer-dates">
      <SideCardHead title={t('detail.dates.title')} />
      <InfoRows rows={rows} />
    </CaseCard>
  )
}

function DetailBody({ state, c, o }) {
  const t = useTranslations('offers.case.detail')
  const f = useOfferFormat()
  const policyPct = state.data.charity?.policy?.depositPct
  const note = f.pick(o.note)
  return (
    <div className="grid grid-cols-1 items-start gap-6 max-md:gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col gap-4" data-tour="offer-detail">
        <ItemsCard o={o} />
        {note && (
          <CaseCard data-tour="offer-note">
            <SideCardHead title={t('note')} />
            <p className="type-body text-foreground">{note}</p>
          </CaseCard>
        )}
        {(o.includes?.length > 0 || o.excludes?.length > 0) && <IncludedCard c={c} o={o} policyPct={policyPct} />}
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <ProviderCard state={state} c={c} o={o} />
        <DatesCard c={c} o={o} policyPct={policyPct} />
        <Alert variant="info" data-tour="offer-privacy">
          <AlertTitle>{t('privacy', { gender: beneficiaryGender(state, c) })}</AlertTitle>
        </Alert>
      </div>
    </div>
  )
}

export function OfferDetailPage() {
  const pathname = usePathname()
  const router = useRouter()
  const t = useTranslations()
  const locale = useLocale()
  const hydrated = useHydrated()
  const state = useStore()
  const m = matchRoute(pathname)
  const c = m ? findCase(state, m.params.id) : null
  const o = m ? findOffer(state, m.params.offerId) : null
  const exists = m ? recordExists(state, m.route.path, m.params) : false
  const labels = m ? labelsFor(state, m.route.path, m.params, locale, t) : {}
  const reasonFor = useChooseReason(state, c)
  const { openSend, openChoose, dialogs, leaving } = useOfferDialogs(c?.id ?? null, {
    afterNoneSuit: () => router.replace(`/cases/${encodeURIComponent(c?.id ?? '')}?tab=offers`),
  })

  if (!m) return <NotFoundView />
  if (leaving) return <StateSkeleton kind="cards" />
  // Sealed offers never get a page (provider + price stay hidden until opening).
  if (!exists || !c || !isVisible(o)) {
    if (!hydrated) return <StateSkeleton kind="cards" />
    return <NotFoundView />
  }

  const live = isOpenedCase(c) && o.status === 'open'
  const reason = live ? reasonFor(o) : undefined
  const actionOverrides = live
    ? {
        primary: reason ? { disabledReason: reason } : { onClick: () => openChoose(o.id) },
        secondary: c.status === 'deciding' ? { onClick: openSend } : { hidden: true },
      }
    : { primary: { hidden: true }, secondary: { hidden: true }, export: { hidden: true } }

  return (
    <PageStack>
      <RouteTop crumbLabels={labels} actionOverrides={actionOverrides} />
      <DetailBody state={state} c={c} o={o} />
      {dialogs}
    </PageStack>
  )
}
