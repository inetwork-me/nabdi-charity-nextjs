// Every-flow tours (V1.1): beneficiaries, ids 200–299. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-beneficiaries.json. Inventory: docs/tours-inventory/beneficiaries.md. Walker: tests/walker/samples/beneficiaries.mjs.
//
// Browsing tours (find, tabs, profile) are for everyone (flow null): every role opens the Beneficiaries pages; finance and
// viewers see masked numbers and no social assessment, so no browsing step points at those cards. Changing a file uses
// the addBeneficiary flow (admin, case manager = `editBeneficiaries`); sending uses sendToBeneficiary.
import { currentCase, isArchived } from '../beneficiaries'

/** Below 1024 the Filter bar folds its selects into a sheet behind the filter icon; «اعرض النتائج» closes it. */
export const FILTERS_BUTTON = '[data-slot="filter-bar"] button[aria-haspopup="dialog"]'
export const SHEET_SHOW = '[role="dialog"] [data-slot$="footer"] button:not([data-variant="outline"])'
/** The list search (its walker value is in tests/walker/samples/beneficiaries.mjs, by URL). */
export const LIST_SEARCH = '[data-slot="filter-bar"] [type="search"]'
const DIALOG_DROPZONE = '[role="dialog"] [data-slot="dropzone"]'

const live = (state) => (state.data.beneficiaries ?? []).filter((b) => !isArchived(b))

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {
  // A file whose current case has a confirmed appointment (B-0128 Mohammed Al-Anazi on the demo data): the profile has
  // every card, a shared document every role can open, and «أرسل له» is open.
  benProfile: (state) => live(state).find((b) => currentCase(state, b)?.appointment)?.id ?? null,
  // A file with no current case (nothing carries on after archiving it).
  benToArchive: (state) => live(state).find((b) => !currentCase(state, b))?.id ?? null,
  // An archived file (Archived tab, page 1).
  benArchived: (state) => (state.data.beneficiaries ?? []).find((b) => isArchived(b))?.id ?? null,
}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {}

export const TOURS = [
  {
    id: 200,
    key: 'beneficiary-find',
    module: 'beneficiaries',
    flow: null,
    pages: ['/beneficiaries'],
    // Filters the list by city and status (below 1024 inside the Filters sheet), then searches by name or file number.
    steps: [
      { key: 'filters', route: '/beneficiaries', target: FILTERS_BUTTON, advanceOn: 'click', optional: true, waitFor: 1500 },
      { key: 'city', target: 'ben-filter-city', advanceOn: 'input' },
      { key: 'status', target: 'ben-filter-status', advanceOn: 'input' },
      { key: 'show', target: SHEET_SHOW, advanceOn: 'click', optional: true, waitFor: 1500 },
      { key: 'search', target: LIST_SEARCH, advanceOn: 'input' },
      { key: 'results', target: '[data-slot="filter-bar"]', advanceOn: 'manual' },
    ],
  },
  {
    id: 201,
    key: 'beneficiary-tabs',
    module: 'beneficiaries',
    flow: null,
    pages: ['/beneficiaries'],
    // The tabs, then an archived file (its head says when and why it was archived).
    steps: [
      { key: 'active', route: '/beneficiaries', target: 'tab-active', advanceOn: 'route', path: '/beneficiaries?tab=active' },
      { key: 'archived', target: 'tab-archived', advanceOn: 'route', path: '/beneficiaries?tab=archived' },
      { key: 'open', target: '[data-row]', advanceOn: 'route', path: '/beneficiaries/B-*' },
      { key: 'head', target: 'ben-profile-head', advanceOn: 'manual' },
    ],
  },
  {
    id: 202,
    key: 'beneficiary-export',
    module: 'beneficiaries',
    flow: 'addBeneficiary',
    ability: 'exportBeneficiaries',
    pages: ['/beneficiaries'],
    // Exports the tab on screen (with its filters) as a CSV file. The file holds personal data: admin and case managers.
    steps: [
      { key: 'tab', route: '/beneficiaries', target: 'tab-active', advanceOn: 'route', path: '/beneficiaries?tab=active' },
      { key: 'export', target: 'page-export', advanceOn: 'click', needs: 'full' },
    ],
  },
  {
    id: 203,
    key: 'beneficiary-profile',
    module: 'beneficiaries',
    flow: null,
    pages: ['/beneficiaries/:id'],
    // Finds a file by its number, opens it, walks its three tabs and downloads a document copy.
    steps: [
      { key: 'search', route: '/beneficiaries', target: LIST_SEARCH, advanceOn: 'input' },
      { key: 'open', target: '[data-row=":benProfile"]', advanceOn: 'route', path: '/beneficiaries/:benProfile' },
      { key: 'personal', target: 'ben-personal', advanceOn: 'manual' },
      { key: 'contact', target: 'ben-contact', advanceOn: 'manual' },
      { key: 'current', target: 'ben-current-case', advanceOn: 'manual' },
      { key: 'cases', target: 'tab-cases', advanceOn: 'route', path: '/beneficiaries/:benProfile?tab=cases' },
      { key: 'list', target: 'ben-cases', advanceOn: 'manual' },
      { key: 'docs', target: 'tab-documents', advanceOn: 'route', path: '/beneficiaries/:benProfile?tab=documents' },
      { key: 'view', target: 'ben-doc-view', advanceOn: 'click' },
    ],
  },
  {
    id: 204,
    key: 'beneficiary-edit',
    module: 'beneficiaries',
    flow: 'addBeneficiary',
    ability: 'editBeneficiaries',
    pages: ['/beneficiaries/:id/edit', '/beneficiaries/:id'],
    // «عدّل البيانات» on the profile → the city, district and household income → «احفظ التعديلات». A real change.
    steps: [
      { key: 'edit', route: '/beneficiaries/:benProfile', target: 'page-secondary', advanceOn: 'route', path: '/beneficiaries/:benProfile/edit', needs: 'full' },
      { key: 'city', target: 'field-city', advanceOn: 'input', needs: 'full' },
      { key: 'district', target: 'field-district', advanceOn: 'input', needs: 'full' },
      { key: 'income', target: 'field-income', advanceOn: 'input', needs: 'full' },
      { key: 'save', target: 'beneficiary-save', advanceOn: 'route', path: '/beneficiaries/:benProfile', needs: 'full' },
      { key: 'saved', target: 'ben-profile-head', advanceOn: 'manual' },
    ],
  },
  {
    id: 205,
    key: 'beneficiary-send',
    module: 'beneficiaries',
    flow: 'sendToBeneficiary',
    ability: 'sendToBeneficiary',
    pages: ['/beneficiaries/:id'],
    // «أرسل له» on the profile: the current case's appointment and attendance code by SMS, WhatsApp, email or print.
    steps: [
      { key: 'open', route: '/beneficiaries/:benProfile', target: 'page-primary', advanceOn: 'click', needs: 'full' },
      { key: 'what', target: 'send-item', advanceOn: 'manual' },
      { key: 'channels', target: 'send-channels', advanceOn: 'manual' },
      { key: 'send', target: 'dialog-confirm', advanceOn: 'gone', needs: 'full' },
    ],
  },
  {
    id: 206,
    key: 'beneficiary-archive',
    module: 'beneficiaries',
    flow: 'addBeneficiary',
    ability: 'editBeneficiaries',
    pages: ['/beneficiaries/:id'],
    // «أرشف الملف» on a file with no current case → a reason → confirm → the Archived tab. A real change.
    steps: [
      { key: 'open', route: '/beneficiaries/:benToArchive', target: 'page-export', advanceOn: 'click', needs: 'full' },
      { key: 'reason', target: 'ben-archive-reason', advanceOn: 'input', needs: 'full' },
      { key: 'confirm', target: 'dialog-confirm', advanceOn: 'gone', needs: 'full' },
      { key: 'archived', route: '/beneficiaries?tab=archived', target: '[data-row=":benToArchive"]', advanceOn: 'manual' },
    ],
  },
  {
    id: 207,
    key: 'beneficiary-restore',
    module: 'beneficiaries',
    flow: 'addBeneficiary',
    ability: 'editBeneficiaries',
    pages: ['/beneficiaries'],
    // The row ⋯ menu of an archived file → «رجّع الملف». The file goes back to All. A real change.
    steps: [
      { key: 'menu', route: '/beneficiaries?tab=archived', target: '[data-row=":benArchived"] [data-tour="ben-row-menu"]', advanceOn: 'click', needs: 'full' },
      { key: 'restore', target: 'ben-row-restore', advanceOn: 'click', needs: 'full' },
      { key: 'all', target: 'tab-all', advanceOn: 'click' },
    ],
  },
  {
    id: 208,
    key: 'beneficiary-add-document',
    module: 'beneficiaries',
    flow: 'addBeneficiary',
    ability: 'editBeneficiaries',
    pages: ['/beneficiaries/:id'],
    // Documents tab › «أضف مستند» → a file → who sees it → «أضف المستند». A real change.
    steps: [
      { key: 'add', route: '/beneficiaries/:benProfile?tab=documents', target: 'ben-doc-add', advanceOn: 'click', needs: 'full' },
      { key: 'file', target: DIALOG_DROPZONE, advanceOn: 'open', selector: '[role="dialog"] p[aria-live="polite"]', needs: 'full' },
      { key: 'who', target: 'ben-doc-visibility', advanceOn: 'input', needs: 'full' },
      { key: 'confirm', target: 'dialog-confirm', advanceOn: 'gone', needs: 'full' },
      { key: 'list', target: 'ben-docs', advanceOn: 'manual' },
    ],
  },
]
