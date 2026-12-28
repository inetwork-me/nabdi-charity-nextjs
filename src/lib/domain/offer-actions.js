// Offer actions (Wave 4, brief §6c; docs/WAVE4_OFFERS_MAP.md §4). Browser only: every action writes the store and
// refuses a case that isn't in the right state (the UI guards too, but these are the contract later waves call).
//   sendToCommittee · castVote · chooseOffer (reveal: the beneficiary's details go to THIS provider only; the other
//   offers close; hold funding) · noneSuit (reopen with a new deadline | cancel; the reason stays private) ·
//   openDueOffers (sealed → open after the deadline or when every invited provider replied).
import { getState, write, logEvent } from '@/lib/store/store'
import { DEMO_NOW, DEMO_TODAY } from '@/lib/clock'
import { committeeView, canChooseOffer, canNoneSuit, openOffers, shouldOpen, userCan } from './offers'
import { currentUser } from './session'
import { charityAdmin, committeeRule, genderOf, votesNeeded } from './team'
import { providersFor } from './case-actions'
import { addNotification, applyDateConfirmation } from './payment-actions'
import { formatMoney } from '@/lib/money'
import { formatHijri } from '@/lib/dates'

const hijriDay = (iso, l) => formatHijri(String(iso).slice(0, 10), l, { year: false })
const shortOf = (s, providerId) => s.data.providers.find((p) => p.id === providerId)?.short ?? { ar: '', en: '' }

const nowIso = () => DEMO_NOW
const findCase = (s, id) => s.data.cases.find((c) => c.id === id) ?? null
// Transfers made after the seed moment start at TR-48-2213 (the CH-0321 hold funding drawn in Wave 5, seed/money.js).
const TX_FLOOR = 2212
const nextTxId = (s) => {
  const max = Math.max(TX_FLOOR, ...s.data.transactions.map((t) => Number(/^TR-48-(\d+)$/.exec(t.id)?.[1] ?? 0)))
  return `TR-48-${max + 1}`
}

/** Send the opened offers to the committee. → { ok } | { ok: false, reason: 'notDeciding' | 'noMembers' | 'badDeadline' } */
export function sendToCommittee(caseId, { memberIds, closesAt, note = '' } = {}) {
  let out
  write((s) => {
    const c = findCase(s, caseId)
    if (!c || c.status !== 'deciding') return void (out = { ok: false, reason: 'notDeciding' })
    if (!userCan(s, 'sendToCommittee')) return void (out = { ok: false, reason: 'role' })
    const sender = s.session.userId
    // Only the charity's ACTIVE committee members can be asked (invited / paused ones don't vote); a sender who is on the
    // committee always votes too.
    const rule = committeeRule(s)
    const roster = rule.memberIds
    const members = [...new Set([...(memberIds ?? roster), ...(roster.includes(sender) ? [sender] : [])])].filter((id) => roster.includes(id))
    if (members.length < 2) return void (out = { ok: false, reason: 'noMembers' })
    if (!closesAt || closesAt <= DEMO_TODAY) return void (out = { ok: false, reason: 'badDeadline' })
    c.status = 'committee'
    // The vote runs by the rule it was sent with: these members, the votes needed out of them, the decision and what
    // happens when it doesn't finish — a later rule or roster change doesn't move a vote in progress.
    c.committee = {
      sentAt: nowIso(),
      sentBy: sender,
      closesAt: `${closesAt}T${nowIso().slice(11)}`,
      memberIds: members,
      majority: votesNeeded(rule.decision, members.length),
      decision: rule.decision,
      onIncomplete: rule.onIncomplete,
      note: note || null,
    }
    c.log = [...(c.log ?? []), { type: 'sentToCommittee', at: nowIso(), by: sender, members: members.length }]
    s.data.votes = s.data.votes.filter((v) => v.caseId !== caseId)
    logEvent(s, { type: 'sentToCommittee', caseId })
    // Wave 7: the members are asked to vote (seed N-0107 wording; the voters so far are none).
    addNotification(s, {
      kind: 'vote',
      icon: 'security-user',
      tone: 'primary',
      title: { ar: `اللجنة تنتظر صوتك على ${caseId}`, en: `The committee needs your vote on ${caseId}` },
      body: { ar: `التصويت يقفل ${hijriDay(closesAt, 'ar')}.`, en: `Voting closes on ${hijriDay(closesAt, 'en')}.` },
      action: 'vote',
      href: `/cases/${caseId}/committee`,
      caseId,
    })
    out = { ok: true }
  })
  return out
}

/**
 * Cast (or change) the signed-in member's vote. offerId null = «ما يناسبنا أي عرض».
 * → { ok, outcome } | { ok: false, reason: 'notVoting' | 'notMember' | 'closed' }
 */
export function castVote(caseId, offerId, comment = '') {
  let out
  write((s) => {
    const c = findCase(s, caseId)
    if (!c || c.status !== 'committee') return void (out = { ok: false, reason: 'notVoting' })
    const me = s.session.userId
    const members = committeeView(s, c).members.map((m) => m.user?.id)
    if (!members.includes(me) || !currentUser(s)?.committee) return void (out = { ok: false, reason: 'notMember' })
    if (offerId != null && !openOffers(s, caseId).some((o) => o.id === offerId)) return void (out = { ok: false, reason: 'badOffer' })
    const before = committeeView(s, c)
    if (before.outcome.status !== 'open') return void (out = { ok: false, reason: 'closed' })
    const text = comment ? { ar: comment, en: comment } : null
    s.data.votes = [...s.data.votes.filter((v) => !(v.caseId === caseId && v.userId === me)), { caseId, userId: me, offerId: offerId ?? null, at: nowIso(), comment: text }]
    const after = committeeView(s, c)
    c.log = [...(c.log ?? []), { type: 'voted', at: nowIso(), by: me }]
    if (after.outcome.status !== 'open') {
      c.committee = { ...c.committee, closedAt: nowIso(), result: after.outcome.status, approvedOfferId: after.outcome.offerId ?? null }
      c.log.push({ type: after.outcome.status === 'approved' ? 'committeeApproved' : 'committeeNoMajority', at: nowIso(), offerId: after.outcome.offerId ?? null })
      // Wave 7: the committee result («اعتمدت اللجنة…» / no majority → the admin chooses).
      const won = after.outcome.status === 'approved' ? s.data.offers.find((o) => o.id === after.outcome.offerId) : null
      const short = won ? shortOf(s, won.providerId) : null
      const adminFemale = genderOf(charityAdmin(s)) === 'female'
      addNotification(s, {
        kind: 'decision',
        icon: won ? 'tick-circle' : 'security-user',
        tone: won ? 'success' : 'warning',
        title: won
          ? { ar: `اعتمدت اللجنة عرض ${short.ar} لـ ${caseId}`, en: `The committee approved ${short.en}’s offer for ${caseId}` }
          : { ar: `قفل تصويت ${caseId} بدون أغلبية`, en: `Voting on ${caseId} closed without a majority` },
        body: won
          ? { ar: 'تقدرون تختارون العرض الحين.', en: 'You can choose the offer now.' }
          : { ar: adminFemale ? 'مديرة الجمعية هي اللي تختار العرض.' : 'مدير الجمعية هو اللي يختار العرض.', en: 'The charity admin chooses the offer.' },
        caseId,
      })
    }
    logEvent(s, { type: 'voted', caseId })
    out = { ok: true, outcome: after.outcome, tally: after.tally, voted: after.voted, size: after.size }
  })
  return out
}

/**
 * Choose an offer. The beneficiary's name, mobile and ID are revealed to THIS provider only (`revealedTo`); every
 * other open offer closes (`notChosen`) and its provider is told. With the hold on, the full total is funded into the
 * Nabdi hold (TR-48-…); the deposit is released only after the provider confirms the date (Wave 5).
 * → { ok } | { ok: false, reason } (see canChooseOffer)
 */
export function chooseOffer(caseId, offerId) {
  let out
  write((s) => {
    const c = findCase(s, caseId)
    const o = s.data.offers.find((x) => x.id === offerId && x.caseId === caseId)
    if (!userCan(s, 'chooseProvider')) return void (out = { ok: false, reason: 'role' })
    const check = canChooseOffer(s, c, o)
    if (!check.ok) return void (out = check)
    applyChoice(s, c, o, s.session.userId)
    out = { ok: true }
  })
  return out
}

/** The choice itself (chooseOffer, prepareDepositDemo): mutates the draft `s`; `by` = who chose. */
function applyChoice(s, c, o, by) {
  const caseId = c.id
  const offerId = o.id
  for (const x of s.data.offers) if (x.caseId === caseId && x.status === 'open') x.status = x.id === offerId ? 'chosen' : 'notChosen'
  o.chosenOn = DEMO_TODAY
  Object.assign(c, {
    status: 'awaitingDeposit',
    providerId: o.providerId,
    offerId: o.id,
    total: o.total,
    chosenOn: DEMO_TODAY,
    chosenBy: by,
    viaCommittee: Boolean(c.committee),
    revealedTo: o.providerId,
    updatedOn: DEMO_TODAY,
  })
  if (c.hold !== false) {
    s.data.transactions.unshift({ id: nextTxId(s), kind: 'holdFunding', caseId, providerId: o.providerId, direction: 'in', amount: o.total, status: 'received', at: nowIso() })
  }
  const closed = s.data.offers.filter((x) => x.caseId === caseId && x.status === 'notChosen').length
  c.log = [...(c.log ?? []), { type: 'chosen', at: nowIso(), by, offerId, closed }]
  logEvent(s, { type: 'offerChosen', caseId, offerId })
  const short = s.data.providers.find((p) => p.id === o.providerId)?.short ?? { ar: '', en: '' }
  const held = (l) => formatMoney(o.total, l, { decimals: 'auto' })
  addNotification(s, {
    kind: 'chosen',
    icon: 'tick-circle',
    tone: 'success',
    read: true, // the user's own action
    title: { ar: `اخترتوا عرض ${short.ar} لـ ${caseId}`, en: `You chose ${short.en}’s offer for ${caseId}` },
    body: c.hold !== false ? { ar: `حوّلتوا ${held('ar')} للحجز في نبضي.`, en: `You moved ${held('en')} into the Nabdi hold.` } : null,
    caseId,
  })
  // Wave 5: the provider confirms the date straight away in the demo (B 2021:64 «أكد المزود الموعد»).
  applyDateConfirmation(s, c)
}

/**
 * Tour demo aid (pay-deposit, 2026-12-28): the seed is the pre-choice moment (no case awaits a deposit). «جهّزوا حالة
 * للتجربة» acts out the charity admin choosing the first offer that needs no committee (CH-0321 · Al-Ruya in the seed);
 * the provider confirms the date as after any choice. Works for a finance user too (who can't choose). → case id | null
 */
export function prepareDepositDemo() {
  let out = null
  write((s) => {
    for (const c of s.data.cases.filter((x) => x.status === 'deciding')) {
      const o = s.data.offers.find((x) => x.caseId === c.id && canChooseOffer(s, c, x).ok)
      if (!o) continue
      applyChoice(s, c, o, charityAdmin(s)?.id ?? s.session.userId)
      logEvent(s, { type: 'tourDemoPrepared', tour: 'pay-deposit', caseId: c.id })
      out = c.id
      return
    }
  })
  return out
}

/**
 * None suit us (B 2017:5829). mode 'reopen' → the opened offers close, the case goes out again (sealed) to more
 * providers with a new deadline; 'cancel' → cancelled (Drafts & cancelled). The reason is the charity's only.
 * → { ok } | { ok: false, reason: 'notDeciding' | 'badDeadline' }
 */
export function noneSuit(caseId, { mode, deadline, reason = '' }) {
  let out
  write((s) => {
    const c = findCase(s, caseId)
    if (!c || !canNoneSuit(s, c)) return void (out = { ok: false, reason: 'notDeciding' })
    if (!userCan(s, 'chooseProvider')) return void (out = { ok: false, reason: 'role' })
    if (mode === 'reopen' && (!deadline || deadline <= DEMO_TODAY)) return void (out = { ok: false, reason: 'badDeadline' })
    const closed = s.data.offers.filter((o) => o.caseId === caseId && o.status === 'open').length
    for (const o of s.data.offers) if (o.caseId === caseId && o.status === 'open') o.status = 'closed'
    s.data.votes = s.data.votes.filter((v) => v.caseId !== caseId)
    const priv = reason ? { ar: reason, en: reason } : null
    if (mode === 'reopen') {
      // "to more providers": the specialty's network in the city plus the nearby cities' (demo: the Riyadh count + 2).
      const sent = providersFor(s, c.specialty, c.city) + 2
      Object.assign(c, { status: 'receiving', deadline, publishedAt: nowIso(), sentAt: nowIso(), sentToProviders: sent, reopenedOn: DEMO_TODAY, offersOpenedOn: null, committee: null, privateReason: priv, updatedOn: DEMO_TODAY })
      c.log = [...(c.log ?? []), { type: 'reopened', at: nowIso(), by: s.session.userId, closed, to: deadline }, { type: 'sent', at: nowIso(), count: sent }]
    } else {
      Object.assign(c, { status: 'cancelled', cancelledOn: DEMO_TODAY, committee: null, privateReason: priv, updatedOn: DEMO_TODAY })
      c.log = [...(c.log ?? []), { type: 'cancelled', at: nowIso(), by: s.session.userId, deleted: 0, closed }]
    }
    logEvent(s, { type: mode === 'reopen' ? 'caseReopened' : 'caseCancelled', caseId })
    out = { ok: true }
  })
  return out
}

/** Open every case whose sealed offers are due (after the deadline / all replied). Returns the opened case ids. */
export function openDueOffers(nowIso_ = DEMO_NOW) {
  const opened = []
  const due = (s) => s.data.cases.some((c) => shouldOpen(c, s.data.offers, nowIso_))
  if (!due(getState())) return opened // nothing due: no store write
  write((s) => {
    for (const c of s.data.cases) {
      if (!shouldOpen(c, s.data.offers, nowIso_)) continue
      // An offer opens with its provider and price; a sealed record without them (seed CH-0318) can't open yet.
      if (s.data.offers.some((o) => o.caseId === c.id && o.status === 'sealed' && (!o.providerId || o.total == null))) continue
      for (const o of s.data.offers) if (o.caseId === c.id && o.status === 'sealed' && o.providerId) o.status = 'open'
      c.status = 'deciding'
      c.offersOpenedOn = nowIso_.slice(0, 10)
      c.log = [...(c.log ?? []), { type: 'offersOpened', at: nowIso_ }]
      addNotification(s, {
        kind: 'offers',
        icon: 'ticket-discount',
        tone: 'primary',
        title: { ar: `انفتحت عروض ${c.id}`, en: `${c.id} offers are open` },
        body: { ar: 'قارنوها واختاروا المزود المناسب.', en: 'Compare them and choose a provider.' },
        caseId: c.id,
        at: nowIso_,
      })
      opened.push(c.id)
    }
  })
  return opened
}
