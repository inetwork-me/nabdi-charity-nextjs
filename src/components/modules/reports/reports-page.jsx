'use client'

// Reports `/reports?period=<current year>|<previous year>|custom[&from=&to=]` (WAVE7_REPORTS_MAP, file C 2004:4).
// Page top: breadcrumb «الرئيسية › التقارير», Segmented tabs «1448 حتى الآن · 1447 · فترة مخصّصة» (labels from the
// clock) + Primary «صدّر التقرير» (ability `reports`: admin · finance · viewer). The year tabs navigate; «فترة مخصّصة»
// opens the Custom period dialog (as the prototype does), which navigates to `?period=custom&from=&to=`.
// Body: period line → the report (report-body.jsx) or the Empty card (range before joining / nothing paid).
// States: before hydration → Loading; a role without `reports` (case manager, committee-only) → NoAccess, no
// actions; a failure while computing → Error + «جرّبوا مرة ثانية». Dev only: `?state=loading|empty|error`.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useRouter } from '@/i18n/navigation'
import { PageCrumbs } from '@/components/portal/app-shell/page-crumbs'
import { TabsRow } from '@/components/portal/page-top'
import { inPageUrl } from '@/lib/in-page-url'
import { applyActionOverrides, useRouteTop } from '@/components/portal/pages/route-top'
import { PageStack } from '@/components/portal/pages/module-page'
import { ErrorWithIcon, NoAccess } from '@/components/portal/pages/states'
import { useCan } from '@/lib/domain/session'
import { reportFor, reportPeriods, resolvePeriod } from '@/lib/domain/reports'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { ReportsSkeleton } from './reports-skeleton'
import { PeriodLine, ReportBody, ReportEmpty } from './report-body'
import { CustomPeriodDialog, ExportReportDialog } from './period-dialogs'
import { useReportFiles } from './files'

const PATH = '/reports'

/** The selection in the URL. */
function useSelection() {
  const search = useSearchParams()
  return resolvePeriod({ period: search.get('period'), from: search.get('from'), to: search.get('to') })
}

/** Breadcrumb + tabs row (tabs built from the clock; the custom tab opens the dialog). */
function ReportsTop({ value, actions, onCustom }) {
  const t = useTranslations('reports')
  const router = useRouter()
  const top = useRouteTop()
  const p = reportPeriods()
  const tabs = [
    // Stable tour anchor (the value follows the clock's Hijri year): the Reports tour targets 'tab-current'.
    { value: p.current.value, label: t('periods.current', { year: String(p.current.year) }), href: PATH, tour: 'tab-current' },
    { value: p.previous.value, label: t('periods.year', { year: String(p.previous.year) }), href: `${PATH}?period=${p.previous.value}`, tour: 'tab-previous' },
    { value: 'custom', label: t('periods.custom') },
  ]
  const change = (v) => {
    if (v === 'custom') return onCustom()
    const tab = tabs.find((x) => x.value === v)
    if (!tab?.href) return
    // Same page, other query → push the URL here (no server round trip: placeholder pages / tabs left open across a deploy).
    const local = typeof window !== 'undefined' ? inPageUrl(tab.href, window.location.pathname) : null
    if (local) {
      if (local !== window.location.pathname + window.location.search) window.history.pushState(null, '', local)
    } else router.push(tab.href)
  }
  return (
    <>
      {top && <PageCrumbs items={top.crumbs} />}
      <TabsRow tabs={tabs} value={value} onValueChange={change} label={t('title')} actions={actions} />
    </>
  )
}

function DevState({ children, fallback }) {
  const state = useSearchParams().get('state')
  if (process.env.NODE_ENV === 'production' || !state) return children
  if (state === 'loading') return <ReportsSkeleton />
  if (state === 'empty') return fallback
  if (state === 'error') return <ErrorWithIcon ns="reports" onRetry={() => window.location.reload()} />
  return children
}

/** reportFor, guarded: a failure shows the Error state (retry recomputes). */
function useReport(state, range, attempt) {
  return React.useMemo(() => {
    try {
      return { report: reportFor(state, range), error: null }
    } catch (error) {
      return { report: null, error }
    }
    // attempt: «جرّبوا مرة ثانية» recomputes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, range.from, range.to, attempt])
}

export function ReportsPage() {
  const router = useRouter()
  const hydrated = useHydrated()
  const state = useStore()
  const sel = useSelection()
  const { allowed: canSee } = useCan('reports')
  const blocked = hydrated && !canSee
  const files = useReportFiles()
  const top = useRouteTop()
  const [exportOpen, setExportOpen] = React.useState(false)
  const [customOpen, setCustomOpen] = React.useState(false)
  const [attempt, setAttempt] = React.useState(0)
  const range = React.useMemo(() => ({ from: sel.from, to: sel.to }), [sel.from, sel.to])
  const { report, error } = useReport(state, range, attempt)
  const shown = report && !report.empty ? { from: report.from, to: report.to } : range

  const openExport = React.useCallback(() => setExportOpen(true), [])
  const openCustom = React.useCallback(() => setCustomOpen(true), [])
  const actions = React.useMemo(() => (blocked ? undefined : applyActionOverrides(top?.actions, { primary: { onClick: openExport } })), [blocked, top?.actions, openExport])
  const showCustom = ({ from, to }) => {
    setCustomOpen(false)
    router.push(`${PATH}?period=custom&from=${from}&to=${to}`)
  }
  const download = (key, format) => files.download(key, format, shown)

  let body
  if (!hydrated) body = <ReportsSkeleton />
  else if (blocked) body = <NoAccess ns="reports" />
  else if (error || !report) body = <ErrorWithIcon ns="reports" onRetry={() => setAttempt((n) => n + 1)} />
  else {
    const empty = <ReportEmpty reason={report.empty ?? 'noData'} joinedOn={report.joinedOn} onChange={openCustom} />
    body = (
      <DevState fallback={empty}>
        <div className="flex flex-col gap-6 max-md:gap-4">
          <PeriodLine from={report.empty ? range.from : report.from} to={report.to} onChange={sel.custom && !report.empty ? openCustom : undefined} />
          {report.empty ? empty : <ReportBody report={report} onDownload={download} />}
        </div>
      </DevState>
    )
  }

  return (
    <PageStack>
      <ReportsTop value={sel.period} actions={actions} onCustom={openCustom} />
      {body}
      <ExportReportDialog open={exportOpen && canSee} onOpenChange={setExportOpen} initial={shown} />
      <CustomPeriodDialog open={customOpen && canSee} onOpenChange={setCustomOpen} initial={shown} onSubmit={showCustom} />
    </PageStack>
  )
}

/** Suspense fallback (useSearchParams): the page top + Loading. */
export function ReportsPageFallback() {
  const top = useRouteTop()
  return (
    <PageStack>
      {top && <PageCrumbs items={top.crumbs} />}
      <ReportsSkeleton />
    </PageStack>
  )
}
