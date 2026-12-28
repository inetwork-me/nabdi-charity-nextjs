// Every-flow tours (V1.1): money, ids 500–599. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-money.json. Inventory: docs/tours-inventory/money.md. Walker: tests/walker/samples/money.mjs.
// The core money tours (pay-deposit, send-to-beneficiary, follow-execution, approve-extra, review-report, pay-final,
// dispute, payments) stay in tours.js; these cover the rest of /payments, the invoice page and the case Payment tab.
import { documents, invoiceReceipts, paymentRows, receiptFor } from '../bills'
import { caseDispute, invoiceView } from '../payments'
import { can } from '../roles'

const cases = (s) => s.data.cases ?? []
const openDisputeCase = (s) => cases(s).find((c) => c.status === 'dispute' && !!caseDispute(s, c.id))
const extrasInvoiceCase = (s) => cases(s).find((c) => c.status === 'invoice' && (invoiceView(s, c)?.extras.length ?? 0) > 0)

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {
  // A payout to a provider that has a Nabdi receipt (Payments tab row).
  payTx: (s) => paymentRows(s).find((r) => r.direction === 'toProvider' && r.status === 'paidOut' && receiptFor(s, r.tx))?.id ?? null,
  // An extras transfer you still owe Nabdi (CH-0309-EXT in the seed).
  payTransferTx: (s) => paymentRows(s).find((r) => r.status === 'awaitingTransfer')?.id ?? null,
  // A paid tax invoice with Nabdi receipts on its side (INV-RW-1448-0874 in the seed).
  payInvoiceDoc: (s) => documents(s).find((d) => d.kind !== 'receipt' && d.status === 'paid' && invoiceReceipts(s, d).length > 0)?.id ?? null,
  // An invoice still waiting for your approval (INV-RW-1448-0912).
  payAwaitingDoc: (s) => documents(s).find((d) => d.kind !== 'receipt' && d.status === 'awaitingApproval')?.id ?? null,
  // A Nabdi receipt in the Invoices & receipts tab.
  payReceiptDoc: (s) => documents(s).find((d) => d.kind === 'receipt')?.id ?? null,
  // Case Payment tab: a completed case, a case with its final invoice, and the dispute case (else the invoice with extras).
  payCompletedCase: (s) => cases(s).find((c) => c.status === 'completed' && invoiceView(s, c))?.id ?? null,
  payInvoiceCase: (s) => cases(s).find((c) => c.status === 'invoice')?.id ?? null,
  payDisputeCase: (s) => openDisputeCase(s)?.id ?? extrasInvoiceCase(s)?.id ?? null,
}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {
  // dispute-follow has a dispute to follow: one is open, or this user opens one in the tour (an invoice with extras).
  payDisputeToFollow: (s, u) => !!openDisputeCase(s) || (can(u, 'openDispute') && !!extrasInvoiceCase(s)),
}

// The shared FilterBar (no tour props): its search field, the Filters button (below 1024 the filters sit in a sheet),
// Clear filters (in the bar ≥1024, in the sheet's footer below) and the sheet's «اعرض النتائج».
const SEARCH = 'main [data-slot="filter-bar"] input'
const FILTERS = 'main [data-slot="filter-bar"] button[aria-haspopup="dialog"]'
const RESET = 'main [data-slot="filter-bar"] > div:first-child button[data-variant="outline"], [role=dialog] [data-slot$="footer"] button[data-variant="outline"]'
const SHOW = '[role=dialog] [data-slot$="footer"] button:not([data-variant="outline"])'
const PAY_ROW = '[data-row=":payTx"]'
const CASE_PAY = '/cases/*?tab=payment'
const INVOICE = '/payments/invoices/:payInvoiceDoc'

const S = (key, advanceOn, rest = {}) => ({ key, advanceOn, ...rest })
const filterSteps = (first, second) => [
  S('filters', 'click', { target: FILTERS, optional: true, waitFor: 1500 }),
  S(first.key, 'input', { target: first.target }),
  S(second.key, 'input', { target: second.target }),
  S('reset', 'click', { target: RESET }),
  S('show', 'click', { target: SHOW, optional: true, waitFor: 1500 }),
]

export const TOURS = [
  /* ---------------- /payments › Payments tab ---------------- */
  {
    id: 500,
    key: 'payments-search',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments'],
    // Search and filters only narrow the list (nothing is written).
    steps: [
      S('search', 'input', { route: '/payments', target: SEARCH }),
      ...filterSteps({ key: 'type', target: 'pay-filter-type' }, { key: 'status', target: 'pay-filter-status' }),
    ],
  },
  {
    id: 501,
    key: 'payment-open-case',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments'],
    steps: [
      S('more', 'click', { route: '/payments', target: `${PAY_ROW} [data-tour="pay-row-more"]` }),
      S('case', 'route', { target: 'pay-menu-case', path: CASE_PAY }),
      S('stage', 'manual', { target: 'payment-stage' }),
    ],
  },
  {
    id: 502,
    key: 'payment-receipt',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments'],
    // A payout's detail, then its Nabdi receipt (a PDF; the dialog closes once it's saved).
    steps: [
      S('open', 'open', { route: '/payments', target: PAY_ROW, selector: '[data-tour="pay-detail-receipt"]' }),
      S('details', 'manual', { target: '[role=dialog] dl' }),
      S('download', 'gone', { target: 'pay-detail-receipt' }),
    ],
  },
  {
    id: 503,
    key: 'payment-receipt-row',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments'],
    steps: [
      S('more', 'click', { route: '/payments', target: `${PAY_ROW} [data-tour="pay-row-more"]` }),
      S('receipt', 'click', { target: 'pay-menu-receipt' }),
    ],
  },
  {
    id: 504,
    key: 'payment-transfer',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments'],
    // An extras transfer you owe: where to send it and the reference to quote (read, then close).
    steps: [
      S('open', 'open', { route: '/payments', target: '[data-row=":payTransferTx"]', selector: '[data-tour="pay-detail-transfer"]' }),
      S('transfer', 'manual', { target: 'pay-detail-transfer' }),
      S('close', 'click', { target: 'dialog-cancel' }),
    ],
  },
  /* ---------------- /payments › Held amounts ---------------- */
  {
    id: 505,
    key: 'held-amounts',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments'],
    steps: [
      S('tab', 'route', { route: '/payments', target: 'tab-held', path: '/payments?tab=held' }),
      S('cards', 'manual', { target: 'held-list' }),
      S('how', 'manual', { target: 'held-how' }),
      S('open', 'route', { target: '[data-tour="held-list"] a[href*="/cases/"]', path: CASE_PAY }),
      S('stage', 'manual', { target: 'payment-stage' }),
    ],
  },
  /* ---------------- /payments › Invoices & receipts ---------------- */
  {
    id: 506,
    key: 'invoices-search',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments'],
    steps: [
      S('tab', 'route', { route: '/payments', target: 'tab-invoices', path: '/payments?tab=invoices' }),
      S('search', 'input', { target: SEARCH }),
      ...filterSteps({ key: 'provider', target: 'doc-filter-provider' }, { key: 'status', target: 'doc-filter-status' }),
    ],
  },
  {
    id: 507,
    key: 'invoice-row-download',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments'],
    steps: [
      S('more', 'click', { route: '/payments?tab=invoices', target: '[data-row=":payInvoiceDoc"] [data-tour="doc-row-more"]' }),
      S('download', 'click', { target: 'doc-menu-download' }),
    ],
  },
  {
    id: 508,
    key: 'invoice-row-case',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments'],
    steps: [
      S('more', 'click', { route: '/payments?tab=invoices', target: '[data-row=":payInvoiceDoc"] [data-tour="doc-row-more"]' }),
      S('case', 'route', { target: 'doc-menu-case', path: CASE_PAY }),
      S('lines', 'manual', { target: 'invoice-lines' }),
    ],
  },
  /* ---------------- /payments › Statements ---------------- */
  {
    id: 509,
    key: 'statements-monthly',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments'],
    steps: [
      S('tab', 'route', { route: '/payments', target: 'tab-statements', path: '/payments?tab=statements' }),
      S('list', 'manual', { target: 'statements-list' }),
      S('download', 'click', { target: '[data-tour="statements-list"] li:first-child button' }),
      S('monthly', 'manual', { target: 'statements-monthly' }),
    ],
  },
  {
    id: 510,
    key: 'statements-request',
    flow: 'payments',
    module: 'money',
    ability: 'exportPayments',
    read: ['viewer'],
    pages: ['/payments'],
    // A statement for any period, from the Statements tab (the page's «صدّر كشف» is the core payments tour).
    steps: [
      S('tab', 'route', { route: '/payments', target: 'tab-statements', path: '/payments?tab=statements' }),
      S('request', 'click', { target: 'statement-request', needs: 'full' }),
      S('dates', 'manual', { target: 'export-dates', needs: 'full' }),
      S('include', 'manual', { target: 'export-include', needs: 'full' }),
      S('format', 'input', { target: 'export-format', needs: 'full' }),
      S('export', 'gone', { target: 'dialog-confirm', needs: 'full' }),
      S('readOnly', 'manual', { target: 'statement-request', needs: '!exportPayments' }),
    ],
  },
  /* ---------------- /payments/invoices/[id] ---------------- */
  {
    id: 511,
    key: 'invoice-detail',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments/invoices/:id'],
    steps: [
      S('open', 'route', { route: '/payments?tab=invoices', target: '[data-row=":payInvoiceDoc"]', path: INVOICE }),
      S('head', 'manual', { target: '[data-slot="bill-head"]' }),
      S('details', 'manual', { target: '[data-slot="invoice-details"]' }),
      S('items', 'manual', { target: '[data-slot="invoice-items"]' }),
      S('trail', 'manual', { target: '[data-slot="timeline-card"]' }),
    ],
  },
  {
    id: 512,
    key: 'invoice-files',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments/invoices/:id'],
    // Print opens the PDF in a new tab; Download saves it.
    steps: [
      S('print', 'click', { route: INVOICE, target: 'page-export' }),
      S('download', 'click', { target: 'page-primary' }),
    ],
  },
  {
    id: 513,
    key: 'invoice-send-finance',
    flow: 'payments',
    module: 'money',
    ability: 'sendToFinance',
    read: ['viewer'],
    pages: ['/payments/invoices/:id'],
    steps: [
      S('head', 'manual', { route: INVOICE, target: '[data-slot="bill-head"]' }),
      S('send', 'click', { target: 'page-secondary', needs: 'full' }),
      S('readOnly', 'manual', { target: 'page-secondary', needs: '!sendToFinance' }),
    ],
  },
  {
    id: 514,
    key: 'invoice-receipts',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments/invoices/:id'],
    steps: [
      S('receipts', 'manual', { route: INVOICE, target: 'invoice-receipts' }),
      S('download', 'click', { target: 'receipt-download' }),
    ],
  },
  {
    id: 515,
    key: 'invoice-awaiting',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments/invoices/:id'],
    // An invoice still waiting for approval: it's approved (or disputed) from the case's Payment tab.
    steps: [
      S('open', 'route', { route: '/payments?tab=invoices', target: '[data-row=":payAwaitingDoc"]', path: '/payments/invoices/:payAwaitingDoc' }),
      S('items', 'manual', { target: '[data-slot="invoice-items"]' }),
      S('case', 'route', { target: 'invoice-awaiting-open', path: CASE_PAY }),
      S('lines', 'manual', { target: 'invoice-lines' }),
    ],
  },
  {
    id: 516,
    key: 'invoice-case-link',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments/invoices/:id'],
    steps: [
      S('link', 'route', { route: INVOICE, target: 'invoice-case-link', path: '/cases/*' }),
      S('tab', 'manual', { target: 'tab-payment' }),
    ],
  },
  {
    id: 517,
    key: 'receipt-detail',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments/invoices/:id'],
    steps: [
      S('open', 'route', { route: '/payments?tab=invoices', target: '[data-row=":payReceiptDoc"]', path: '/payments/invoices/:payReceiptDoc' }),
      S('details', 'manual', { target: '[data-slot="receipt-details"]' }),
      S('trail', 'manual', { target: '[data-slot="timeline-card"]', optional: true }),
      S('download', 'click', { target: 'page-primary' }),
    ],
  },
  /* ---------------- case Payment tab ---------------- */
  {
    id: 518,
    key: 'message-provider',
    flow: 'followExecution',
    module: 'money',
    ability: 'messageProvider',
    read: ['viewer'],
    pages: ['/cases/:id'],
    steps: [
      S('stage', 'manual', { route: '/cases/:bookedCase?tab=payment', target: 'payment-stage' }),
      S('open', 'click', { target: 'page-primary', needs: 'full' }),
      S('subject', 'input', { target: 'message-subject', needs: 'full' }),
      S('text', 'input', { target: 'message-text', needs: 'full' }),
      S('send', 'gone', { target: 'dialog-confirm', needs: 'full' }),
      S('readOnly', 'manual', { target: 'page-primary', needs: '!messageProvider' }),
    ],
  },
  {
    id: 519,
    key: 'case-invoice-download',
    flow: 'followExecution',
    module: 'money',
    ability: 'followExecution',
    pages: ['/cases/:id'],
    steps: [
      S('invoice', 'manual', { route: '/cases/:payInvoiceCase?tab=payment', target: 'invoice-lines' }),
      S('download', 'click', { target: 'page-export' }),
      S('provider', 'manual', { target: '[data-slot="payment-provider"]' }),
    ],
  },
  {
    id: 520,
    key: 'case-completed',
    flow: 'followExecution',
    module: 'money',
    ability: 'followExecution',
    pages: ['/cases/:id'],
    steps: [
      S('stage', 'manual', { route: '/cases/:payCompletedCase?tab=payment', target: 'payment-stage' }),
      S('lines', 'manual', { target: 'invoice-lines' }),
      S('money', 'manual', { target: 'payments-card' }),
      S('docs', 'manual', { target: 'payment-documents' }),
      S('view', 'click', { target: 'doc-view' }),
      S('report', 'click', { target: 'page-primary' }),
    ],
  },
  {
    id: 521,
    key: 'case-booked-contacts',
    flow: 'followExecution',
    module: 'money',
    ability: 'followExecution',
    pages: ['/cases/:id'],
    // Read only: who's who on a booked case (the provider's contact, the beneficiary and their attendance code).
    steps: [
      S('provider', 'manual', { route: '/cases/:bookedCase?tab=payment', target: '[data-slot="payment-provider"]' }),
      S('beneficiary', 'manual', { target: 'payment-beneficiary' }),
      S('actions', 'manual', { target: 'page-primary' }),
    ],
  },
  {
    id: 522,
    key: 'dispute-follow',
    flow: 'dispute',
    module: 'money',
    ability: 'replyDispute',
    read: ['viewer'],
    seed: true,
    pages: ['/cases/:id'],
    // Opens a dispute when none is open (finance, admin), then follows it: the card, the thread with Nabdi, the steps
    // and what stays held. The reply itself is the core dispute tour.
    steps: [
      S('open', 'click', { route: '/cases/:payDisputeCase?tab=payment', target: 'page-secondary', needs: 'openDispute', when: '!disputeOpen' }),
      S('items', 'input', { target: 'dispute-items', needs: 'openDispute', when: '!disputeOpen' }),
      S('reason', 'input', { target: 'dispute-reason', needs: 'openDispute', when: '!disputeOpen' }),
      S('send', 'gone', { target: 'dialog-confirm', needs: 'openDispute', when: '!disputeOpen' }),
      // No dispute open and the role can't open one (case manager, viewer): the stage says so, the rest still applies.
      S('none', 'manual', { route: '/cases/:payDisputeCase?tab=payment', target: 'payment-stage', when: '!payDisputeToFollow' }),
      S('card', 'manual', { route: '/cases/:payDisputeCase?tab=payment', target: 'dispute-card', when: 'payDisputeToFollow' }),
      S('thread', 'manual', { target: '[data-slot="conversation-thread"]', when: 'payDisputeToFollow' }),
      S('steps', 'manual', { target: 'dispute-steps', when: 'payDisputeToFollow' }),
      S('money', 'manual', { target: 'payments-card' }),
      S('download', 'click', { target: 'page-export' }),
    ],
  },
]
