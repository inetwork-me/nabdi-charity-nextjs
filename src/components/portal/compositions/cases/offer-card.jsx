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
import { Link } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SimpleTooltip } from '@/components/ui/tooltip'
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
 * A Button that can be blocked with a reason (role or business rule): it stays visible but disabled and the reason is
 * the tooltip of a focusable wrapper (disabled buttons get no events) — same pattern as the page-top actions (§6h).
 * label = accessible name of the action (the wrapper reads «label. reason»). wrapperClassName sizes the wrapper.
 */
export function ReasonButton({ reason, label, wrapperClassName, children, 'data-tour': tour, ...props }) {
  if (!reason) return <Button data-tour={tour} {...props}>{children}</Button>
  return (
    <SimpleTooltip label={reason}>
      <span
        tabIndex={0}
        role="button"
        aria-disabled="true"
        aria-label={`${label}. ${reason}`}
        data-disabled-reason={reason}
        data-tour={tour}
        className={cn('inline-flex rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring', wrapperClassName)}
      >
        <Button {...props} type="button" disabled tabIndex={-1} aria-hidden="true" onClick={undefined}>
          {children}
        </Button>
      </span>
    </SimpleTooltip>
  )
}

/**
 * Props: { n, name, rating, reviews, total (halalas, incl. VAT), rows ([{ key, label, value }]), note,
 * votes (number → vote badge replaces the offer badge, committee version), showVatCaption (true),
 * onDetails | detailsHref (a link to the offer page), onChoose (actions show when any is given), chooseLabel,
 * chooseDisabledReason (keeps «اختر العرض» visible but disabled with this tooltip), tour (true → the guided-tour anchors
 * offer-details / offer-choose on its buttons; one card per page), className }.
 */
export function OfferCard({
  n,
  name,
  rating,
  reviews,
  total,
  rows = [],
  note,
  votes,
  showVatCaption = true,
  onDetails,
  detailsHref,
  onChoose,
  chooseLabel,
  chooseDisabledReason,
  tour = false,
  className,
}) {
  const locale = useLocale()
  const t = useTranslations('portal.cases.offer')
  const hasActions = onDetails || detailsHref || onChoose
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
              detailsHref ? (
                <Button key="details" variant="outline" asChild>
                  <Link href={detailsHref} aria-label={`${t('details')}: ${name}`} data-tour={tour ? 'offer-details' : undefined}>
                    {t('details')}
                  </Link>
                </Button>
              ) : (
                onDetails && (
                  <Button key="details" type="button" variant="outline" onClick={onDetails} data-tour={tour ? 'offer-details' : undefined}>
                    {t('details')}
                  </Button>
                )
              ),
              onChoose && (
                <ReasonButton
                  key="choose"
                  type="button"
                  onClick={onChoose}
                  data-tour={tour ? 'offer-choose' : undefined}
                  reason={chooseDisabledReason}
                  label={`${chooseLabel ?? t('choose')}: ${name}`}
                  wrapperClassName="flex-1"
                  className={chooseDisabledReason ? 'w-full' : undefined}
                >
                  {chooseLabel ?? t('choose')}
                </ReasonButton>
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
