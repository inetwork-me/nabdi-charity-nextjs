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
import { NavActive, PageCrumbs } from '@/components/portal/app-shell/page-crumbs'
import { GreetingRow, TabsRow } from '@/components/portal/page-top'
import { useCurrentUser } from '@/lib/domain/session'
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
        // Wave 1: the dialogs / flows behind these buttons arrive with their module wave. Wave 8: every drawn action has
        // its target, so a spec reaching this fallback is a wiring gap → warn in dev (the toast stays for users).
        onClick: href
          ? undefined
          : () => {
              if (process.env.NODE_ENV !== 'production') console.warn(`[route-top] action "${ns}.${spec.label}" has no href or handler → coming-soon toast`)
              notify.info(t('common.comingSoon'))
            },
        disabledReason: ok ? undefined : t('common.errors.forbidden'),
      }
    },
    [t, ns, user],
  )
}

/** Everything the current route's top needs. crumbLabels = { <param>: record name } for { param } crumbs. */
export function useRouteTop({ crumbLabels = {}, crumbModule } = {}) {
  const pathname = usePathname()
  const t = useTranslations()
  const m = matchRoute(pathname)
  const resolve = useResolveAction(m ? MODULES[m.route.module].ns : 'common')
  if (!m) return null
  const { route, params } = m
  const mod = MODULES[route.module]
  const ns = mod.ns

  const trail = [{ label: t('common.home'), href: '/' }]
  // crumbModule: the module trail a view sits under when it isn't its route's (case Offers tab opened → Pending offers).
  const crumbMod = crumbModule ? MODULES[crumbModule] : null
  if (crumbMod) trail.push({ label: t(`${crumbMod.ns}.title`), href: crumbMod.href })
  else if (route.module !== 'dashboard') trail.push({ label: t(`${ns}.title`), href: route.moduleHref ?? mod.href })
  for (const c of route.crumbs ?? []) {
    if (c.param) trail.push({ label: crumbLabels[c.param] ?? params[c.param], href: c.href && fillPath(c.href, params) })
    else {
      const values = Object.fromEntries((c.values ?? []).map((k) => [k, params[k]]))
      const key = c.label.replace(/:(\w+)/g, (_, k) => params[k] ?? '')
      trail.push({ label: t(`${ns}.${key}`, values), href: c.href && fillPath(c.href, params) })
    }
  }
  // Figma draws the full trail at 768 too (2009:9254, 2007:3503, 2016:2951, 2016:5499): every crumb is `keep`.
  const crumbs = trail.map((c, i) => (i === trail.length - 1 ? { label: c.label } : { ...c, keep: true }))

  const actions = route.actions && {
    export: route.actions.export && withExportIcon(resolve(route.actions.export, params)),
    secondary: resolve(route.actions.secondary, params),
    primary: resolve(route.actions.primary, params),
    moreOnly: route.actions.moreOnly,
  }
  return { route, params, module: mod, ns, crumbs, actions, tabLabel: t(`${ns}.title`) }
}

function useTabs({ tabsDef, ns, path, params, param }) {
  const t = useTranslations(ns)
  const user = useCurrentUser()
  return tabsFor({ tabs: tabsDef }, user).map((tab, i) => ({
    value: tab.value,
    label: t(tab.label),
    href: tabHref(fillPath(path, params), tab.value, i === 0, param),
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

/**
 * Merge a page's handlers into the routes.js actions. overrides = { export | secondary | primary: { onClick } | { href }
 * | { hidden: true } | { disabled, disabledReason } | { label, icon } }. A role-blocked action (disabledReason) stays
 * blocked with its reason, but still takes the override's label and icon (an invited user's «ألغِ الدعوة» shows as
 * itself, disabled, for a finance user).
 */
export function applyActionOverrides(actions, overrides) {
  if (!actions || !overrides) return actions
  const out = { ...actions }
  for (const key of ['export', 'secondary', 'primary']) {
    const o = overrides[key]
    if (!o || !out[key]) continue
    if (o.hidden) {
      out[key] = undefined
      continue
    }
    const blocked = Boolean(out[key].disabledReason)
    out[key] = blocked
      ? { ...out[key], ...(o.label != null ? { label: o.label } : {}), ...(o.icon != null ? { icon: o.icon } : {}) }
      : { ...out[key], ...o, onClick: o.href ? undefined : (o.onClick ?? out[key].onClick), href: o.href ?? (o.onClick ? undefined : out[key].href) }
  }
  return out
}

/**
 * The page top. noActions: states that drop the page action (Payments / Notifications Empty, Dashboard Loading).
 * actionOverrides: see applyActionOverrides (module pages wire their dialogs here).
 */
export function RouteTop({ crumbLabels, noActions = false, greeting, actionOverrides, actionSpecs, crumbModule }) {
  const top = useRouteTop({ crumbLabels, crumbModule })
  const resolveSpec = useResolveAction(actionSpecs?.ns ?? top?.ns ?? 'common')
  if (!top) return null
  const { route, params, ns, crumbs, tabLabel } = top
  // actionSpecs ({ ns?, export?, secondary?, primary?, moreOnly? }, same shape as routes.js actions) replaces the
  // route's action set for this view, e.g. the case page's opened Offers tab (Compare · Send · None suit us).
  const base = actionSpecs
    ? {
        export: actionSpecs.export && withExportIcon(resolveSpec(actionSpecs.export, params)),
        secondary: resolveSpec(actionSpecs.secondary, params),
        primary: resolveSpec(actionSpecs.primary, params),
        moreOnly: actionSpecs.moreOnly,
      }
    : top.actions
  const actions = noActions ? undefined : applyActionOverrides(base, actionOverrides)
  const navActive = crumbModule ? <NavActive href={MODULES[crumbModule].href} /> : null
  if (route.module === 'dashboard') {
    return (
      <>
        <PageCrumbs items={crumbs} />
        {greeting && <GreetingRow title={greeting.title} caption={greeting.caption} actions={actions} />}
      </>
    )
  }
  const spec = { tabsDef: route.tabs, ns, path: route.path, params, param: route.tabParam ?? 'tab' }
  return (
    <>
      <PageCrumbs items={crumbs} />
      {navActive}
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
