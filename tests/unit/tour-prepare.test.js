// 2026-12-28: pay-deposit tour demo aid. The seed has no case awaiting a deposit; «جهّزوا حالة للتجربة» acts out the
// admin's choice (CH-0321), the provider confirms the date, and the tour's depositCase token is filled.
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
const { prepareDemo } = await import('@/lib/domain/tour-actions')
const T = await import('@/lib/domain/tours')

beforeEach(() => {
  localStorage.clear()
  __resetForTests()
})

describe('pay-deposit demo aid', () => {
  it('the seed has no deposit case; the tour offers to prepare one', () => {
    expect(T.tourTokens(getState()).tokens.depositCase).toBeNull()
    expect(T.TOUR_BY_KEY['pay-deposit'].prepare).toBe('deposit')
  })
  it('prepares CH-0321 as the admin’s choice, date confirmed, also from the finance view', () => {
    write((s) => void (s.session.asRole = 'finance'))
    expect(prepareDemo('deposit')).toBe('CH-0321')
    const s = getState()
    const c = s.data.cases.find((x) => x.id === 'CH-0321')
    expect(c).toMatchObject({ status: 'awaitingDeposit', chosenBy: 'U-01' })
    expect(c.dateConfirmedAt).toBeTruthy()
    expect(s.data.transactions.some((t) => t.caseId === 'CH-0321' && t.kind === 'holdFunding')).toBe(true)
    expect(T.tourTokens(s).tokens.depositCase).toBe('CH-0321')
  })
  it('nothing left to prepare → null, data unchanged', () => {
    prepareDemo('deposit')
    const before = JSON.stringify(getState().data.cases)
    expect(prepareDemo('deposit')).toBeNull()
    expect(JSON.stringify(getState().data.cases)).toBe(before)
    expect(prepareDemo('unknown')).toBeNull()
  })
})
