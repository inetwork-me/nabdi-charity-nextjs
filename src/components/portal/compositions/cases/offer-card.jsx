'use client'

// Offer card (WAVE0_MAP §4.6, B 2015:2493 / EN 2019:7911): 3 per row, equal height, card gap 12.
// Head: `hospital` tile · provider (Label 16) + rating (amber `star-1` 14) · gold Offer-soft badge «العرض 1» (or, in
// the committee version, a primary-soft vote-count badge «صوتين» instead — B 2016:4359).
// Total (Price lg 24/36 Bold) + «الإجمالي شامل الضريبة» · info rows with Separators · provider note (Body sm muted) ·
// actions pinned to the bottom: Outline «التفاصيل» + Primary «اختر العرض», 2 equal buttons (primary rightmost in AR).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { formatMoney } from '@/lib/money'
import { primaryRightmost } from '@/lib/reading-order'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { IconTile } from '@/components/portal/icon-tile'
import { CaseCard, OfferBadge, ProviderRating, InfoRows } from './case-card'

/** «صوتين» / "2 votes" (primary soft). */
export function VoteCountBadge({ count, className }) {
  const t = useTranslations('portal.cases.offer')
  return (
    <Badge variant="primary" tone="soft" className={cn('tabular-nums', className)}>
      {t('votes', { n: count, count: String(count) })}
    </Badge>
  )
}

/** Head shared by the offer card and the compare table head. */
export function OfferHead({ n, name, rating, reviews, badge, className }) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <IconTile icon="hospital" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="type-label text-foreground">{name}</span>
        {rating != null && <ProviderRating rating={rating} reviews={reviews} />}
      </div>
      {badge ?? (n != null && <OfferBadge n={n} />)}
    </div>
  )
}

/**
 * Props: { n, name, rating, reviews, total (halalas, incl. VAT), rows ([{ key, label, value }]), note,
 * votes (number → vote badge replaces the offer badge, committee version), showVatCaption (true),
 * onDetails, onChoose (actions show when either is given), chooseLabel, className }.
 */
export function OfferCard({ n, name, rating, reviews, total, rows = [], note, votes, showVatCaption = true, onDetails, onChoose, chooseLabel, className }) {
  const locale = useLocale()
  const t = useTranslations('portal.cases.offer')
  const hasActions = onDetails || onChoose
  return (
    <CaseCard data-slot="offer-card" className={cn('h-full', className)}>
      <OfferHead n={n} name={name} rating={rating} reviews={reviews} badge={votes != null ? <VoteCountBadge count={votes} /> : undefined} />
      <div className="flex flex-col">
        <bdi className="type-price-lg text-foreground tabular-nums">{formatMoney(total, locale, { decimals: 'auto' })}</bdi>
        {showVatCaption && <span className="type-caption text-muted-foreground">{t('totalInclVat')}</span>}
      </div>
      {rows.length > 0 && <InfoRows rows={rows} />}
      {note && <p className="type-body-sm text-muted-foreground">{note}</p>}
      {hasActions && (
        <div className="mt-auto flex items-center gap-2 pt-1 *:flex-1">
          {primaryRightmost(
            [
              onDetails && (
                <Button key="details" type="button" variant="outline" onClick={onDetails}>
                  {t('details')}
                </Button>
              ),
              onChoose && (
                <Button key="choose" type="button" onClick={onChoose}>
                  {chooseLabel ?? t('choose')}
                </Button>
              ),
            ].filter(Boolean),
            locale,
          )}
        </div>
      )}
    </CaseCard>
  )
}

/** 3 per row at ≥ xl, 2 at md, 1 below; cards stretch to equal height. */
export function OfferGrid({ className, children }) {
  return <div className={cn('grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3', className)}>{children}</div>
}
