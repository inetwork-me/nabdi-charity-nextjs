'use client'

// Case detail `/cases/[id]?tab=summary|offers|payment|documents` (B 2009:8286; WAVE3_CASES_MAP §3.3–3.5, §8).
// The id comes from the pathname (static export: browser-created cases reach this page through the `_` placeholder),
// an unknown id shows the in-shell Not found view. Page-top actions (routes.js): export = Cancel, secondary = Extend,
// primary = Edit → /cases/new?id=. Each is hidden when the case's status doesn't allow it (canCancel / canExtend /
// canEdit); viewers see them disabled with the role tooltip (route-top). After cancelling the page stays: the case
// now shows as cancelled and its actions disappear.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname } from '@/i18n/navigation'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { findCase, recordExists } from '@/lib/domain/records'
import { crumbLabels as labelsFor } from '@/lib/domain/labels'
import { canCancel, canEdit, canExtend } from '@/lib/domain/cases'
import { PageStack } from '@/components/portal/pages/module-page'
import { RouteTop, useActiveTab } from '@/components/portal/pages/route-top'
import { CASE_TABS, matchRoute } from '@/components/portal/pages/routes'
import { StateSkeleton } from '@/components/portal/pages/states'
import { NotFoundView } from '@/components/portal/pages/not-found-view'
import { CancelCaseDialog, ExtendDialog } from '../dialogs/case-dialogs'
import { SummaryTab } from './summary-tab'
import { DocumentsTab } from './documents-tab'
import { OffersTab, PaymentTab } from './offers-tab'

function TabBody({ tab, state, c }) {
  if (tab === 'offers') return <OffersTab state={state} c={c} />
  if (tab === 'payment') return <PaymentTab />
  if (tab === 'documents') return <DocumentsTab state={state} c={c} />
  return <SummaryTab state={state} c={c} />
}

function ActiveTabBody(props) {
  const tab = useActiveTab(CASE_TABS)
  return <TabBody tab={tab} {...props} />
}

export function CaseDetailPage() {
  const pathname = usePathname()
  const t = useTranslations()
  const locale = useLocale()
  const hydrated = useHydrated()
  const m = matchRoute(pathname)
  const id = m?.params.id
  const state = useStore()
  const exists = m ? recordExists(state, m.route.path, m.params) : false
  const labels = m ? labelsFor(state, m.route.path, m.params, locale, t) : {}
  const [dialog, setDialog] = React.useState(null) // 'extend' | 'cancel'
  const c = id ? findCase(state, id) : null

  if (!m) return <NotFoundView />
  if (!exists || !c) {
    if (!hydrated) return <StateSkeleton kind="cards" />
    return <NotFoundView />
  }

  const actionOverrides = {
    export: canCancel(c) ? { onClick: () => setDialog('cancel') } : { hidden: true },
    secondary: canExtend(c) ? { onClick: () => setDialog('extend') } : { hidden: true },
    primary: canEdit(c) ? { href: `/cases/new?id=${encodeURIComponent(c.id)}` } : { hidden: true },
  }
  const close = (open) => !open && setDialog(null)

  return (
    <PageStack>
      <RouteTop crumbLabels={labels} actionOverrides={actionOverrides} />
      <React.Suspense fallback={<TabBody tab="summary" state={state} c={c} />}>
        <ActiveTabBody state={state} c={c} />
      </React.Suspense>
      <ExtendDialog caseId={c.id} open={dialog === 'extend'} onOpenChange={close} />
      <CancelCaseDialog caseId={c.id} open={dialog === 'cancel'} onOpenChange={close} />
    </PageStack>
  )
}
