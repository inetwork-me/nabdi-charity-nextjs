'use client'

// Sealed-offer card (WAVE0_MAP §4.5, B 2017:22455): 4 per row (268 wide at 1440), card gap 12.
// Head: lock tile · «مغلق» (Label 16) + arrival (Caption muted) · gold Offer-soft badge «العرض 1» at the end.
// Three DS Skeleton pairs (full + 180, h 12, radius md, gap 8) — static: the offer is sealed, not loading.
// Note «المزود والسعر مخفيين لين الموعد» pinned to the bottom. Nothing about the provider or the price is rendered.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { IconTile } from '@/components/portal/icon-tile'
import { CardTitle, CardDescription } from '@/components/ui/card'
import { CaseCard, OfferBadge } from './case-card'

/** Props: { n (offer number), arrival («وصل 3 رجب · 11:05 ص» — caller formats), className }. */
export function SealedOfferCard({ n, arrival, className }) {
  const t = useTranslations('portal.cases.sealed')
  return (
    <CaseCard data-slot="sealed-offer-card" className={cn('h-full', className)}>
      <div className="flex items-start gap-3">
        <IconTile icon="lock" />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <span className="type-label text-foreground">{t('title')}</span>
            <OfferBadge n={n} />
          </div>
          {arrival && <span className="type-caption whitespace-nowrap text-muted-foreground">{arrival}</span>}
        </div>
      </div>
      <div className="flex flex-col gap-3" role="img" aria-label={t('hiddenLabel')}>
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col items-start gap-2">
            <Skeleton className="h-3 w-full animate-none" />
            <Skeleton className="h-3 w-full max-w-[180px] animate-none" />
          </div>
        ))}
      </div>
      <p className="mt-auto type-caption text-muted-foreground">{t('note')}</p>
    </CaseCard>
  )
}

/** Grid of sealed cards: 4 per row at ≥ lg, 2 below; equal height. offers: [{ n, arrival }]. */
export function SealedOfferGrid({ offers, className, ...props }) {
  return (
    <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4', className)} {...props}>
      {offers.map((o) => (
        <SealedOfferCard key={o.n} {...o} />
      ))}
    </div>
  )
}

/** «ليش العروض مغلقة؟» explainer card. */
export function SealedExplainer({ className }) {
  const t = useTranslations('portal.cases.sealed')
  return (
    <CaseCard className={cn('gap-2', className)}>
      <CardTitle>{t('whyTitle')}</CardTitle>
      <CardDescription>{t('whyText')}</CardDescription>
    </CaseCard>
  )
}
