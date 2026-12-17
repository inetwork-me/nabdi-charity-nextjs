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
    error: true,
    skeleton: 'table7',
  },
  offers: { ns: 'offers', href: '/offers', icon: 'ticket-discount', empty: { icon: 'ticket-discount', href: '/cases' }, error: true, skeleton: 'cards' },
  beneficiaries: {
    ns: 'beneficiaries',
    href: '/beneficiaries',
    icon: 'profile-2-user',
    empty: { icon: 'profile-2-user', href: '/beneficiaries/new', ability: 'editBeneficiaries' },
    skeleton: 'table7',
  },
  // Figma 2012:5564: no Empty action (and the page action is hidden in that state).
  payments: { ns: 'payments', href: '/payments', icon: 'wallet-money', empty: { icon: 'empty-wallet', noAction: true }, skeleton: 'finance' },
  reports: { ns: 'reports', href: '/reports', icon: 'graph', empty: { icon: 'graph' }, skeleton: 'dashboard' },
  team: { ns: 'team', href: '/team', icon: 'security-user', skeleton: 'table7' },
  notifications: { ns: 'notifications', href: '/notifications', icon: 'notification', empty: { icon: 'notification', noAction: true }, skeleton: 'rows' },
  settings: { ns: 'settings', href: '/settings', icon: 'setting-2', skeleton: 'settings' },
  help: { ns: 'help', href: '/help', icon: 'message-question', skeleton: 'cards' },
}

/* ---------- tab sets (docs/WAVE1_PAGETOP_MAP.md; Figma draws no count badges on tabs) ---------- */
const CASES_TABS = [
  { value: 'active', label: 'tabs.active' },
  { value: 'in-progress', label: 'tabs.inProgress' },
  { value: 'completed', label: 'tabs.completed' },
  { value: 'drafts', label: 'tabs.drafts' },
]
export const CASE_TABS = [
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
// Not in brief §5c: `?tab=all|action|unread` (map oddity 14).
const NOTE_TABS = [
  { value: 'all', label: 'tabs.all' },
  { value: 'action', label: 'tabs.action' },
  { value: 'unread', label: 'tabs.unread' },
]
const REPORT_PERIODS = [
  { value: '1448', label: 'periods.y1448' },
  { value: '1447', label: 'periods.y1447' },
  { value: 'custom', label: 'periods.custom' },
]

/* ---------- actions (visual L→R: export-type Outline sm · secondary Outline · primary) ---------- */
const A = {
  publish: { label: 'actions.publish', icon: 'add', href: '/cases/new', ability: 'publishCase' },
  addBeneficiary: { label: 'actions.add', icon: 'add', href: '/beneficiaries/new', ability: 'editBeneficiaries' },
  sendToCommittee: { label: 'actions.sendToCommittee', icon: 'profile-2-user', ability: 'sendToCommittee' },
  noneSuit: { label: 'actions.noneSuit', icon: 'close-circle', ability: 'chooseProvider' },
}

/** Action specs for views whose actions depend on state (use with <RouteTop actionSpecs>). ns = 'offers'. */
export const OFFER_ACTIONS = {
  compare: { label: 'actions.compare', icon: 'arrow-swap-horizontal', href: '/cases/:id/compare', ability: 'viewOffers' },
  sendToCommittee: A.sendToCommittee,
  noneSuit: A.noneSuit,
  choose: { label: 'actions.choose', icon: 'tick-circle', ability: 'chooseProvider' },
  vote: { label: 'actions.vote', icon: 'tick-square', ability: 'vote' },
}

/**
 * Payment & execution tab actions (Wave 5, B 2004:4; WAVE5_PAYMENTS_MAP §2). Labels in cases.paymentTop.* (ns 'cases').
 * Per status: awaitingDeposit = message · release; booked = message (primary); invoice = downloadInvoice · dispute ·
 * approve; dispute = downloadInvoice · reply; completed = caseReport (primary).
 */
export const PAYMENT_ACTIONS = {
  message: { label: 'paymentTop.message', icon: 'message', ability: 'messageProvider' },
  release: { label: 'paymentTop.release', icon: 'wallet-money', ability: 'releasePayments' },
  downloadInvoice: { label: 'paymentTop.downloadInvoice', icon: 'document-download', ability: 'followExecution' },
  dispute: { label: 'paymentTop.dispute', icon: 'warning-2', ability: 'openDispute' },
  approve: { label: 'paymentTop.approve', icon: 'tick-circle', ability: 'approveInvoices' },
  reply: { label: 'paymentTop.reply', icon: 'message', ability: 'replyDispute' },
  caseReport: { label: 'paymentTop.caseReport', icon: 'document-download', ability: 'followExecution' },
}

export const ROUTES = [
  // Dashboard (A 28:5616): greeting row instead of tabs; crumb «الرئيسية» only.
  {
    path: '/',
    module: 'dashboard',
    actions: {
      secondary: { label: 'actions.addBeneficiary', icon: 'user-add', href: '/beneficiaries/new', ability: 'editBeneficiaries' },
      primary: { label: 'actions.publish', icon: 'add', href: '/cases/new', ability: 'publishCase' },
    },
  },

  // Cases (B 2004:2)
  { path: '/cases', module: 'cases', tabs: CASES_TABS, actions: { export: { label: 'actions.export' }, primary: A.publish } },
  { path: '/cases/new', module: 'cases', crumbs: [{ label: 'crumbs.new' }] },
  // Case detail (CH-0318 2009:8287). The Offers / Payment tabs swap these per case state (Waves 4–5).
  {
    path: '/cases/:id',
    module: 'cases',
    tabs: CASE_TABS,
    crumbs: [{ param: 'id' }],
    actions: {
      export: { label: 'actions.cancel', icon: 'close-circle', ability: 'publishCase' },
      secondary: { label: 'actions.extend', icon: 'calendar-tick', ability: 'publishCase' },
      primary: { label: 'actions.edit', icon: 'edit-2', ability: 'publishCase' },
    },
  },

  // Pending offers (B 2004:3). Compare / offer / committee sit under «عروض بانتظار القرار» in Figma.
  { path: '/offers', module: 'offers', tabs: OFFERS_TABS },
  {
    path: '/cases/:id/compare',
    module: 'offers',
    crumbs: [{ param: 'id' }, { label: 'crumbs.compare' }],
    // No primary; at 768 Figma (2016:2951) shows only the ⋯ menu.
    actions: { export: A.noneSuit, secondary: A.sendToCommittee, moreOnly: true },
  },
  {
    path: '/cases/:id/offers/:offerId',
    module: 'offers',
    crumbs: [{ param: 'id' }, { param: 'offerId' }],
    actions: {
      export: { label: 'actions.compare', icon: 'arrow-swap-horizontal', href: '/cases/:id/compare' },
      secondary: A.sendToCommittee,
      primary: { label: 'actions.choose', icon: 'tick-circle', ability: 'chooseProvider' },
    },
  },
  {
    path: '/cases/:id/committee',
    module: 'offers',
    crumbs: [{ label: 'crumbs.committee', values: ['id'] }],
    actions: { primary: { label: 'actions.vote', icon: 'tick-square', ability: 'vote' } },
  },

  // Beneficiaries (C 2004:2)
  { path: '/beneficiaries', module: 'beneficiaries', tabs: BEN_TABS, actions: { export: { label: 'actions.export', ability: 'exportBeneficiaries' }, primary: A.addBeneficiary } },
  { path: '/beneficiaries/new', module: 'beneficiaries', crumbs: [{ label: 'crumbs.new' }] },
  { path: '/beneficiaries/:id/edit', module: 'beneficiaries', crumbs: [{ param: 'id', href: '/beneficiaries/:id' }, { label: 'crumbs.edit' }] },
  {
    path: '/beneficiaries/:id',
    module: 'beneficiaries',
    tabs: BEN_DETAIL_TABS,
    crumbs: [{ param: 'id' }],
    actions: {
      export: { label: 'actions.archive', icon: 'archive-tick', ability: 'editBeneficiaries' },
      secondary: { label: 'actions.edit', icon: 'edit-2', href: '/beneficiaries/:id/edit', ability: 'editBeneficiaries' },
      primary: { label: 'actions.send', icon: 'send-2', ability: 'sendToBeneficiary' },
    },
  },

  // Payments & bills (C 2004:3)
  { path: '/payments', module: 'payments', tabs: PAY_TABS, actions: { primary: { label: 'actions.exportStatement', icon: 'export', ability: 'exportPayments' } } },
  {
    path: '/payments/invoices/:id',
    module: 'payments',
    moduleHref: '/payments?tab=invoices',
    crumbs: [{ param: 'id' }],
    actions: {
      export: { label: 'actions.print', icon: 'printer' },
      secondary: { label: 'actions.sendToFinance', icon: 'send-2', ability: 'sendToFinance' },
      primary: { label: 'actions.download', icon: 'document-download' },
    },
  },

  // Reports (C 2004:4)
  { path: '/reports', module: 'reports', tabs: REPORT_PERIODS, tabParam: 'period', actions: { primary: { label: 'actions.export', icon: 'export', ability: 'reports' } } },

  // Team & roles, Settings, Notifications, Help (C 2004:5)
  { path: '/team', module: 'team', tabs: TEAM_TABS, actions: { primary: { label: 'actions.invite', icon: 'user-add', ability: 'manageTeam' } } },
  {
    path: '/team/users/:id',
    module: 'team',
    crumbs: [{ param: 'id' }],
    actions: {
      secondary: { label: 'actions.pause', icon: 'minus-cirlce', ability: 'manageTeam' },
      primary: { label: 'actions.changeRole', icon: 'profile-tick', ability: 'manageTeam' },
    },
  },
  { path: '/settings', module: 'settings' },
  { path: '/settings/:section', module: 'settings', crumbs: [{ label: 'sections.:section' }] },
  { path: '/notifications', module: 'notifications', tabs: NOTE_TABS, actions: { primary: { label: 'actions.markAllRead', icon: 'tick-square' } } },
  // Wave 8: «جولة سريعة» starts the user's first suggested tour not done yet (help-page.jsx onClick, D2).
  { path: '/help', module: 'help', actions: { secondary: { label: 'actions.quickTour', icon: 'video' }, primary: { label: 'actions.contact', icon: 'headphone' } } },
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
