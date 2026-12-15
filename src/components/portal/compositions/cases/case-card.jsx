// Shared card of the cases & offers compositions (WAVE0_MAP §4 note): DS Card with the drawn rhythm — 1 px border,
// radius xl, px 24 py 20 (px 16 py 16 below md), gap 12, no shadow. Card title = Title 18/30 (CardTitle).
// Also: StatusPill (the radius-full chip drawn on banners: px 10 py 4, Label xs, icon 14 at the logical start) and
// OfferBadge (gold Offer-soft badge — gold is ONLY used for offer badges).
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/icons'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function CaseCard({ className, ...props }) {
  return <Card className={cn('gap-3 px-4 py-4 shadow-none md:px-6 md:py-5', className)} {...props} />
}

const PILL = {
  warning: 'bg-warning-soft text-warning-soft-foreground',
  success: 'bg-success-soft text-success-soft-foreground',
  primary: 'bg-primary-soft text-primary',
  secondary: 'bg-muted text-muted-foreground',
}

/** Rounded-full status chip: tone warning | success | primary | secondary; icon 14 optional. */
export function StatusPill({ tone = 'warning', icon, className, children, ...props }) {
  return (
    <span
      data-slot="status-pill"
      className={cn('inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 type-label-xs', PILL[tone] ?? PILL.warning, className)}
      {...props}
    >
      {icon && <Icon name={icon} size={14} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  )
}

/** «العرض 1» / "Offer 1" in gold Offer-soft. n = offer number. */
export function OfferBadge({ n, className }) {
  const t = useTranslations('portal.cases.offer')
  return (
    <Badge variant="offer" tone="soft" className={className}>
      {t('badge', { n: String(n) })}
    </Badge>
  )
}

/** Provider rating line: amber outline `star-1` 14 at the logical start + «4.8 · 212 تقييم» (Caption muted). */
export function ProviderRating({ rating, reviews, className }) {
  const t = useTranslations('portal.cases.offer')
  return (
    <span className={cn('inline-flex items-center gap-1 type-caption text-muted-foreground tabular-nums', className)}>
      <Icon name="star-1" size={14} aria-hidden="true" className="shrink-0 text-warning" />
      <span>{t('rating', { rating: Number(rating).toFixed(1), count: String(reviews) })}</span>
    </span>
  )
}

/** Info rows (py 10, label Body sm muted at the start, value Label sm at the end) with Separators between. */
export function InfoRows({ rows, className }) {
  return (
    <dl className={cn('flex flex-col divide-y divide-border', className)}>
      {rows.map((r, i) => (
        <div key={r.key ?? i} className="flex items-center justify-between gap-2 py-2.5">
          <dt className="type-body-sm text-muted-foreground">{r.label}</dt>
          <dd className="text-end type-label-sm text-foreground">{r.value}</dd>
        </div>
      ))}
    </dl>
  )
}
