// Wave 8 · Dashboard (WAVE8_DASHBOARD_MAP §7): every figure from the store, pre- and post-choosing Al-Ruya, the
// «يحتاج قراركم» set = Notifications › Needs action, links per element (§9), the Dashboard badge map, the spending
// bars, and the fresh charity's first-run checklist.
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
const D = await import('@/lib/domain/dashboard')
const N = await import('@/lib/domain/notifications')
const X = await import('@/lib/domain/offer-actions')
const A = await import('@/lib/domain/auth')

beforeEach(() => {
  localStorage.clear()
  __resetForTests()
})
const choose = () => X.chooseOffer('CH-0321', 'OF-0321-ruya')
const asRole = (role) => write((s) => void (s.session.asRole = role))

describe('stats', () => {
  it('pre-choice (seed): 1 · 1 · 2 (next 13 Rajab) · 56,910 for 2', () => {
    const s = D.dashboardStats(getState())
    expect(s.receiving).toEqual({ count: 1, caseId: 'CH-0318', date: '2026-12-19' })
    expect(s.committee).toMatchObject({ count: 1, caseId: 'CH-0322' })
    expect(N.riyadhDay(s.committee.date)).toBe('2026-12-17')
    expect(s.inProgress).toEqual({ count: 2, date: '2026-12-22T10:30:00+03:00' })
    expect(s.held).toEqual({ amount: 5691000, cases: 2 })
  })
  it('post-choice: in treatment 3 (= Cases tab) next 12 Rajab · held 65,810 for 3', () => {
    choose()
    const s = D.dashboardStats(getState())
    expect(s.inProgress).toEqual({ count: 3, date: '2026-12-21T08:00:00+03:00' })
    expect(s.held).toEqual({ amount: 6581000, cases: 3 })
  })
  it('links per map §9; held is linked only for roles that see Payments', () => {
    expect(D.dashboardView(getState()).statLinks).toEqual({
      receiving: '/offers?tab=waiting',
      committee: '/offers?tab=committee',
      inProgress: '/cases?tab=in-progress',
      held: '/payments?tab=held',
    })
    asRole('caseManager')
    const v = D.dashboardView(getState())
    expect(v.statLinks.held).toBeNull()
    expect(v.canReports).toBe(false)
  })
})

describe('«يحتاج قراركم»', () => {
  it('same set as Notifications › Needs action; drawn order vote → review → release → renew', () => {
    choose()
    const st = getState()
    const todos = D.dashboardTodos(st)
    expect(todos.map((x) => x.kind)).toEqual(['vote', 'review', 'release', 'renew'])
    expect(todos.map((x) => x.noteId).sort()).toEqual(N.notesForTab(st, 'action').map((n) => n.id).sort())
    expect(todos.map((x) => x.href)).toEqual(['/cases/CH-0322/committee', '/cases/CH-0309?tab=payment', '/cases/CH-0321?tab=payment', '/settings/documents?renew=authLetter'])
  })
  it('values: voters (not me), 2 days left; 65,150 incl. 2,750; deposit 2,670 by 9 Rajab; letter 24 days', () => {
    choose()
    const [vote, review, release, renew] = D.dashboardTodos(getState())
    expect(vote.voters.map((v) => v.name.en.split(' ')[0])).toEqual(['Fahad', 'Sarah', 'Abdulrahman'])
    expect(vote.daysLeft).toBe(2)
    expect(review).toMatchObject({ amount: 6515000, extras: 275000, arrivedAt: '2026-12-15T08:30:00+03:00' })
    expect(release).toMatchObject({ amount: 267000, dueBy: '2026-12-18', appointment: '2026-12-21T08:00:00+03:00' })
    expect(release.provider.en).toBe('Al-Ruya')
    expect(renew).toMatchObject({ docKey: 'authLetter', expires: '2027-01-08', daysLeft: 24 })
  })
  it('one clock: the review row counts days from the view nowIso (arrived 15 Dec)', () => {
    const at = (now) => D.dashboardTodos(getState(), now).find((x) => x.kind === 'review').arrivedDays
    expect(at('2026-12-15T20:00:00+03:00')).toBe(0)
    expect(at('2026-12-16T09:00:00+03:00')).toBe(1)
    expect(at('2026-12-20T09:00:00+03:00')).toBe(5)
    expect(D.dashboardView(getState(), '2026-12-16T09:00:00+03:00').todos.find((x) => x.kind === 'review').arrivedDays).toBe(1)
  })
  it('pre-choice: 3 items (no release)', () => {
    expect(D.dashboardTodos(getState()).map((x) => x.kind)).toEqual(['vote', 'review', 'renew'])
  })
  it('a user who cannot act still sees every item, not allowed', () => {
    asRole('viewer')
    const todos = D.dashboardTodos(getState())
    expect(todos).toHaveLength(3)
    expect(todos.every((x) => x.allowed === false)).toBe(true)
  })
})

describe('appointments, open cases, spend', () => {
  it('appointments post-choice: CH-0321 12 Rajab then CH-0312 13 Rajab, → Payment tab', () => {
    choose()
    const a = D.dashboardAppointments(getState())
    expect(a.map((x) => [x.caseId, x.at, x.href])).toEqual([
      ['CH-0321', '2026-12-21T08:00:00+03:00', '/cases/CH-0321?tab=payment'],
      ['CH-0312', '2026-12-22T10:30:00+03:00', '/cases/CH-0312?tab=payment'],
    ])
  })
  it('open cases in the drawn order with the Dashboard badge map and caseHref', () => {
    choose()
    const { rows, total } = D.dashboardOpenCases(getState())
    expect(total).toBe(6)
    expect(rows.map((r) => [r.id, r.badge.key, r.badge.tone, r.href])).toEqual([
      ['CH-0318', 'receiving', 'info', '/cases/CH-0318'],
      ['CH-0324', 'draft', 'secondary', '/cases/new?id=CH-0324'],
      ['CH-0322', 'committee', 'warning', '/cases/CH-0322?tab=offers'],
      ['CH-0321', 'depositDue', 'warning', '/cases/CH-0321?tab=payment'],
      ['CH-0312', 'booked', 'success', '/cases/CH-0312?tab=payment'],
      ['CH-0309', 'invoice', 'warning', '/cases/CH-0309?tab=payment'],
    ])
    expect(rows[0].meta).toEqual({ kind: 'receiving', date: '2026-12-19', count: 4 })
    expect(rows[2].meta).toMatchObject({ kind: 'committee', voted: 3, size: 4 })
  })
  it('pre-choice CH-0321 is «عروض تنتظركم» → Offers tab', () => {
    const r = D.dashboardOpenCases(getState()).rows.find((x) => x.id === 'CH-0321')
    expect(r).toMatchObject({ badge: { key: 'deciding', tone: 'warning' }, href: '/cases/CH-0321?tab=offers', meta: { kind: 'deciding', count: 3 } })
  })
  it('spending 1448: 412,650 on 23, 7 bars, Rajab current', () => {
    const s = D.dashboardSpend(getState())
    expect(s).toMatchObject({ year: 1448, amount: 41265000, cases: 23 })
    expect(s.months.map((m) => m.value)).toEqual([48.2, 61.9, 55.3, 72.4, 64.1, 68.4, 42.4])
    expect(s.months.map((m) => m.current)).toEqual([false, false, false, false, false, false, true])
  })
  it('spending follows the view clock (nowIso or a day), same as dashboardView', () => {
    const now = '2026-12-17T10:00:00+03:00'
    expect(D.dashboardSpend(getState(), now)).toEqual(D.dashboardSpend(getState(), '2026-12-17'))
    expect(D.dashboardView(getState(), now).spend).toEqual(D.dashboardSpend(getState(), now))
  })
})

describe('first run', () => {
  it('seed charity never shows it', () => {
    expect(D.isFirstRunView(getState())).toBe(false)
  })
  it('fresh charity: 1 of 4, no renew item right after approval', () => {
    A.enterFreshPortal()
    const st = getState()
    const list = D.firstRunChecklist(st)
    expect(list.steps.map((x) => [x.key, x.done])).toEqual([
      ['approved', true],
      ['team', false],
      ['beneficiary', false],
      ['case', false],
    ])
    expect(list).toMatchObject({ done: 1, total: 4, percent: 25 })
    expect(list.steps.slice(1).map((x) => [x.href, x.tour])).toEqual([
      ['/team', 'invite-user'],
      ['/beneficiaries/new', 'add-beneficiary'],
      ['/cases/new', 'publish-case'],
    ])
    expect(D.isFirstRunView(st)).toBe(true)
    expect(D.dashboardTodos(st)).toEqual([])
    expect(st.data.charity.documents.find((d) => d.key === 'authLetter').expires).toBe('2027-12-15')
  })
  it('rows tick from data; at 4 of 4 the normal dashboard shows (a draft does not count)', () => {
    A.enterFreshPortal()
    write((s) => {
      s.data.users.push({ id: 'U-99', name: { ar: 'س', en: 'S' }, role: 'finance', status: 'invited' })
      s.data.beneficiaries.push({ id: 'B-0001', name: { ar: 'م', en: 'M' } })
      s.data.cases.push({ id: 'CH-0001', status: 'draft', title: { ar: 'ح', en: 'C' } })
    })
    expect(D.firstRunChecklist(getState()).done).toBe(3)
    write((s) => void Object.assign(s.data.cases[0], { status: 'receiving', publishedAt: '2026-12-15T17:00:00+03:00' }))
    expect(D.firstRunChecklist(getState()).done).toBe(4)
    expect(D.isFirstRunView(getState())).toBe(false)
  })
})
