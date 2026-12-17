// Offers & choice (Wave 4, brief §6c; docs/WAVE4_OFFERS_MAP.md). Pure selectors over the store state.
//   Pending offers stats + groups (waiting · committee · chosen) · Nabdi summary FACTS (never a recommendation) ·
//   compare rows · offer detail · committee view (members, votes, outcome) · whether the charity can choose now.
// Every number comes from the store. Money in halalas.
import { DEMO_NOW, DEMO_TODAY } from '@/lib/clock'
import { addDays, toHijri } from '@/lib/dates'
import { daysBetween } from '@/lib/format'
import { committeeOutcome, depositSplit, extrasCap, needsCommittee, COMMITTEE_HOURS, COMMITTEE_MAJORITY, COMMITTEE_MEMBERS } from './money'
import { needsDecision } from './cases'
import { currentUser } from './session'
import { can } from './roles'

export const REOPEN_DEFAULT_DAYS = 14 // None suit us → reopen: drawn 20 Rajab = today + 14 (B 2017:5829)

const byId = (list, id) => list.find((x) => x.id === id) ?? null
export const providerOf = (state, o) => (o?.providerId ? byId(state.data.providers, o.providerId) : null)
export const caseOffers = (state, caseId) => state.data.offers.filter((o) => o.caseId === caseId)
/** Offers the charity can see in full (opened, not sealed, not closed). Order as drawn: seed order. */
export const openOffers = (state, caseId) => caseOffers(state, caseId).filter((o) => o.status === 'open')
export const sealedOffers = (state, caseId) => caseOffers(state, caseId).filter((o) => o.status === 'sealed')
/** An offer page may show provider + price only once the offer is opened (never while sealed). */
export const isVisible = (o) => Boolean(o) && o.status !== 'sealed'

/* ---------------- opening ---------------- */

/** Sealed offers open together after the deadline, or once every invited provider has replied (brief §6c). */
export function shouldOpen(c, offers, nowIso = DEMO_NOW) {
  if (c.status !== 'receiving') return false
  const sealed = offers.filter((o) => o.caseId === c.id && o.status === 'sealed')
  if (!sealed.length) return false
  const pastDeadline = nowIso.slice(0, 10) > c.deadline
  const allReplied = c.sentToProviders > 0 && sealed.length >= c.sentToProviders
  return pastDeadline || allReplied
}

/* ---------------- Pending offers (list) ---------------- */

const sameHijriMonth = (a, b) => {
  const x = toHijri(a)
  const y = toHijri(b)
  return x.year === y.year && x.month === y.month
}

/** The 4 stats (B 2014:57): offer counts for 1–3, chosen cases this Hijri month for 4. */
export function pendingStats(state) {
  const { cases, offers } = state.data
  const deciding = cases.filter((c) => c.status === 'deciding')
  const committee = cases.filter((c) => c.status === 'committee')
  const receiving = cases.filter((c) => c.status === 'receiving' && offers.some((o) => o.caseId === c.id && o.status === 'sealed'))
  const countOpen = (list) => list.reduce((n, c) => n + openOffers(state, c.id).length, 0)
  const chosen = cases.filter((c) => c.chosenOn && sameHijriMonth(c.chosenOn, DEMO_TODAY))
  const lastOpened = deciding.map((c) => ({ id: c.id, on: c.offersOpenedOn })).filter((x) => x.on).sort((a, b) => (a.on < b.on ? 1 : -1))[0] ?? null
  const nextClose = committee.map((c) => c.committee?.closesAt).filter(Boolean).sort()[0] ?? null
  const nextOpen = receiving.map((c) => ({ id: c.id, on: c.deadline })).sort((a, b) => (a.on < b.on ? -1 : 1))[0] ?? null
  return {
    waiting: { value: countOpen(deciding), caseId: lastOpened?.id ?? null, on: lastOpened?.on ?? null },
    committee: { value: countOpen(committee), closesAt: nextClose },
    soon: { value: receiving.reduce((n, c) => n + sealedOffers(state, c.id).length, 0), caseId: nextOpen?.id ?? null, on: nextOpen?.on ?? null },
    chosen: { value: chosen.length, total: chosen.reduce((s, c) => s + (c.total ?? 0), 0) },
  }
}

const range = (list, f) => {
  const v = list.map(f).filter((x) => x != null)
  return v.length ? { min: Math.min(...v), max: Math.max(...v) } : null
}
const minBy = (list, f) => list.reduce((a, o) => (a == null || f(o) < f(a) ? o : a), null)

/** Pending offers tab groups. waiting → { deciding: [...], soon: [...] }; committee → [...]; chosen → [...]. */
export function pendingGroups(state, tab) {
  const { cases } = state.data
  const ben = (c) => byId(state.data.beneficiaries, c.beneficiaryId)
  if (tab === 'committee') {
    return cases
      .filter((c) => c.status === 'committee')
      .map((c) => {
        const offers = openOffers(state, c.id)
        const view = committeeView(state, c)
        return { c, beneficiary: ben(c), offers, prices: range(offers, (o) => o.total), view }
      })
  }
  if (tab === 'chosen') {
    const inChosen = ['awaitingDeposit', 'booked', 'invoice', 'dispute']
    return cases
      .filter((c) => inChosen.includes(c.status) && c.chosenOn)
      .sort((a, b) => (a.chosenOn < b.chosenOn ? 1 : -1))
      .map((c) => ({ c, beneficiary: ben(c), provider: byId(state.data.providers, c.providerId) }))
  }
  const deciding = cases
    .filter((c) => c.status === 'deciding')
    .map((c) => {
      const offers = openOffers(state, c.id)
      return { c, beneficiary: ben(c), offers, prices: range(offers, (o) => o.total), earliest: minBy(offers, (o) => o.earliest)?.earliest ?? null }
    })
  const soon = cases
    .filter((c) => c.status === 'receiving' && sealedOffers(state, c.id).length)
    .sort((a, b) => (a.deadline < b.deadline ? -1 : 1))
    .map((c) => ({ c, beneficiary: ben(c), sealed: sealedOffers(state, c.id).length, daysLeft: Math.max(0, daysBetween(DEMO_TODAY, c.deadline)) }))
  return { deciding, soon }
}

/* ---------------- Nabdi summary (facts only) ---------------- */

/**
 * Neutral facts from the opened offers (B 2015:2106): price range + difference, earliest/latest date, lens (when
 * given), follow-ups (when given), stay (when it differs), within budget. Returns [{ key, ...values }] — the
 * builder words them from messages. NEVER returns a "best" or recommended offer.
 */
export function summaryFacts(state, caseId) {
  const c = byId(state.data.cases, caseId)
  const offers = openOffers(state, caseId)
  if (!c || offers.length < 2) return []
  const p = (o) => providerOf(state, o)
  const lo = minBy(offers, (o) => o.total)
  const hi = minBy(offers, (o) => -o.total)
  const early = minBy(offers, (o) => o.earliest)
  const late = minBy(offers, (o) => -Date.parse(o.earliest))
  const facts = [
    { key: 'price', low: { provider: p(lo), total: lo.total }, high: { provider: p(hi), total: hi.total }, diff: hi.total - lo.total, two: offers.length === 2 },
    { key: 'date', early: { provider: p(early), date: early.earliest }, late: { provider: p(late), date: late.earliest }, days: daysBetween(early.earliest, late.earliest), two: offers.length === 2 },
  ]
  if (offers.every((o) => o.lens)) facts.push({ key: 'lens', items: offers.map((o) => ({ provider: p(o), lens: o.lens, lensShort: o.lensShort ?? null })) })
  if (offers.every((o) => o.followUps != null)) facts.push({ key: 'followUps', items: offers.map((o) => ({ provider: p(o), n: o.followUps })) })
  if (new Set(offers.map((o) => o.stay)).size > 1) facts.push({ key: 'stay', items: offers.map((o) => ({ provider: p(o), stay: o.stay })) })
  if (c.budget) {
    const over = offers.filter((o) => o.total > c.budget)
    facts.push({ key: 'budget', budget: c.budget, over: over.map((o) => p(o)), all: over.length === 0 })
  }
  return facts
}

/* ---------------- compare + detail ---------------- */

/** Single extreme index or -1 on ties (grey fact tags: Lowest · Soonest · Highest rating). */
function extreme(list, f, dir = 1) {
  const v = list.map(f)
  const best = dir > 0 ? Math.min(...v) : Math.max(...v)
  return v.filter((x) => x === best).length === 1 ? v.indexOf(best) : -1
}
export function compareModel(state, caseId) {
  const offers = openOffers(state, caseId)
  const providers = offers.map((o) => providerOf(state, o))
  return {
    offers,
    providers,
    tags: {
      lowest: extreme(offers, (o) => o.total),
      soonest: extreme(offers, (o) => Date.parse(o.earliest)),
      highest: extreme(providers, (p) => p?.rating ?? 0, -1),
    },
    itemKeys: [...new Set(offers.flatMap((o) => (o.items ?? []).map((i) => i.key)))],
  }
}

/** Offer numbers for cards, detail and the choose dialog. */
export function offerMoney(c, o, policyPct) {
  const pct = c.depositPct ?? policyPct ?? 30
  const { deposit, rest } = depositSplit(o.total, pct)
  return { pct, deposit, rest, cap: extrasCap(o.total, 0).cap }
}

/** 1-based number of an offer in its case («العرض n»). */
export const offerNumber = (state, o) => caseOffers(state, o.caseId).filter((x) => x.status !== 'sealed').findIndex((x) => x.id === o.id) + 1

/* ---------------- committee ---------------- */

/** Committee page model (B 2016:4359): members in the drawn order, their vote, the tally, outcome, who's left. */
export function committeeView(state, c) {
  const { users, charity, votes } = state.data
  const memberIds = c.committee?.memberIds ?? charity.committee?.memberIds ?? users.filter((u) => u.committee).map((u) => u.id)
  const list = votes.filter((v) => v.caseId === c.id)
  const mine = (id) => list.find((v) => v.userId === id) ?? null
  // Drawn order: other members first, the sender (you) last.
  const ordered = [...memberIds.filter((id) => id !== c.committee?.sentBy), ...memberIds.filter((id) => id === c.committee?.sentBy)]
  const members = ordered.map((id) => ({ user: byId(users, id), vote: mine(id) }))
  const majority = charity.committee?.majority ?? COMMITTEE_MAJORITY
  const size = memberIds.length || COMMITTEE_MEMBERS
  const outcome = committeeOutcome(list, { majority, members: size })
  const tally = Object.fromEntries(openOffers(state, c.id).map((o) => [o.id, list.filter((v) => v.offerId === o.id).length]))
  const closed = Boolean(c.committee?.closesAt) && DEMO_NOW > c.committee.closesAt
  return {
    members,
    voted: list.length,
    size,
    majority,
    tally,
    outcome: outcome.status === 'open' && closed ? { status: 'noMajority' } : outcome,
    closesAt: c.committee?.closesAt ?? null,
    sentAt: c.committee?.sentAt ?? null,
    sentBy: byId(users, c.committee?.sentBy),
  }
}

/** «ما ناسبنا أي عرض» is open on opened offers, and on a committee case only once voting ended with no majority. */
export function canNoneSuit(state, c) {
  if (!c) return false
  if (c.status === 'deciding') return true
  return c.status === 'committee' && committeeView(state, c).outcome.status === 'noMajority'
}

/** The signed-in user (with ?as=) may do this ability. */
export const userCan = (state, ability) => can(currentUser(state), ability)

/** Default voting deadline (Send dialog): now + the rule's hours (48 h by default, drawn 8 Rajab). */
export const defaultVotingDeadline = (hours = COMMITTEE_HOURS) => addDays(DEMO_TODAY, Math.max(1, Math.round((hours ?? COMMITTEE_HOURS) / 24)))
export const defaultReopenDeadline = () => addDays(DEMO_TODAY, REOPEN_DEFAULT_DAYS)

/**
 * Can the charity choose an offer of this case right now? → { ok } | { ok: false, reason }
 *   reason: 'notDeciding' (sealed / already chosen) · 'voting' (committee still voting) · 'committeeRequired'
 *   (over 50,000 and not approved yet) · 'notApproved' (committee approved another offer) · 'adminDecides' (no
 *   majority: only the charity admin chooses, brief §6c) · 'role' (the user can't choose providers)
 */
export function canChooseOffer(state, c, o) {
  if (!c || !o || o.status !== 'open') return { ok: false, reason: 'notDeciding' }
  if (c.status === 'committee') {
    const v = committeeView(state, c)
    if (v.outcome.status === 'open') return { ok: false, reason: 'voting' }
    if (v.outcome.status === 'approved' && v.outcome.offerId !== o.id) return { ok: false, reason: 'notApproved' }
    if (v.outcome.status === 'noMajority' && currentUser(state)?.role !== 'admin') return { ok: false, reason: 'adminDecides' }
    return { ok: true } // approved this offer, or no majority and the admin decides
  }
  if (c.status !== 'deciding') return { ok: false, reason: 'notDeciding' }
  if (needsCommittee(o.total, state.data.charity?.committee?.threshold ?? undefined)) return { ok: false, reason: 'committeeRequired' }
  return { ok: true }
}

export { needsDecision }

/** «حالات مع جمعيتكم» on the provider card: completed cases in the store + the ones before the seed window. */
export function providerHistory(state, providerId) {
  const p = byId(state.data.providers, providerId)
  const completed = state.data.cases.filter((c) => c.providerId === providerId && c.status === 'completed').length
  return { completed: completed + (p?.completedBefore ?? 0), since: p?.sinceHijriYear ?? null }
}
