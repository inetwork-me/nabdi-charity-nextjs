import { beforeEach, describe, expect, it } from 'vitest'

const mem = new Map()
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  clear: () => mem.clear(),
}
globalThis.window = { localStorage: globalThis.localStorage, addEventListener() {} }
const { getState, __resetForTests } = await import('@/lib/store/store')
const C = await import('@/lib/domain/cases')
const X = await import('@/lib/domain/case-actions')

beforeEach(() => {
  localStorage.clear()
  __resetForTests()
})
const find = (id) => getState().data.cases.find((c) => c.id === id)

describe('lists', () => {
  it('tab counts as drawn (Completed has the extra seed case CH-0236)', () => {
    const cases = getState().data.cases
    expect(C.casesInTab(cases, 'active')).toHaveLength(3)
    expect(C.casesInTab(cases, 'in-progress')).toHaveLength(2)
    expect(C.casesInTab(cases, 'completed')).toHaveLength(5)
    expect(C.casesInTab(cases, 'drafts')).toHaveLength(3)
  })
  it('badges and stats come from the store', () => {
    const s = getState()
    expect(C.caseBadge(s, find('CH-0318'))).toEqual({ key: 'sealed', tone: 'info', count: 4 })
    expect(C.caseBadge(s, find('CH-0321'))).toEqual({ key: 'waiting', tone: 'warning', count: 3 })
    const st = C.caseStats(s)
    expect(st.active.value).toBe(3)
    expect(st.toDecide).toEqual({ value: 5, cases: 2 })
    expect(st.inProgress).toEqual({ value: 2, awaiting: 1 })
    expect(st.held.cases).toBe(2)
  })
  it('filters by search, specialty and status', () => {
    const s = getState()
    const active = C.casesInTab(s.data.cases, 'active')
    expect(C.filterCases(s, active, { q: '0321' }).map((c) => c.id)).toEqual(['CH-0321'])
    expect(C.filterCases(s, active, { q: 'knee' }).map((c) => c.id)).toEqual(['CH-0318'])
    expect(C.filterCases(s, active, { specialty: 'cardio' }).map((c) => c.id)).toEqual(['CH-0322'])
    expect(C.filterCases(s, active, { status: 'committee' }).map((c) => c.id)).toEqual(['CH-0322'])
  })
  it('sealed progress and log', () => {
    expect(C.sealedProgress(find('CH-0318'))).toEqual({ percent: 56, daysLeft: 4 })
    const log = C.caseLog(find('CH-0318'))
    expect(log[0].type).toBe('offerArrived')
    expect(log.at(-1).type).toBe('filesChecked')
  })
})

describe('publish form', () => {
  it('step 1 checks (procedure, deadline after today)', () => {
    const f = { ...C.emptyCaseForm(getState()), beneficiaryId: 'B-0142', specialty: 'ortho', procedure: '', deadline: '2026-12-13' }
    expect(C.caseDetailErrors(f)).toEqual({ procedure: 'procedure', deadline: 'deadlinePast' })
  })
  it('the default deadline follows the charity policy (7 days)', () => {
    expect(C.emptyCaseForm(getState()).deadline).toBe('2026-12-22')
  })
  it('scan: a PDF has personal data, a photo is clean; over 10 MB is refused', () => {
    const pdf = X.scanFile({ name: 'r.pdf', size: 1000, type: 'application/pdf' })
    expect(pdf.findings).toHaveLength(3)
    expect(pdf.record.anonymised).toBe(false)
    expect(X.anonymise(pdf.record).anonymised).toBe(true)
    expect(X.scanFile({ name: 'x.jpg', size: 1000, type: 'image/jpeg' }).findings).toHaveLength(0)
    expect(X.scanFile({ name: 'x.pdf', size: 11 * 1024 * 1024, type: 'application/pdf' })).toEqual({ ok: false, reason: 'size' })
  })
  it('committee required above 50,000 SAR', () => {
    expect(C.committeeRequired(5_000_000)).toBe(false)
    expect(C.committeeRequired(5_000_100)).toBe(true)
  })
})

describe('actions', () => {
  const form = () => ({
    ...C.emptyCaseForm(getState()),
    beneficiaryId: 'B-0142',
    specialty: 'ortho',
    procedure: 'Hip replacement',
    files: [X.anonymise(X.scanFile({ name: 'r.pdf', size: 1000, type: 'application/pdf' }).record)],
    age: 64,
    sex: 'm',
    diagnosis: 'x',
  })
  it('publish → new receiving case CH-0325, sent to the network', () => {
    const id = X.publishCase(form())
    expect(id).toBe('CH-0325')
    const c = find(id)
    expect(c).toMatchObject({ status: 'receiving', sentToProviders: 9, specialty: 'ortho' })
    expect(C.caseTab(c)).toBe('active')
    expect(C.caseBadge(getState(), c).key).toBe('awaitingOffers')
  })
  it('draft → resume → publish keeps the id', () => {
    const id = X.saveCaseDraft(form())
    expect(find(id).status).toBe('draft')
    expect(X.publishCase(form(), { id })).toBe(id)
    expect(find(id).status).toBe('receiving')
  })
  it('extend: later, at most 14 days after the current deadline', () => {
    expect(X.extendDeadline('CH-0318', '2026-12-18', 'moreOffers')).toEqual({ ok: false, reason: 'notLater' })
    expect(X.extendDeadline('CH-0318', '2027-01-03', 'moreOffers')).toEqual({ ok: false, reason: 'tooFar' })
    expect(X.extendDeadline('CH-0318', '2026-12-24', 'moreOffers')).toEqual({ ok: true })
    expect(find('CH-0318').deadline).toBe('2026-12-24')
    expect(X.extendDeadline('CH-0321', '2026-12-24')).toEqual({ ok: false, reason: 'notReceiving' })
  })
  it('cancel deletes the sealed offers and moves the case to Drafts & cancelled', () => {
    expect(X.cancelCase('CH-0318')).toBe(true)
    expect(getState().data.offers.filter((o) => o.caseId === 'CH-0318')).toHaveLength(0)
    expect(C.caseTab(find('CH-0318'))).toBe('drafts')
  })
  it('sent count follows the city: a Jeddah ortho case goes to the Jeddah network', () => {
    const id = X.publishCase({ ...form(), city: 'jeddah' })
    expect(find(id).sentToProviders).toBe(getState().data.network.jeddah.ortho)
  })
  it('editing a receiving case keeps its title, deadline, specialty and city', () => {
    const before = find('CH-0318')
    const f = C.caseToForm(getState(), before, 'ar')
    X.publishCase({ ...f, deadline: '2027-03-01', specialty: 'eye', city: 'jeddah' }, { id: 'CH-0318' })
    const c = find('CH-0318')
    expect(c.title).toEqual(before.title)
    expect(c).toMatchObject({ deadline: before.deadline, specialty: 'ortho', city: 'riyadh', status: 'receiving' })
    expect(c.log.at(-1).type).toBe('edited')
  })
  it('a changed procedure becomes the new title', () => {
    const f = C.caseToForm(getState(), find('CH-0318'), 'ar')
    X.publishCase({ ...f, procedure: 'إجراء جديد' }, { id: 'CH-0318' })
    expect(find('CH-0318').title.ar).toBe('إجراء جديد')
  })
  it('publish and cancel refuse cases that have moved on', () => {
    const committee = find('CH-0322')
    expect(X.publishCase(C.caseToForm(getState(), committee, 'ar'), { id: 'CH-0322' })).toBe(null)
    expect(find('CH-0322').status).toBe('committee')
    const done = getState().data.cases.find((c) => c.status === 'completed')
    expect(X.cancelCase(done.id)).toBe(false)
    expect(find(done.id).status).toBe('completed')
  })
  it('add document: a shared PDF with personal data needs «اخفها وكمّل» first', () => {
    const file = { name: 'report.pdf', size: 1000, type: 'application/pdf' }
    const n = find('CH-0318').files.length
    expect(X.addCaseDocument('CH-0318', file, { shared: true })).toMatchObject({ ok: false, reason: 'personalData' })
    expect(find('CH-0318').files).toHaveLength(n)
    expect(X.addCaseDocument('CH-0318', file, { shared: true, anonymised: true })).toEqual({ ok: true })
    expect(find('CH-0318').files.at(-1)).toMatchObject({ shared: true, anonymised: true })
  })
  it('add document: internal stays internal', () => {
    X.addCaseDocument('CH-0318', { name: 'note.pdf', size: 1000, type: 'application/pdf' }, { shared: false })
    const f = find('CH-0318').files.at(-1)
    expect(f).toMatchObject({ name: 'note.pdf', shared: false })
    expect(C.caseLog(find('CH-0318'))[0].type).toBe('docAdded')
  })
})
