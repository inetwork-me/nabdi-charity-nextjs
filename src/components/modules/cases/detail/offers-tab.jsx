'use client'

// Case detail · Offers. Receiving = sealed (B 2017:22114 / 768 2017:22563 · EN 2019:30783 / 2019:31478;
// WAVE3_CASES_MAP §3.5): banner without progress, one lock card per sealed offer (arrival time only — never the
// provider or the price), the «ليش العروض مغلقة؟» explainer. No offers yet: an Empty card (copy not drawn).
// Opened offers (deciding / committee): modules/offers/case/opened-offers (Wave 4, WAVE4_OFFERS_MAP §3.2).
// Every later state (chosen → payment & execution) arrives with Wave 5: DS placeholder.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { formatTime } from '@/lib/format'
import { offersOf, sealedProgress } from '@/lib/domain/cases'
import { Card } from '@/components/ui/card'
import { Empty } from '@/components/ui/empty'
import { CountdownBanner } from '@/components/portal/compositions/cases/countdown-banner'
import { SealedExplainer, SealedOfferGrid } from '@/components/portal/compositions/cases/sealed-offer-card'
import { PagePlaceholder } from '@/components/portal/pages/states'
import { OpenedOffers } from '@/components/modules/offers/case/opened-offers'
import { hijri } from './parts'

function SealedOffers({ state, c }) {
  const t = useTranslations('cases')
  const locale = useLocale()
  const sealed = offersOf(state, c.id)
    .filter((o) => o.status === 'sealed')
    .sort((a, b) => String(a.receivedAt).localeCompare(String(b.receivedAt)))
  const { daysLeft } = sealedProgress(c)
  const deadline = hijri(c.deadline, locale)

  if (!sealed.length) {
    return (
      <div className="flex flex-col gap-6 max-md:gap-4">
        <Card className="items-center justify-center py-10 md:py-12">
          <Empty icon="lock" title={t('offersTab.emptyTitle')} description={t('offersTab.emptyBody', { date: deadline })} />
        </Card>
        <SealedExplainer />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 max-md:gap-4">
      <CountdownBanner
        title={t('offersTab.title', { count: sealed.length, date: deadline })}
        text={t('offersTab.text')}
        timeLeft={t('summary.banner.daysLeft', { days: daysLeft })}
        progress={null}
      />
      <SealedOfferGrid
        offers={sealed.map((o, i) => ({
          n: i + 1,
          arrival: o.receivedAt ? t('offersTab.arrived', { date: hijri(o.receivedAt, locale, { year: false }), time: formatTime(o.receivedAt, locale) }) : undefined,
        }))}
      />
      <SealedExplainer />
    </div>
  )
}

export function OffersTab({ state, c }) {
  const t = useTranslations('cases')
  if (c.status === 'receiving') return <SealedOffers state={state} c={c} />
  if (c.status === 'deciding' || c.status === 'committee') return <OpenedOffers state={state} c={c} />
  return <PagePlaceholder icon="ticket-discount" title={t('detail.tabs.offers')} />
}

export function PaymentTab() {
  const t = useTranslations('cases')
  return <PagePlaceholder icon="wallet-money" title={t('detail.tabs.payment')} />
}
