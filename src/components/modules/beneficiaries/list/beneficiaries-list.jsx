'use client'

// Beneficiaries list `/beneficiaries?tab=all|active|archived` (C 2006:5918 / 768 2006:7967 · EN 2011:5252 / 2011:8520;
// WAVE6_BENEFICIARIES_MAP §3.1–3.3). Page top (tabs + Outline «صدّر» + Primary «أضف مستفيد»; 768: ⋯ + round add)
// → Filter bar (search + City + Status + Clear; 768: search + filter button → Bottom Sheet) → 4 stats (same on every
// tab) → table (≥1024) / cards (<1024) → DS Pager (10 rows a page).
// Archived tab: «المدينة والحي» becomes «سبب الأرشفة». Whole row / card → profile; ⋯ row menu (not drawn, map §9.6).
// States: before hydration → Loading; no beneficiary at all → module Empty (no stats / filters); filters with no rows →
// «ما لقينا أحد بهالاسم» (No results, stats kept); dev `?state=loading|empty|error`.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useRouter } from '@/i18n/navigation'
import { DEMO_TODAY } from '@/lib/clock'
import { useStore, useHydrated } from '@/lib/store/use-store'
import { useCan } from '@/lib/domain/session'
import { BEN_CITIES, PAGE_SIZE, beneficiaryRows, beneficiaryStats, beneficiaryStatus, isArchived, tabStatuses } from '@/lib/domain/beneficiaries'
import { exportBeneficiaries } from '@/lib/domain/beneficiary-actions'
import { Icon } from '@/components/icons'
import { notify } from '@/components/nabdi/notify'
import { FilterBar } from '@/components/nabdi/filter-bar'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { StatCard } from '@/components/nabdi/stat-card'
import { DataTable } from '@/components/nabdi/data-table'
import { Pager } from '@/components/nabdi/pager'
import { Button } from '@/components/ui/button'
import { Empty } from '@/components/ui/empty'
import { Separator } from '@/components/ui/separator'
import { Link } from '@/i18n/navigation'
import { CaseCard } from '@/components/portal/compositions/cases'
import { RouteTop, useActiveTab } from '@/components/portal/pages/route-top'
import { PageStack } from '@/components/portal/pages/module-page'
import { ModuleEmpty, ErrorWithIcon } from '@/components/portal/pages/states'
import { matchRoute } from '@/components/portal/pages/routes'
import { pick } from '@/lib/format'
import { Avatar } from '@/components/ui/avatar'
import { ArchiveBeneficiaryDialog, SendBeneficiaryFromProfile, sendBlockKey, useRestoreBeneficiary } from '../dialogs'
import { CasesCellText, Dotted, MaybeBlocked, PersonCell, StatusBadge, useBenText } from '../shared'
import { BeneficiaryRowMenu } from './row-menu'
import { BeneficiariesSkeleton } from './list-skeleton'
import { beneficiariesCsv, downloadCsv } from './export'

const TABS = matchRoute('/beneficiaries')?.route.tabs ?? []
const ALL = 'all'
const EMPTY_FILTERS = { q: '', city: ALL, status: ALL }

/* ---------------- stats ---------------- */

function Stats({ stats }) {
  const t = useTranslations('beneficiaries.list.stats')
  return (
    <section aria-label={t('label')} className="grid grid-cols-2 gap-4 max-sm:grid-cols-1 lg:grid-cols-4 lg:gap-6">
      <StatCard label={t('all')} icon="profile-2-user" value={stats.all.value} caption={t('allCaption', { count: stats.all.newThisMonth })} />
      <StatCard
        label={t('active')}
        icon="clipboard-text"
        value={stats.active.value}
        caption={t('activeCaption', { awaiting: stats.active.awaiting, inTreatment: stats.active.inTreatment })}
      />
      <StatCard label={t('completed')} icon="tick-circle" value={stats.completed.value} caption={t('completedCaption', { year: String(stats.completed.year) })} />
      <StatCard label={t('archived')} icon="archive-tick" value={stats.archived.value} caption={t('archivedCaption')} />
    </section>
  )
}

/* ---------------- rows ---------------- */

function useRows(state, tab, filters) {
  const x = useBenText()
  // National-ID digits match only for users who see the full ID (review nit); others search name + B-number.
  const byNationalId = useCan('editBeneficiaries').allowed
  return React.useMemo(() => {
    // The status filter is clamped to the tab's statuses (as the Select shows it), so rows, Empty and export agree.
    const status = tabStatuses(tab).includes(filters.status) ? filters.status : ''
    const list = beneficiaryRows(state, tab, {
      q: filters.q,
      city: filters.city === ALL ? '' : filters.city,
      status,
      byNationalId,
    })
    return list.map((b) => {
      const key = sendBlockKey(state, b)
      return {
        id: b.id,
        b,
        name: x.name(b),
        gender: x.gender(b),
        status: beneficiaryStatus(state, b),
        archived: isArchived(b),
        sendReason: key ? x.t(key, { gender: x.gender(b) }) : null,
        href: `/beneficiaries/${encodeURIComponent(b.id)}`,
      }
    })
  }, [state, tab, filters, x, byNationalId])
}

function useColumns(state, tab) {
  const t = useTranslations('beneficiaries.list.columns')
  const x = useBenText()
  const archivedTab = tab === 'archived'
  return React.useMemo(
    () => [
      { key: 'who', header: t('beneficiary'), mobile: 'title', cell: (r) => <PersonCell b={r.b} /> },
      archivedTab
        ? { key: 'reason', header: t('reason'), width: 200, className: 'type-body-sm', cell: (r) => x.reason(r.b) }
        : { key: 'place', header: t('place'), width: 200, className: 'type-body-sm', cell: (r) => x.place(r.b) },
      { key: 'cases', header: t('cases'), width: 190, className: 'type-body-sm', cell: (r) => <CasesCellText state={state} b={r.b} /> },
      { key: 'status', header: t('status'), width: 130, mobile: 'status', cell: (r) => <StatusBadge status={r.status} /> },
    ],
    [t, x, state, archivedTab],
  )
}

/** 768 card (656, pad 16, gap 12): avatar + name + sub · status; separator; 3 lines (icon + label + value). */
function Line({ icon, label, children }) {
  return (
    <div className="flex items-center gap-2">
      <Icon name={icon} size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate type-caption text-muted-foreground">{label}</span>
      <span className="min-w-0 shrink text-end type-label-sm text-foreground">{children}</span>
    </div>
  )
}

function Cards({ rows, state, tab, renderMenu, className }) {
  const t = useTranslations('beneficiaries')
  const x = useBenText()
  const archivedTab = tab === 'archived'
  return (
    <ul className={className} aria-label={t(`tabs.${tab}`)}>
      {rows.map((r) => (
        <li key={r.id} data-row={r.id}>
          <CaseCard className="relative gap-3 p-4 hover:bg-muted/50 md:p-4">
            <div className="flex items-center gap-3">
              <Avatar initials={pick(r.b.initials, x.locale)} aria-hidden="true" />
              <div className="flex min-w-0 flex-1 flex-col">
                <Link
                  href={r.href}
                  className="truncate type-label text-foreground no-underline outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
                >
                  {r.name}
                </Link>
                <Dotted parts={x.subParts(r.b)} className="truncate type-caption text-muted-foreground" />
              </div>
              <StatusBadge status={r.status} className="shrink-0" />
              <div className="relative z-10 -me-2 shrink-0">{renderMenu(r)}</div>
            </div>
            <Separator />
            <div className="flex flex-col gap-2">
              {archivedTab ? (
                <Line icon="archive-tick" label={t('list.columns.reason')}>
                  {x.reason(r.b)}
                </Line>
              ) : (
                <Line icon="location" label={t('list.columns.place')}>
                  {x.place(r.b)}
                </Line>
              )}
              <Line icon="clipboard-text" label={t('list.columns.cases')}>
                <CasesCellText state={state} b={r.b} />
              </Line>
              <Line icon="calendar" label={t(archivedTab ? 'list.columns.archivedOn' : 'list.columns.updated')}>
                {x.date(archivedTab ? r.b.archived?.on : r.b.updatedOn)}
              </Line>
            </div>
          </CaseCard>
        </li>
      ))}
    </ul>
  )
}

function AddButton({ variant = 'default' }) {
  const t = useTranslations('beneficiaries')
  const tc = useTranslations('common')
  const { allowed } = useCan('editBeneficiaries')
  const label = t('list.noResults.action')
  if (!allowed)
    return (
      <MaybeBlocked reason={tc('errors.forbidden')} label={label} variant={variant}>
        {label}
      </MaybeBlocked>
    )
  return (
    <Button asChild variant={variant}>
      <Link href="/beneficiaries/new">{label}</Link>
    </Button>
  )
}

function NoRows({ filtered, tab, onReset }) {
  const t = useTranslations('beneficiaries.list')
  const tf = useTranslations('beneficiaries.list.filters')
  if (filtered)
    return (
      <CaseCard className="items-center p-0 md:p-0">
        <Empty
          icon="search-status"
          title={t('noResults.title')}
          description={t('noResults.body')}
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button variant="outline" onClick={onReset}>
                <Icon name="refresh" size={16} />
                {tf('reset')}
              </Button>
              <AddButton />
            </div>
          }
        />
      </CaseCard>
    )
  return (
    <CaseCard className="items-center p-0 md:p-0">
      <Empty icon="profile-2-user" title={t(`tabEmpty.${tab}.title`)} description={t(`tabEmpty.${tab}.body`)} />
    </CaseCard>
  )
}

/* ---------------- body ---------------- */

function ListBody({ state, tab, filters, setFilters, rows, page, setPage }) {
  const t = useTranslations('beneficiaries')
  const tc = useTranslations('common')
  const router = useRouter()
  const edit = useCan('editBeneficiaries').allowed
  const send = useCan('sendToBeneficiary').allowed
  const restore = useRestoreBeneficiary()
  const [dialog, setDialog] = React.useState({ kind: null, id: null })
  const stats = React.useMemo(() => beneficiaryStats(state), [state])
  const columns = useColumns(state, tab)
  const statuses = tabStatuses(tab)
  const status = statuses.includes(filters.status) ? filters.status : ALL
  const filtered = Boolean(filters.q.trim()) || filters.city !== ALL || status !== ALL
  const reset = () => setFilters(EMPTY_FILTERS)
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = Math.min(page, pageCount)
  const shown = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  const statusOptions = [{ value: ALL, label: t('list.filters.allStatuses') }, ...statuses.map((k) => ({ value: k, label: t(`status.${k}`) }))]

  const menu = (r) => (
    <BeneficiaryRowMenu
      row={r}
      can={{ edit, send }}
      forbidden={tc('errors.forbidden')}
      onSend={(id) => setDialog({ kind: 'send', id })}
      onArchive={(id) => setDialog({ kind: 'archive', id })}
      onRestore={(id) => restore(id)}
    />
  )
  const close = (open) => !open && setDialog((d) => ({ ...d, kind: null }))
  const pager = <Pager page={current} pageCount={pageCount} onPageChange={setPage} />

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
          <div key="city" data-tour="ben-filter-city">
            <CitySelect value={filters.city} onChange={(v) => setFilters((f) => ({ ...f, city: v }))} />
          </div>,
          <div key="status" data-tour="ben-filter-status">
            <ResponsiveSelect
              value={status}
              onValueChange={(v) => setFilters((f) => ({ ...f, status: v }))}
              options={statusOptions}
              aria-label={t('list.filters.status')}
              title={t('list.filters.status')}
              className="w-full"
            />
          </div>,
        ]}
        slotClassNames={['w-[180px]', 'w-[160px]']}
        onReset={reset}
        resetDisabled={!filtered}
        labels={{ reset: t('list.filters.reset') }}
        activeCount={(filters.city !== ALL ? 1 : 0) + (status !== ALL ? 1 : 0)}
        results={rows.length ? t('count', { count: rows.length }) : t('list.filters.noResults')}
      />
      <Stats stats={stats} />
      {rows.length === 0 ? (
        <NoRows filtered={filtered} tab={tab} onReset={reset} />
      ) : (
        <>
          <DataTable
            className="max-lg:hidden"
            columns={columns}
            rows={shown}
            rowHref={(r) => r.href}
            rowLabel={(r) => `${r.name} · ${r.id}`}
            rowActions={menu}
            actionsHeader={t('list.columns.actions')}
            caption={t('list.table.caption', { tab: t(`tabs.${tab}`) })}
            cellClassName="h-15"
            footer={pageCount > 1 ? pager : undefined}
          />
          <div className="flex flex-col gap-4 lg:hidden">
            <Cards className="flex flex-col gap-3" rows={shown} state={state} tab={tab} renderMenu={menu} />
            {pageCount > 1 ? pager : null}
          </div>
        </>
      )}
      {dialog.id && (
        <>
          <ArchiveBeneficiaryDialog id={dialog.id} open={dialog.kind === 'archive'} onOpenChange={close} onDone={() => router.push('/beneficiaries?tab=archived')} />
          <SendBeneficiaryFromProfile id={dialog.id} open={dialog.kind === 'send'} onOpenChange={close} />
        </>
      )}
    </>
  )
}

function CitySelect({ value, onChange }) {
  const t = useTranslations('beneficiaries.list.filters')
  const x = useBenText()
  const options = [{ value: ALL, label: t('allCities') }, ...BEN_CITIES.map((c) => ({ value: c.key, label: pick(c.name, x.locale) }))]
  return <ResponsiveSelect value={value} onValueChange={onChange} options={options} aria-label={t('city')} title={t('city')} className="w-full" />
}

function DevState({ children }) {
  const state = useSearchParams().get('state')
  if (process.env.NODE_ENV === 'production' || !state) return children
  if (state === 'loading') return <BeneficiariesSkeleton />
  if (state === 'empty') return <ModuleEmpty moduleKey="beneficiaries" />
  if (state === 'error') return <ErrorWithIcon ns="beneficiaries" onRetry={() => window.location.reload()} />
  return children
}

export function BeneficiariesList() {
  const t = useTranslations('beneficiaries')
  const tl = useTranslations('beneficiaries.list')
  const ts = useTranslations('beneficiaries.status')
  const x = useBenText()
  const hydrated = useHydrated()
  const state = useStore()
  const tab = useActiveTab(TABS) ?? 'all'
  const [filters, setFiltersRaw] = React.useState(EMPTY_FILTERS)
  const [page, setPage] = React.useState(1)
  const setFilters = React.useCallback((f) => {
    setFiltersRaw(f)
    setPage(1)
  }, [])
  // A new tab starts on page 1.
  const [lastTab, setLastTab] = React.useState(tab)
  if (lastTab !== tab) {
    setLastTab(tab)
    setPage(1)
  }
  const rows = useRows(state, tab, filters)
  const none = state.data.beneficiaries.length === 0

  const actionOverrides = React.useMemo(
    () => ({
      export: {
        onClick: () => {
          const res = exportBeneficiaries({ tab, count: rows.length })
          if (!res.ok) return
          downloadCsv(
            beneficiariesCsv(
              state,
              rows.map((r) => r.b),
              tab,
              x,
              tl,
              ts,
            ),
            `nabdi-beneficiaries-${tab}-${DEMO_TODAY}.csv`,
          )
          notify.info(t('toasts.exported.title'), { description: t('toasts.exported.body', { count: t('count', { count: rows.length }) }) })
        },
      },
    }),
    [rows, tab, state, x, tl, ts, t],
  )

  let body
  if (!hydrated) body = <BeneficiariesSkeleton />
  else if (none) body = <ModuleEmpty moduleKey="beneficiaries" />
  else body = <ListBody state={state} tab={tab} filters={filters} setFilters={setFilters} rows={rows} page={page} setPage={setPage} />

  return (
    <PageStack>
      <RouteTop actionOverrides={none ? { export: { hidden: true } } : actionOverrides} />
      <DevState>{body}</DevState>
    </PageStack>
  )
}

/** Suspense fallback (useSearchParams): the page top + the Loading skeleton. */
export function BeneficiariesListFallback() {
  return (
    <PageStack>
      <RouteTop />
      <BeneficiariesSkeleton />
    </PageStack>
  )
}
