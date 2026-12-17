'use client'

// Shared bits of the Payments & bills list tabs (WAVE6_PAYMENTS_BILLS_MAP §3): formatters, the id-first meta line,
// the amount cell, the 768 card line and the in-card «no rows» Empty. Numbers come from src/lib/domain/bills.js.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Empty } from '@/components/ui/empty'
import { formatHijri } from '@/lib/dates'
import { formatTime, pick } from '@/lib/format'
import { formatMoney } from '@/lib/money'

const RLM = '‏'
const day = (iso) => String(iso ?? '').slice(0, 10)

/** Locale-bound formatters: money (whole riyals when round), Hijri day (with / without year), time, pick. */
export function useFmt() {
  const locale = useLocale()
  return React.useMemo(
    () => ({
      locale,
      money: (h) => formatMoney(h ?? 0, locale, { decimals: 'auto' }),
      day: (iso, year = true) => (iso ? formatHijri(day(iso), locale, { year }) : ''),
      time: (iso) => (iso && String(iso).includes('T') ? formatTime(iso, locale) : ''),
      pick: (x) => pick(x, locale),
    }),
    [locale],
  )
}

/** «عربون CH-0312» — the transaction title per kind (payments.list.titles). */
export function useTxTitle() {
  const t = useTranslations('payments.list.titles')
  return React.useCallback((row) => (t.has(row.kind) ? t(row.kind, { id: row.caseId }) : row.id), [t])
}

/** «فاتورة نهائية · CH-0295» / «إيصال عربون · CH-0312» — the document title (payments.docs.titles). */
export function useDocTitle() {
  const t = useTranslations('payments.docs.titles')
  return React.useCallback((d) => {
    const key = d.kind === 'receipt' ? (t.has(d.receiptKind ?? 'deposit') ? (d.receiptKind ?? 'deposit') : 'receipt') : 'taxInvoice'
    return t(key, { id: d.caseId })
  }, [t])
}

/** Caption muted: «5 رجب 1448 · TR-48-2213» (the ref is an LTR isolate). parts = [text…], ref = id. */
export function MetaLine({ parts = [], id, idFirst = false, className }) {
  const locale = useLocale()
  const ref = <bdi dir="ltr">{id}</bdi>
  return (
    <span className={cn('block truncate type-caption text-muted-foreground', className)}>
      {idFirst ? (
        <>
          {locale === 'ar' ? RLM : null}
          {parts.length ? (
            <>
              {parts.join(' · ')} · {ref}
            </>
          ) : (
            ref
          )}
        </>
      ) : (
        <>
          {parts.join(' · ')}
          {id ? <> · {ref}</> : null}
        </>
      )}
    </span>
  )
}

/** «8,900 ر.س» / "SAR 8,900", kept on one line. */
export function AmountCell({ amount, className }) {
  const { money } = useFmt()
  return <bdi className={cn('whitespace-nowrap tabular-nums', className)}>{money(amount)}</bdi>
}

/** 768 card line: label Caption muted (fills) + value Label sm at the end. */
export function CardLine({ icon, label, children }) {
  return (
    <div className="flex items-center gap-2">
      {icon && <Icon name={icon} size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
      <span className="min-w-0 flex-1 truncate type-caption text-muted-foreground">{label}</span>
      <span className="shrink-0 text-end type-label-sm text-foreground">{children}</span>
    </div>
  )
}

/** In-card Empty for a tab with no rows (filters → «مسح الفلاتر» action). */
export function NoRows({ icon, title, body, onReset, resetLabel }) {
  return (
    <Card className="items-center p-0 md:p-0">
      <Empty
        icon={icon}
        title={title}
        description={body}
        action={
          onReset ? (
            <Button variant="outline" onClick={onReset}>
              <Icon name="refresh" size={16} />
              {resetLabel}
            </Button>
          ) : undefined
        }
      />
    </Card>
  )
}
