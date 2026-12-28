'use client'

// Statements tab (map §3.4, C 2012:2484 / EN 2013:6746) — no filter bar. Stats → Main «الكشوف الشهرية» (one doc row per
// monthlyStatements item: icon tile `document-text`, title, meta, badge «للحين» Info / «جاهز» Success, Outline sm
// «نزّل» = the month PDF) + Side: «كشف لفترة تحددونها» (Outline «اطلب كشف» → Export dialog, role exportPayments) and
// «يوصلكم كل شهر» (read-only: 1st of each month, to financeRecipients). One column below 1024.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Icon } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { SimpleTooltip } from '@/components/ui/tooltip'
import { IconTile } from '@/components/portal/icon-tile'
import { financeRecipients, monthlyStatements } from '@/lib/domain/bills'
import { hijriMonthName } from '@/lib/dates'
import { pick } from '@/lib/format'
import { useStatementFiles } from '../files/statements'

function StatementRow({ stmt, onDownload }) {
  const t = useTranslations('payments.statements')
  const locale = useLocale()
  const [busy, setBusy] = React.useState(false)
  const month = hijriMonthName(stmt.month, locale)
  const title = t('rowTitle', { month, year: stmt.year })
  return (
    <li className="flex items-center gap-3 py-3 max-sm:flex-wrap">
      <IconTile icon="document-text" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="type-label-sm text-foreground">{title}</span>
        <span className="type-caption text-muted-foreground">
          {stmt.current ? t('currentMeta', { month }) : t('pastMeta', { count: stmt.transactions })}
        </span>
      </div>
      <Badge variant={stmt.current ? 'info' : 'success'} tone="soft" className="shrink-0">
        {stmt.current ? t('current') : t('ready')}
      </Badge>
      <Button
        variant="outline"
        size="sm"
        className="shrink-0 max-lg:h-11"
        aria-label={t('downloadLabel', { month, year: stmt.year })}
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          await onDownload(stmt)
          setBusy(false)
        }}
      >
        <Icon name="document-download" size={16} />
        {t('download')}
      </Button>
    </li>
  )
}

/** canExport / exportReason: exportPayments ability (viewer: disabled with the role tooltip). onRequest → Export dialog. */
export function StatementsTab({ state, stats, onRequest, canExport, exportReason }) {
  const t = useTranslations('payments.statements')
  const locale = useLocale()
  const files = useStatementFiles()
  const months = React.useMemo(() => monthlyStatements(state), [state])
  const recipients = financeRecipients(state)
  const names = recipients.map((u) => (u.role === 'finance' ? t('finance', { name: pick(u.name, locale) }) : pick(u.name, locale)))
  const joined = names.length > 1 ? `${names.slice(0, -1).join('، ')}${t('and')}${names.at(-1)}` : (names[0] ?? '')

  const request = (
    <Button variant="outline" className="max-lg:h-11" data-tour="statement-request" onClick={canExport ? onRequest : undefined} disabled={!canExport} tabIndex={canExport ? undefined : -1}>
      <Icon name="calendar-2" size={16} />
      {t('request')}
    </Button>
  )

  return (
    <>
      {stats}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
        <Card className="min-w-0 flex-1 gap-2 shadow-none md:py-5">
          <CardTitle as="h2">{t('title')}</CardTitle>
          <CardDescription>{t('sub')}</CardDescription>
          <ul className="mt-2 flex flex-col divide-y divide-border" data-tour="statements-list">
            {months.map((m) => (
              <StatementRow key={`${m.year}-${m.month}`} stmt={m} onDownload={files.monthly} />
            ))}
          </ul>
        </Card>
        <aside className="flex flex-col gap-4 lg:w-[360px] lg:shrink-0">
          <Card className="gap-3 shadow-none md:py-5">
            <CardTitle as="h3">{t('customTitle')}</CardTitle>
            <CardDescription>{t('customBody')}</CardDescription>
            <div>
              {canExport ? (
                request
              ) : (
                <SimpleTooltip label={exportReason}>
                  <span tabIndex={0} role="button" aria-disabled="true" aria-label={t('request')} className="inline-flex rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    {request}
                  </span>
                </SimpleTooltip>
              )}
            </div>
          </Card>
          <Card className="gap-3 shadow-none md:py-5">
            <CardTitle as="h3" data-tour="statements-monthly">{t('monthlyTitle')}</CardTitle>
            <Separator />
            <div className="flex items-start gap-2">
              <Icon name="sms" size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
              <div className="flex min-w-0 flex-col">
                <span className="type-label-sm text-foreground">{t('monthlyWhen')}</span>
                {joined && <span className="type-caption text-muted-foreground">{t('monthlyTo', { names: joined })}</span>}
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </>
  )
}
