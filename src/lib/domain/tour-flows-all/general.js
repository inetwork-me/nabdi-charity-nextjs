// Every-flow tours (V1.1): general, ids 900–999. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-general.json. Inventory: docs/tours-inventory/general.md. Walker: tests/walker/samples/general.mjs.
// Dashboard and Notifications have no tour module of their own: module 'shell' (pages set, not app-wide). Dashboard
// tours name the flow of the card they open. Help tours: module 'help'. App-wide tours: `shell: true`, module 'shell',
// listed under «جولات عامة» on every page. No tour presses «سجّلي خروجك» (it ends the session): it is explained.

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {}

const S = (key, advanceOn, rest = {}) => ({ key, advanceOn, ...rest })

// Shell: the sidebar's collapse, and the expand on the rail a collapse left behind (below 1024 the rail is always
// there, `lg:hidden` off, and its button opens the menu over the page instead).
const COLLAPSE = '[data-shell-nav] [data-slot="portal-sidebar"] [data-shell-toggle]'
const EXPAND = '[data-shell-nav] [data-slot="portal-rail"]:not(.lg\\:hidden) [data-shell-toggle]'
const LANGUAGE = '[data-slot="language-switch"]'
const COMMAND = '[cmdk-input]'
const COMMAND_ITEM = '[cmdk-item]'
const NOTE_LINK = '[data-note-id] a'

export const TOURS = [
  // ── Dashboard «الرئيسية» ──────────────────────────────────────────────────────────────────────────────────────────
  {
    id: 900,
    key: 'dashboard-stats',
    module: 'shell',
    flow: null,
    pages: ['/'],
    // The greeting, the four numbers; a number opens its list (cases receiving offers → Offers › Waiting).
    steps: [
      S('greeting', 'manual', { route: '/', target: '[data-slot="greeting-row"]' }),
      S('stats', 'manual', { target: 'dash-stats' }),
      S('open', 'route', { target: 'dash-stat-receiving', path: '/offers?tab=waiting' }),
    ],
  },
  {
    id: 901,
    key: 'dashboard-publish',
    module: 'shell',
    flow: 'publishCase',
    ability: 'publishCase',
    pages: ['/'],
    // «انشر حالة» on the greeting row opens the case form (the form itself: publish-case).
    steps: [
      S('publish', 'route', { route: '/', target: 'greeting-primary', path: '/cases/new' }),
      S('form', 'manual', { target: 'field-beneficiaryId' }),
    ],
  },
  {
    id: 902,
    key: 'dashboard-add-beneficiary',
    module: 'shell',
    flow: 'addBeneficiary',
    ability: 'editBeneficiaries',
    pages: ['/'],
    // «أضف مستفيد» on the greeting row (below 1024 inside ⋯) opens the beneficiary form.
    steps: [
      S('add', 'route', { route: '/', target: 'greeting-secondary', path: '/beneficiaries/new' }),
      S('form', 'manual', { target: 'field-fullName' }),
    ],
  },
  {
    id: 903,
    key: 'dashboard-todo',
    module: 'shell',
    flow: null,
    pages: ['/'],
    // «يحتاج قراركم»: what waits for a decision; a row opens its case (an invoice to review → the Payment tab).
    steps: [
      S('card', 'manual', { route: '/', target: 'dash-todo' }),
      S('open', 'route', { target: '[data-todo="review"] a[href*="/cases/"]', path: '/cases/*' }),
      S('payment', 'manual', { target: 'tab-payment', optional: true }),
    ],
  },
  {
    id: 904,
    key: 'dashboard-renew',
    module: 'shell',
    flow: 'charityProfile',
    ability: 'editCharity',
    pages: ['/'],
    // A document about to expire: its «يحتاج قراركم» row opens Settings › Documents with the renewal ready.
    steps: [
      S('row', 'route', { route: '/', target: '[data-todo="renew"] a', path: '/settings/documents' }),
      S('dialog', 'manual', { target: 'renew-expires' }),
      S('later', 'gone', { target: 'dialog-cancel' }),
    ],
  },
  {
    id: 905,
    key: 'dashboard-appointments',
    module: 'shell',
    flow: 'followExecution',
    ability: 'followExecution',
    pages: ['/'],
    // «المواعيد الجاية»: the next treatments; a row opens the case's Payment tab.
    steps: [
      S('card', 'manual', { route: '/', target: 'dash-appointments' }),
      S('open', 'route', { target: '[data-tour="dash-appointments"] [data-appointment] a', path: '/cases/*' }),
    ],
  },
  {
    id: 906,
    key: 'dashboard-open-cases',
    module: 'shell',
    flow: null,
    pages: ['/'],
    // «حالاتكم المفتوحة»: where each case stands; «كل الحالات» opens My cases.
    steps: [
      S('card', 'manual', { route: '/', target: 'dash-open-cases' }),
      S('all', 'route', { target: 'dash-open-all', path: '/cases' }),
    ],
  },
  {
    id: 907,
    key: 'dashboard-spend',
    module: 'shell',
    flow: 'reports',
    ability: 'reports',
    pages: ['/'],
    // «الصرف في 1448»: the year's spend by month; «افتح التقارير».
    steps: [
      S('card', 'manual', { route: '/', target: 'dash-spend' }),
      S('open', 'route', { target: 'dash-spend-open', path: '/reports' }),
    ],
  },

  // ── Notifications «الإشعارات» ─────────────────────────────────────────────────────────────────────────────────────
  {
    id: 910,
    key: 'notifications-tabs',
    module: 'shell',
    flow: null,
    pages: ['/notifications'],
    // «يحتاج إجراء» · «غير مقروءة» · «الكل».
    steps: [
      S('action', 'route', { route: '/notifications', target: 'tab-action', path: '/notifications?tab=action' }),
      S('unread', 'route', { target: 'tab-unread', path: '/notifications?tab=unread' }),
      S('all', 'route', { target: 'tab-all', path: '/notifications?tab=all' }),
    ],
  },
  {
    id: 911,
    key: 'notifications-open',
    module: 'shell',
    flow: null,
    pages: ['/notifications'],
    // A notification opens what it is about and turns read.
    steps: [
      S('row', 'manual', { route: '/notifications', target: '[data-note-id]' }),
      S('open', 'click', { target: NOTE_LINK }),
    ],
  },
  {
    id: 912,
    key: 'notifications-mark-read',
    module: 'shell',
    flow: null,
    pages: ['/notifications'],
    // «علّم الكل كمقروء» (shown while something is unread).
    steps: [
      S('unread', 'route', { route: '/notifications', target: 'tab-unread', path: '/notifications?tab=unread' }),
      S('mark', 'click', { target: 'page-primary', optional: true }),
      S('empty', 'manual', { target: '[data-testid="notifications-empty"]', optional: true }),
    ],
  },
  {
    id: 913,
    key: 'notifications-action',
    module: 'shell',
    flow: 'approveExtra',
    ability: 'approveInvoices',
    pages: ['/notifications'],
    // A row's own button («راجع الفاتورة») goes straight to the task.
    steps: [
      S('tab', 'route', { route: '/notifications', target: 'tab-action', path: '/notifications?tab=action' }),
      S('review', 'route', { target: 'a[data-note-action="review"]', path: '/cases/*' }),
    ],
  },
  {
    id: 914,
    key: 'notifications-prefs',
    module: 'shell',
    flow: 'notificationPrefs',
    ability: 'ownNotificationPrefs',
    pages: ['/notifications'],
    // «تفضيلات التنبيهات» summary, «عدّل التفضيلات».
    steps: [
      S('card', 'manual', { route: '/notifications', target: 'notes-prefs' }),
      S('edit', 'route', { target: 'notes-prefs-edit', path: '/settings/notifications' }),
    ],
  },

  // ── Help «المساعدة» ──────────────────────────────────────────────────────────────────────────────────────────────
  {
    id: 920,
    key: 'help-topic',
    module: 'help',
    flow: 'help',
    ability: 'help',
    pages: ['/help'],
    // A topic card lists its articles; «ارجع للأكثر قراءة».
    steps: [
      S('topic', 'click', { route: '/help', target: '[data-tour="help-topics"] button' }),
      S('list', 'manual', { target: 'help-articles' }),
      S('back', 'click', { target: 'help-back' }),
    ],
  },
  {
    id: 921,
    key: 'help-no-results',
    module: 'help',
    flow: 'help',
    ability: 'help',
    pages: ['/help'],
    // No article for the words: the empty list's «تواصلوا معنا» opens the message form (closed again here).
    steps: [
      S('search', 'input', { route: '/help', target: '[data-tour="help-search"] input' }),
      S('empty', 'manual', { target: 'help-articles' }),
      S('contact', 'click', { target: 'help-empty-contact' }),
      S('close', 'gone', { target: 'dialog-cancel' }),
    ],
  },
  {
    id: 922,
    key: 'help-contact-case',
    module: 'help',
    flow: 'help',
    ability: 'help',
    pages: ['/help'],
    // «أرسلوا رسالة» on the support card, about one case: topic, case, message, send (a ticket number comes back).
    steps: [
      S('support', 'manual', { route: '/help', target: 'help-support-send' }),
      S('open', 'click', { target: 'help-support-send' }),
      S('topic', 'input', { target: 'contact-topic' }),
      S('case', 'input', { target: 'contact-case' }),
      S('message', 'input', { target: 'contact-message' }),
      S('send', 'gone', { target: 'dialog-confirm' }),
    ],
  },
  {
    id: 923,
    key: 'help-tours',
    module: 'help',
    flow: 'help',
    ability: 'help',
    pages: ['/help'],
    // The tours card: the suggested four, «كل الجولات» and «جولة سريعة» explained (opening one starts that tour).
    steps: [
      S('card', 'manual', { route: '/help', target: 'help-tours' }),
      S('all', 'manual', { target: 'help-all-tours' }),
      S('quick', 'manual', { target: 'page-secondary' }),
    ],
  },

  // ── App-wide «جولات عامة» ─────────────────────────────────────────────────────────────────────────────────────────
  {
    id: 950,
    key: 'shell-nav',
    module: 'shell',
    flow: null,
    shell: true,
    pages: ['/'],
    // The menu: its three groups, go to a page; on wide screens fold it to icons and open it again.
    steps: [
      S('nav', 'manual', { target: 'nav' }),
      S('cases', 'route', { target: 'nav-cases', path: '/cases' }),
      S('collapse', 'click', { target: COLLAPSE, optional: true }),
      S('expand', 'click', { target: EXPAND, optional: true }),
      S('home', 'route', { target: 'nav-dashboard', path: '/' }),
    ],
  },
  {
    id: 951,
    key: 'shell-search',
    module: 'shell',
    flow: null,
    shell: true,
    pages: ['/'],
    // Header search: a case number, a beneficiary, a member or a page; pick a result.
    steps: [
      S('search', 'open', { target: 'header-search', selector: COMMAND }),
      S('pick', 'click', { target: COMMAND_ITEM }),
    ],
  },
  {
    id: 952,
    key: 'shell-language',
    module: 'shell',
    flow: null,
    shell: true,
    pages: ['/'],
    // English ⇄ العربية: the same page in the other language; and back.
    steps: [
      S('switch', 'click', { target: LANGUAGE }),
      S('same', 'manual', { target: 'nav' }),
      S('back', 'click', { target: LANGUAGE }),
    ],
  },
  {
    id: 953,
    key: 'shell-account',
    module: 'shell',
    flow: null,
    shell: true,
    pages: ['/'],
    // The account menu (menu items are click steps: the card is a pill while the menu is open): «ملفي الشخصي», «بيانات الجمعية»; «جولة سريعة» and «سجّلي خروجك» explained (never pressed).
    steps: [
      S('open', 'click', { target: 'user-menu' }),
      S('profile', 'click', { target: 'user-menu-profile' }),
      S('page', 'manual', { route: '/team/users/U-01', target: 'user-head' }),
      S('again', 'click', { target: 'user-menu' }),
      S('settings', 'click', { target: 'user-menu-settings' }),
      S('info', 'manual', { route: '/settings/info', target: 'settings-nav' }),
      S('quick', 'manual', { target: 'user-menu' }),
      S('logout', 'manual', { target: 'user-menu' }),
    ],
  },
  {
    id: 954,
    key: 'shell-bell',
    module: 'shell',
    flow: null,
    shell: true,
    pages: ['/'],
    // The bell (a dot = something new) opens Notifications.
    steps: [
      S('bell', 'route', { target: 'notifications-bell', path: '/notifications' }),
      S('list', 'manual', { target: '[data-note-id]' }),
    ],
  },
]
