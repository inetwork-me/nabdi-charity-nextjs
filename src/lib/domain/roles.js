// Roles (brief §6h, DESIGN_LOG "Flow → roles"). A user has ONE base role + an optional committee add-on:
//   admin «مدير الجمعية» · caseManager «مسؤول الحالات» · finance «المسؤول المالي» · viewer «مطّلع» (+ committee «عضو اللجنة»)
// Abilities come from the permission matrix drawn in Figma (C 2016:1613, compositions/records/charity-permissions.js);
// EXTRA_ABILITIES covers flows the matrix doesn't draw. FLOWS = the 25-flow table (tours list + role labels).
// Role-only actions stay visible but disabled with a tooltip naming who can do them (useCan / disabledReason).
import { CHARITY_ROLES, charityCan } from '@/components/portal/compositions/records/charity-permissions'

export const BASE_ROLES = ['admin', 'caseManager', 'finance', 'viewer']
export const ROLE_LABELS = Object.fromEntries(CHARITY_ROLES.map((r) => [r.key, r.label]))

/** The role keys a user holds: base role + 'committee' when they have the add-on. */
export function rolesOf(user) {
  if (!user) return []
  // A committee-only member (U-05 in Figma) has no base role.
  return [user.role, user.committee && 'committee'].filter(Boolean)
}

/** Abilities the drawn matrix doesn't cover (from the flow → roles table). */
const EXTRA_ABILITIES = {
  sendToBeneficiary: ['admin', 'caseManager'], // flow 12
  reviewReport: ['admin', 'caseManager'], // flow 15
  messageProvider: ['admin', 'caseManager', 'finance'], // Wave 5 (not in the matrix; viewers read only)
  replyDispute: ['admin', 'caseManager', 'finance'], // flow 17: a reply is non-money (matrix «غير مالي»)
  exportPayments: ['admin', 'finance'], // flow 18: statements export (viewer reads)
  sendToFinance: ['admin', 'finance'], // flow 18: email an invoice to the finance officer
  exportBeneficiaries: ['admin', 'caseManager'], // Wave 6: the export holds personal data
  committeeRule: ['admin'], // flow 21
  casePolicy: ['admin'], // flow 23 (finance reads)
  charityNotificationPrefs: ['admin'], // flow 24 (charity-wide)
  ownNotificationPrefs: ['admin', 'caseManager', 'finance', 'viewer', 'committee'], // flow 24 (own)
  followExecution: ['admin', 'caseManager', 'finance', 'viewer', 'committee'], // flow 13
  help: ['admin', 'caseManager', 'finance', 'viewer', 'committee'], // flow 25
}

/** Can this user do the ability? ctx.nonMoney for disputes (case manager: non-money only). */
export function can(user, ability, ctx = {}) {
  const roles = rolesOf(user)
  if (EXTRA_ABILITIES[ability]) return roles.some((r) => EXTRA_ABILITIES[ability].includes(r))
  return charityCan(roles, ability, ctx)
}

/** The roles allowed an ability (for the disabled tooltip «يسويها: …»). */
export function rolesFor(ability) {
  if (EXTRA_ABILITIES[ability]) return EXTRA_ABILITIES[ability]
  return CHARITY_ROLES.map((r) => r.key).filter((key) => charityCan(key === 'committee' ? ['committee'] : [key], ability))
}

/** The 25 flows (DESIGN_LOG "Flow → roles"); roles = who the guided tour is listed for. 'public' = before sign-in. */
export const FLOWS = [
  { n: 1, key: 'register', roles: ['public'] },
  { n: 2, key: 'signIn', roles: ['all'] },
  { n: 3, key: 'addBeneficiary', roles: ['admin', 'caseManager'] },
  { n: 4, key: 'publishCase', roles: ['admin', 'caseManager'] },
  { n: 5, key: 'editCase', roles: ['admin', 'caseManager'] },
  { n: 6, key: 'readOffers', roles: ['all'] },
  { n: 7, key: 'compareOffers', roles: ['admin', 'caseManager', 'committee', 'finance'] },
  { n: 8, key: 'sendToCommittee', roles: ['admin', 'caseManager'] },
  { n: 9, key: 'vote', roles: ['committee'] },
  { n: 10, key: 'chooseProvider', roles: ['admin', 'caseManager'] },
  { n: 11, key: 'payDeposit', roles: ['admin', 'finance'] },
  { n: 12, key: 'sendToBeneficiary', roles: ['admin', 'caseManager'] },
  { n: 13, key: 'followExecution', roles: ['all'] },
  { n: 14, key: 'approveExtra', roles: ['admin', 'finance'] },
  { n: 15, key: 'reviewReport', roles: ['admin', 'caseManager'] },
  { n: 16, key: 'payFinal', roles: ['admin', 'finance'] },
  { n: 17, key: 'dispute', roles: ['admin', 'finance', 'caseManager'] },
  { n: 18, key: 'payments', roles: ['admin', 'finance', 'viewer'] },
  { n: 19, key: 'reports', roles: ['admin', 'finance', 'viewer'] },
  { n: 20, key: 'manageTeam', roles: ['admin'] },
  { n: 21, key: 'committeeRule', roles: ['admin'] },
  { n: 22, key: 'charityProfile', roles: ['admin'] },
  { n: 23, key: 'bankPolicy', roles: ['admin', 'finance'] },
  { n: 24, key: 'notificationPrefs', roles: ['all'] },
  { n: 25, key: 'help', roles: ['all'] },
]
export const FLOW_BY_KEY = Object.fromEntries(FLOWS.map((f) => [f.key, f]))

/** Is a flow's tour listed for this user? */
export function flowForUser(flow, user) {
  if (flow.roles.includes('all')) return true
  const roles = rolesOf(user)
  return flow.roles.some((r) => roles.includes(r))
}

/** Dev-only `?as=<role>` (brief §6h): a base role key, or "committee" for a case manager with the add-on. */
export function roleOverride(as) {
  if (!as) return null
  if (BASE_ROLES.includes(as)) return { role: as, committee: false }
  if (as === 'committee') return { role: 'caseManager', committee: true }
  return null
}
