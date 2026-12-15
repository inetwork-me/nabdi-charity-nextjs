'use client'

// Shared cells of the list table and the 768 cards: meta line, status badge, amount.
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { formatMoney } from '@/lib/money'

const RLM = '‏'

/** «‏CH-0318 · جراحة العظام · الرياض» — Caption muted; the id is an LTR isolate, RLM-prefixed in Arabic as drawn. */
export function CaseMeta({ row, className }) {
  const locale = useLocale()
  return (
    <span className={cn('block truncate type-caption text-muted-foreground', className)}>
      {locale === 'ar' ? RLM : null}
      <bdi dir="ltr">{row.id}</bdi>
      {row.metaRest.map((part, i) => (
        <span key={i}> · {part}</span>
      ))}
    </span>
  )
}

/** Status Badge soft (variant = caseBadge().tone), label = cases.status.<key> with {count}. */
export function CaseStatusBadge({ badge, className }) {
  const t = useTranslations('cases.status')
  return (
    <Badge variant={badge.tone} tone="soft" className={className}>
      {t(badge.key, { count: badge.count ?? 0 })}
    </Badge>
  )
}

/** «48,000 ر.س» / "SAR 48,000"; «—» when there is no amount. */
export function CaseAmount({ amount, className }) {
  const locale = useLocale()
  const t = useTranslations('cases')
  if (amount == null) return <span className={className}>{t('dash')}</span>
  return (
    <bdi className={cn('whitespace-nowrap tabular-nums', className)}>{formatMoney(amount, locale, { decimals: false })}</bdi>
  )
}
