'use client'

// My cases list `/cases?tab=active|in-progress|completed|drafts` (WAVE3_CASES_MAP §3.1, B 2008:3172 / 2009:1112).
// Page top (tabs + «صدّر» + «انشر حالة») → Filter bar → 4 stats → table (≥1024) / case cards (<1024).
// Filter bar + stats are the same on every tab; the results line, the columns and the rows follow the tab.
// Filters live in component state (kept while switching tabs; a status that the new tab doesn't have is ignored).
// States: before hydration → Loading skeleton; no case at all → the module Empty; a tab / filter with no rows → a
// small Empty inside the table card. Dev only: `?state=loading|empty|error` shows the designed states.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/icons'
import { notify } from '@/components/nabdi/notify'
import { FilterBar } from '@/components/nabdi/filter-bar'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { StatCard } from '@/components/nabdi/stat-card'
import { DataTable } from '@/components/nabdi/data-table'
import { Button } from '@/components/ui/button'
import { Empty } from '@/components/ui/empty'
import { CaseCard } from '@/components/portal/compositions/cases'
import { RouteTop, useActiveTab } from '@/components/portal/pages/route-top'
import { PageStack } from '@/components/portal/pages/module-page'
import { ModuleEmpty, ErrorWithIcon } from '@/components/portal/pages/states'
import { matchRoute } from '@/components/portal/pages/routes'
import { ExtendDialog, CancelCaseDialog } from '@/components/modules/cases/dialogs/case-dialogs'
import { useStore, useHydrated } from '@/lib/store/use-store'
import { useCan } from '@/lib/domain/session'
import { SPECIALTIES, casesInTab, caseBadge, caseStats, filterCases } from '@/lib/domain/cases'
import { formatHijri } from '@/lib/dates'
import { formatMoney } from '@/lib/money'
import { DEMO_TODAY } from '@/lib/clock'
import { CasesSkeleton } from './cases-skeleton'
import { CaseRowMenu } from './case-row-menu'
import { CaseListCards } from './case-list-cards'
import { CaseMeta, CaseAmount, CaseStatusBadge } from './case-cells'
import { TAB_COLUMNS, listCsv, toListRow, downloadText } from './list-model'

const TABS = matchRoute('/cases')?.route.tabs ?? []
const ALL = 'all'
const TAB_KEY = { active: 'active', 'in-progress': 'inProgress', completed: 'completed', drafts: 'drafts' }

/* ---------------- stats ---------------- */

function Stats({ stats }) {
  const t = useTranslations('cases.list.stats')
  const locale = useLocale()
  const last = stats.active.lastPublished
  return (
    <section aria-label={t('label')} className="grid grid-cols-2 gap-4 max-sm:grid-cols-1 lg:grid-cols-4 lg:gap-6">
      <StatCard
        label={t('active')}
        icon="clipboard-text"
        value={stats.active.value}
        caption={last ? t('activeCaption', { date: formatHijri(last.slice(0, 10), locale, { year: false }) }) : undefined}
      />
      <StatCard label={t('toDecide')} icon="ticket-discount" value={stats.toDecide.value} caption={t('toDecideCaption', { count: stats.toDecide.cases })} />
      <StatCard label={t('inProgress')} icon="activity" value={stats.inProgress.value} caption={t('inProgressCaption', { count: stats.inProgress.awaiting })} />
      <StatCard
        label={t('held')}
        icon="wallet-money"
        value={formatMoney(stats.held.value, locale, { decimals: false })}
        caption={t('heldCaption', { count: stats.held.cases })}
      />
    </section>
  )
}

/* ---------------- table ---------------- */

function useColumns(tab) {
  const t = useTranslations('cases')
  const cols = TAB_COLUMNS[tab] ?? TAB_COLUMNS.active
  return React.useMemo(
    () => [
      {
        key: 'case',
        header: t('list.columns.case'),
        mobile: 'title',
        cell: (r) => (
          <span className="flex min-w-0 flex-col">
            <span className="truncate type-label-sm text-foreground">{r.title}</span>
            <CaseMeta row={r} />
          </span>
        ),
      },
      { key: 'who', header: t(`list.columns.${cols.who}`), width: 200, className: 'type-body-sm', cell: (r) => r.who || t('dash') },
      { key: 'date', header: t(`list.columns.${cols.date}`), width: 170, className: 'type-body-sm', cell: (r) => r.date ?? t('dash') },
      { key: 'status', header: t('list.columns.status'), width: 130, mobile: 'status', cell: (r) => <CaseStatusBadge badge={r.badge} /> },
      { key: 'amount', header: t(`list.columns.${cols.amount}`), width: 120, mobile: 'amount', cell: (r) => <CaseAmount amount={r.amount} className="type-price" /> },
    ],
    [t, cols],
  )
}

function NoRows({ filtered, onReset }) {
  const t = useTranslations('cases.list')
  return (
    <CaseCard className="items-center p-0 md:p-0">
      <Empty
        icon="clipboard-text"
        title={t(filtered ? 'empty.filteredTitle' : 'empty.tabTitle')}
        description={t(filtered ? 'empty.filteredBody' : 'empty.tabBody')}
        action={
          filtered ? (
            <Button variant="outline" onClick={onReset}>
              <Icon name="refresh" size={16} />
              {t('filters.reset')}
            </Button>
          ) : undefined
        }
      />
    </CaseCard>
  )
}

/* ---------------- page ---------------- */

const EMPTY_FILTERS = { q: '', specialty: ALL, status: ALL }

/** Rows of the tab after the filters, + what the filter bar needs. Filters = component state of the page. */
function useListModel(state, tab, filters) {
  const t = useTranslations('cases')
  const locale = useLocale()
  const inTab = React.useMemo(() => casesInTab(state.data.cases, tab), [state, tab])
  const statusKeys = React.useMemo(() => [...new Set(inTab.map((c) => caseBadge(state, c).key))], [state, inTab])
  // A status picked on another tab that this tab doesn't have → ignored (shown as «كل الأوضاع»).
  const status = statusKeys.includes(filters.status) ? filters.status : ALL
  const rows = React.useMemo(
    () =>
      filterCases(state, inTab, {
        q: filters.q,
        specialty: filters.specialty === ALL ? '' : filters.specialty,
        status: status === ALL ? '' : status,
      }).map((c) => toListRow(state, c, tab, locale, t)),
    [state, inTab, filters.q, filters.specialty, status, tab, locale, t],
  )
  return { rows, status, statusKeys }
}

function ListBody({ state, tab, filters, setFilters, model }) {
  const t = useTranslations('cases')
  const tc = useTranslations('common')
  const { allowed } = useCan('publishCase')
  const [dialog, setDialog] = React.useState({ kind: null, id: null })
  const { rows, status, statusKeys } = model
  const stats = React.useMemo(() => caseStats(state), [state])
  const columns = useColumns(tab)
  const filtered = Boolean(filters.q.trim()) || filters.specialty !== ALL || status !== ALL
  const reset = () => setFilters(EMPTY_FILTERS)

  const specialtyOptions = [{ value: ALL, label: t('list.filters.allSpecialties') }, ...SPECIALTIES.map((s) => ({ value: s, label: t(`specialties.${s}`) }))]
  const statusOptions = [{ value: ALL, label: t('list.filters.allStatuses') }, ...statusKeys.map((k) => ({ value: k, label: t(`list.filters.statuses.${k}`) }))]

  const menu = (r) => (
    <CaseRowMenu
      row={r}
      allowed={allowed}
      reason={tc('errors.forbidden')}
      onExtend={(id) => setDialog({ kind: 'extend', id })}
      onCancel={(id) => setDialog({ kind: 'cancel', id })}
    />
  )
  const closeDialog = (open) => !open && setDialog((d) => ({ ...d, kind: null }))

  return (
    <>
      <FilterBar
        breakpoint="lg"
        compactChipsOnly
        search={{
          value: filters.q,
          onChange: (e) => setFilters((f) => ({ ...f, q: e.target.value })),
          placeholder: t('list.filters.search'),
          shortcut: 'hint',
        }}
        controls={[
          <ResponsiveSelect
            key="specialty"
            value={filters.specialty}
            onValueChange={(v) => setFilters((f) => ({ ...f, specialty: v }))}
            options={specialtyOptions}
            aria-label={t('list.filters.specialty')}
            title={t('list.filters.specialty')}
            className="w-full"
          />,
          <ResponsiveSelect
            key="status"
            value={status}
            onValueChange={(v) => setFilters((f) => ({ ...f, status: v }))}
            options={statusOptions}
            aria-label={t('list.filters.status')}
            title={t('list.filters.status')}
            className="w-full"
          />,
        ]}
        slotClassNames={['w-[180px]', 'w-[160px]']}
        onReset={reset}
        resetDisabled={!filtered}
        labels={{ reset: t('list.filters.reset') }}
        activeCount={(filters.specialty !== ALL ? 1 : 0) + (status !== ALL ? 1 : 0)}
        results={t('list.filters.results', { count: rows.length })}
      />
      <Stats stats={stats} />
      {rows.length === 0 ? (
        <NoRows filtered={filtered} onReset={reset} />
      ) : (
        <>
          <DataTable
            className="max-lg:hidden"
            columns={columns}
            rows={rows}
            rowHref={(r) => r.href}
            rowLabel={(r) => `${r.id} · ${r.title}`}
            rowActions={menu}
            actionsHeader={t('list.columns.actions')}
            caption={t('list.table.caption', { tab: t(`tabs.${TAB_KEY[tab]}`) })}
            cellClassName="h-15"
          />
          <CaseListCards className={cn('flex flex-col gap-3 lg:hidden')} rows={rows} tab={tab} renderMenu={menu} />
        </>
      )}
      {dialog.id && (
        <>
          <ExtendDialog caseId={dialog.id} open={dialog.kind === 'extend'} onOpenChange={closeDialog} />
          <CancelCaseDialog caseId={dialog.id} open={dialog.kind === 'cancel'} onOpenChange={closeDialog} />
        </>
      )}
    </>
  )
}

function DevState({ children }) {
  const state = useSearchParams().get('state')
  if (process.env.NODE_ENV === 'production' || !state) return children
  if (state === 'loading') return <CasesSkeleton />
  if (state === 'empty') return <ModuleEmpty moduleKey="cases" />
  if (state === 'error') return <ErrorWithIcon ns="cases" onRetry={() => window.location.reload()} />
  return children
}

export function CasesList() {
  const t = useTranslations('cases')
  const hydrated = useHydrated()
  const state = useStore()
  const tab = useActiveTab(TABS) ?? 'active'
  const [filters, setFilters] = React.useState(EMPTY_FILTERS)
  const model = useListModel(state, tab, filters)
  const noCases = state.data.cases.length === 0

  // The page-top «صدّر» downloads the rows as listed (tab + filters) and confirms with the exported toast.
  const { rows } = model
  const actionOverrides = React.useMemo(
    () => ({
      export: {
        onClick: () => {
          downloadText(listCsv(rows, tab, t), `nabdi-cases-${tab}-${DEMO_TODAY}.csv`)
          notify.success(t('list.toasts.exported.title'), { description: t('list.toasts.exported.body') })
        },
      },
    }),
    [rows, tab, t],
  )

  let body
  if (!hydrated) body = <CasesSkeleton />
  else if (noCases) body = <ModuleEmpty moduleKey="cases" />
  else body = <ListBody state={state} tab={tab} filters={filters} setFilters={setFilters} model={model} />

  return (
    <PageStack>
      <RouteTop actionOverrides={actionOverrides} />
      <DevState>{body}</DevState>
    </PageStack>
  )
}

/** Suspense fallback (useSearchParams): the page top + the Loading skeleton. */
export function CasesListFallback() {
  return (
    <PageStack>
      <RouteTop />
      <CasesSkeleton />
    </PageStack>
  )
}
