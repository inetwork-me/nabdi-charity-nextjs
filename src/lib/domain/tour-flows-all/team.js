// Every-flow tours (V1.1): team, ids 700–799. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-team.json. Inventory: docs/tours-inventory/team.md. Walker: tests/walker/samples/team.mjs.
// Everyone reads every Team tab (flow null tours); changes need `manageTeam` (flow manageTeam = the admin). The core
// tours already cover the invite + the user page's change role / pause / restore (invite-user) and the rule (committee-rule).
import { userStatus } from '../team'

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {
  /** A paused account (seed U-07). */
  pausedUser: (state) => (state.data.users ?? []).find((u) => userStatus(u) === 'paused')?.id ?? null,
  /** An invite nobody accepted yet (seed U-08). */
  invitedUser: (state) => (state.data.users ?? []).find((u) => userStatus(u) === 'invited')?.id ?? null,
  /** Another active member (not the signed-in user): opened from the list. */
  activeUser: (state) => (state.data.users ?? []).find((u) => userStatus(u) === 'active' && u.id !== state.session?.userId)?.id ?? null,
}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {}

const S = (key, advanceOn, rest = {}) => ({ key, advanceOn, ...rest })
/** A row's ⋯ (DropdownMenu ≥ 768, Bottom Sheet below). */
const MORE = (token) => `[data-row=":${token}"] button[aria-haspopup]`
// The Users tab's own filter bar (it sits right before the team figures): a selector no other page shares.
const SEARCH = '[data-slot="filter-bar"]:has(~ [data-tour="team-stats"]) input'
const SHOW_RESULTS = '[role=dialog]:not([data-tour-card]) [data-slot$="footer"] button:not([data-variant="outline"])'
const FILTER_SHEET = '[data-slot="filter-bar"] button[aria-haspopup="dialog"]'

export const TOURS = [
  {
    id: 700,
    key: 'team-search',
    module: 'team',
    flow: null,
    pages: ['/team'],
    // Find a member by name or email, then open their page.
    steps: [
      S('search', 'input', { route: '/team', target: SEARCH }),
      S('row', 'route', { target: '[data-row]', path: '/team/users/*' }),
      S('page', 'manual', { target: 'user-head' }),
    ],
  },
  {
    id: 701,
    key: 'team-filter',
    module: 'team',
    flow: null,
    pages: ['/team'],
    // Role and status filters (below 1024 they sit behind the filter button), the stats.
    steps: [
      S('stats', 'manual', { route: '/team', target: 'team-stats' }),
      S('sheet', 'click', { target: FILTER_SHEET, optional: true }),
      S('role', 'input', { target: 'team-filter-role' }),
      S('status', 'input', { target: 'team-filter-status' }),
      // Below 1024 the filters sit in a sheet: «اعرض النتائج» closes it (its non-outline footer button).
      S('show', 'click', { target: SHOW_RESULTS, optional: true }),
      S('results', 'manual', { target: '[data-slot="filter-bar"]' }),
    ],
  },
  {
    id: 702,
    key: 'team-user-page',
    module: 'team',
    flow: null,
    pages: ['/team/users/:id'],
    // A member's page, read only: who they are, the account, what the role lets them do, the latest activity.
    steps: [
      S('open', 'route', { route: '/team', target: '[data-row=":activeUser"]', path: '/team/users/:activeUser' }),
      S('head', 'manual', { target: 'user-head' }),
      S('account', 'manual', { target: 'user-account' }),
      S('can', 'manual', { target: 'user-can', optional: true }),
      S('activity', 'manual', { target: 'user-activity' }),
    ],
  },
  {
    id: 703,
    key: 'team-roles',
    module: 'team',
    flow: null,
    pages: ['/team?tab=roles'],
    // Roles & permissions, read only: the 5 role cards, the committee add-on, the matrix.
    steps: [
      S('tab', 'route', { route: '/team', target: 'tab-roles', path: '/team?tab=roles' }),
      S('cards', 'manual', { target: 'team-role-cards' }),
      S('addOn', 'manual', { target: 'team-addon' }),
      S('matrix', 'manual', { target: '[data-slot="permission-matrix"]' }),
    ],
  },
  {
    id: 704,
    key: 'team-committee',
    module: 'team',
    flow: null,
    pages: ['/team?tab=committee'],
    // The committee tab, read only: the rule, the latest decisions, the members, then one member's page.
    steps: [
      S('tab', 'route', { route: '/team', target: 'tab-committee', path: '/team?tab=committee' }),
      S('rule', 'manual', { target: 'committee-rule' }),
      S('decisions', 'manual', { target: 'committee-decisions' }),
      S('members', 'manual', { target: 'committee-roster' }),
      S('privacy', 'manual', { target: 'committee-privacy' }),
      S('member', 'route', { target: '[data-tour="committee-roster"] a', path: '/team/users/*' }),
    ],
  },
  {
    id: 705,
    key: 'team-committee-decision',
    module: 'team',
    flow: null,
    pages: ['/team?tab=committee'],
    // A decision row opens its case (the vote page while it is still at the committee).
    steps: [
      S('decisions', 'manual', { route: '/team?tab=committee', target: 'committee-decisions' }),
      S('open', 'route', { target: '[data-tour="committee-decisions"] a', path: '/cases/*' }),
    ],
  },
  {
    id: 706,
    key: 'team-row-role',
    module: 'team',
    flow: 'manageTeam',
    ability: 'manageTeam',
    pages: ['/team'],
    // Change a role from the list: ⋯ › «غيّر الدور», pick, save.
    steps: [
      S('more', 'click', { route: '/team', target: MORE('teamUser') }),
      S('item', 'click', { target: 'team-row-role' }),
      S('pick', 'input', { target: 'role-options' }),
      S('save', 'gone', { target: 'dialog-confirm' }),
    ],
  },
  {
    id: 707,
    key: 'team-row-pause',
    module: 'team',
    flow: 'manageTeam',
    ability: 'manageTeam',
    pages: ['/team'],
    // Pause an account from the list, then restore it from the same ⋯.
    steps: [
      S('more', 'click', { route: '/team', target: MORE('teamUser') }),
      S('item', 'click', { target: 'team-row-pause' }),
      S('confirm', 'gone', { target: 'dialog-confirm' }),
      S('again', 'click', { target: MORE('teamUser') }),
      S('restore', 'click', { target: 'team-row-restore' }),
    ],
  },
  {
    id: 708,
    key: 'team-resend-invite',
    module: 'team',
    flow: 'manageTeam',
    ability: 'manageTeam',
    pages: ['/team'],
    // An invite nobody accepted: ⋯ › «أعد إرسال الدعوة».
    steps: [
      S('row', 'manual', { route: '/team', target: '[data-row=":invitedUser"]' }),
      S('more', 'click', { target: MORE('invitedUser') }),
      S('resend', 'click', { target: 'team-row-resend' }),
    ],
  },
  {
    id: 709,
    key: 'team-cancel-invite',
    module: 'team',
    flow: 'manageTeam',
    ability: 'manageTeam',
    pages: ['/team/users/:id'],
    // On an invited member's page: «ألغِ الدعوة», confirm, back on the list.
    steps: [
      S('page', 'manual', { route: '/team/users/:invitedUser', target: 'user-head' }),
      S('cancel', 'click', { target: 'page-secondary' }),
      S('confirm', 'gone', { target: 'dialog-confirm' }),
      S('list', 'manual', { route: '/team', target: 'team-stats' }),
    ],
  },
  {
    id: 710,
    key: 'team-restore-user',
    module: 'team',
    flow: 'manageTeam',
    ability: 'manageTeam',
    pages: ['/team/users/:id'],
    // A paused member's page: what pausing means, «رجّع الحساب».
    steps: [
      S('page', 'manual', { route: '/team/users/:pausedUser', target: 'user-head' }),
      S('can', 'manual', { target: 'user-can', optional: true }),
      S('restore', 'click', { target: 'page-secondary' }),
    ],
  },
  {
    id: 711,
    key: 'team-add-member',
    module: 'team',
    flow: 'manageTeam',
    ability: 'manageTeam',
    pages: ['/team?tab=committee'],
    // «أضف عضو» on the committee: the invite with «عضو اللجنة» already ticked.
    steps: [
      S('add', 'click', { route: '/team?tab=committee', target: 'committee-add-member' }),
      S('who', 'input', { target: 'field-invite-name' }),
      S('email', 'input', { target: 'field-invite-email', match: '@' }),
      S('mobile', 'input', { target: 'field-invite-mobile' }),
      S('role', 'input', { target: 'field-invite-role' }),
      S('gender', 'input', { target: 'field-invite-gender' }),
      S('send', 'gone', { target: 'dialog-confirm' }),
    ],
  },
]
