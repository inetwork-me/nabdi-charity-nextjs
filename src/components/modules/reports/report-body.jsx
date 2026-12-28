'use client'

// Reports body (WAVE7_REPORTS_MAP §2, §3): Period line → 4 Stat Cards → [Spending by month | How you chose] →
// [Cases by specialty | Top providers] → Ready-made reports → privacy Alert. 1440: Main (start) + Side 360, rows equal
// height (cards h-full, foot pinned to the bottom); below 1024 one column; stats 4 → 2 × 2 → 1. Every figure comes from
// reportFor (src/lib/domain/reports.js). Charts: chart-1 / chart-2 only (the so-far / cut month = chart-2), each with
// a visually hidden data table.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Icon } from '@/components/icons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty } from '@/components/ui/empty'
import { formatNumber } from '@/components/ui/chart'
import { StatCard } from '@/components/nabdi/stat-card'
import { ListRow, ListRows } from '@/components/portal/list-row'
import { Donut, HorizontalBars, RecordsChartCard, VerticalBars } from '@/components/portal/compositions/records/charts'
import { formatHijri } from '@/lib/dates'
import { pick } from '@/lib/format'
import { formatAmount, formatMoney } from '@/lib/money'
import { READY_REPORTS } from '@/lib/domain/reports'
import { rangeParts } from './files'

/** «من 1 محرم إلى 6 رجب 1448 · 16 يونيو إلى 15 ديسمبر 2026» + (custom) Outline «غيّروا الفترة». */
export function PeriodLine({ from, to, onChange }) {
  const t = useTranslations('reports')
  const locale = useLocale()
  return (
    <div className="flex flex-wrap items-center justify-between gap-3" data-testid="report-period">
      <p className="flex items-center gap-2 type-body-sm text-muted-foreground">
        <Icon name="calendar-2" size={16} aria-hidden="true" />
        <span>{t('periodLine', rangeParts(from, to, locale))}</span>
      </p>
      {onChange && (
        <Button variant="outline" size="sm" onClick={onChange} data-tour="report-change-period">
          <Icon name="calendar-2" size={16} />
          {t('actions.changePeriod')}
        </Button>
      )}
    </div>
  )
}

/** The drawn Empty (custom range before joining) — or no payouts at all in the period. */
export function ReportEmpty({ reason, joinedOn, onChange }) {
  const t = useTranslations('reports')
  const locale = useLocale()
  const body = reason === 'beforeJoining' && joinedOn ? t('empty.beforeJoining', { date: formatHijri(joinedOn, locale) }) : t('empty.noDataBody')
  return (
    <Card className="items-center justify-center px-6 py-16 shadow-none md:px-6" data-testid="report-empty">
      <Empty icon="graph" title={t('empty.title')} description={body} className="max-w-[440px] py-0" />
      <Button variant="outline" onClick={onChange} data-tour="report-empty-change">
        <Icon name="calendar-2" size={16} />
        {t('empty.action')}
      </Button>
    </Card>
  )
}

function Stats({ stats }) {
  const t = useTranslations('reports.stats')
  const locale = useLocale()
  return (
    <section aria-label={t('label')} data-tour="report-stats" className="grid grid-cols-2 gap-4 max-sm:grid-cols-1 lg:grid-cols-4 lg:gap-6">
      <StatCard label={t('cases')} icon="tick-circle" value={stats.cases} caption={t('casesCaption', { count: stats.beneficiaries })} />
      <StatCard
        label={t('spent')}
        icon="wallet-money"
        value={formatMoney(stats.spent, locale, { decimals: 'auto' })}
        caption={stats.extras ? t('spentCaption', { amount: formatAmount(stats.extras, { decimals: 'auto' }) }) : t('spentCaptionNone')}
      />
      <StatCard label={t('saved')} icon="discount-shape" value={formatMoney(stats.saved, locale, { decimals: 'auto' })} caption={t('savedCaption', { pct: stats.savedPct })} />
      <StatCard label={t('time')} icon="timer-1" value={stats.chooseDays == null ? t('timeNone') : t('timeValue', { count: stats.chooseDays })} caption={t('timeCaption')} />
    </section>
  )
}

const k1 = (h) => h / 100000 // halalas → thousands of SAR

function MonthsCard({ report }) {
  const t = useTranslations('reports.months')
  const locale = useLocale()
  const multiYear = new Set(report.months.map((m) => m.year)).size > 1
  const data = report.months.map((m) => ({
    key: m.key,
    label: t(`short.${m.month}`),
    srLabel: t('srLabel', { month: t(`long.${m.month}`), year: String(m.year) }),
    value: k1(m.spent),
    current: m.partial,
  }))
  const top = Math.max(0, ...data.map((d) => d.value))
  const max = Math.max(20, Math.ceil((top * 1.1) / 20) * 20)
  const n = data.length
  const money = (h) => formatMoney(h, locale, { decimals: 'auto' })
  const high = report.highest
  const highName = high ? `${t(`long.${high.month}`)}${multiYear ? ` ${high.year}` : ''}` : ''
  let footer = null
  if (high && report.soFar) footer = t('footSoFar', { month: t(`long.${report.soFar.month}`), high: highName, amount: money(high.spent) })
  else if (high) footer = t('foot', { high: highName, amount: money(high.spent) })
  return (
    <VerticalBars
      title={t('title')}
      description={t('desc')}
      footer={footer}
      data={data}
      max={max}
      barSize={n <= 8 ? 32 : n <= 12 ? 20 : 12}
      tableHeaders={[t('monthHeader'), t('valueHeader')]}
      valueFormatter={(v) => formatNumber(v, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
    />
  )
}

function PathCard({ report }) {
  const t = useTranslations('reports.path')
  const locale = useLocale()
  const data = [
    { key: 'direct', label: t('direct'), value: report.path.direct },
    { key: 'committee', label: t('committee'), value: report.path.committee },
  ]
  return (
    <Donut
      title={t('title')}
      data={data}
      total={String(report.path.total)}
      totalLabel={t('centre', { count: report.path.total })}
      legendValue={(d) => t('cases', { count: d.value })}
      tableHeaders={[t('header'), t('valueHeader')]}
      footer={report.threshold ? t('foot', { amount: formatMoney(report.threshold, locale, { decimals: 'auto' }) }) : null}
    />
  )
}

function SpecialtyCard({ report }) {
  const t = useTranslations('reports')
  const name = (k) => (t.has(`specialties.${k}`) ? t(`specialties.${k}`) : k)
  return (
    <HorizontalBars
      title={t('specialty.title')}
      description={t('specialty.desc')}
      data={report.specialty.map((s) => ({ key: s.key, label: name(s.key), value: s.count }))}
      tableHeaders={[t('specialty.header'), t('specialty.valueHeader')]}
      footer={report.topSpecialty ? t('specialty.foot', { name: name(report.topSpecialty) }) : null}
    />
  )
}

function ProvidersCard({ report }) {
  const t = useTranslations('reports')
  const locale = useLocale()
  return (
    <RecordsChartCard title={t('providers.title')} description={t('providers.desc')}>
      <ListRows>
        {report.providers.map((p) => (
          <ListRow
            key={p.id}
            icon="hospital"
            title={pick(p.provider?.name, locale) || p.id}
            meta={t('providers.row', { cases: t('path.cases', { count: p.cases }), amount: formatMoney(p.amount, locale, { decimals: 'auto' }) })}
          />
        ))}
      </ListRows>
    </RecordsChartCard>
  )
}

function ReadyReports({ onDownload }) {
  const t = useTranslations('reports.ready')
  const [busy, setBusy] = React.useState(null)
  const go = async (key, format) => {
    setBusy(`${key}-${format}`)
    await onDownload(key, format)
    setBusy(null)
  }
  return (
    <Card className="gap-4 shadow-none md:px-6 md:py-5" data-testid="ready-reports" data-tour="ready-reports">
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>{t('desc')}</CardDescription>
      </CardHeader>
      <ListRows>
        {READY_REPORTS.map((r, i) => {
          const title = t(`items.${r.key}.title`)
          return (
            <ListRow
              key={r.key}
              icon={r.icon}
              title={title}
              meta={t(`items.${r.key}.desc`)}
              className="max-sm:flex-wrap"
              trailing={['pdf', 'excel'].map((f) => (
                <Button
                  key={f}
                  variant="outline"
                  size="sm"
                  aria-label={t('aria', { title, format: t(f) })}
                  loading={busy === `${r.key}-${f}`}
                  disabled={busy != null}
                  onClick={() => go(r.key, f)}
                  data-tour={i === 0 ? (f === 'pdf' ? 'ready-pdf' : 'ready-excel') : undefined}
                >
                  <Icon name="document-download" size={16} />
                  {t(f)}
                </Button>
              ))}
            />
          )
        })}
      </ListRows>
    </Card>
  )
}

/** The full report (map §3.1 / §3.2). report = reportFor(); onDownload(key, format) = a ready-made row's file. */
export function ReportBody({ report, onDownload }) {
  const t = useTranslations('reports')
  return (
    <div className="flex flex-col gap-6 max-md:gap-4" data-testid="report-body">
      <div className="flex flex-col gap-2">
        <Stats stats={report.stats} />
        {report.partialYears?.length ? <p className="type-caption text-muted-foreground">{t('stats.partialYears')}</p> : null}
      </div>
      <div className="grid items-stretch gap-6 max-md:gap-4 lg:grid-cols-[minmax(0,1fr)_360px]" data-tour="report-charts">
        <MonthsCard report={report} />
        <PathCard report={report} />
      </div>
      <div className="grid items-stretch gap-6 max-md:gap-4 lg:grid-cols-[minmax(0,1fr)_360px]" data-tour="report-specialty">
        <SpecialtyCard report={report} />
        <ProvidersCard report={report} />
      </div>
      <ReadyReports onDownload={onDownload} />
      <Alert variant="info" data-tour="report-privacy">
        <AlertDescription>{t('privacy')}</AlertDescription>
      </Alert>
    </div>
  )
}
