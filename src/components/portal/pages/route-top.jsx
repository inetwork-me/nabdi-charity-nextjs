'use client'

// Compact page top for the current route (brief §5b): declares the header crumbs (<PageCrumbs>) and renders the tabs
// row (tabs at the start, page actions at the end) or the actions-only row. Driven by routes.js, so a page and its
// Loading / Error / Empty states all show the same top.
// Role-only actions stay visible, disabled, with the tooltip «ما عندك صلاحية لهالإجراء.» (brief §6h).
// Charity tabs are `?tab=` values (brief §5c): the tab row reads the query inside its own Suspense boundary.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { usePathname } from '@/i18n/navigation'

import { notify } from '@/components/nabdi/notify'
import { PageCrumbs } from '@/components/portal/app-shell/page-crumbs'
import { TabsRow } from '@/components/portal/page-top'
import { useStore, shallowEqual } from '@/lib/store/use-store'
import { useCurrentUser } from '@/lib/domain/session'
import { tabCounts } from '@/lib/domain/counts'
import { MODULES, matchRoute, fillPath, tabHref } from './routes'
import { allowed, tabsFor } from './tab-access'

export { allowed, tabsFor }

const withExportIcon = (a) => a && { ...a, icon: a.icon ?? 'export' }

/** spec → page-top action ({ label, icon, href | onClick, disabledReason }). */
export function useResolveAction(ns) {
  const t = useTranslations()
  const user = useCurrentUser()
  return React.useCallback(
    (spec, params = {}) => {
      if (!spec) return undefined
      const href = spec.href ? fillPath(spec.href, params) : undefined
      const ok = allowed(user, spec)
      return {
        label: t(`${ns}.${spec.label}`),
        icon: spec.icon ?? spec.compactIcon,
        compactIcon: spec.compactIcon,
        href: ok ? href : undefined,
        // Wave 1: the dialogs / flows behind these buttons arrive with their module wave.
        onClick: href ? undefined : () => notify.info(t('common.comingSoon')),
        disabledReason: ok ? undefined : t('common.errors.forbidden'),
      }
    },
    [t, ns, user],
  )
}

/** Everything the current route's top needs. crumbLabel replaces a { param } crumb (record name). */
export function useRouteTop({ crumbLabel } = {}) {
  const pathname = usePathname()
  const t = useTranslations()
  const m = matchRoute(pathname)
  const resolve = useResolveAction(m ? MODULES[m.route.module].ns : 'common')
  if (!m) return null
  const { route, params } = m
  const mod = MODULES[route.module]
  const ns = mod.ns

  const trail = [{ label: t('common.home'), href: '/' }]
  if (route.module !== 'dashboard') trail.push({ label: t(`${ns}.title`), href: mod.href })
  for (const c of route.crumbs ?? []) {
    if (c.param) trail.push({ label: crumbLabel ?? params[c.param], href: c.href && fillPath(c.href, params) })
    else {
      const values = Object.fromEntries((c.values ?? []).map((k) => [k, params[k]]))
      trail.push({ label: t(`${ns}.${c.label}`, values), href: c.href && fillPath(c.href, params) })
    }
  }
  const crumbs = trail.map((c, i) => (i === trail.length - 1 ? { label: c.label } : c))

  const actions = route.actions && {
    export: route.actions.export && withExportIcon(resolve(route.actions.export, params)),
    secondary: resolve(route.actions.secondary, params),
    primary: resolve(route.actions.primary, params),
  }
  return { route, params, module: mod, ns, crumbs, actions, tabLabel: t(`${ns}.title`) }
}

function useTabs({ tabsDef, ns, path, params, param }) {
  const t = useTranslations(ns)
  const user = useCurrentUser()
  const counts = useStore(tabCounts, shallowEqual)
  return tabsFor({ tabs: tabsDef }, user).map((tab, i) => ({
    value: tab.value,
    label: t(tab.label),
    href: tabHref(fillPath(path, params), tab.value, i === 0, param),
    count: tab.count && counts[tab.count] > 0 ? counts[tab.count] : undefined,
  }))
}

/** The active `?tab=` (an unknown or hidden value falls back to the first visible tab). */
export function useActiveTab(tabsDef, param = 'tab') {
  const search = useSearchParams()
  const user = useCurrentUser()
  const visible = tabsFor({ tabs: tabsDef }, user)
  const value = search.get(param)
  return visible.some((x) => x.value === value) ? value : visible[0]?.value
}

function QueryTabsRow({ spec, ...rest }) {
  const tabs = useTabs(spec)
  const value = useActiveTab(spec.tabsDef, spec.param)
  return <TabsRow tabs={tabs} value={value} {...rest} />
}

function StaticTabsRow({ spec, ...rest }) {
  const tabs = useTabs(spec)
  return <TabsRow tabs={tabs} value={tabs[0]?.value} {...rest} />
}

/** The page top. primaryOnly: state frames that show only the primary. */
export function RouteTop({ crumbLabel, primaryOnly = false }) {
  const top = useRouteTop({ crumbLabel })
  if (!top) return null
  const { route, params, ns, crumbs, tabLabel } = top
  let actions = top.actions
  if (primaryOnly && actions) actions = { primary: actions.primary }
  if (route.module === 'dashboard') return <PageCrumbs items={crumbs} />
  const spec = { tabsDef: route.tabs, ns, path: route.path, params, param: route.tabParam ?? 'tab' }
  return (
    <>
      <PageCrumbs items={crumbs} />
      {route.tabs ? (
        <React.Suspense fallback={<StaticTabsRow spec={spec} label={tabLabel} actions={actions} />}>
          <QueryTabsRow spec={spec} label={tabLabel} actions={actions} />
        </React.Suspense>
      ) : (
        <TabsRow actions={actions} />
      )}
    </>
  )
}
