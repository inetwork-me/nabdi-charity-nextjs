// Guided tours registry (brief §6h, docs/WAVE8_TOURS_MAP.md §2). Pure: the client runner (components/portal/tours/**),
// tour-actions.js (start / step / end, through write()) and the unit tests read it.
//
// TOURS = 25 entries, one per flow (id = the DESIGN_LOG flow number, flow = the FLOWS key in roles.js, key = the tour id
// used by entry points and copy: messages/<loc>/tours*.json › <key>.{title, summary, done, steps.<step>.{title,text,missing?}}).
//   { id, key, flow, module, ability, seed? (needs seed-like data: a step whose token is gone offers «رجّعوا بيانات
//     التجربة», decision D4), pages? (quick-tour patterns), steps: [Step] }
// Step (provider v2 format, docs/TOURS_PROVIDER_REF.md):
//   { key, route? (may hold :tokens), target? (a data-tour id or a raw CSS selector; may hold :tokens), advanceOn
//     ('click'|'input'|'route'|'open'|'gone'|'manual'), path? (route: the URL to wait for, may hold :tokens; a trailing
//     '*' = prefix match), selector? (open), match? (input: RegExp source), optional?, needs? (an ability key from
//     roles.js, 'full' = the tour's ability, '!<ability>' = only for users WITHOUT it), when? (a fact name from
//     tourTokens: the step is planned only when that fact is true; '!fact' = when false), waitFor?, avoid?, placement? }
import { FLOW_BY_KEY, FLOWS, can, flowForUser, rolesOf } from './roles'
import { currentUser } from './session'
import { canEdit } from './cases'
import { canChooseOffer, caseOffers, sealedOffers } from './offers'
import { caseCommittee, pauseRefusal, userStatus } from './team'
import { invoiceView, caseDispute } from './payments'
import * as account from './tour-flows-all/account'
import * as beneficiaries from './tour-flows-all/beneficiaries'
import * as cases from './tour-flows-all/cases'
import * as offers from './tour-flows-all/offers'
import * as money from './tour-flows-all/money'
import * as reports from './tour-flows-all/reports'
import * as team from './tour-flows-all/team'
import * as settings from './tour-flows-all/settings'
import * as general from './tour-flows-all/general'

/**
 * V1.1 every-flow tours (docs/TOURS.md › "Every-flow tours (V1.1)"), one file per group, ids 100+ (account 100s …
 * general 900s). A V1.1 tour = a core tour + flow (a FLOWS key = who it is listed for, or null = everyone), ability (the
 * ability `needs: 'full'` steps ask for), read? (role keys that get it as a read walk-through when they lack the
 * ability), shell? (general only: app-wide, listed under «جولات عامة»), pages (quick-tour pages).
 */
const GROUP_FILES = { account, beneficiaries, cases, offers, money, reports, team, settings, general }
export const MORE_GROUPS = Object.fromEntries(Object.entries(GROUP_FILES).map(([g, m]) => [g, m.TOURS]))
const MORE_TOKENS = Object.assign({}, ...Object.values(GROUP_FILES).map((m) => m.TOKENS ?? {}))
const MORE_FACTS = Object.assign({}, ...Object.values(GROUP_FILES).map((m) => m.FACTS ?? {}))
/** The 25 tours of the Wave 8 registry (ids 1–25). */
export const isCoreTour = (t) => t.id < 100

/* ------------------------------------------------------------------ the 25 tours */

const S = (key, advanceOn, rest = {}) => ({ key, advanceOn, ...rest })

export const TOURS = [
  {
    id: 1,
    key: 'register',
    flow: 'register',
    module: 'account',
    ability: null,
    pages: ['/register', '/register/status'],
    steps: [
      S('intro', 'manual', {
        route: '/register?step=1',
        target: 'register-form',
      }),
      S('details', 'route', {
        target: 'register-continue',
        path: '/register?step=2',
      }),
      S('upload', 'click', { target: 'register-doc-upload' }),
      S('file', 'gone', { target: 'dialog-confirm' }),
      S('docsDone', 'route', {
        target: 'register-continue',
        path: '/register?step=3',
      }),
      S('submit', 'route', {
        target: 'register-submit',
        path: '/register/status',
      }),
      S('review', 'manual', {
        route: '/register/status',
        target: 'register-status',
      }),
      S('enter', 'route', {
        target: 'register-enter',
        path: '/',
        waitFor: 20000,
      }),
      S('checklist', 'manual', {
        route: '/',
        target: 'firstrun-checklist',
        optional: true,
      }),
    ],
  },
  {
    id: 2,
    key: 'sign-in',
    flow: 'signIn',
    module: 'account',
    ability: null,
    pages: ['/sign-in', '/forgot-password'],
    steps: [
      S('identifier', 'input', {
        route: '/forgot-password',
        target: 'forgot-identifier',
      }),
      S('send', 'open', { target: 'forgot-send', selector: '[data-tour="forgot-code"]' }),
      S('code', 'open', { target: 'forgot-code', selector: '[data-tour="forgot-password-new"]' }),
      S('password', 'input', { target: 'forgot-password-new' }),
      S('save', 'route', { target: 'forgot-save', path: '/sign-in' }),
      S('signIn', 'route', {
        route: '/sign-in',
        target: 'signin-submit',
        path: '/',
      }),
    ],
  },
  {
    id: 3,
    key: 'add-beneficiary',
    flow: 'addBeneficiary',
    module: 'beneficiaries',
    ability: 'editBeneficiaries',
    pages: ['/beneficiaries', '/beneficiaries/new'],
    steps: [
      S('open', 'route', {
        route: '/beneficiaries',
        target: 'page-primary',
        path: '/beneficiaries/new',
      }),
      S('name', 'input', { target: 'field-fullName' }),
      S('id', 'input', { target: 'field-nationalId', match: '^[12]\\d{9}$' }),
      S('dob', 'input', { target: 'field-dob' }),
      S('mobile', 'input', { target: 'field-mobile' }),
      S('rest', 'manual', { target: 'beneficiary-groups' }),
      S('consent', 'input', { target: 'beneficiary-consent' }),
      // Saving goes back to the list (beneficiary-form.jsx), where the new beneficiary is the newest row.
      S('save', 'route', {
        target: 'beneficiary-save',
        path: '/beneficiaries',
      }),
    ],
  },
  {
    id: 4,
    key: 'publish-case',
    flow: 'publishCase',
    module: 'cases',
    ability: 'publishCase',
    pages: ['/cases', '/cases/new'],
    steps: [
      S('open', 'route', {
        route: '/cases',
        target: 'page-primary',
        path: '/cases/new',
      }),
      S('beneficiary', 'input', { target: 'field-beneficiaryId' }),
      S('what', 'input', { target: 'field-specialty' }),
      S('city', 'input', { target: 'field-city' }),
      S('procedure', 'input', { target: 'field-procedure' }),
      S('deadline', 'input', { target: 'field-deadline' }),
      S('budget', 'input', { target: 'field-budget' }),
      S('next1', 'route', {
        target: 'wizard-primary',
        path: '/cases/new?step=2',
      }),
      S('files', 'manual', { target: 'case-dropzone' }),
      S('age', 'input', { target: 'field-age' }),
      S('sex', 'input', { target: 'field-sex' }),
      S('medical', 'input', { target: 'field-diagnosis' }),
      S('declare', 'input', { target: 'case-declaration' }),
      S('next2', 'route', {
        target: 'wizard-primary',
        path: '/cases/new?step=3',
      }),
      S('hold', 'manual', { target: 'case-hold' }),
      // The consent box starts ticked (cases.js): read, not pressed (a press would untick it).
      S('consent', 'manual', { target: 'case-consent' }),
      S('publish', 'route', { target: 'wizard-primary', path: '/cases/CH-*' }),
      S('sealed', 'manual', { target: 'tab-summary' }),
    ],
  },
  {
    id: 5,
    key: 'edit-case',
    flow: 'editCase',
    module: 'cases',
    ability: 'publishCase',
    seed: true,
    pages: ['/cases/:id'],
    steps: [
      S('edit', 'route', {
        route: '/cases/:editableCase',
        target: 'page-primary',
        path: '/cases/new',
      }),
      S('change', 'input', { target: 'field-description' }),
      S('save', 'route', {
        target: 'wizard-primary',
        path: '/cases/:editableCase',
        waitFor: 60000,
      }),
      S('extend', 'click', {
        route: '/cases/:editableCase',
        target: 'page-secondary',
      }),
      S('date', 'manual', { target: 'extend-date' }),
      S('confirm', 'gone', { target: 'dialog-confirm' }),
      S('cancel', 'click', { target: 'page-export' }),
      S('keep', 'click', { target: 'dialog-cancel' }),
    ],
  },
  {
    id: 6,
    key: 'read-offers',
    flow: 'readOffers',
    module: 'offers',
    ability: 'viewOffers',
    seed: true,
    pages: ['/cases/:id/offers/:offerId'],
    steps: [
      S('sealed', 'manual', {
        route: '/cases/:sealedCase?tab=offers',
        target: 'countdown-banner',
        optional: true,
      }),
      S('cards', 'manual', { target: 'sealed-offers', optional: true }),
      // :openCase = the deciding case (Waiting tab) else the committee case (Committee tab, map T6).
      S('list', 'click', {
        route: '/offers',
        target: '[data-row=":openCase"]',
        when: '!openViaCommittee',
      }),
      S('listCommittee', 'click', {
        route: '/offers?tab=committee',
        target: '[data-row=":openCase"]',
        when: 'openViaCommittee',
      }),
      S('summary', 'manual', {
        route: '/cases/:openCase?tab=offers',
        target: 'nabdi-summary',
      }),
      S('details', 'route', {
        target: 'offer-details',
        path: '/cases/:openCase/offers/*',
      }),
      S('offer', 'manual', { target: 'offer-detail' }),
    ],
  },
  {
    id: 7,
    key: 'compare-offers',
    flow: 'compareOffers',
    module: 'offers',
    ability: 'viewOffers',
    seed: true,
    pages: ['/cases/:id/compare'],
    steps: [
      // A deciding case: press «قارن العروض» on its Waiting card. Only a committee case (map T7 fallback, e.g. after
      // CH-0321 is chosen): its card has no compare button, so the tour opens /cases/:openCase/compare itself.
      S('compare', 'route', {
        route: '/offers',
        target: 'offers-compare',
        path: '/cases/:openCase/compare',
        when: '!openViaCommittee',
      }),
      S('summary', 'manual', { route: '/cases/:openCase/compare', target: 'nabdi-summary' }),
      S('table', 'manual', { target: 'compare-table' }),
      S('actions', 'manual', {
        target: 'page-secondary',
        needs: 'sendToCommittee',
        optional: true,
      }),
    ],
  },
  {
    id: 8,
    key: 'send-to-committee',
    flow: 'sendToCommittee',
    module: 'offers',
    ability: 'sendToCommittee',
    seed: true,
    steps: [
      S('open', 'click', {
        route: '/cases/:decidingCase/compare',
        target: 'page-secondary',
      }),
      S('members', 'manual', { target: 'committee-members' }),
      S('deadline', 'manual', { target: 'committee-deadline' }),
      S('send', 'gone', { target: 'dialog-confirm' }),
      S('tab', 'manual', {
        route: '/offers?tab=committee',
        target: '[data-row=":decidingCase"]',
      }),
    ],
  },
  {
    id: 9,
    key: 'vote',
    flow: 'vote',
    module: 'offers',
    ability: 'vote',
    seed: true,
    pages: ['/cases/:id/committee'],
    steps: [
      S('card', 'route', {
        route: '/offers?tab=committee',
        target: '[data-row=":votingCase"]',
        path: '/cases/:votingCase/committee',
      }),
      S('votes', 'manual', { target: 'committee-votes' }),
      S('vote', 'click', { target: 'page-primary' }),
      S('pick', 'input', { target: 'vote-options' }),
      S('send', 'gone', { target: 'dialog-confirm' }),
      S('result', 'manual', { target: 'committee-banner' }),
    ],
  },
  {
    id: 10,
    key: 'choose-provider',
    flow: 'chooseProvider',
    module: 'offers',
    ability: 'chooseProvider',
    seed: true,
    steps: [
      S('offers', 'click', {
        route: '/cases/:chooseCase?tab=offers',
        target: 'offer-choose',
        when: '!chooseViaCommittee',
      }),
      S('approved', 'click', {
        route: '/cases/:chooseCase/committee',
        target: 'page-primary',
        when: 'chooseViaCommittee',
      }),
      S('reveal', 'manual', { target: 'choose-reveal' }),
      S('choose', 'gone', { target: 'dialog-confirm' }),
      S('payment', 'manual', {
        route: '/cases/:chooseCase?tab=payment',
        target: 'payment-stage',
      }),
    ],
  },
  {
    id: 11,
    key: 'pay-deposit',
    flow: 'payDeposit',
    module: 'money',
    ability: 'releasePayments',
    // Not `seed`: the seed has no case awaiting a deposit, so a reset can't help. The explained step points to T10 (D5).
    steps: [
      S('stage', 'manual', {
        route: '/cases/:depositCase?tab=payment',
        target: 'payment-stage',
      }),
      S('release', 'click', { target: 'page-primary' }),
      S('confirm', 'gone', { target: 'dialog-confirm' }),
      S('paid', 'manual', { target: 'payments-card' }),
    ],
  },
  {
    id: 12,
    key: 'send-to-beneficiary',
    flow: 'sendToBeneficiary',
    module: 'money',
    ability: 'sendToBeneficiary',
    steps: [
      S('card', 'manual', {
        route: '/cases/:bookedCase?tab=payment',
        target: 'payment-beneficiary',
      }),
      S('open', 'click', { target: 'page-secondary' }),
      S('what', 'manual', { target: 'send-item' }),
      S('channels', 'manual', { target: 'send-channels' }),
      S('send', 'gone', { target: 'dialog-confirm' }),
    ],
  },
  {
    id: 13,
    key: 'follow-execution',
    flow: 'followExecution',
    module: 'money',
    ability: 'followExecution',
    steps: [
      S('list', 'route', {
        route: '/cases?tab=in-progress',
        target: '[data-row=":execCase"]',
        path: '/cases/:execCase',
      }),
      S('tab', 'manual', {
        route: '/cases/:execCase?tab=payment',
        target: 'tab-payment',
      }),
      S('stage', 'manual', { target: 'payment-stage' }),
      S('timeline', 'manual', { target: 'payment-timeline' }),
      S('money', 'manual', { target: 'payments-card' }),
    ],
  },
  {
    id: 14,
    key: 'approve-extra',
    flow: 'approveExtra',
    module: 'money',
    ability: 'approveInvoices',
    seed: true,
    steps: [
      S('lines', 'manual', {
        route: '/cases/:extrasCase?tab=payment',
        target: 'invoice-lines',
      }),
      S('unapproved', 'manual', { target: 'invoice-lines' }),
      S('cap', 'manual', { target: 'extras-cap' }),
      S('open', 'click', { target: 'page-primary' }),
      S('transfer', 'manual', { target: 'approve-transfer' }),
      S('back', 'click', { target: 'dialog-cancel' }),
    ],
  },
  {
    id: 15,
    key: 'review-report',
    flow: 'reviewReport',
    module: 'money',
    ability: 'reviewReport',
    seed: true,
    steps: [
      S('docs', 'manual', {
        route: '/cases/:reportCase?tab=payment',
        target: 'payment-documents',
      }),
      S('view', 'click', { target: 'doc-view' }),
      S('check', 'manual', { target: 'payment-timeline' }),
      S('confirm', 'manual', {
        target: 'page-primary',
        needs: 'approveInvoices',
      }),
      S('tell', 'manual', {
        target: 'page-secondary',
        needs: '!approveInvoices',
      }),
    ],
  },
  {
    id: 16,
    key: 'pay-final',
    flow: 'payFinal',
    module: 'money',
    ability: 'approveInvoices',
    seed: true,
    steps: [
      S('invoice', 'manual', {
        route: '/cases/:finalCase?tab=payment',
        target: 'invoice-lines',
        when: '!finalSim',
      }),
      S('simulated', 'manual', {
        route: '/cases/:finalCase?tab=payment&sim=treatment',
        target: 'invoice-lines',
        when: 'finalSim',
      }),
      S('approve', 'click', { target: 'page-primary' }),
      S('kv', 'manual', { target: 'approve-kv' }),
      S('tick', 'input', { target: 'approve-confirm' }),
      S('send', 'gone', { target: 'dialog-confirm' }),
      S('done', 'manual', { target: 'payment-stage' }),
    ],
  },
  {
    id: 17,
    key: 'dispute',
    flow: 'dispute',
    module: 'money',
    ability: 'replyDispute',
    seed: true,
    steps: [
      S('money', 'manual', {
        route: '/cases/:disputeTarget?tab=payment',
        target: 'payment-stage',
        needs: '!openDispute',
      }),
      S('open', 'click', {
        route: '/cases/:disputeTarget?tab=payment',
        target: 'page-secondary',
        needs: 'openDispute',
        when: '!disputeOpen',
      }),
      S('items', 'manual', {
        target: 'dispute-items',
        needs: 'openDispute',
        when: '!disputeOpen',
      }),
      S('reason', 'manual', {
        target: 'dispute-reason',
        needs: 'openDispute',
        when: '!disputeOpen',
      }),
      S('send', 'gone', {
        target: 'dialog-confirm',
        needs: 'openDispute',
        when: '!disputeOpen',
      }),
      S('card', 'manual', {
        route: '/cases/:disputeTarget?tab=payment',
        target: 'dispute-card',
      }),
      S('reply', 'click', { target: 'page-primary', needs: 'openDispute' }),
      S('text', 'input', { target: 'reply-text', needs: 'openDispute' }),
      S('sendReply', 'gone', { target: 'dialog-confirm', needs: 'openDispute' }),
      // A case manager can't open a dispute: «أضف رد» only on a case that has one (no dispute = the card step says so;
      // page-primary there would be «اعتمد الفاتورة», closed to them).
      S('replyOwn', 'click', { target: 'page-primary', needs: '!openDispute', when: 'disputeOpen' }),
      S('textOwn', 'input', { target: 'reply-text', needs: '!openDispute', when: 'disputeOpen' }),
      S('sendOwn', 'gone', { target: 'dialog-confirm', needs: '!openDispute', when: 'disputeOpen' }),
    ],
  },
  {
    id: 18,
    key: 'payments',
    flow: 'payments',
    module: 'money',
    ability: 'seePayments',
    pages: ['/payments'],
    steps: [
      S('stats', 'manual', { route: '/payments', target: 'pay-stats' }),
      S('row', 'open', {
        target: '[data-row]',
        selector: '[role=dialog] [data-tour="dialog-cancel"]',
      }),
      S('close', 'click', { target: 'dialog-cancel' }),
      S('held', 'route', { target: 'tab-held', path: '/payments?tab=held' }),
      S('invoices', 'route', {
        target: 'tab-invoices',
        path: '/payments?tab=invoices',
      }),
      S('invoice', 'route', {
        target: '[data-row]',
        path: '/payments/invoices/*',
      }),
      S('export', 'click', {
        route: '/payments',
        target: 'page-primary',
        needs: 'exportPayments',
      }),
      S('format', 'gone', {
        target: 'dialog-confirm',
        needs: 'exportPayments',
      }),
    ],
  },
  {
    id: 19,
    key: 'reports',
    flow: 'reports',
    module: 'reports',
    ability: 'reports',
    pages: ['/reports'],
    steps: [
      S('year', 'manual', { route: '/reports', target: 'tab-current' }),
      S('charts', 'manual', { target: 'report-charts' }),
      S('custom', 'open', { target: 'tab-custom', selector: '[role=dialog] [data-tour="dialog-confirm"]' }),
      S('range', 'gone', { target: 'dialog-confirm' }),
      S('export', 'click', { target: 'page-primary' }),
      S('file', 'gone', { target: 'dialog-confirm' }),
    ],
  },
  {
    id: 20,
    key: 'invite-user',
    flow: 'manageTeam',
    module: 'team',
    ability: 'manageTeam',
    pages: ['/team', '/team/users/:id'],
    steps: [
      S('invite', 'click', { route: '/team', target: 'page-primary' }),
      S('who', 'input', { target: 'field-invite-name' }),
      S('role', 'manual', { target: 'field-invite-role' }),
      S('send', 'gone', { target: 'dialog-confirm' }),
      // The role / pause half needs another active user (fact teamUser); a fresh charity (only the admin, the
      // Dashboard checklist entry) ends cleanly after the invite is sent.
      S('user', 'route', {
        route: '/team',
        target: '[data-row=":teamUser"]',
        path: '/team/users/:teamUser',
        when: 'teamUser',
      }),
      S('changeRole', 'click', { target: 'page-primary', when: 'teamUser' }),
      S('pickRole', 'manual', { target: 'role-options', when: 'teamUser' }),
      S('save', 'gone', { target: 'dialog-confirm', when: 'teamUser' }),
      S('pause', 'click', { target: 'page-secondary', when: 'teamUser' }),
      S('confirm', 'gone', { target: 'dialog-confirm', when: 'teamUser' }),
      S('restore', 'click', { target: 'page-secondary', when: 'teamUser' }),
    ],
  },
  {
    id: 21,
    key: 'committee-rule',
    flow: 'committeeRule',
    module: 'team',
    ability: 'committeeRule',
    pages: ['/team?tab=committee'],
    steps: [
      S('rule', 'manual', {
        route: '/team?tab=committee',
        target: 'committee-rule',
      }),
      S('edit', 'click', { target: 'committee-rule-edit' }),
      S('threshold', 'manual', { target: 'field-rule-threshold' }),
      S('how', 'manual', { target: 'rule-decision' }),
      S('save', 'gone', { target: 'dialog-confirm' }),
    ],
  },
  {
    id: 22,
    key: 'charity-profile',
    flow: 'charityProfile',
    module: 'settings',
    ability: 'editCharity',
    pages: ['/settings/info', '/settings/documents'],
    steps: [
      S('info', 'input', { route: '/settings/info', target: 'field-phone' }),
      S('save', 'click', { target: 'settings-save' }),
      S('docs', 'route', {
        target: 'settings-nav',
        path: '/settings/documents',
      }),
      S('renew', 'click', { target: 'doc-renew' }),
      S('upload', 'manual', { target: 'renew-expires' }),
      S('send', 'gone', { target: 'dialog-confirm' }),
    ],
  },
  {
    id: 23,
    key: 'bank-policy',
    flow: 'bankPolicy',
    module: 'settings',
    ability: 'casePolicy',
    pages: ['/settings/bank', '/settings/policy'],
    steps: [
      S('bank', 'manual', { route: '/settings/bank', target: 'bank-account' }),
      S('change', 'click', { target: 'bank-change', needs: 'editCharity' }),
      S('iban', 'input', {
        target: 'field-iban',
        match: '^SA',
        needs: 'editCharity',
      }),
      S('code', 'open', { target: 'bank-send-code', selector: '[data-tour="bank-otp"]', needs: 'editCharity' }),
      S('otp', 'input', {
        target: 'bank-otp',
        match: '^\\d{6}$',
        needs: 'editCharity',
      }),
      S('confirm', 'gone', { target: 'dialog-confirm', needs: 'editCharity' }),
      S('policy', 'route', {
        target: 'settings-nav',
        path: '/settings/policy',
      }),
      S('deposit', 'input', { target: 'field-deposit', needs: 'casePolicy' }),
      S('save', 'click', { target: 'settings-save', needs: 'casePolicy' }),
      S('readOnly', 'manual', {
        target: 'field-deposit',
        needs: '!casePolicy',
      }),
    ],
  },
  {
    id: 24,
    key: 'notification-prefs',
    flow: 'notificationPrefs',
    module: 'settings',
    ability: 'ownNotificationPrefs',
    pages: ['/settings/notifications'],
    steps: [
      S('matrix', 'manual', {
        route: '/settings/notifications',
        target: 'prefs-matrix',
      }),
      S('toggle', 'click', { target: 'prefs-toggle' }),
      S('quiet', 'manual', { target: 'field-quiet' }),
      S('save', 'click', { target: 'settings-save' }),
      S('wide', 'manual', {
        target: 'prefs-scope',
        needs: 'charityNotificationPrefs',
        optional: true,
      }),
    ],
  },
  {
    id: 25,
    key: 'help',
    flow: 'help',
    module: 'help',
    ability: 'help',
    pages: ['/help'],
    steps: [
      S('search', 'input', { route: '/help', target: 'help-search' }),
      S('article', 'open', {
        target: 'help-article',
        selector: '[role=dialog] [data-tour="dialog-cancel"]',
      }),
      S('close', 'click', { target: 'dialog-cancel' }),
      S('topics', 'manual', { target: 'help-topics' }),
      S('contact', 'click', { target: 'page-primary' }),
      S('message', 'input', { target: 'contact-message' }),
      S('send', 'gone', { target: 'dialog-confirm' }),
      S('tours', 'manual', { target: 'help-tours' }),
    ],
  },
  ...Object.values(MORE_GROUPS).flat(),
].map((t) => ({
  ...t,
  read: t.read ?? null,
  shell: !!t.shell,
  start: t.steps[0]?.route ?? '/',
  // Help shows minutes: ≤ 4 steps → 2, 5–7 → 3, more → 4.
  minutes: t.minutes ?? (t.steps.length <= 4 ? 2 : t.steps.length <= 7 ? 3 : 4),
}))

export const TOUR_BY_KEY = Object.fromEntries(TOURS.map((t) => [t.key, t]))
export const TOUR_KEYS = TOURS.map((t) => t.key)
/** FLOWS key → tour key (flow 20 manageTeam → 'invite-user'). */
export const TOUR_BY_FLOW = Object.fromEntries(TOURS.map((t) => [t.flow, t.key]))

/** Module order of the «كل الجولات» Sheet (map §1.4). */
export const TOUR_MODULES = ['account', 'beneficiaries', 'cases', 'offers', 'money', 'reports', 'team', 'settings', 'help', 'shell']

/* ------------------------------------------------------------------ who sees a tour (map §1.4) */

/** Roles that only READ a tour's flow (they get the steps without `needs`). */
const READ_SCOPES = {
  'read-offers': ['viewer'],
  payments: ['viewer'],
  'bank-policy': ['finance'],
}

/**
 * 'full' | 'read' | 'nonMoney' | 'own' | 'none'. Flow 1 (public, before sign-up) is listed for charity admins (D1).
 */
export function tourAccess(user, tourOrKey) {
  const tour = typeof tourOrKey === 'string' ? TOUR_BY_KEY[tourOrKey] : tourOrKey
  if (!user || !tour) return 'none'
  const roles = rolesOf(user)
  if (tour.key === 'register') return roles.includes('admin') ? 'full' : 'none'
  if (!isCoreTour(tour)) {
    if (tour.read?.some((r) => roles.includes(r)) && !(tour.ability && can(user, tour.ability))) return 'read'
    if (tour.flow === null) return 'full'
    const f = FLOW_BY_KEY[tour.flow]
    return f && flowForUser(f, user) ? 'full' : 'none'
  }
  const flow = FLOW_BY_KEY[tour.flow]
  if (!flow || !flowForUser(flow, user)) return 'none'
  if (READ_SCOPES[tour.key]?.includes(user.role) && !(tour.key === 'payments' && can(user, 'exportPayments'))) return 'read'
  if (tour.key === 'dispute' && !can(user, 'openDispute')) return 'nonMoney'
  if (tour.key === 'notification-prefs' && !can(user, 'charityNotificationPrefs')) return 'own'
  return 'full'
}

/** The tours this user can run (registry order). */
export const toursFor = (user) => TOURS.filter((t) => tourAccess(user, t) !== 'none')
export const tourKeysFor = (user) => toursFor(user).map((t) => t.key)

/** May this user run the step? needs = ability ('full' = the tour's) or '!ability' (only users without it). */
export function stepAllowed(step, user, tour) {
  if (!step.needs) return true
  if (step.needs.startsWith('!')) return !can(user, step.needs.slice(1))
  const ability = step.needs === 'full' ? tour?.ability : step.needs
  return ability ? can(user, ability) : true
}
/** The steps a user runs (role-limited users get the shorter list), before tokens. */
export const stepsFor = (tour, user, facts = {}) =>
  tour ? tour.steps.filter((st) => stepAllowed(st, user, tour) && (!st.when || (st.when.startsWith('!') ? !facts[st.when.slice(1)] : !!facts[st.when]))) : []

/**
 * Role badges (map §1.4): [{ role, scope }] — role 'all' = everyone, 'public' = before sign-up; scope null | 'read' |
 * 'nonMoney' | 'own' | 'charityWide'.
 */
export function tourRoles(key) {
  const t = TOUR_BY_KEY[key]
  if (!t) return []
  if (t.key === 'register')
    return [
      { role: 'admin', scope: null },
      { role: 'public', scope: null },
    ]
  if (t.key === 'notification-prefs')
    return [
      { role: 'all', scope: 'own' },
      { role: 'admin', scope: 'charityWide' },
    ]
  if (!isCoreTour(t)) {
    const reads = t.read ?? []
    const f = t.flow === null ? { roles: ['all'] } : FLOW_BY_KEY[t.flow]
    if (f.roles.includes('all')) return [{ role: 'all', scope: null }, ...reads.map((role) => ({ role, scope: 'read' }))]
    return [...f.roles.map((role) => ({ role, scope: reads.includes(role) ? 'read' : null })), ...reads.filter((r) => !f.roles.includes(r)).map((role) => ({ role, scope: 'read' }))]
  }
  const f = FLOW_BY_KEY[t.flow]
  const reads = READ_SCOPES[t.key] ?? []
  if (f.roles.includes('all')) return [{ role: 'all', scope: null }, ...reads.map((role) => ({ role, scope: 'read' }))]
  return f.roles.map((role) => ({
    role,
    scope: reads.includes(role) ? 'read' : t.key === 'dispute' && role === 'caseManager' ? 'nonMoney' : null,
  }))
}

/**
 * The Help card's 4 suggested tours per role (map §1.4; topped up from the user's other tours in registry order).
 * The committee add-on (?as=committee, or the seed admin who sits on the committee) leads with the vote.
 */
export const SUGGESTED = {
  admin: ['publish-case', 'choose-provider', 'pay-final', 'invite-user'],
  caseManager: ['add-beneficiary', 'publish-case', 'compare-offers', 'send-to-beneficiary'],
  finance: ['pay-deposit', 'pay-final', 'dispute', 'payments'],
  viewer: ['read-offers', 'follow-execution', 'payments', 'reports'],
  committee: ['vote', 'compare-offers', 'read-offers', 'follow-execution'],
}
export function suggestedFor(user) {
  if (!user) return []
  const mine = toursFor(user)
  const keys = new Set(mine.map((t) => t.key))
  const list = user.role === 'caseManager' && user.committee ? SUGGESTED.committee : (SUGGESTED[user.role ?? 'committee'] ?? [])
  const picked = list.filter((k) => keys.has(k))
  for (const t of mine) if (picked.length < 4 && !picked.includes(t.key)) picked.push(t.key)
  return picked.slice(0, 4).map((k) => TOUR_BY_KEY[k])
}

/* ------------------------------------------------------------------ tokens (map §1.5) */

export const TOUR_TOKENS = [
  'sealedCase',
  'editableCase',
  'openCase',
  'decidingCase',
  'chooseCase',
  'votingCase',
  'depositCase',
  'bookedCase',
  'execCase',
  'reportCase',
  'extrasCase',
  'finalCase',
  'disputeTarget',
  'teamUser',
  ...Object.keys(MORE_TOKENS),
]
const first = (list, fn) => list.find(fn)?.id ?? null

/**
 * Token values + facts for this user, read from the live store at tour-start. Tokens: { name: id | null }; facts:
 * booleans the steps' `when` reads (chooseViaCommittee, finalSim, disputeOpen, openViaCommittee, teamUser).
 */
export function tourTokens(state, user = currentUser(state)) {
  const cases = state.data.cases ?? []
  const st = (s) => (c) => c.status === s
  const sealedCase = first(cases, (c) => c.status === 'receiving' && sealedOffers(state, c.id).length > 0)
  const editableCase = first(cases, (c) => c.status === 'receiving' && canEdit(c))
  const decidingCase = first(cases, st('deciding'))
  const committeeCase = first(cases, st('committee'))
  const openCase = decidingCase ?? committeeCase
  // Choose: a deciding case whose first open offer needs no committee, else a committee case that approved an offer.
  const direct = cases.find((c) => c.status === 'deciding' && caseOffers(state, c.id).some((o) => canChooseOffer(state, c, o).ok))
  const approved = cases.find((c) => c.status === 'committee' && caseCommittee(state, c).outcome.status === 'approved')
  const chooseCase = direct?.id ?? approved?.id ?? null
  const votingCase = first(cases, (c) => {
    if (c.status !== 'committee' || !user) return false
    const v = caseCommittee(state, c)
    return v.outcome.status === 'open' && v.memberIds.includes(user.id) && !v.votes.some((x) => x.userId === user.id)
  })
  const depositCase = first(cases, st('awaitingDeposit'))
  const bookedCase = first(cases, st('booked'))
  const execCase = first(cases, (c) => ['booked', 'awaitingDeposit', 'invoice', 'dispute'].includes(c.status))
  const invoiceCase = first(cases, st('invoice'))
  const reportCase = invoiceCase ?? first(cases, st('dispute')) ?? first(cases, st('completed'))
  const extrasCase = first(cases, (c) => c.status === 'invoice' && (invoiceView(state, c)?.extras.length ?? 0) > 0)
  const disputeCase = first(cases, (c) => c.status === 'dispute' && !!caseDispute(state, c.id))
  const finalCase = invoiceCase ?? bookedCase
  const teamUser = first(
    state.data.users ?? [],
    (u) => userStatus(u) === 'active' && u.id !== state.session.userId && !u.committee && !pauseRefusal(state, u.id),
  )
  return {
    tokens: {
      sealedCase,
      editableCase,
      openCase,
      decidingCase,
      chooseCase,
      votingCase,
      depositCase,
      bookedCase,
      execCase,
      reportCase,
      extrasCase,
      finalCase,
      disputeTarget: disputeCase ?? extrasCase,
      teamUser,
      ...Object.fromEntries(Object.entries(MORE_TOKENS).map(([k, fn]) => [k, fn(state, user) ?? null])),
    },
    facts: {
      chooseViaCommittee: !direct && !!approved,
      finalSim: !invoiceCase && !!bookedCase,
      disputeOpen: !!disputeCase,
      openViaCommittee: !decidingCase && !!committeeCase,
      teamUser: !!teamUser,
      ...Object.fromEntries(Object.entries(MORE_FACTS).map(([k, fn]) => [k, !!fn(state, user)])),
    },
  }
}

const TOKEN_RE = /:([a-zA-Z]+)/g
export const tokensOf = (s) => [...String(s ?? '').matchAll(TOKEN_RE)].map((m) => m[1]).filter((k) => TOUR_TOKENS.includes(k))
/** Fill the :tokens of `s` (a route, a path or a target) from `values`; a token without a value → null. */
export function fillTokens(s, values, { encode = true } = {}) {
  if (s == null) return s
  let missing = false
  const out = String(s).replace(TOKEN_RE, (m, k) => {
    if (!TOUR_TOKENS.includes(k)) return m
    const v = values?.[k]
    if (v == null) missing = true
    return v == null ? '' : encode ? encodeURIComponent(v) : String(v)
  })
  return missing ? null : out
}

/**
 * The plan of a tour for this user: its steps with tokens filled. A step whose route / path / target names a row that
 * isn't there gets `noRow` (explained at once; the runner offers «رجّعوا بيانات التجربة» on a `seed` tour).
 */
export function planTour(tour, user, { tokens = {}, facts = {} } = {}) {
  return stepsFor(tour, user, facts).map((st) => {
    const out = { ...st }
    delete out.when
    let noRow = false
    for (const f of ['route', 'path', 'target']) {
      if (out[f] == null || !tokensOf(out[f]).length) continue
      const v = fillTokens(out[f], tokens, { encode: f !== 'target' })
      if (v == null) noRow = true
      out[f] = v
    }
    if (noRow) out.noRow = true
    return out
  })
}

/* ------------------------------------------------------------------ progress (map §1.3) */

/** Progress key: the signed-in user + the ?as= view (each view keeps its own runs). */
export const tourUserKey = (state) => `${state.session?.userId ?? 'anon'}:${state.session?.asRole ?? 'me'}`

/** { pending, step, steps, startedAt, runId, done, dismissed } for the current user key. */
export function tourProgress(state, key = tourUserKey(state)) {
  const t = state.tours?.[key] ?? {}
  const pending = t.pending && TOUR_BY_KEY[t.pending] ? t.pending : null
  return {
    pending,
    step: pending && Number.isInteger(t.step) ? t.step : pending ? 0 : null,
    steps: pending && Array.isArray(t.steps) ? t.steps : null,
    startedAt: t.startedAt ?? null,
    runId: t.runId ?? null,
    done: t.done ?? {},
    dismissed: t.dismissed ?? {},
  }
}

/** The running tour of the current user ({ tour, step, steps, startedAt, runId }) or null. */
export function activeTour(state) {
  const p = tourProgress(state)
  return p.pending && p.steps?.length
    ? {
        tour: p.pending,
        step: p.step,
        steps: p.steps,
        startedAt: p.startedAt,
        runId: p.runId,
      }
    : null
}

/**
 * The Help card model for this user: { suggested: Row[], groups: [{ module, tours: Row[] }], total }.
 * Row = { key, minutes, steps (their step count), roles, done, pending }.
 */
export function tourCard(state, user = currentUser(state)) {
  const p = tourProgress(state)
  // Step counts with the live facts, so a `when` step counts only when it would run (e.g. T20 without a teamUser).
  const { facts } = tourTokens(state, user)
  const row = (t) => ({
    key: t.key,
    minutes: t.minutes,
    steps: stepsFor(t, user, facts).length,
    roles: tourRoles(t.key),
    done: !!p.done[t.key],
    pending: p.pending === t.key,
  })
  const mine = toursFor(user)
  return {
    suggested: suggestedFor(user).map(row),
    groups: TOUR_MODULES.map((module) => ({
      module,
      tours: mine.filter((t) => t.module === module).map(row),
    })).filter((g) => g.tours.length),
    total: mine.length,
  }
}

/** The tour modules a page belongs to (user menu «جولة سريعة»), or null on pages without one (Dashboard, notifications). */
export function pageTourModules(pathname, search = '') {
  const segs = String(pathname ?? '/').split('?')[0].split('/').filter(Boolean)
  const tab = new URLSearchParams(String(search ?? '').replace(/^\?/, '')).get('tab')
  const [first, id, sub] = segs
  if (first === 'cases' && id && id !== 'new') {
    // A case page: its offers pages / Offers tab → offers flows; Payment tab → money flows; else the case flows.
    if (['offers', 'compare', 'committee'].includes(sub) || tab === 'offers') return ['offers']
    if (tab === 'payment') return ['money']
    return ['cases']
  }
  const MAP = { beneficiaries: 'beneficiaries', cases: 'cases', offers: 'offers', payments: 'money', reports: 'reports', team: 'team', settings: 'settings', help: 'help' }
  return MAP[first] ? [MAP[first]] : null
}

/**
 * User menu «جولة سريعة» (every page, no trip to Help, like Nabdi Supply): the flows of this page's module that the user
 * can run (`available` = tourKeysFor), in registry order, plus tours that start on this very page (static path), with
 * the page's own tour (`first`, from tourForPage) on top. Pages without a module (Dashboard) get `fallback` (the
 * user's suggested tours).
 */
export function sectionTours(pathname, search = '', available = TOUR_KEYS, first = null, fallback = []) {
  const mods = pageTourModules(pathname, search)
  const path = String(pathname ?? '/').split('?')[0].replace(/\/+$/, '') || '/'
  const startsHere = (t) => {
    const r = t.steps[0]?.route?.split('?')[0]
    return !!r && !r.includes(':') && r === path
  }
  const list = mods
    ? TOURS.filter((t) => !t.shell && available.includes(t.key) && (mods.includes(t.module) || startsHere(t))).map((t) => t.key)
    : fallback.filter((k) => available.includes(k) && !TOUR_BY_KEY[k]?.shell)
  return first && list.includes(first) ? [first, ...list.filter((k) => k !== first)] : list
}

/**
 * V1.1 «جولة سريعة» groups (like Supply v1.5 and the Provider Portal V1.4): { here, section, shell } tour keys.
 *   here    = tours whose `pages` name this page exactly (else, when none does, a matching pattern), the page's own tour
 *             (`first`) on top.
 *   section = the rest of the page's module (sectionTours: registry order; the user's suggested tours off-module).
 *   shell   = app-wide tours (`shell: true`) the user can run.
 */
export function quickTourGroups(pathname, search = '', available = TOUR_KEYS, first = null, fallback = []) {
  const path = String(pathname ?? '/').split('?')[0].replace(/\/+$/, '') || '/'
  const ok = TOURS.filter((t) => available.includes(t.key))
  const exactPage = (p) => !p.includes(':') && !p.endsWith('*')
  const onPattern = (p) => {
    const re = new RegExp(`^${p.replace(/\/+$/, '').replace(/[.?+^$|()[\]{}]/g, '\\$&').replace(/:[a-zA-Z]+/g, '[^/]+').replace(/\*$/, '.*')}$`)
    return re.test(path)
  }
  const pagesOf = (t) => (t.pages ?? (t.steps[0]?.route ? [t.steps[0].route] : [])).map((p) => p.split('?')[0])
  const body = ok.filter((t) => !t.shell)
  let here = body.filter((t) => pagesOf(t).some((p) => exactPage(p) && (p.replace(/\/+$/, '') || '/') === path)).map((t) => t.key)
  if (!here.length) here = body.filter((t) => pagesOf(t).some((p) => !exactPage(p) && onPattern(p))).map((t) => t.key)
  if (first && available.includes(first) && !TOUR_BY_KEY[first]?.shell) here = [first, ...here.filter((k) => k !== first)]
  const section = sectionTours(pathname, search, available, null, fallback).filter((k) => !here.includes(k))
  const shell = ok.filter((t) => t.shell).map((t) => t.key)
  return { here, section, shell }
}

/** D2 «جولة سريعة»: the user's first suggested tour not done yet (else the first suggested). */
export function quickTourFor(state, user = currentUser(state)) {
  const p = tourProgress(state)
  const list = suggestedFor(user)
  return (list.find((t) => !p.done[t.key]) ?? list[0])?.key ?? null
}

export { FLOWS }
