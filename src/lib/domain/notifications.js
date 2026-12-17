// Notifications (Wave 7, WAVE7_NOTIFICATIONS_HELP_MAP §3.1, §7.1, §8). Pure: every function takes the store state.
//   groups   «اليوم» today · «أمس» yesterday · «هالأسبوع» the 5 days before (= the last 7 days incl. today; 3 Rajab
//            is the Saturday of the previous week and Figma still puts it there) · «أقدم» older (not drawn).
//   time     today / yesterday → spoken Saudi clock «9:55 الصبح» · older → Hijri day without year (year if not 1448).
//   tabs     all · action (the item behind the action is STILL open, read or not) · unread.
//   links    notificationHref = where the row (and its action) goes; isOpen = the item still needs that action.
//   roles    the list is the charity's (one list for everyone); a user without the action's ability sees the button
//            disabled with the role tooltip (actionState().allowed).
import { DEMO_NOW, DEMO_TODAY } from '@/lib/clock'
import { addDays, formatHijri, toHijri } from '@/lib/dates'
import { daysBetween, formatClock } from '@/lib/format'
import { committeeView } from './offers'
import { caseCommittee } from './team'
import { currentUser } from './session'
import { can } from './roles'

/** Preference rows a notification belongs to (Settings › Notifications matrix, WAVE1_SEED_MAP §1e). */
export const NOTE_KINDS = ['offers', 'decision', 'vote', 'dateConfirmed', 'invoice', 'payment', 'document', 'statement', 'invite', 'chosen', 'dispute']

export const NOTE_GROUPS = ['today', 'yesterday', 'week', 'older']
export const NOTE_TABS = ['all', 'action', 'unread']

/** The ability each action button needs (roles.js). */
export const ACTION_ABILITY = { vote: 'vote', review: 'approveInvoices', release: 'releasePayments', renew: 'editCharity' }

/** A document counts as "expiring" (Renew still open) within this many days of its end (Settings expiry warning). */
export const RENEW_WINDOW_DAYS = 60

/** The Riyadh calendar day of an ISO datetime (or an ISO date). */
export const riyadhDay = (iso) => (String(iso).includes('T') ? new Date(new Date(iso).getTime() + 3 * 3600000).toISOString().slice(0, 10) : String(iso).slice(0, 10))

/** Newest first; ties by id (N-0109 before N-0108). */
export function sortNotes(list) {
  return [...list].sort((a, b) => (a.at === b.at ? String(b.id).localeCompare(String(a.id)) : new Date(b.at) - new Date(a.at)))
}

/** 'today' | 'yesterday' | 'week' | 'older' for a notification at the demo clock. */
export function noteGroup(n, now = DEMO_NOW) {
  const days = daysBetween(riyadhDay(n.at), riyadhDay(now))
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days <= 6) return 'week'
  return 'older'
}

/** [{ key, items }] in the drawn order, empty groups dropped. */
export function groupNotifications(list, now = DEMO_NOW) {
  const sorted = sortNotes(list)
  return NOTE_GROUPS.map((key) => ({ key, items: sorted.filter((n) => noteGroup(n, now) === key) })).filter((g) => g.items.length)
}

/** «9:55 الصبح» / "9:55 AM" today and yesterday; «4 رجب» / "4 Rajab" before (the year only when it isn't this one). */
export function noteTime(n, locale = 'ar', now = DEMO_NOW) {
  const g = noteGroup(n, now)
  if (g === 'today' || g === 'yesterday') return formatClock(n.at, locale)
  const d = riyadhDay(n.at)
  return formatHijri(d, locale, { year: toHijri(d).year !== toHijri(riyadhDay(now)).year })
}

const findCase = (state, id) => (id ? (state.data.cases.find((c) => c.id === id) ?? null) : null)
const enc = encodeURIComponent

/** Where an action button goes (decided: vote → committee, review / release → the case's Payment tab, renew → Documents). */
export function actionHref(n) {
  if (!n?.action) return null
  if (n.action === 'vote' && n.caseId) return `/cases/${enc(n.caseId)}/committee`
  if ((n.action === 'review' || n.action === 'release') && n.caseId) return `/cases/${enc(n.caseId)}?tab=payment`
  if (n.action === 'renew') return `/settings/documents?renew=${enc(n.docKey ?? 'authLetter')}`
  return n.href ?? null
}

/**
 * Where the notification itself goes (the row link). Action rows go where their action goes; then a team member →
 * their profile; an invoice → the invoice page; a case → its Offers tab (offers news) or Payment tab; else `href`.
 */
export function notificationHref(state, n) {
  if (!n) return null
  if (n.action) return actionHref(n)
  if (n.userId) return `/team/users/${enc(n.userId)}`
  if (n.invoiceId) return `/payments/invoices/${enc(n.invoiceId)}`
  if (n.caseId && findCase(state, n.caseId)) return n.kind === 'offers' || n.kind === 'decision' ? `/cases/${enc(n.caseId)}?tab=offers` : `/cases/${enc(n.caseId)}?tab=payment`
  return n.href ?? null
}

/** The charity document a Renew notification is about. */
const noteDoc = (state, n) => state.data.charity?.documents?.find((d) => d.key === (n.docKey ?? 'authLetter')) ?? null

/** Does the item behind the action still need it? (live: voted / approved / released / renewed → false) */
export function isOpen(state, n) {
  if (!n?.action) return false
  const c = findCase(state, n.caseId)
  switch (n.action) {
    case 'vote': {
      if (c?.status !== 'committee') return false
      if (committeeView(state, c).outcome.status !== 'open') return false
      return !state.data.votes.some((v) => v.caseId === c.id && v.userId === state.session.userId)
    }
    case 'review':
      return c?.status === 'invoice'
    case 'release':
      return c?.status === 'awaitingDeposit' && Boolean(c.dateConfirmedAt)
    case 'renew': {
      const d = noteDoc(state, n)
      if (!d?.expires || d.review || d.renewal || d.renewedOn) return false // review = renewal sent (settings-actions renewDocument)
      return d.expires <= addDays(DEMO_TODAY, RENEW_WINDOW_DAYS)
    }
    default:
      return false
  }
}

/** { open, allowed, ability } for the row's action button (allowed = the signed-in user may do it). */
export function actionState(state, n) {
  if (!n?.action) return { open: false, allowed: false, ability: null }
  const ability = ACTION_ABILITY[n.action] ?? null
  const user = currentUser(state)
  let allowed = ability ? can(user, ability) : false
  if (allowed && n.action === 'vote') {
    // Only the members the case went to can vote on it (castVote's rule; older cases: the charity's active members).
    const c = findCase(state, n.caseId)
    allowed = c ? caseCommittee(state, c).memberIds.includes(user?.id) : false
  }
  return { open: isOpen(state, n), allowed, ability }
}

export const unreadCount = (state) => state.data.notifications.filter((n) => !n.read).length

/** The rows of a tab (all · action · unread), newest first. */
export function notesForTab(state, tab = 'all') {
  const list = state.data.notifications
  if (tab === 'unread') return sortNotes(list.filter((n) => !n.read))
  if (tab === 'action') return sortNotes(list.filter((n) => isOpen(state, n)))
  return sortNotes(list)
}

/** Everything the page renders, per tab: groups with each row's link and action state. */
export function notificationsView(state, tab = 'all', now = DEMO_NOW) {
  const groups = groupNotifications(notesForTab(state, tab), now).map((g) => ({
    key: g.key,
    items: g.items.map((n) => ({ ...n, link: notificationHref(state, n), actionLink: actionHref(n), ...pickAction(state, n) })),
  }))
  return { groups, unread: unreadCount(state), total: state.data.notifications.length }
}

function pickAction(state, n) {
  const a = actionState(state, n)
  return { actionOpen: a.open, actionAllowed: a.allowed }
}
