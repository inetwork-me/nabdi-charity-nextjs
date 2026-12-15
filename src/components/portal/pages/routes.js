// Page tops for every portal route (brief §5b/§5c, docs/WAVE1_PAGETOP_MAP.md; copy word for word from Figma lives in
// messages/<locale>/<ns>.json). One table drives the page and its Loading / Error / Empty states, so the crumbs,
// tabs row and page actions stay visible in every state.
//
// Route  = { path, module, tabs?, tabParam?, crumbs?, actions? }   path segments starting with ':' are params.
//   tabs   = [{ value, label: '<key in ns>', ability?, count? }] — `?tab=<value>` (the first tab = no query).
//   crumbs = the trail AFTER Home › Module: { label: '<key in ns>', values?, href? } or { param: 'id', href? } (the URL
//            value, replaced by the page's `crumbLabel` when it knows the record name). The last crumb is the page title.
// Action = { label: '<key in ns>', icon?, compactIcon?, href?, ability? } — ability = roles.js; no href → «coming in a
//          later wave» toast.
// Detail ids: the page reads them from the pathname (matchRoute), never from the static params, so the 404 id
// fallback (`_` placeholder pages, src/lib/id-fallback.js) works for records created in the browser.

export const MODULES = {
  dashboard: { ns: 'dashboard', href: '/', icon: 'category', skeleton: 'dashboard' },
  cases: {
    ns: 'cases',
    href: '/cases',
    icon: 'clipboard-text',
    empty: { icon: 'clipboard-text', href: '/cases/new', ability: 'publishCase' },
    skeleton: 'table7',
  },
  offers: { ns: 'offers', href: '/offers', icon: 'ticket-discount', empty: { icon: 'ticket-discount', href: '/cases' }, skeleton: 'cards' },
  beneficiaries: {
    ns: 'beneficiaries',
    href: '/beneficiaries',
    icon: 'profile-2-user',
    empty: { icon: 'profile-2-user', href: '/beneficiaries/new', ability: 'editBeneficiaries' },
    skeleton: 'table7',
  },
  payments: { ns: 'payments', href: '/payments', icon: 'wallet-money', empty: { icon: 'wallet-money', href: '/cases' }, skeleton: 'finance' },
  reports: { ns: 'reports', href: '/reports', icon: 'graph', empty: { icon: 'graph', href: '/reports' }, skeleton: 'dashboard' },
  team: { ns: 'team', href: '/team', icon: 'security-user', skeleton: 'table7' },
  notifications: { ns: 'notifications', href: '/notifications', icon: 'notification', empty: { icon: 'notification', href: '/settings/notifications' }, skeleton: 'rows' },
  settings: { ns: 'settings', href: '/settings', icon: 'setting-2', skeleton: 'settings' },
  help: { ns: 'help', href: '/help', icon: 'message-question', skeleton: 'cards' },
}

/* ---------- shared tab sets ---------- */
const CASES_TABS = [
  { value: 'active', label: 'tabs.active' },
  { value: 'in-progress', label: 'tabs.inProgress' },
  { value: 'completed', label: 'tabs.completed' },
  { value: 'drafts', label: 'tabs.drafts' },
]
const CASE_TABS = [
  { value: 'summary', label: 'detail.tabs.summary' },
  { value: 'offers', label: 'detail.tabs.offers' },
  { value: 'payment', label: 'detail.tabs.payment' },
  { value: 'documents', label: 'detail.tabs.documents' },
]
const OFFERS_TABS = [
  { value: 'waiting', label: 'tabs.waiting' },
  { value: 'committee', label: 'tabs.committee' },
  { value: 'chosen', label: 'tabs.chosen' },
]
const BEN_TABS = [
  { value: 'all', label: 'tabs.all' },
  { value: 'active', label: 'tabs.active' },
  { value: 'archived', label: 'tabs.archived' },
]
const BEN_DETAIL_TABS = [
  { value: 'details', label: 'detail.tabs.details' },
  { value: 'cases', label: 'detail.tabs.cases' },
  { value: 'documents', label: 'detail.tabs.documents' },
]
const PAY_TABS = [
  { value: 'payments', label: 'tabs.payments' },
  { value: 'held', label: 'tabs.held' },
  { value: 'invoices', label: 'tabs.invoices' },
  { value: 'statements', label: 'tabs.statements' },
]
const TEAM_TABS = [
  { value: 'users', label: 'tabs.users' },
  { value: 'roles', label: 'tabs.roles' },
  { value: 'committee', label: 'tabs.committee' },
]
const NOTE_TABS = [
  { value: 'all', label: 'tabs.all' },
  { value: 'unread', label: 'tabs.unread', count: 'notifications' },
]
const REPORT_PERIODS = [
  { value: '1448', label: 'periods.y1448' },
  { value: '1447', label: 'periods.y1447' },
  { value: 'custom', label: 'periods.custom' },
]

/* ---------- actions ---------- */
const A = {
  publish: { label: 'actions.publish', icon: 'add', href: '/cases/new', ability: 'publishCase' },
  addBeneficiary: { label: 'actions.add', icon: 'add', href: '/beneficiaries/new', ability: 'editBeneficiaries' },
}

export const ROUTES = [
  { path: '/', module: 'dashboard' },

  // Cases (B 2004:2)
  { path: '/cases', module: 'cases', tabs: CASES_TABS, actions: { export: { label: 'actions.export' }, primary: A.publish } },
  { path: '/cases/new', module: 'cases', crumbs: [{ label: 'crumbs.new' }] },
  { path: '/cases/:id/compare', module: 'cases', crumbs: [{ param: 'id', href: '/cases/:id' }, { label: 'crumbs.compare' }] },
  { path: '/cases/:id/committee', module: 'cases', crumbs: [{ param: 'id', href: '/cases/:id' }, { label: 'crumbs.committee' }] },
  { path: '/cases/:id/offers/:offerId', module: 'cases', crumbs: [{ param: 'id', href: '/cases/:id?tab=offers' }, { param: 'offerId' }] },
  { path: '/cases/:id', module: 'cases', tabs: CASE_TABS, crumbs: [{ param: 'id' }] },

  // Offers (B 2004:3)
  { path: '/offers', module: 'offers', tabs: OFFERS_TABS },

  // Beneficiaries (C 2004:2)
  { path: '/beneficiaries', module: 'beneficiaries', tabs: BEN_TABS, actions: { export: { label: 'actions.export' }, primary: A.addBeneficiary } },
  { path: '/beneficiaries/new', module: 'beneficiaries', crumbs: [{ label: 'crumbs.new' }] },
  { path: '/beneficiaries/:id/edit', module: 'beneficiaries', crumbs: [{ param: 'id', href: '/beneficiaries/:id' }, { label: 'crumbs.edit' }] },
  { path: '/beneficiaries/:id', module: 'beneficiaries', tabs: BEN_DETAIL_TABS, crumbs: [{ param: 'id' }] },

  // Payments & bills (C 2004:3)
  { path: '/payments', module: 'payments', tabs: PAY_TABS },
  { path: '/payments/invoices/:id', module: 'payments', crumbs: [{ param: 'id' }] },

  // Reports (C 2004:4)
  { path: '/reports', module: 'reports', tabs: REPORT_PERIODS, tabParam: 'period' },

  // Team & roles, Settings, Notifications, Help (C 2004:5)
  { path: '/team', module: 'team', tabs: TEAM_TABS },
  { path: '/team/users/:id', module: 'team', crumbs: [{ param: 'id' }] },
  { path: '/settings', module: 'settings' },
  { path: '/settings/:section', module: 'settings' },
  { path: '/notifications', module: 'notifications', tabs: NOTE_TABS },
  { path: '/help', module: 'help' },
]

export const SETTINGS_SECTIONS = ['info', 'documents', 'bank', 'policy', 'notifications']

/** pathname (locale stripped) → { route, params } or null. */
export function matchRoute(pathname) {
  const parts = (pathname || '/').split('/').filter(Boolean)
  for (const route of ROUTES) {
    const pat = route.path.split('/').filter(Boolean)
    if (pat.length !== parts.length) continue
    const params = {}
    let ok = true
    for (let i = 0; i < pat.length; i++) {
      if (pat[i].startsWith(':')) params[pat[i].slice(1)] = safeDecode(parts[i])
      else if (pat[i] !== parts[i]) {
        ok = false
        break
      }
    }
    if (ok) return { route, params }
  }
  return null
}

const safeDecode = (s) => {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

/** '/cases/:id' + { id } → '/cases/CH-0318'. */
export function fillPath(path, params = {}) {
  return path.replace(/:(\w+)/g, (_, k) => encodeURIComponent(params[k] ?? ''))
}

/** A tab's link: the first tab = the bare path, the others `?<param>=<value>`. */
export function tabHref(path, value, isFirst, param = 'tab') {
  return isFirst ? path : `${path}?${param}=${encodeURIComponent(value)}`
}
