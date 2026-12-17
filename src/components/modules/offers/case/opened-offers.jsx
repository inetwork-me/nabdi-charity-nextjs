'use client'

// Case detail · Offers, OPENED (B 2015:2106 / 768 2016:3436 · EN 2019:7911 / 2019:10185; WAVE4_OFFERS_MAP §3.2).
// Case strip (title · meta with the opening date · gold offers count + status badge) → Nabdi summary (facts only,
// never a recommendation) → offer cards, 3 per row from xl (1440 as drawn), 2 at lg (1024 is too narrow for 3 with
// the sidebar), 1 below (768 as drawn), equal height, actions
// pinned to the bottom: «اختر العرض» (Choose dialog) + Outline «التفاصيل» (that offer's own page, every offer).
// Committee case (CH-0322, not drawn): same layout, strip badge «عند اللجنة», Choose stays visible but disabled with
// the canChooseOffer reason while the committee votes (page-top primary → the committee page, case-detail-page).
// The beneficiary's name never shows here (only on the Pending offers list meta).
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { openOffers, providerOf } from '@/lib/domain/offers'
import { CaseStrip } from '@/components/portal/compositions/cases/case-strip'
import { NabdiSummary } from '@/components/portal/compositions/cases/nabdi-summary'
import { OfferCard, OfferGrid } from '@/components/portal/compositions/cases/offer-card'
import { useSummaryPoints } from '@/components/modules/offers/shared/summary-points'
import { useChooseReason, useOfferDialogs, useOfferFormat } from './shared'

/** Info rows of an opened offer card (deciding: earliest · lens · follow-up · extras cap · valid; no lens → stay). */
export function useCardRows() {
  const t = useTranslations('offers.case.rows')
  const f = useOfferFormat()
  return (c, o, policyPct) =>
    [
      { key: 'earliest', label: t('earliest'), value: <bdi>{f.date(o.earliest)}</bdi> },
      o.lens && { key: 'lens', label: t('lens'), value: f.pick(o.lens) },
      o.followUps != null && { key: 'followUp', label: t('followUp'), value: f.visits(o.followUps) },
      !o.lens && o.stay && { key: 'stay', label: t('stay'), value: f.stay(o.stay) },
      { key: 'extrasCap', label: t('extrasCap'), value: <bdi>{f.cap(c, o, policyPct)}</bdi> },
      o.validUntil && { key: 'valid', label: t('valid'), value: f.until(o.validUntil) },
    ].filter(Boolean)
}

/** The case strip: «‏CH-0321 · طب العيون · الرياض · انفتحت العروض 5 رجب 1448» + badges. */
export function OpenedCaseStrip({ c, count }) {
  const t = useTranslations('offers')
  const tc = useTranslations('cases')
  const f = useOfferFormat()
  const opened = c.offersOpenedOn ?? c.deadline
  const parts = { id: c.id, specialty: c.specialty ? tc(`specialties.${c.specialty}`) : f.dash, city: c.city ? tc(`cities.${c.city}`) : f.dash }
  return (
    <CaseStrip
      title={f.pick(c.title)}
      meta={opened ? t('case.strip.meta', { ...parts, date: f.date(opened) }) : t('case.strip.metaNoDate', parts)}
      badges={[
        { label: t('offersCount', { n: count }), variant: 'offer' },
        c.status === 'committee' ? { label: t('tabs.committee'), variant: 'primary' } : { label: t('tabs.waiting'), variant: 'warning' },
      ]}
    />
  )
}

export function OpenedOffers({ state, c }) {
  const t = useTranslations('offers.case')
  const f = useOfferFormat()
  const offers = openOffers(state, c.id)
  const points = useSummaryPoints(c.id)
  const reasonFor = useChooseReason(state, c)
  const rowsFor = useCardRows()
  // Tour anchors (offer-details / offer-choose) on the first offer the user can choose, else the first one.
  const tourAt = Math.max(0, offers.findIndex((o) => !reasonFor(o)))
  const { openChoose, dialogs } = useOfferDialogs(c.id)
  const policyPct = state.data.charity?.policy?.depositPct

  return (
    <div className="flex flex-col gap-6 max-md:gap-4">
      <OpenedCaseStrip c={c} count={offers.length} />
      {points.length > 0 && <NabdiSummary points={points} data-tour="nabdi-summary" />}
      <section aria-label={t('gridLabel')}>
        <OfferGrid className="md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
          {offers.map((o, i) => {
            const p = providerOf(state, o)
            const reason = reasonFor(o)
            return (
              <OfferCard
                key={o.id}
                n={i + 1}
                name={f.pick(p?.name)}
                rating={p?.rating}
                reviews={p?.reviews}
                total={o.total}
                rows={rowsFor(c, o, policyPct)}
                note={f.pick(o.note) || undefined}
                detailsHref={`/cases/${encodeURIComponent(c.id)}/offers/${encodeURIComponent(o.id)}`}
                onChoose={() => openChoose(o.id)}
                chooseDisabledReason={reason}
                tour={i === tourAt}
              />
            )
          })}
        </OfferGrid>
      </section>
      {dialogs}
    </div>
  )
}
