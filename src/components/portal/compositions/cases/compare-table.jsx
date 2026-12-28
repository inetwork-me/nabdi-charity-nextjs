'use client'

// Compare table (WAVE0_MAP §4.7, B 2016:2935 / EN 2019:8731). Custom frames, not DS Table (map §5): card 1 px border,
// radius xl. Head band (muted/50): per column Offer badge + provider + rating. Rows px 20 py 12 with Separators;
// label column 220 at the inline start (Label sm muted), one column per offer. Total values Title 18/30.
// Neutral tags under a value = Secondary soft badge «الأقل / الأقرب / الأعلى» — facts, never a recommendation.
// Last row: Outline sm «اختر هالعرض» per column, full width.
// Below 1024 (or whenever it doesn't fit) the grid scrolls horizontally inside its card; the label column is sticky
// at the start. `compact` (Compare page, B 2016:2951): below 1280 the label column is 130 and the offer columns share
// the rest, so the whole table fits at 768 with NO horizontal scroll (map §9 #3); 220 + min 200 per column from xl.
// Implemented as an ARIA table so rows/cells read correctly.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { formatMoney } from '@/lib/money'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { OfferBadge, ProviderRating } from './case-card'
import { ReasonButton } from './offer-card'

/**
 * Index of the extreme value, or -1 when there is no single one (empty, all equal, or a tie at the extreme).
 * mode 'min' (lowest total, soonest date as a sortable number/ISO) | 'max' (highest rating).
 */
export function extremeIndex(values, mode = 'min') {
  const v = values.map((x) => (x == null ? null : typeof x === 'string' ? x : Number(x)))
  const valid = v.filter((x) => x != null)
  if (valid.length < 2) return -1
  const best = valid.reduce((a, b) => (mode === 'min' ? (b < a ? b : a) : b > a ? b : a))
  const hits = v.reduce((acc, x, i) => (x === best ? [...acc, i] : acc), [])
  return hits.length === 1 ? hits[0] : -1
}

/**
 * The three neutral tags drawn in Figma, from raw offer data: lowest total, soonest date, highest rating.
 * offers: [{ total (halalas), earliestDate (ISO), rating }] → { total: i, date: i, rating: i } (−1 = no tag).
 */
export function compareTags(offers) {
  return {
    total: extremeIndex(offers.map((o) => o.total), 'min'),
    date: extremeIndex(offers.map((o) => o.earliestDate), 'min'),
    rating: extremeIndex(offers.map((o) => o.rating), 'max'),
  }
}

const LABEL_W = 220
const COL_MIN = 200
const LABEL_W_COMPACT = 130

/**
 * Props: { offers: [{ id, n, name, rating, reviews, chooseDisabledReason? }],
 *          rows: [{ key, label, values: [node per offer], tag ({ index, kind: 'lowest' | 'soonest' | 'highest' }),
 *                   emphasis ('total' → Title 18/30) }],
 *          onChoose(offer), label (aria-label), compact (fit without scrolling below xl), className }.
 * An offer's chooseDisabledReason keeps its «اختر هالعرض» visible but disabled with that tooltip.
 * Use moneyCell(halalas) for money values so they stay LTR inside Arabic.
 */
export function CompareTable({ offers, rows, onChoose, label, compact = false, className, ...props }) {
  const t = useTranslations('portal.cases.compare')
  const wide = `${LABEL_W}px repeat(${offers.length}, minmax(${COL_MIN}px, 1fr))`
  const minWidth = LABEL_W + offers.length * COL_MIN
  // compact: CSS vars switch the columns at xl (inline styles can't hold a media query).
  const cols = compact ? undefined : wide
  const gridVars = compact
    ? { '--cmp-cols': `${LABEL_W_COMPACT}px repeat(${offers.length}, minmax(0, 1fr))`, '--cmp-cols-xl': wide, '--cmp-min-xl': `${minWidth}px` }
    : { minWidth }
  const compactCols = compact && '[grid-template-columns:var(--cmp-cols)] xl:[grid-template-columns:var(--cmp-cols-xl)]'
  const rowCls = cn('grid border-b border-border last:border-b-0', compactCols)
  const labelCell = cn('sticky start-0 z-10 bg-card py-3 pe-4', compact ? 'ps-4 xl:ps-5' : 'ps-5')
  const valueCell = cn('min-w-0 py-3 pe-4 last:pe-5', compact && 'max-xl:pe-3 max-xl:last:pe-4')

  return (
    <div data-slot="compare-table" className={cn('overflow-hidden rounded-xl border border-border bg-card', className)} {...props}>
      <div className="overflow-x-auto">
        <div role="table" aria-label={label ?? t('label')} style={gridVars} className={compact ? 'xl:min-w-[var(--cmp-min-xl)]' : undefined}>
          <div role="rowgroup">
            <div role="row" className={cn('grid border-b border-border bg-muted/50', compactCols)} style={cols ? { gridTemplateColumns: cols } : undefined}>
              <div role="columnheader" className={cn(labelCell, 'py-4')}>
                <span aria-hidden="true" className="absolute inset-0 bg-muted/50" />
                <span className="sr-only">{t('rowHead')}</span>
              </div>
              {offers.map((o) => (
                <div key={o.id} role="columnheader" className={cn(valueCell, 'flex flex-col items-start gap-1 py-4 text-start')}>
                  <OfferBadge n={o.n} />
                  <span className="type-label text-foreground">{o.name}</span>
                  {o.rating != null && <ProviderRating rating={o.rating} reviews={o.reviews} />}
                </div>
              ))}
            </div>
          </div>
          <div role="rowgroup">
            {rows.map((r) => (
              <div key={r.key} role="row" className={rowCls} style={cols ? { gridTemplateColumns: cols } : undefined}>
                <div role="rowheader" className={cn(labelCell, 'type-label-sm text-muted-foreground')}>
                  {r.label}
                </div>
                {offers.map((o, i) => (
                  <div key={o.id} role="cell" className={cn(valueCell, 'flex flex-col items-start gap-1')}>
                    <span className={r.emphasis === 'total' ? 'type-title text-foreground' : 'type-body-sm text-foreground'}>{r.values[i]}</span>
                    {r.tag && r.tag.index === i && (
                      <Badge variant="secondary" tone="soft">
                        {t(`tag.${r.tag.kind}`)}
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            ))}
            {onChoose && (
              <div role="row" className={rowCls} style={cols ? { gridTemplateColumns: cols } : undefined}>
                <div role="cell" className={cn(labelCell, 'py-4')} />
                {offers.map((o) => (
                  <div key={o.id} role="cell" className={cn(valueCell, 'py-4')}>
                    {o.chooseDisabledReason ? (
                      <ReasonButton variant="outline" size="sm" className="w-full" wrapperClassName="flex w-full" reason={o.chooseDisabledReason} label={t('chooseFor', { name: o.name })}>
                        {t('choose')}
                      </ReasonButton>
                    ) : (
                      <Button type="button" variant="outline" size="sm" className="w-full" aria-label={t('chooseFor', { name: o.name })} onClick={() => onChoose(o)} data-tour="compare-choose">
                        {t('choose')}
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Money cell text: «8,900 ر.س» / "SAR 8,900", kept LTR inside Arabic. */
export function MoneyCell({ halalas }) {
  const locale = useLocale()
  return <bdi className="tabular-nums">{formatMoney(halalas, locale, { decimals: 'auto' })}</bdi>
}
