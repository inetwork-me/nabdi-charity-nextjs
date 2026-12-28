// Every-flow tours (V1.1): cases, ids 300–399. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-cases.json. Inventory: docs/tours-inventory/cases.md. Walker: tests/walker/samples/cases.mjs.
//
// Browsing tours (tabs, filters, export, a case's summary and log) are for everyone (flow null): every role opens My
// cases. Writing (publish wizard, documents, cancel, copy, drafts) uses the publishCase flow (admin, case manager). The
// core tours keep publish-case, edit-case (edit · extend · where cancel is) and follow-execution; the Offers and Payment
// tabs belong to the offers / money groups. Tokens from tours.js used here: :editableCase (a case receiving offers).
import { isArchived } from '../beneficiaries'
import { FILTERS_BUTTON, LIST_SEARCH, SHEET_SHOW } from './beneficiaries'

const DIALOG_DROPZONE = '[role="dialog"] [data-slot="dropzone"]'
/** A file row in the wizard's report list (step 2): shows once a file is picked. */
const WIZARD_FILE = '[data-slot="doc-list"] [data-slot="doc-row"]'

const firstCase = (state, fn) => (state.data.cases ?? []).find(fn)?.id ?? null
const liveBeneficiary = (state, id) => {
  const b = (state.data.beneficiaries ?? []).find((x) => x.id === id)
  return !!b && !isArchived(b)
}

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {
  // A completed case whose beneficiary file is still open (CH-0295 on the demo data): «انسخها كحالة جديدة».
  copyCase: (state) => firstCase(state, (c) => c.status === 'completed' && liveBeneficiary(state, c.beneficiaryId)),
  // A draft (CH-0324): resume it from Drafts & cancelled.
  draftCase: (state) => firstCase(state, (c) => c.status === 'draft' && liveBeneficiary(state, c.beneficiaryId)),
}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {}

export const TOURS = [
  {
    id: 300,
    key: 'cases-tabs',
    module: 'cases',
    flow: null,
    pages: ['/cases'],
    // The four tabs of My cases, then back to Active and one case.
    steps: [
      { key: 'inProgress', route: '/cases', target: 'tab-in-progress', advanceOn: 'route', path: '/cases?tab=in-progress' },
      { key: 'completed', target: 'tab-completed', advanceOn: 'route', path: '/cases?tab=completed' },
      { key: 'drafts', target: 'tab-drafts', advanceOn: 'route', path: '/cases?tab=drafts' },
      { key: 'active', target: 'tab-active', advanceOn: 'click' },
      { key: 'open', target: '[data-row=":editableCase"]', advanceOn: 'route', path: '/cases/:editableCase' },
    ],
  },
  {
    id: 301,
    key: 'cases-filters',
    module: 'cases',
    flow: null,
    pages: ['/cases'],
    // Specialty + status filters (below 1024 in the Filters sheet), then the search by case number or procedure.
    steps: [
      { key: 'filters', route: '/cases', target: FILTERS_BUTTON, advanceOn: 'click', optional: true, waitFor: 1500 },
      { key: 'specialty', target: 'case-filter-specialty', advanceOn: 'input' },
      { key: 'status', target: 'case-filter-status', advanceOn: 'input' },
      { key: 'show', target: SHEET_SHOW, advanceOn: 'click', optional: true, waitFor: 1500 },
      { key: 'search', target: LIST_SEARCH, advanceOn: 'input' },
      { key: 'results', target: '[data-slot="filter-bar"]', advanceOn: 'manual' },
    ],
  },
  {
    id: 302,
    key: 'cases-export',
    module: 'cases',
    flow: null,
    pages: ['/cases'],
    // «صدّر» downloads the tab as listed (CSV). Every role may export the list.
    steps: [
      { key: 'tab', route: '/cases', target: 'tab-completed', advanceOn: 'route', path: '/cases?tab=completed' },
      { key: 'export', target: 'page-export', advanceOn: 'click' },
    ],
  },
  {
    id: 303,
    key: 'case-summary',
    module: 'cases',
    flow: null,
    pages: ['/cases/:id'],
    // The Summary tab card by card, then the beneficiary's file from the Beneficiary card.
    steps: [
      { key: 'details', route: '/cases/:editableCase', target: 'case-details', advanceOn: 'manual' },
      { key: 'providers', target: 'case-providers-see', advanceOn: 'manual' },
      { key: 'beneficiary', target: 'case-beneficiary', advanceOn: 'manual' },
      { key: 'payment', target: 'case-payment-card', advanceOn: 'manual' },
      { key: 'stages', target: 'case-stages', advanceOn: 'manual' },
      { key: 'profile', target: '[data-tour="case-beneficiary"] [data-slot="person-row"] a', advanceOn: 'route', path: '/beneficiaries/B-*' },
    ],
  },
  {
    id: 304,
    key: 'case-documents-log',
    module: 'cases',
    flow: null,
    pages: ['/cases/:id'],
    // Documents & log tab: shared vs internal files, and the case log (newest first).
    steps: [
      { key: 'tab', route: '/cases/:editableCase', target: 'tab-documents', advanceOn: 'route', path: '/cases/:editableCase?tab=documents' },
      { key: 'docs', target: 'case-docs', advanceOn: 'manual' },
      { key: 'log', target: 'case-log', advanceOn: 'manual' },
    ],
  },
  {
    id: 305,
    key: 'case-add-document',
    module: 'cases',
    flow: 'publishCase',
    ability: 'publishCase',
    pages: ['/cases/:id'],
    // «أضف مستند» → a file → shared / internal → «أضف المستند» → a new line in the case log. A real change.
    steps: [
      { key: 'add', route: '/cases/:editableCase?tab=documents', target: 'case-doc-add', advanceOn: 'click', needs: 'full' },
      { key: 'file', target: DIALOG_DROPZONE, advanceOn: 'open', selector: '[role="dialog"] [data-slot="doc-row"]', needs: 'full' },
      { key: 'who', target: 'case-doc-visibility', advanceOn: 'input', needs: 'full' },
      { key: 'confirm', target: 'dialog-confirm', advanceOn: 'gone', needs: 'full' },
      { key: 'log', target: 'case-log', advanceOn: 'manual' },
    ],
  },
  {
    id: 306,
    key: 'case-cancel',
    module: 'cases',
    flow: 'publishCase',
    ability: 'publishCase',
    pages: ['/cases'],
    // The row ⋯ menu › «ألغِ الحالة» → confirm. The case moves to Drafts & cancelled. A real change (core edit-case only
    // shows where cancel is and keeps the case).
    steps: [
      { key: 'menu', route: '/cases', target: '[data-row=":editableCase"] [data-tour="case-row-menu"]', advanceOn: 'click', needs: 'full' },
      { key: 'cancel', target: 'case-row-cancel', advanceOn: 'click', needs: 'full' },
      { key: 'confirm', target: 'dialog-confirm', advanceOn: 'gone', needs: 'full' },
      { key: 'drafts', target: 'tab-drafts', advanceOn: 'route', path: '/cases?tab=drafts' },
      { key: 'row', target: '[data-row=":editableCase"]', advanceOn: 'manual' },
    ],
  },
  {
    id: 307,
    key: 'case-copy',
    module: 'cases',
    flow: 'publishCase',
    ability: 'publishCase',
    pages: ['/cases', '/cases/new'],
    // A completed case › ⋯ › «انسخها كحالة جديدة»: the wizard opens filled from it (no files, a new deadline) → a new
    // report file → publish. A real change: a new case.
    steps: [
      { key: 'tab', route: '/cases', target: 'tab-completed', advanceOn: 'route', path: '/cases?tab=completed' },
      { key: 'menu', target: '[data-row=":copyCase"] [data-tour="case-row-menu"]', advanceOn: 'click', needs: 'full' },
      { key: 'copy', target: 'case-row-copy', advanceOn: 'route', path: '/cases/new', needs: 'full' },
      { key: 'filled', target: 'field-procedure', advanceOn: 'manual' },
      { key: 'next1', target: 'wizard-primary', advanceOn: 'route', path: '/cases/new?step=2', needs: 'full' },
      { key: 'file', target: 'case-dropzone', advanceOn: 'open', selector: WIZARD_FILE, needs: 'full' },
      { key: 'age', target: 'field-age', advanceOn: 'input', match: '^\\d+$', needs: 'full' },
      { key: 'diagnosis', target: 'field-diagnosis', advanceOn: 'input', needs: 'full' },
      { key: 'next2', target: 'wizard-primary', advanceOn: 'route', path: '/cases/new?step=3', needs: 'full' },
      { key: 'publish', target: 'wizard-primary', advanceOn: 'route', path: '/cases/CH-*', waitFor: 60000, needs: 'full' },
    ],
  },
  {
    id: 308,
    key: 'case-save-draft',
    module: 'cases',
    flow: 'publishCase',
    ability: 'publishCase',
    pages: ['/cases/new'],
    // Starts a case and keeps it for later: «احفظ كمسودة» works on any step. A real change: a new draft.
    steps: [
      { key: 'beneficiary', route: '/cases/new', target: 'field-beneficiaryId', advanceOn: 'input', needs: 'full' },
      { key: 'specialty', target: 'field-specialty', advanceOn: 'input', needs: 'full' },
      { key: 'procedure', target: 'field-procedure', advanceOn: 'input', needs: 'full' },
      { key: 'draft', target: 'wizard-draft', advanceOn: 'click', needs: 'full' },
      { key: 'drafts', route: '/cases?tab=drafts', target: 'tab-drafts', advanceOn: 'manual' },
    ],
  },
  {
    id: 309,
    key: 'case-resume-draft',
    module: 'cases',
    flow: 'publishCase',
    ability: 'publishCase',
    pages: ['/cases', '/cases/new'],
    // Drafts & cancelled › a draft → the wizard where it stopped → the report file and diagnosis → publish. A real change.
    steps: [
      { key: 'row', route: '/cases?tab=drafts', target: '[data-row=":draftCase"]', advanceOn: 'route', path: '/cases/new', needs: 'full' },
      { key: 'next1', target: 'wizard-primary', advanceOn: 'route', path: '/cases/new?step=2', needs: 'full' },
      { key: 'file', target: 'case-dropzone', advanceOn: 'open', selector: WIZARD_FILE, needs: 'full' },
      { key: 'age', target: 'field-age', advanceOn: 'input', match: '^\\d+$', needs: 'full' },
      { key: 'diagnosis', target: 'field-diagnosis', advanceOn: 'input', needs: 'full' },
      { key: 'next2', target: 'wizard-primary', advanceOn: 'route', path: '/cases/new?step=3', needs: 'full' },
      { key: 'publish', target: 'wizard-primary', advanceOn: 'route', path: '/cases/:draftCase', waitFor: 60000, needs: 'full' },
    ],
  },
  {
    id: 310,
    key: 'case-wizard-options',
    module: 'cases',
    flow: 'publishCase',
    ability: 'publishCase',
    pages: ['/cases/new'],
    // The wizard's other choices, on a case taking offers: priority, chronic conditions, deposit, payment method and
    // the committee → «احفظ التعديلات». A real change.
    steps: [
      { key: 'priority', route: '/cases/new?id=:editableCase', target: 'case-priority', advanceOn: 'input', needs: 'full' },
      { key: 'next1', target: 'wizard-primary', advanceOn: 'route', path: '/cases/new?step=2', needs: 'full' },
      { key: 'chronic', target: 'field-chronic', advanceOn: 'input', needs: 'full' },
      { key: 'next2', target: 'wizard-primary', advanceOn: 'route', path: '/cases/new?step=3', needs: 'full' },
      { key: 'deposit', target: 'field-depositPct', advanceOn: 'input', needs: 'full' },
      { key: 'method', target: 'field-paymentMethod', advanceOn: 'input', needs: 'full' },
      { key: 'committee', target: 'case-committee', advanceOn: 'input', optional: true, needs: 'full' },
      { key: 'save', target: 'wizard-primary', advanceOn: 'route', path: '/cases/:editableCase', waitFor: 60000, needs: 'full' },
    ],
  },
  {
    id: 311,
    key: 'case-personal-data',
    module: 'cases',
    flow: 'publishCase',
    ability: 'publishCase',
    pages: ['/cases/new'],
    // A report PDF with a name / ID / mobile in it: «لقينا بيانات شخصية في الملف» → «اخفها وكمّل» → saved. A real change.
    steps: [
      { key: 'file', route: '/cases/new?id=:editableCase&step=2', target: 'case-dropzone', advanceOn: 'open', selector: '[data-tour="found-hide"]', needs: 'full' },
      { key: 'hide', target: 'found-hide', advanceOn: 'gone', needs: 'full' },
      { key: 'hidden', target: '[data-slot="doc-list"]', advanceOn: 'manual' },
      { key: 'next', target: 'wizard-primary', advanceOn: 'route', path: '/cases/new?step=3', needs: 'full' },
      { key: 'save', target: 'wizard-primary', advanceOn: 'route', path: '/cases/:editableCase', waitFor: 60000, needs: 'full' },
    ],
  },
]
