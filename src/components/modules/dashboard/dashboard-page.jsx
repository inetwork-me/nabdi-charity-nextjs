'use client'

// Dashboard `/` (Wave 8, docs/WAVE8_DASHBOARD_MAP.md). The only page with the compact greeting row (brief §5b):
// «مساء الخير، نورة» (demo clock) + the Hijri · Gregorian date line, actions Outline «أضف مستفيد» + Primary «انشر حالة»
// (768: ⋯ + round primary). Breadcrumb «الرئيسية» only.
//   Running charity → stats + 4 cards (dashboard-cards.jsx), every figure from the store (src/lib/domain/dashboard.js).
//   Fresh charity (just approved, checklist under 4 of 4) → first run (first-run.jsx), no sidebar counts.
//   Before hydration → Loading: breadcrumb only (no greeting, no actions) + the drawn skeleton.
// Dev only: `?state=loading|error`.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { RouteTop } from '@/components/portal/pages/route-top'
import { PageStack } from '@/components/portal/pages/module-page'
import { ErrorWithIcon } from '@/components/portal/pages/states'
import { HideNavCounts } from '@/components/portal/app-shell/page-crumbs'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { useCurrentUser } from '@/lib/domain/session'
import { greeting as greetingFor } from '@/lib/domain/greeting'
import { dashboardView, firstRunChecklist, isFirstRunView } from '@/lib/domain/dashboard'
import { AppointmentsCard, OpenCasesCard, SpendCard, StatsRow, TodoCard } from './dashboard-cards'
import { FirstRunBody } from './first-run'
import { DashboardSkeleton } from './dashboard-skeleton'

const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b)

function DevState({ children }) {
  const state = useSearchParams().get('state')
  if (process.env.NODE_ENV === 'production' || !state) return children
  if (state === 'loading') return <DashboardSkeleton />
  if (state === 'error') return <ErrorWithIcon ns="common" onRetry={() => window.location.reload()} />
  return children
}

const ROW = 'grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6'

function RunningBody() {
  const view = useStore((s) => dashboardView(s), sameJson)
  return (
    <div className="flex flex-col gap-6 max-md:gap-4" data-testid="dashboard">
      <StatsRow stats={view.stats} links={view.statLinks} />
      <div className={ROW}>
        <TodoCard items={view.todos} />
        <AppointmentsCard items={view.appointments} />
      </div>
      <div className={ROW}>
        <OpenCasesCard data={view.openCases} />
        <SpendCard spend={view.spend} canOpen={view.canReports} />
      </div>
    </div>
  )
}

function FirstRun() {
  const list = useStore((s) => firstRunChecklist(s), sameJson)
  return <FirstRunBody list={list} />
}

export function DashboardPage() {
  const t = useTranslations()
  const locale = useLocale()
  const hydrated = useHydrated()
  const user = useCurrentUser()
  const firstRun = useStore(isFirstRunView)
  if (!hydrated) return <DashboardPageFallback />
  const greeting = greetingFor(user, locale, t, { firstRun })
  return (
    <PageStack>
      {firstRun ? <HideNavCounts /> : null}
      <RouteTop greeting={greeting} />
      <DevState>{firstRun ? <FirstRun /> : <RunningBody />}</DevState>
    </PageStack>
  )
}

/** Loading (and the Suspense fallback): breadcrumb only, then the skeleton. */
export function DashboardPageFallback() {
  return (
    <PageStack>
      <RouteTop noActions />
      <DashboardSkeleton />
    </PageStack>
  )
}
