// Team store actions (Wave 7, WAVE7_TEAM_SETTINGS_MAP §5, §8). Every change goes through write() and refuses the
// wrong role ({ ok: false, reason: 'role' }), so a disabled button can't be bypassed. Each success logs an event
// (`by` = the acting user) that the user page's activity reads.
//   inviteUser · changeRole · pauseUser · restoreUser · resendInvite · cancelInvite   → manageTeam (admin)
//   saveCommitteeRule                                                                 → committeeRule (admin)
// Guards: you can't pause or demote yourself; the last active admin can't be paused or demoted; the committee can't
// drop below MIN_COMMITTEE (3) ACTIVE members (removing the add-on or pausing a member); the votes needed follow the
// active members (majority of n, or all n) — invited / paused members stay on the roster but don't vote.
import { write, logEvent } from '@/lib/store/store'
import { DEMO_NOW } from '@/lib/clock'
import { userCan } from './offers'
import { formatMobile, initialsOf, latinDigits, normalizeMobile } from './beneficiaries'
import { ASSIGNABLE_ROLES, DECISIONS, MIN_COMMITTEE, ON_INCOMPLETE, VOTING_HOURS, committeeRule, nextUserId, pauseRefusal, roleTitle, userStatus, votesNeeded, activeAdmins } from './team'

const find = (s, id) => s.data.users.find((u) => u.id === id) ?? null
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Invite form errors: { name?, email?, mobile?, role?, gender? } (keys of team.json invite.errors). */
export function inviteErrors(state, form) {
  const e = {}
  const name = String(form.name ?? '').trim()
  if (name.length < 2) e.name = 'name'
  const email = String(form.email ?? '').trim().toLowerCase()
  if (!EMAIL.test(email)) e.email = 'email'
  else if (state.data.users.some((u) => String(u.email).toLowerCase() === email)) e.email = 'emailTaken'
  if (!normalizeMobile(form.mobile)) e.mobile = 'mobile'
  if (!ASSIGNABLE_ROLES.includes(form.role)) e.role = 'role'
  if (!['f', 'm'].includes(form.gender)) e.gender = 'gender'
  return e
}

/**
 * Keep the committee roster in step with the users' add-on (memberIds = the roster, any status), and the stored size /
 * votes needed in step with the ACTIVE members (committeeRule recomputes them too, so a pause or restore is covered).
 */
function syncCommittee(s, userId, on) {
  const c = s.data.charity.committee ?? (s.data.charity.committee = {})
  const ids = new Set(c.memberIds ?? s.data.users.filter((u) => u.committee).map((u) => u.id))
  if (on) ids.add(userId)
  else ids.delete(userId)
  c.memberIds = s.data.users.map((u) => u.id).filter((id) => ids.has(id))
  const rule = committeeRule(s)
  c.members = rule.members
  c.majority = votesNeeded(rule.decision, rule.members)
}

/** «ادعُ مستخدم» → an invited user U-09… → { ok, id, name } | { ok: false, reason: 'role' | 'invalid', errors }. */
export function inviteUser(form) {
  let out
  write((s) => {
    if (!userCan(s, 'manageTeam')) return void (out = { ok: false, reason: 'role' })
    const errors = inviteErrors(s, form)
    if (Object.keys(errors).length) return void (out = { ok: false, reason: 'invalid', errors })
    const id = nextUserId(s)
    // The id counter only goes up (a cancelled invite's id is never handed out again).
    s.data.charity.nextUserSeq = Number(id.replace(/\D/g, '')) + 1
    const name = String(form.name).trim().replace(/\s+/g, ' ')
    const user = {
      id,
      name: { ar: name, en: name },
      initials: { ar: initialsOf(name), en: initialsOf(name) },
      role: form.role,
      committee: Boolean(form.committee),
      title: roleTitle(form.role, form.gender),
      gender: form.gender,
      status: 'invited',
      email: String(form.email).trim().toLowerCase(),
      mobile: formatMobile(normalizeMobile(form.mobile)),
      invitedOn: DEMO_NOW,
      invitedBy: s.session.userId,
      lastSignIn: null,
      lastSignInCity: null,
      twoStep: false,
      twoStepVia: null,
      votesBefore: 0,
      activity: [],
    }
    s.data.users.push(user)
    if (user.committee) syncCommittee(s, id, true)
    logEvent(s, { type: 'userInvited', userId: id, name: user.name })
    out = { ok: true, id, name }
  })
  return out
}

/**
 * «احفظ الدور»: base role (or none for a committee-only member) + the committee add-on.
 * → { ok } | { ok: false, reason: 'role' | 'notFound' | 'self' | 'lastAdmin' | 'empty' | 'committeeTooSmall' }
 */
export function changeRole(id, { role = null, committee = false } = {}) {
  let out
  write((s) => {
    if (!userCan(s, 'manageTeam')) return void (out = { ok: false, reason: 'role' })
    const u = find(s, id)
    if (!u) return void (out = { ok: false, reason: 'notFound' })
    const nextRole = ASSIGNABLE_ROLES.includes(role) ? role : null
    if (!nextRole && !committee) return void (out = { ok: false, reason: 'empty' })
    const demoting = u.role === 'admin' && nextRole !== 'admin'
    if (demoting && id === s.session.userId) return void (out = { ok: false, reason: 'self' })
    if (demoting && activeAdmins(s).filter((a) => a.id !== id).length === 0) return void (out = { ok: false, reason: 'lastAdmin' })
    if (u.committee && !committee && userStatus(u) === 'active') {
      // Only active members count towards the minimum (an invited / paused one leaving changes nothing).
      if (committeeRule(s).memberIds.length - 1 < MIN_COMMITTEE) return void (out = { ok: false, reason: 'committeeTooSmall' })
    }
    const changed = u.role !== nextRole || Boolean(u.committee) !== Boolean(committee)
    if (!changed) return void (out = { ok: true, unchanged: true })
    const gender = u.gender === 'm' ? 'm' : 'f'
    u.role = nextRole
    u.title = roleTitle(nextRole ?? 'committee', gender)
    delete u.committeeTitle
    if (Boolean(u.committee) !== Boolean(committee)) {
      u.committee = Boolean(committee)
      syncCommittee(s, id, u.committee)
    }
    logEvent(s, { type: 'roleChanged', userId: id, role: nextRole, committee: Boolean(committee) })
    out = { ok: true }
  })
  return out
}

/**
 * «أوقف الحساب» → { ok } | { ok: false, reason: 'role' | 'notFound' | 'self' | 'lastAdmin' | 'committeeTooSmall' |
 * 'notActive' } — a paused committee member stops voting, so the committee can't drop below MIN_COMMITTEE active ones.
 */
export function pauseUser(id) {
  let out
  write((s) => {
    if (!userCan(s, 'manageTeam')) return void (out = { ok: false, reason: 'role' })
    const u = find(s, id)
    if (!u) return void (out = { ok: false, reason: 'notFound' })
    const refusal = pauseRefusal(s, id)
    if (refusal) return void (out = { ok: false, reason: refusal })
    u.status = 'paused'
    u.pausedOn = DEMO_NOW
    if (u.committee) syncCommittee(s, id, true)
    logEvent(s, { type: 'userPaused', userId: id })
    out = { ok: true }
  })
  return out
}

/** «رجّع الحساب» → { ok } | { ok: false, reason: 'role' | 'notFound' | 'notPaused' } */
export function restoreUser(id) {
  let out
  write((s) => {
    if (!userCan(s, 'manageTeam')) return void (out = { ok: false, reason: 'role' })
    const u = find(s, id)
    if (!u) return void (out = { ok: false, reason: 'notFound' })
    if (userStatus(u) !== 'paused') return void (out = { ok: false, reason: 'notPaused' })
    u.status = 'active'
    delete u.pausedOn
    if (u.committee) syncCommittee(s, id, true)
    logEvent(s, { type: 'userRestored', userId: id })
    out = { ok: true }
  })
  return out
}

/** «أعد إرسال الدعوة»: a fresh 7-day link → { ok } | { ok: false, reason: 'role' | 'notFound' | 'notInvited' } */
export function resendInvite(id) {
  let out
  write((s) => {
    if (!userCan(s, 'manageTeam')) return void (out = { ok: false, reason: 'role' })
    const u = find(s, id)
    if (!u) return void (out = { ok: false, reason: 'notFound' })
    if (userStatus(u) !== 'invited') return void (out = { ok: false, reason: 'notInvited' })
    u.remindedAt = DEMO_NOW
    logEvent(s, { type: 'inviteResent', userId: id })
    out = { ok: true }
  })
  return out
}

/**
 * «ألغِ الدعوة»: the invited user is removed (and leaves the committee roster); notifications about them go too, so a
 * later invite never inherits them (ids aren't reused either, see nextUserId).
 */
export function cancelInvite(id) {
  let out
  write((s) => {
    if (!userCan(s, 'manageTeam')) return void (out = { ok: false, reason: 'role' })
    const u = find(s, id)
    if (!u) return void (out = { ok: false, reason: 'notFound' })
    if (userStatus(u) !== 'invited') return void (out = { ok: false, reason: 'notInvited' })
    if (u.committee) syncCommittee(s, id, false)
    s.data.users = s.data.users.filter((x) => x.id !== id)
    s.data.notifications = (s.data.notifications ?? []).filter((n) => n.userId !== id)
    logEvent(s, { type: 'inviteCancelled', userId: id, name: u.name })
    out = { ok: true }
  })
  return out
}

/** Threshold text («50,000» / «٥٠٬٠٠٠») → halalas, or null. */
export function parseThreshold(text) {
  const clean = latinDigits(text).replace(/[٬,\s]/g, '').replace(/٫/g, '.')
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null
  const n = Math.round(Number(clean) * 100)
  return n > 0 ? n : null
}

/**
 * «احفظ القاعدة»: threshold (halalas) · decision ('majority' | 'unanimous') · hours (24 | 48 | 72) · onIncomplete.
 * Writes charity.committee { threshold, decision, majority, members, hours, onIncomplete } (the roster kept; majority /
 * members = the active members now). The threshold applies at once to which cases need the committee; the decision,
 * hours and on-incomplete apply to cases sent AFTER the save — a vote already in progress keeps the members, votes
 * needed, decision and on-incomplete stored on its case when it was sent (sendToCommittee).
 */
export function saveCommitteeRule({ threshold, decision, hours, onIncomplete }) {
  let out
  write((s) => {
    if (!userCan(s, 'committeeRule')) return void (out = { ok: false, reason: 'role' })
    if (!(Number.isInteger(threshold) && threshold > 0)) return void (out = { ok: false, reason: 'invalid', errors: { threshold: 'threshold' } })
    if (!DECISIONS.includes(decision) || !VOTING_HOURS.includes(Number(hours)) || !ON_INCOMPLETE.includes(onIncomplete)) return void (out = { ok: false, reason: 'invalid', errors: {} })
    const rule = committeeRule(s)
    const n = rule.memberIds.length
    s.data.charity.committee = {
      ...(s.data.charity.committee ?? {}),
      threshold,
      decision,
      majority: votesNeeded(decision, n),
      members: n,
      hours: Number(hours),
      onIncomplete,
      memberIds: rule.rosterIds,
    }
    logEvent(s, { type: 'committeeRuleSaved', threshold, decision, hours: Number(hours), onIncomplete })
    out = { ok: true }
  })
  return out
}
