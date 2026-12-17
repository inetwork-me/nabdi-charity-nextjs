'use client'

// Payments & bills `/payments?tab=payments|held|invoices|statements` (WAVE6_PAYMENTS_BILLS_MAP §2–§6, file C 2004:3).
// Page top (4 tabs + Primary «صدّر كشف», ability exportPayments: a viewer sees it disabled with the role tooltip) →
// per tab: Payments / Invoices = Filter bar → stats → rows; Held / Statements = stats → two columns (Main + Side 360).
// Dialogs: Payment detail (row / card) and Export statement (page action + Statements «اطلب كشف»).
// States: before hydration → Loading (4 stat cards + 6 rows); a new charity (!hasPayments) → tabs only, no action, no
// stats, the module Empty; a tab / filter with no rows → an Empty inside the tab. Dev only: `?state=loading|empty|error`.
import * as React from 'react'
import { useSearchParams } from 'next/navigation'
import { RouteTop, useActiveTab } from '@/components/portal/pages/route-top'
import { PageStack } from '@/components/portal/pages/module-page'
import { ErrorWithIcon, ModuleEmpty, NoAccess } from '@/components/portal/pages/states'
import { matchRoute } from '@/components/portal/pages/routes'
import { useCan } from '@/lib/domain/session'
import { hasPayments, payStats } from '@/lib/domain/bills'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { useTranslations } from 'next-intl'
import { PaymentsSkeleton } from './payments-skeleton'
import { PayStats } from './pay-stats'
import { EMPTY_PAY_FILTERS, PaymentsTab } from './payments-tab'
import { HeldTab } from './held-tab'
import { EMPTY_DOC_FILTERS, InvoicesTab } from './invoices-tab'
import { StatementsTab } from './statements-tab'
import { PaymentDetailDialog } from './payment-detail-dialog'
import { ExportStatementDialog } from './export-dialog'

const TABS = matchRoute('/payments')?.route.tabs ?? []

function DevState({ children }) {
  const state = useSearchParams().get('state')
  if (process.env.NODE_ENV === 'production' || !state) return children
  if (state === 'loading') return <PaymentsSkeleton />
  if (state === 'empty') return <ModuleEmpty moduleKey="payments" />
  if (state === 'error') return <ErrorWithIcon ns="common" onRetry={() => window.location.reload()} />
  return children
}

function Body({ state, tab, openExport, canExport, exportReason }) {
  const [payFilters, setPayFilters] = React.useState(EMPTY_PAY_FILTERS)
  const [docFilters, setDocFilters] = React.useState(EMPTY_DOC_FILTERS)
  const [detail, setDetail] = React.useState({ open: false, row: null })
  const stats = <PayStats stats={payStats(state)} />
  let body
  if (tab === 'held') body = <HeldTab state={state} stats={stats} />
  else if (tab === 'invoices') body = <InvoicesTab state={state} filters={docFilters} setFilters={setDocFilters} stats={stats} />
  else if (tab === 'statements') body = <StatementsTab state={state} stats={stats} onRequest={openExport} canExport={canExport} exportReason={exportReason} />
  else body = <PaymentsTab state={state} filters={payFilters} setFilters={setPayFilters} stats={stats} onOpen={(row) => setDetail({ open: true, row })} />
  return (
    <>
      {body}
      <PaymentDetailDialog row={detail.row} open={detail.open} onOpenChange={(open) => setDetail((d) => ({ ...d, open }))} />
    </>
  )
}

export function PaymentsPage() {
  const tc = useTranslations('common')
  const hydrated = useHydrated()
  const state = useStore()
  const tab = useActiveTab(TABS) ?? 'payments'
  const { allowed: canExport } = useCan('exportPayments')
  // seePayments = admin · finance · viewer (matrix): others (case manager, committee-only) get the no-access state.
  const { allowed: canSee } = useCan('seePayments')
  const blocked = hydrated && !canSee
  const [exportOpen, setExportOpen] = React.useState(false)
  const openExport = React.useCallback(() => setExportOpen(true), [])
  const empty = hydrated && !hasPayments(state)
  const actionOverrides = React.useMemo(() => ({ primary: { onClick: openExport } }), [openExport])

  let body
  if (!hydrated) body = <PaymentsSkeleton />
  else if (blocked) body = <NoAccess ns="payments" />
  else if (empty) body = <ModuleEmpty moduleKey="payments" />
  else body = <Body state={state} tab={tab} openExport={openExport} canExport={canExport} exportReason={tc('errors.forbidden')} />

  return (
    <PageStack>
      <RouteTop noActions={empty || blocked} actionOverrides={actionOverrides} />
      {blocked ? body : <DevState>{body}</DevState>}
      <ExportStatementDialog open={exportOpen && canExport && canSee} onOpenChange={setExportOpen} />
    </PageStack>
  )
}

/** Suspense fallback (useSearchParams): the page top + the Loading skeleton. */
export function PaymentsPageFallback() {
  return (
    <PageStack>
      <RouteTop />
      <PaymentsSkeleton />
    </PageStack>
  )
}
