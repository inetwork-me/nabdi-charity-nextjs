import { beforeEach, describe, expect, it } from 'vitest'

const mem = new Map()
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  clear: () => mem.clear(),
}
globalThis.window = { localStorage: globalThis.localStorage, addEventListener() {} }
const { getState, write, __resetForTests } = await import('@/lib/store/store')
const O = await import('@/lib/domain/offers')
const X = await import('@/lib/domain/offer-actions')
const { holdTotals } = await import('@/lib/domain/money-state')
const { sar } = await import('@/lib/money')

beforeEach(() => {
  localStorage.clear()
  __resetForTests()
})
const find = (id) => getState().data.cases.find((c) => c.id === id)
const offer = (id) => getState().data.offers.find((o) => o.id === id)
const as = (userId) => write((s) => void (s.session.userId = userId))

describe('pending offers', () => {
  it('stats come from the store (chosen = this Hijri month)', () => {
    const st = O.pendingStats(getState())
    expect(st.waiting).toMatchObject({ value: 3, caseId: 'CH-0321' })
    expect(st.committee.value).toBe(2)
    expect(st.soon).toMatchObject({ value: 4, caseId: 'CH-0318' })
    expect(st.chosen).toEqual({ value: 1, total: sar(18900) }) // CH-0312 (2 Rajab); CH-0309 was Jumada II
  })
  it('groups by tab', () => {
    const s = getState()
    const w = O.pendingGroups(s, 'waiting')
    expect(w.deciding.map((g) => g.c.id)).toEqual(['CH-0321'])
    expect(w.deciding[0].prices).toEqual({ min: sar(7950), max: sar(9350) })
    expect(w.soon[0]).toMatchObject({ sealed: 4, daysLeft: 4 })
    expect(O.pendingGroups(s, 'committee')[0].view).toMatchObject({ voted: 3, size: 4 })
    expect(O.pendingGroups(s, 'chosen').map((g) => g.c.id)).toEqual(['CH-0312', 'CH-0309'])
  })
})

describe('Nabdi summary: facts only', () => {
  it('CH-0321 as drawn', () => {
    const f = O.summaryFacts(getState(), 'CH-0321')
    expect(f.map((x) => x.key)).toEqual(['price', 'date', 'lens', 'followUps', 'budget'])
    expect(f[0].low.provider.id).toBe('P-NAHAR')
    expect(f[0].high.provider.id).toBe('P-BASEERA')
    expect(f[0].diff).toBe(sar(1400))
    expect(f[1].early.provider.id).toBe('P-BASEERA')
    expect(f[1].late.provider.id).toBe('P-NAHAR')
    expect(f[4].all).toBe(true)
    expect(JSON.stringify(f)).not.toMatch(/best|recommend/i)
  })
  it('CH-0322: two offers, stay differs', () => {
    const f = O.summaryFacts(getState(), 'CH-0322')
    expect(f[0]).toMatchObject({ two: true, diff: sar(800) })
    expect(f[1]).toMatchObject({ two: true, days: 6 })
    expect(f.some((x) => x.key === 'stay')).toBe(true)
  })
  it('compare tags: single extremes only', () => {
    const m = O.compareModel(getState(), 'CH-0321')
    expect(m.tags).toEqual({ lowest: 2, soonest: 1, highest: 0 })
  })
  it('deposit 30% and extras cap from the offer', () => {
    const c = find('CH-0321')
    expect(O.offerMoney(c, offer('OF-0321-ruya'))).toMatchObject({ deposit: sar(2670), rest: sar(6230), cap: sar(445) })
    expect(O.offerMoney(c, offer('OF-0321-baseera')).cap).toBe(46750)
  })
  it('provider history counts the seed window + earlier', () => {
    expect(O.providerHistory(getState(), 'P-RUYA')).toEqual({ completed: 2, since: 1446 })
  })
})

describe('committee', () => {
  it('Noura votes Wateen → 3 of 4 → approved; then only Wateen can be chosen', () => {
    expect(O.canChooseOffer(getState(), find('CH-0322'), offer('OF-0322-wateen'))).toEqual({ ok: false, reason: 'voting' })
    const r = X.castVote('CH-0322', 'OF-0322-wateen', 'وتين أقرب')
    expect(r.outcome).toEqual({ status: 'approved', offerId: 'OF-0322-wateen' })
    expect(find('CH-0322').committee).toMatchObject({ result: 'approved', approvedOfferId: 'OF-0322-wateen' })
    expect(O.canChooseOffer(getState(), find('CH-0322'), offer('OF-0322-sama'))).toEqual({ ok: false, reason: 'notApproved' })
    expect(X.chooseOffer('CH-0322', 'OF-0322-wateen')).toEqual({ ok: true })
    expect(find('CH-0322')).toMatchObject({ status: 'awaitingDeposit', providerId: 'P-WATEEN', revealedTo: 'P-WATEEN', viaCommittee: true })
    expect(offer('OF-0322-sama').status).toBe('notChosen')
  })
  it('a vote for Sama leaves no majority → the admin decides', () => {
    const r = X.castVote('CH-0322', 'OF-0322-sama')
    expect(r.outcome.status).toBe('noMajority')
    expect(O.canChooseOffer(getState(), find('CH-0322'), offer('OF-0322-sama')).ok).toBe(true)
  })
  it('a «none suits us» vote counts as cast: Wateen 2 · Sama 1 · none 1 → no majority', () => {
    expect(X.castVote('CH-0322', null).outcome.status).toBe('noMajority')
  })
  it('no majority: only the admin chooses', () => {
    X.castVote('CH-0322', 'OF-0322-sama')
    write((s) => void (s.session.asRole = 'caseManager'))
    expect(O.canChooseOffer(getState(), find('CH-0322'), offer('OF-0322-sama'))).toEqual({ ok: false, reason: 'adminDecides' })
  })
  it('a vote must be for one of the case’s open offers', () => {
    expect(X.castVote('CH-0322', 'OF-0321-ruya')).toEqual({ ok: false, reason: 'badOffer' })
  })
  it('none suit us is blocked while the committee votes', () => {
    expect(X.noneSuit('CH-0322', { mode: 'cancel' })).toEqual({ ok: false, reason: 'notDeciding' })
  })
  it('role checks live in the actions too', () => {
    write((s) => void (s.session.asRole = 'viewer'))
    expect(X.chooseOffer('CH-0321', 'OF-0321-ruya')).toEqual({ ok: false, reason: 'role' })
    expect(X.sendToCommittee('CH-0321', { closesAt: '2026-12-17' })).toEqual({ ok: false, reason: 'role' })
  })
  it('the hold funding of the first choice is TR-48-2213 (Wave 5 data)', () => {
    X.chooseOffer('CH-0321', 'OF-0321-ruya')
    expect(getState().data.transactions[0]).toMatchObject({ id: 'TR-48-2213', caseId: 'CH-0321', amount: sar(8900) })
  })
  it('only members vote, and only while voting is open', () => {
    as('U-02')
    expect(X.castVote('CH-0322', 'OF-0322-wateen')).toEqual({ ok: false, reason: 'notMember' })
    expect(X.castVote('CH-0321', 'OF-0321-ruya')).toEqual({ ok: false, reason: 'notVoting' })
  })
  it('send CH-0321 to the committee → voting, choose blocked', () => {
    expect(X.sendToCommittee('CH-0321', { closesAt: O.defaultVotingDeadline() })).toEqual({ ok: true })
    const c = find('CH-0321')
    expect(c.status).toBe('committee')
    expect(c.committee.memberIds).toContain('U-01')
    expect(c.committee.closesAt.slice(0, 10)).toBe('2026-12-17') // 8 Rajab
    expect(X.chooseOffer('CH-0321', 'OF-0321-ruya')).toEqual({ ok: false, reason: 'voting' })
    expect(X.sendToCommittee('CH-0321', { closesAt: '2026-12-17' })).toEqual({ ok: false, reason: 'notDeciding' })
  })
})

describe('choose and none suit us', () => {
  it('choose Al-Ruya: others close, hold funded, still held 65,810 (brief §6b)', () => {
    expect(X.chooseOffer('CH-0321', 'OF-0321-ruya')).toEqual({ ok: true })
    expect(find('CH-0321')).toMatchObject({ status: 'awaitingDeposit', providerId: 'P-RUYA', total: sar(8900), chosenOn: '2026-12-15' })
    expect(['OF-0321-baseera', 'OF-0321-nahar'].map((id) => offer(id).status)).toEqual(['notChosen', 'notChosen'])
    expect(holdTotals(getState()).held).toBe(sar(65810))
    expect(O.pendingStats(getState()).chosen).toEqual({ value: 2, total: sar(27800) })
    expect(X.chooseOffer('CH-0321', 'OF-0321-nahar').ok).toBe(false)
  })
  it('over 50,000 needs the committee first', () => {
    write((s) => void (s.data.offers.find((o) => o.id === 'OF-0321-ruya').total = sar(52000)))
    expect(X.chooseOffer('CH-0321', 'OF-0321-ruya')).toEqual({ ok: false, reason: 'committeeRequired' })
  })
  it('reopen: offers close, sealed again with the new deadline, more providers; reason private', () => {
    expect(X.noneSuit('CH-0321', { mode: 'reopen', deadline: '2026-12-15' })).toEqual({ ok: false, reason: 'badDeadline' })
    expect(X.noneSuit('CH-0321', { mode: 'reopen', deadline: O.defaultReopenDeadline(), reason: 'غالية' })).toEqual({ ok: true })
    const c = find('CH-0321')
    expect(c).toMatchObject({ status: 'receiving', deadline: '2026-12-29', sentToProviders: 8 })
    expect(c.privateReason.ar).toBe('غالية')
    expect(O.openOffers(getState(), 'CH-0321')).toHaveLength(0)
  })
  it('cancel from none suit us', () => {
    expect(X.noneSuit('CH-0321', { mode: 'cancel' })).toEqual({ ok: true })
    expect(find('CH-0321').status).toBe('cancelled')
  })
})

describe('opening sealed offers', () => {
  it('opens after the deadline, never before; needs provider + price', () => {
    const c = { id: 'CH-X', status: 'receiving', deadline: '2026-12-19', sentToProviders: 9 }
    const sealed = [{ caseId: 'CH-X', status: 'sealed' }]
    expect(O.shouldOpen(c, sealed, '2026-12-15T16:30:00+03:00')).toBe(false)
    expect(O.shouldOpen(c, sealed, '2026-12-20T00:10:00+03:00')).toBe(true)
    expect(X.openDueOffers('2026-12-20T00:10:00+03:00')).toEqual([]) // CH-0318's seed offers have no provider/price yet
    write((s) => {
      s.data.offers.filter((o) => o.caseId === 'CH-0318').forEach((o, i) => Object.assign(o, { providerId: 'P-RAWA', total: sar(40000 + i) }))
    })
    expect(X.openDueOffers('2026-12-20T00:10:00+03:00')).toEqual(['CH-0318'])
    expect(find('CH-0318').status).toBe('deciding')
    expect(O.openOffers(getState(), 'CH-0318')).toHaveLength(4)
  })
})
