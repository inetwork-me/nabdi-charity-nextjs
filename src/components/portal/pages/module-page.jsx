'use client'

// Wave 1 page skeleton: the compact page top (routes.js) + a DS placeholder body. Real content arrives per module wave.
// Detail routes check the record exists in the store (ids come from the pathname, so records created in the browser
// work through the 404 id fallback); an unknown id shows the in-shell Not found view.
// Dev only: `?state=empty|loading|error` shows the module's designed state, so they can be reviewed early.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { usePathname } from '@/i18n/navigation'
import { useStore, useHydrated } from '@/lib/store/use-store'
import { recordExists } from '@/lib/domain/records'
import { crumbLabels as labelsFor } from '@/lib/domain/labels'
import { greeting as greetingFor } from '@/lib/domain/greeting'
import { useCurrentUser } from '@/lib/domain/session'
import { RouteTop, useActiveTab } from './route-top'
import { MODULES, matchRoute } from './routes'
import { ModuleEmpty, ErrorWithIcon, PagePlaceholder, StateSkeleton } from './states'
import { NotFoundView } from './not-found-view'
import { HideNavCounts } from '@/components/portal/app-shell/page-crumbs'

/** Page column: top, then the body; 24 between them. */
export function PageStack({ children }) {
  return <div className="flex min-w-0 flex-col gap-6 max-md:gap-4">{children}</div>
}

function DevState({ moduleKey, children }) {
  const state = useSearchParams().get('state')
  const mod = MODULES[moduleKey]
  if (process.env.NODE_ENV === 'production' || !state) return children
  if (state === 'loading') return <StateSkeleton kind={mod.skeleton} />
  if (state === 'empty' && mod.empty) return <ModuleEmpty moduleKey={moduleKey} />
  if (state === 'error') return <ErrorWithIcon ns={mod.error ? mod.ns : 'common'} onRetry={() => window.location.reload()} />
  return children
}

function TabTitle({ route, ns, fallback }) {
  const t = useTranslations(ns)
  const value = useActiveTab(route.tabs, route.tabParam ?? 'tab')
  const tab = route.tabs.find((x) => x.value === value)
  return tab ? t(tab.label) : fallback
}

function Body({ route, ns, icon, title }) {
  const tabbed = Boolean(route.tabs)
  return (
    <PagePlaceholder
      icon={icon}
      title={
        tabbed ? (
          <React.Suspense fallback={title}>
            <TabTitle route={route} ns={ns} fallback={title} />
          </React.Suspense>
        ) : (
          title
        )
      }
    />
  )
}

export function ModulePage() {
  const pathname = usePathname()
  const t = useTranslations()
  const locale = useLocale()
  const hydrated = useHydrated()
  const user = useCurrentUser()
  const m = matchRoute(pathname)
  const exists = useStore((s) => (m ? recordExists(s, m.route.path, m.params) : false))
  // A charity that just got approved (Wave 2 «ادخلوا البوابة»): first-run greeting, no sidebar counters (A 59:6342).
  const firstRun = useStore((s) => s.session.firstRun)
  const labels = useStore(
    (s) => (m ? labelsFor(s, m.route.path, m.params, locale, t) : {}),
    (a, b) => JSON.stringify(a) === JSON.stringify(b),
  )
  if (!m) return <NotFoundView />
  const { route } = m
  const mod = MODULES[route.module]
  // Before hydration the `_` placeholder (404 id fallback) has no record yet: show the top + Loading.
  if (!exists) {
    if (!hydrated) return <StateSkeleton kind={mod.skeleton} />
    return <NotFoundView />
  }
  const last = route.crumbs?.at(-1)
  const title = last && !last.param ? t(`${mod.ns}.${last.label.replace(/:(\w+)/g, (_, k) => m.params[k])}`, Object.fromEntries((last.values ?? []).map((k) => [k, m.params[k]]))) : t(`${mod.ns}.title`)
  const dashboard = route.module === 'dashboard'
  const greeting = dashboard ? greetingFor(user, locale, t, { firstRun }) : undefined
  return (
    <PageStack>
      {dashboard && firstRun ? <HideNavCounts /> : null}
      <RouteTop crumbLabels={labels} greeting={greeting} />
      <React.Suspense fallback={<Body route={route} ns={mod.ns} icon={mod.icon} title={title} />}>
        <DevState moduleKey={route.module}>
          <Body route={route} ns={mod.ns} icon={mod.icon} title={title} />
        </DevState>
      </React.Suspense>
    </PageStack>
  )
}
