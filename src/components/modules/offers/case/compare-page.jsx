'use client'

// Compare `/cases/[id]/compare` (B 2016:2413 / 768 2016:2951 · EN 2019:8731 / 2019:10862; WAVE4_OFFERS_MAP §3.3).
// Nabdi summary → compare table: Total · Earliest date · Rating · one row per offer item · Lens type · Follow-up visits
// · Stay · Extras cap · Valid · «اختر هالعرض» row. Tags are grey facts only (Lowest · Soonest · Highest), never a
// colour, never "recommended". At 768 the table fits (label column 130, no horizontal scroll).
// Page top (routes.js): Outline «أرسل للجنة» + Outline «ما ناسبنا أي عرض» at 1440, ⋯ only below 1024; hidden on a
// committee case (already sent; choosing waits for the vote). Only cases with OPENED offers have this page: a sealed
// / closed case shows Not found (never a provider or a price before opening).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter, usePathname } from '@/i18n/navigation'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { findCase, recordExists } from '@/lib/domain/records'
import { crumbLabels as labelsFor } from '@/lib/domain/labels'
import { compareModel } from '@/lib/domain/offers'
import { PageStack } from '@/components/portal/pages/module-page'
import { RouteTop } from '@/components/portal/pages/route-top'
import { matchRoute } from '@/components/portal/pages/routes'
import { StateSkeleton } from '@/components/portal/pages/states'
import { NotFoundView } from '@/components/portal/pages/not-found-view'
import { CompareTable, MoneyCell } from '@/components/portal/compositions/cases/compare-table'
import { NabdiSummary } from '@/components/portal/compositions/cases/nabdi-summary'
import { useSummaryPoints } from '@/components/modules/offers/shared/summary-points'
import { isOpenedCase, useChooseReason, useOfferDialogs, useOfferFormat } from './shared'

function useCompareRows(state, c, model) {
  const t = useTranslations('offers.case.rows')
  const tr = useTranslations('portal.cases.offer')
  const f = useOfferFormat()
  const { offers, providers, tags, itemKeys } = model
  const policyPct = state.data.charity?.policy?.depositPct
  const any = (fn) => offers.some((o) => fn(o) != null && fn(o) !== false)
  const rows = [
    { key: 'total', label: t('total'), values: offers.map((o) => <MoneyCell key={o.id} halalas={o.total} />), emphasis: 'total', tag: { index: tags.lowest, kind: 'lowest' } },
    { key: 'earliest', label: t('earliest'), values: offers.map((o) => <bdi key={o.id}>{f.date(o.earliest)}</bdi>), tag: { index: tags.soonest, kind: 'soonest' } },
  ]
  if (providers.some((p) => p?.rating != null)) {
    rows.push({
      key: 'rating',
      label: t('rating'),
      values: providers.map((p, i) => (p?.rating != null ? <span key={offers[i].id}>{tr('rating', { rating: Number(p.rating).toFixed(1), count: String(p.reviews ?? 0) })}</span> : f.dash)),
      tag: { index: tags.highest, kind: 'highest' },
    })
  }
  for (const key of itemKeys) {
    const label = offers.flatMap((o) => o.items ?? []).find((i) => i.key === key)?.label
    rows.push({
      key: `item-${key}`,
      label: f.pick(label),
      values: offers.map((o) => {
        const item = (o.items ?? []).find((i) => i.key === key)
        return item ? <MoneyCell key={o.id} halalas={item.amount} /> : f.dash
      }),
    })
  }
  if (any((o) => o.lens)) rows.push({ key: 'lensType', label: t('lensType'), values: offers.map((o) => (o.lens ? f.pick(o.lens) : f.dash)) })
  if (any((o) => o.followUps)) rows.push({ key: 'visits', label: t('visits'), values: offers.map((o) => f.visits(o.followUps)) })
  if (any((o) => o.stay)) rows.push({ key: 'stay', label: t('stay'), values: offers.map((o) => f.stay(o.stay)) })
  rows.push({ key: 'extrasCap', label: t('extrasCap'), values: offers.map((o) => <span key={o.id}>{f.cap(c, o, policyPct)}</span>) })
  if (any((o) => o.validUntil)) rows.push({ key: 'valid', label: t('valid'), values: offers.map((o) => f.until(o.validUntil)) })
  return rows
}

function CompareBody({ state, c, onChoose }) {
  const f = useOfferFormat()
  const model = compareModel(state, c.id)
  const points = useSummaryPoints(c.id)
  const reasonFor = useChooseReason(state, c)
  const rows = useCompareRows(state, c, model)
  return (
    <>
      {points.length > 0 && <NabdiSummary points={points} data-tour="nabdi-summary" />}
      <CompareTable
        data-tour="compare-table"
        compact
        offers={model.offers.map((o, i) => ({
          id: o.id,
          n: i + 1,
          name: f.pick(model.providers[i]?.name),
          rating: model.providers[i]?.rating,
          reviews: model.providers[i]?.reviews,
          chooseDisabledReason: reasonFor(o),
        }))}
        rows={rows}
        onChoose={(o) => onChoose(o.id)}
      />
    </>
  )
}

export function ComparePage() {
  const pathname = usePathname()
  const router = useRouter()
  const t = useTranslations()
  const locale = useLocale()
  const hydrated = useHydrated()
  const state = useStore()
  const m = matchRoute(pathname)
  const id = m?.params.id
  const c = id ? findCase(state, id) : null
  const exists = m ? recordExists(state, m.route.path, m.params) : false
  const labels = m ? labelsFor(state, m.route.path, m.params, locale, t) : {}
  const { openSend, openNoneSuit, openChoose, dialogs, leaving } = useOfferDialogs(c?.id ?? null, {
    afterNoneSuit: () => router.replace(`/cases/${encodeURIComponent(id)}?tab=offers`),
  })

  if (!m) return <NotFoundView />
  if (leaving) return <StateSkeleton kind="cards" />
  // Opened offers only: a sealed (receiving) or closed case never reaches the table.
  const opened = Boolean(exists && c && isOpenedCase(c) && compareModel(state, c.id).offers.length > 0)
  if (!opened) {
    if (!hydrated) return <StateSkeleton kind="cards" />
    return <NotFoundView />
  }

  const deciding = c.status === 'deciding'
  const actionOverrides = deciding
    ? { secondary: { onClick: openSend }, export: { onClick: openNoneSuit } }
    : { secondary: { hidden: true }, export: { hidden: true } }

  return (
    <PageStack>
      <RouteTop crumbLabels={labels} actionOverrides={actionOverrides} />
      <CompareBody state={state} c={c} onChoose={openChoose} />
      {dialogs}
    </PageStack>
  )
}
