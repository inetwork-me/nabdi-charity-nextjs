// Every-flow tours (V1.1): settings, ids 800–899. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-settings.json. Inventory: docs/tours-inventory/settings.md. Walker: tests/walker/samples/settings.mjs.
// Everyone opens every section (flow null read walks). Editing the charity's info / documents / bank needs `editCharity`
// (flow charityProfile = the admin); the case policy `casePolicy` (flow bankPolicy: the admin edits, finance reads);
// notification preferences are each user's own (flow notificationPrefs = everyone).

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {}

const S = (key, advanceOn, rest = {}) => ({ key, advanceOn, ...rest })

export const TOURS = [
  {
    id: 800,
    key: 'settings-sections',
    module: 'settings',
    flow: null,
    pages: ['/settings/info'],
    // The five sections, one after the other (below 1024 the «القسم» list above the content).
    steps: [
      S('nav', 'manual', { route: '/settings/info', target: 'settings-nav' }),
      S('documents', 'route', { target: 'settings-nav', path: '/settings/documents' }),
      S('bank', 'route', { target: 'settings-nav', path: '/settings/bank' }),
      S('policy', 'route', { target: 'settings-nav', path: '/settings/policy' }),
      S('notifications', 'route', { target: 'settings-nav', path: '/settings/notifications' }),
    ],
  },
  {
    id: 801,
    key: 'settings-address',
    module: 'settings',
    flow: 'charityProfile',
    ability: 'editCharity',
    pages: ['/settings/info'],
    // Change the city and the district, save.
    steps: [
      S('city', 'input', { route: '/settings/info', target: 'field-city' }),
      S('district', 'input', { target: 'field-district' }),
      S('save', 'click', { target: 'settings-save' }),
    ],
  },
  {
    id: 802,
    key: 'settings-discard',
    module: 'settings',
    flow: 'charityProfile',
    ability: 'editCharity',
    pages: ['/settings/info'],
    // Typed something by mistake: «إلغاء» puts back what was saved.
    steps: [
      S('website', 'input', { route: '/settings/info', target: 'field-website' }),
      S('cancel', 'click', { target: 'settings-cancel' }),
      S('back', 'manual', { target: 'field-website' }),
    ],
  },
  {
    id: 803,
    key: 'settings-logo',
    module: 'settings',
    flow: 'charityProfile',
    ability: 'editCharity',
    pages: ['/settings/info'],
    // «غيّر الشعار»: a PNG up to 2 MB, «ارفع الشعار».
    steps: [
      S('open', 'click', { route: '/settings/info', target: 'settings-logo' }),
      S('file', 'manual', { target: '[role=dialog] [data-slot="dropzone"]' }),
      S('upload', 'gone', { target: 'dialog-confirm' }),
    ],
  },
  {
    id: 804,
    key: 'settings-documents',
    module: 'settings',
    flow: null,
    pages: ['/settings/documents'],
    // The accreditation documents, read: their state, «شوف» (a PDF copy), the accreditation status.
    steps: [
      S('list', 'manual', { route: '/settings/documents', target: 'docs-list' }),
      S('view', 'click', { target: 'settings-doc-view' }),
      S('status', 'manual', { target: 'docs-accreditation' }),
    ],
  },
  {
    id: 805,
    key: 'settings-bank-read',
    module: 'settings',
    flow: null,
    pages: ['/settings/bank'],
    // Read only: the verified account, how the charity pays Nabdi, the code that guards a change.
    steps: [
      S('account', 'manual', { route: '/settings/bank', target: 'bank-account' }),
      S('how', 'manual', { target: 'bank-how' }),
      S('change', 'manual', { target: 'bank-change' }),
    ],
  },
  {
    id: 806,
    key: 'settings-policy-offers',
    module: 'settings',
    flow: 'bankPolicy',
    ability: 'casePolicy',
    read: ['finance'],
    pages: ['/settings/policy'],
    // How long cases take offers and Nabdi's neutral summary; finance reads them.
    steps: [
      S('window', 'input', { route: '/settings/policy', target: 'field-window', needs: 'full' }),
      S('summary', 'click', { target: 'policy-summary', needs: 'full' }),
      S('save', 'click', { target: 'settings-save', needs: 'full' }),
      S('read', 'manual', { route: '/settings/policy', target: 'field-window', needs: '!casePolicy' }),
      S('readSummary', 'manual', { target: 'policy-summary', needs: '!casePolicy' }),
    ],
  },
  {
    id: 807,
    key: 'settings-policy-hold',
    module: 'settings',
    flow: 'bankPolicy',
    ability: 'casePolicy',
    read: ['finance'],
    pages: ['/settings/policy'],
    // Hold each case's money in Nabdi by default; the extras cap and the anonymisation that Nabdi fixes.
    steps: [
      S('hold', 'click', { route: '/settings/policy', target: 'policy-hold', needs: 'full' }),
      S('save', 'click', { target: 'settings-save', needs: 'full' }),
      S('read', 'manual', { route: '/settings/policy', target: 'policy-hold', needs: '!casePolicy' }),
      S('extras', 'manual', { target: 'policy-extras' }),
    ],
  },
  {
    id: 808,
    key: 'settings-policy-committee',
    module: 'settings',
    flow: 'bankPolicy',
    ability: null,
    pages: ['/settings/policy'],
    // The committee rule lives on Team › Committee: «عدّلها من اللجنة».
    steps: [
      S('open', 'route', { route: '/settings/policy', target: 'policy-committee', path: '/team?tab=committee' }),
      S('rule', 'manual', { target: 'committee-rule' }),
    ],
  },
  {
    id: 809,
    key: 'settings-quiet-hours',
    module: 'settings',
    flow: 'notificationPrefs',
    ability: 'ownNotificationPrefs',
    pages: ['/settings/notifications'],
    // No SMS at night: pick the quiet hours, save.
    steps: [
      S('quiet', 'input', { route: '/settings/notifications', target: 'field-quiet' }),
      S('save', 'click', { target: 'settings-save' }),
    ],
  },
  {
    id: 810,
    key: 'settings-prefs-cancel',
    module: 'settings',
    flow: 'notificationPrefs',
    ability: 'ownNotificationPrefs',
    pages: ['/settings/notifications'],
    // Switched one off by mistake: «إلغاء» puts every switch back.
    steps: [
      S('toggle', 'click', { route: '/settings/notifications', target: 'prefs-toggle' }),
      S('cancel', 'click', { target: 'settings-cancel' }),
    ],
  },
]
