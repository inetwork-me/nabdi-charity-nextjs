// Team & roles model (Wave 7, docs/WAVE7_TEAM_SETTINGS_MAP.md §3.1–3.4, §7–8). Pure functions over the store document:
// every count is computed (never the Figma numbers): Users stats, role-card counts, the committee rule + members with
// their vote counts (seed votesBefore + live votes), recent committee decisions, a user's abilities and activity.
import { charityCan, CHARITY_ROLES } from '@/components/portal/compositions/records/charity-permissions'
import { committeeOutcome, COMMITTEE_HOURS, COMMITTEE_MAJORITY, COMMITTEE_THRESHOLD } from './money'
import { rolesOf } from './roles'

export const USER_STATUSES = ['active', 'paused', 'invited']
export const STATUS_TONE = { active: 'success', paused: 'secondary', invited: 'warning' }
/** Base roles a user can be given (Invite / Change role); committee is the add-on checkbox. */
export const ASSIGNABLE_ROLES = ['admin', 'caseManager', 'finance', 'viewer']
/** Users filter: the 4 base roles + committee member. */
export const ROLE_FILTERS = [...ASSIGNABLE_ROLES, 'committee']

export const userStatus = (u) => (USER_STATUSES.includes(u?.status) ? u.status : 'active')
export const findUser = (s, id) => s.data.users.find((u) => u.id === id) ?? null
export const genderOf = (u) => (u?.gender === 'm' ? 'male' : 'female')

/** The role key a user's main badge shows: base role, or 'committee' for a committee-only member. */
export const mainRole = (u) => u?.role ?? (u?.committee ? 'committee' : null)

/* ---------------- Users ---------------- */

/** Stats row (§3.1): users (active · paused), pending invites (first one + when), committee, two-step. */
export function teamStats(state) {
  const users = state.data.users
  const by = (st) => users.filter((u) => userStatus(u) === st)
  const invited = by('invited').sort((a, b) => String(b.invitedOn).localeCompare(String(a.invitedOn)))
  const rule = committeeRule(state)
  const signedUp = users.filter((u) => userStatus(u) !== 'invited')
  return {
    users: { total: users.length, active: by('active').length, paused: by('paused').length, invited: invited.length },
    invites: { count: invited.length, latest: invited[0] ?? null },
    committee: { count: rule.memberIds.length, majority: rule.majority, decision: rule.decision },
    twoStep: { on: users.filter((u) => u.twoStep).length, total: users.length, allActive: by('active').every((u) => u.twoStep) },
  }
}

/** Role-card counts (§3.2): base roles incl. paused + invited; committee = add-on holders. */
export function roleCounts(state) {
  const out = Object.fromEntries(CHARITY_ROLES.map((r) => [r.key, 0]))
  for (const u of state.data.users) {
    if (u.role && out[u.role] != null) out[u.role] += 1
    if (u.committee) out.committee += 1
  }
  return out
}

const norm = (v) =>
  String(v ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[ً-ٟ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .trim()

/** Users rows (seed order), filtered by search (name in either language or email), role and status. */
export function teamRows(state, { q = '', role = '', status = '' } = {}) {
  const needle = norm(q)
  return state.data.users.filter((u) => {
    if (role && !(role === 'committee' ? u.committee : u.role === role)) return false
    if (status && userStatus(u) !== status) return false
    if (!needle) return true
    return [u.name?.ar, u.name?.en, u.email].some((x) => norm(x).includes(needle))
  })
}

/** Admins who can still sign in (the last one can't be paused or demoted). */
export const activeAdmins = (state) => state.data.users.filter((u) => u.role === 'admin' && userStatus(u) === 'active')

/** Next user id U-09, U-10 … */
export function nextUserId(state) {
  const max = state.data.users.reduce((m, u) => Math.max(m, Number(String(u.id).replace(/\D/g, '')) || 0), 0)
  return `U-${String(max + 1).padStart(2, '0')}`
}

/** The charity admin (for «مديرة الجمعية» wording + the bank OTP mobile). */
export const charityAdmin = (state) => state.data.users.find((u) => u.id === state.data.charity.contactUserId) ?? activeAdmins(state)[0] ?? null

/* ---------------- committee ---------------- */

export const DECISIONS = ['majority', 'unanimous']
export const VOTING_HOURS = [24, 48, 72]
export const ON_INCOMPLETE = ['admin', 'extend']
export const MIN_COMMITTEE = 3

/** Votes needed for a decision with n members. */
export const votesNeeded = (decision, n) => (decision === 'unanimous' ? n : Math.floor(n / 2) + 1)

/** The committee rule as the pages read it (defaults when an older document lacks a field). */
export function committeeRule(state) {
  const c = state.data.charity.committee ?? {}
  const memberIds = (c.memberIds ?? state.data.users.filter((u) => u.committee).map((u) => u.id)).filter((id) => state.data.users.some((u) => u.id === id))
  const n = memberIds.length
  const decision = c.decision ?? (c.majority != null && c.majority >= n && n > 0 ? 'unanimous' : 'majority')
  return {
    threshold: c.threshold ?? COMMITTEE_THRESHOLD,
    decision,
    majority: c.majority ?? COMMITTEE_MAJORITY,
    members: n,
    hours: c.hours ?? COMMITTEE_HOURS,
    onIncomplete: c.onIncomplete ?? 'admin',
    memberIds,
  }
}

/** Members (rule order) with how many cases each voted on: seed history + distinct live votes. */
export function committeeMembers(state) {
  const { memberIds } = committeeRule(state)
  return memberIds
    .map((id) => findUser(state, id))
    .filter(Boolean)
    .map((user) => {
      const live = new Set(state.data.votes.filter((v) => v.userId === user.id).map((v) => v.caseId)).size
      return { user, votedCount: (user.votesBefore ?? 0) + live }
    })
}

/**
 * Recent committee decisions (§3.3): cases at the committee now (open: closes, voted / size) and decided ones
 * (approved with the chosen offer, or declined → republished). Newest first.
 */
export function committeeDecisions(state) {
  const { cases, offers, votes, providers } = state.data
  const rule = committeeRule(state)
  const out = []
  for (const c of cases) {
    if (c.status === 'committee' && c.committee) {
      const size = (c.committee.memberIds ?? rule.memberIds).length || rule.members
      const list = votes.filter((v) => v.caseId === c.id)
      const outcome = committeeOutcome(list, { majority: rule.majority, members: size })
      out.push({ caseId: c.id, title: c.title, kind: 'open', voted: list.length, size, closesAt: c.committee.closesAt ?? null, sortAt: c.committee.sentAt ?? '', outcome: outcome.status })
    } else if (c.committeeDecision) {
      const d = c.committeeDecision
      const approved = d.result === 'approved'
      const offer = approved ? offers.find((o) => o.id === c.offerId) : null
      const provider = offer ? providers.find((p) => p.id === offer.providerId) : null
      const on = d.on ?? c.chosenOn ?? null
      out.push({
        caseId: c.id,
        title: c.title,
        kind: approved ? 'approved' : c.status === 'republished' ? 'republished' : 'declined',
        voted: d.votes,
        size: d.of ?? rule.members,
        on,
        sortAt: on ?? '',
        total: offer?.total ?? c.total ?? null,
        provider: provider ? (provider.short ?? provider.name) : null,
      })
    }
  }
  return out.sort((a, b) => String(b.sortAt).localeCompare(String(a.sortAt)))
}

/* ---------------- what a user can do ---------------- */

/**
 * «وش تقدر تسوي» items (§3.4, gap §10.6): one per group of matrix rows the user can do, in a fixed order. Each item =
 * { key, icon, sub?: key of the sub line }. Copy per key × gender lives in team.json (abilities.*).
 */
export function abilitiesFor(user) {
  const roles = rolesOf(user)
  const can = (ability, ctx) => charityCan(roles, ability, ctx)
  const items = []
  if (can('publishCase')) items.push({ key: 'cases', icon: 'clipboard-text' })
  if (can('editBeneficiaries')) items.push({ key: can('socialAssessment') ? 'beneficiariesSocial' : 'beneficiaries', icon: 'profile-2-user' })
  if (can('chooseProvider')) items.push({ key: 'choose', icon: 'task' })
  if (can('vote')) items.push({ key: 'vote', icon: 'security-user' })
  if (can('releasePayments')) items.push({ key: can('approveInvoices') ? 'money' : 'release', icon: 'wallet-money' })
  else if (can('seePayments')) items.push({ key: 'seePayments', icon: 'wallet-money' })
  if (can('openDispute')) items.push({ key: 'disputeAll', icon: 'danger' })
  else if (can('openDispute', { nonMoney: true })) items.push({ key: 'disputeNonMoney', icon: 'danger' })
  if (can('reports')) items.push({ key: 'reports', icon: 'chart' })
  if (can('manageTeam')) items.push({ key: 'team', icon: 'user-add' })
  if (can('editCharity')) items.push({ key: 'charity', icon: 'building-3' })
  if (!can('publishCase') && !can('vote') && can('viewOffers')) items.unshift({ key: 'viewOffers', icon: 'eye' })
  return items
}

/* ---------------- activity ---------------- */

/** Log / seed event types the user page can name (others are skipped). */
export const ACTIVITY_TYPES = [
  'casePublished',
  'caseEdited',
  'caseExtended',
  'caseCancelled',
  'sentToCommittee',
  'voted',
  'offerChosen',
  'depositReleased',
  'paymentReleased',
  'invoiceApproved',
  'disputeOpened',
  'beneficiaryAdded',
  'beneficiaryEdited',
  'beneficiaryNote',
  'beneficiaryAssessed',
  'beneficiaryArchived',
  'beneficiaryRestored',
  'userInvited',
  'roleChanged',
  'userPaused',
  'userRestored',
  'inviteResent',
  'inviteCancelled',
  'committeeRuleSaved',
  'charityInfoSaved',
  'documentRenewed',
  'bankChangeRequested',
  'policySaved',
]

/**
 * A user's recent activity (§3.4): derived from the records (who published / sent / voted / released / noted /
 * assessed), the user's seeded `activity`, and the store log (`by`). Deduped by type + record (the timed entry wins),
 * newest first. Entry: { key, type, at (ISO datetime) | on (ISO date), caseId?, beneficiaryId?, userId?, … }.
 */
export function userActivity(state, userId, limit = 5) {
  const { cases, votes, transactions, beneficiaries, users } = state.data
  const user = users.find((u) => u.id === userId)
  const list = []
  const add = (e) => list.push({ ...e, key: `${e.type}:${e.caseId ?? e.beneficiaryId ?? e.userId ?? e.id ?? e.section ?? ''}` })
  for (const c of cases) {
    if (c.publishedBy === userId && c.publishedAt) add({ type: 'casePublished', caseId: c.id, at: c.publishedAt })
    if (c.committee?.sentBy === userId && c.committee.sentAt) add({ type: 'sentToCommittee', caseId: c.id, at: c.committee.sentAt })
  }
  for (const v of votes) if (v.userId === userId) add({ type: 'voted', caseId: v.caseId, at: v.at })
  for (const t of transactions) {
    if (t.approvedBy === userId && t.direction === 'out' && t.status === 'paid') add({ type: t.kind === 'deposit' ? 'depositReleased' : 'paymentReleased', caseId: t.caseId, id: t.id, at: t.at })
  }
  for (const b of beneficiaries) {
    if (b.note?.by === userId) add({ type: 'beneficiaryNote', beneficiaryId: b.id, on: b.note.on })
    if (b.social?.assessedBy === userId && b.social.assessedOn) add({ type: 'beneficiaryAssessed', beneficiaryId: b.id, on: b.social.assessedOn })
    if (b.addedBy === userId && b.addedOn) add({ type: 'beneficiaryAdded', beneficiaryId: b.id, on: b.addedOn })
  }
  for (const e of user?.activity ?? []) add(e)
  for (const e of state.log ?? []) {
    if (e.by !== userId || !ACTIVITY_TYPES.includes(e.type)) continue
    // A log event on another user names them (userId); the actor is `by`.
    add({ ...e, userId: e.userId ?? e.targetId })
  }
  const when = (e) => e.at ?? (e.on ? `${e.on}T00:00:00+03:00` : '')
  const byKey = new Map()
  for (const e of list) {
    const prev = byKey.get(e.key)
    // Same record + type: keep the newest; a timed entry beats a date-only one on the same day.
    if (!prev || when(e) > when(prev) || (!prev.at && e.at && String(e.at).slice(0, 10) === prev.on)) byKey.set(e.key, e)
  }
  return [...byKey.values()].sort((a, b) => when(b).localeCompare(when(a))).slice(0, limit)
}

/* ---------------- titles ---------------- */

const TITLES = {
  admin: { f: 'مديرة الجمعية', m: 'مدير الجمعية', en: 'Charity admin' },
  caseManager: { f: 'مسؤولة حالات', m: 'مسؤول حالات', en: 'Case manager' },
  finance: { f: 'مسؤولة مالية', m: 'مسؤول مالي', en: 'Finance officer' },
  viewer: { f: 'مطّلعة', m: 'مطّلع', en: 'Viewer' },
  committee: { f: 'عضو اللجنة', m: 'عضو اللجنة', en: 'Committee member' },
}

/** The gendered role title stored on a user ({ ar, en }), as the seed draws it («مسؤولة حالات»). */
export function roleTitle(role, gender = 'm') {
  const t = TITLES[role] ?? TITLES.committee
  return { ar: gender === 'f' ? t.f : t.m, en: t.en }
}
