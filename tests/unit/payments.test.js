// Wave 5 · Payments & execution: the store flow choose → date confirmed → release deposit → treatment → approve
// invoice → completed, the extras cap, and a dispute holding only its amount (brief §6b/§6d, WAVE5_PAYMENTS_MAP).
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
const P = await import('@/lib/domain/payments')
const PA = await import('@/lib/domain/payment-actions')
const X = await import('@/lib/domain/offer-actions')
const { caseHold, holdTotals } = await import('@/lib/domain/money-state')
const { sar } = await import('@/lib/money')

beforeEach(() => {
  localStorage.clear()
  __resetForTests()
})
const find = (id) => getState().data.cases.find((c) => c.id === id)
const view = (id) => P.paymentView(getState(), find(id))
const as = (userId) => write((s) => void (s.session.userId = userId))
const asRole = (role) => write((s) => void (s.session.asRole = role))
const user = (role) => getState().data.users.find((u) => u.role === role && !u.committee)?.id ?? getState().data.users.find((u) => u.role === role)?.id

describe('choose → the provider confirms the date', () => {
  it('CH-0321 Al-Ruya: 12 Rajab 8:00, deposit 2,670 due 9 Rajab, rest 6,230 held', () => {
    expect(X.chooseOffer('CH-0321', 'OF-0321-ruya').ok).toBe(true)
    const c = find('CH-0321')
    expect(c.status).toBe('awaitingDeposit')
    expect(c.appointment).toBe('2026-12-21T08:00:00+03:00') // 12 Rajab 1448
    expect(c.depositDueBy).toBe('2026-12-18') // 9 Rajab
    expect(c.arriveBefore).toBe(120)
    expect(c.dateConfirmedAt).toBeTruthy()
    expect(c.revealedTo).toBe('P-RUYA')
    expect(P.paymentStage(c)).toBe(2)
    const v = view('CH-0321')
    expect(v.split).toEqual({ deposit: sar(2670), rest: sar(6230) })
    expect(v.deposit.status).toBe('waiting')
    expect(v.hold.held).toBe(sar(8900))
    expect(holdTotals(getState()).held).toBe(sar(65810))
  })
  it('adds the two post-choice notifications (4 unread) and tells the beneficiary by SMS + WhatsApp', () => {
    X.chooseOffer('CH-0321', 'OF-0321-ruya')
    const s = getState()
    expect(s.data.notifications.filter((n) => !n.read)).toHaveLength(4)
    const n = s.data.notifications.find((x) => x.action === 'release')
    expect(n).toMatchObject({ caseId: 'CH-0321', href: '/cases/CH-0321?tab=payment' })
    expect(n.title.ar).toBe('عيون الرؤية أكّد موعد CH-0321')
    expect(n.body.ar).toBe('12 رجب 8:00 الصبح. اصرفوا العربون 2,670 قبل 9 رجب.') // Wave 7: drawn wording (C 2016:5871)
    expect(s.log.find((e) => e.type === 'beneficiaryNotified')).toMatchObject({ caseId: 'CH-0321', channels: ['sms', 'whatsapp'] })
  })
})

describe('release the deposit', () => {
  beforeEach(() => X.chooseOffer('CH-0321', 'OF-0321-ruya'))
  it('pays 2,670 to the provider as RL-48-0872 and books the case', () => {
    const r = PA.releaseDeposit('CH-0321')
    expect(r).toMatchObject({ ok: true, amount: sar(2670), id: 'RL-48-0872' })
    const c = find('CH-0321')
    expect(c.status).toBe('booked')
    expect(c.attendanceCode).toMatch(/^\d{4}$/)
    expect(view('CH-0321').deposit.status).toBe('released')
    expect(caseHold(getState(), 'CH-0321').held).toBe(sar(6230))
  })
  it('a bank failure writes nothing', () => {
    expect(PA.releaseDeposit('CH-0321', { fail: true })).toEqual({ ok: false, reason: 'bank' })
    expect(find('CH-0321').status).toBe('awaitingDeposit')
    expect(caseHold(getState(), 'CH-0321').held).toBe(sar(8900))
  })
  it('case managers and viewers cannot release; finance can', () => {
    asRole('caseManager')
    expect(PA.releaseDeposit('CH-0321')).toEqual({ ok: false, reason: 'role' })
    asRole('viewer')
    expect(P.canReleaseDeposit(getState(), find('CH-0321'))).toEqual({ ok: false, reason: 'role' })
    asRole('finance')
    expect(PA.releaseDeposit('CH-0321').ok).toBe(true)
  })
  it('needs a confirmed date', () => {
    write((s) => void (s.data.cases.find((c) => c.id === 'CH-0321').dateConfirmedAt = null))
    expect(PA.releaseDeposit('CH-0321')).toEqual({ ok: false, reason: 'notConfirmed' })
  })
})

describe('treatment → approve the invoice → completed', () => {
  it('CH-0321 end to end: no extras, the rest 6,230 is released, nothing stays held', () => {
    X.chooseOffer('CH-0321', 'OF-0321-ruya')
    PA.releaseDeposit('CH-0321')
    const t = PA.simulateTreatment('CH-0321')
    expect(t.ok).toBe(true)
    expect(t.invoiceId).toBe('INV-RU-1448-0913')
    expect(find('CH-0321').status).toBe('invoice')
    expect(P.invoiceView(getState(), find('CH-0321')).cap).toMatchObject({ cap: sar(445), used: 0 })
    expect(PA.approveInvoice('CH-0321')).toEqual({ ok: false, reason: 'notConfirmed' })
    expect(PA.approveInvoice('CH-0321', { confirmed: true })).toEqual({ ok: true, released: sar(6230), extras: 0 })
    expect(find('CH-0321').status).toBe('completed')
    expect(P.paymentStage(find('CH-0321'))).toBe(5)
    expect(caseHold(getState(), 'CH-0321').held).toBe(0)
  })
  it('CH-0309: approve dialog figures 43,680 + 2,750 = 46,430; afterwards 65,150 all released', () => {
    const v = view('CH-0309')
    expect(v.approve).toEqual({ fromHold: sar(43680), extras: sar(2750), toProvider: sar(46430) })
    expect(v.extras).toMatchObject({ id: 'CH-0309-EXT', amount: sar(2750), status: 'due' })
    expect(v.total).toBe(sar(65150))
    const r = PA.approveInvoice('CH-0309', { confirmed: true })
    expect(r).toEqual({ ok: true, released: sar(43680), extras: sar(2750) })
    const after = view('CH-0309')
    expect(after.rest.status).toBe('released')
    expect(after.extras.status).toBe('released')
    expect(after.hold).toEqual({ funded: sar(65150), paidOut: sar(65150), held: 0 })
    const inv = getState().data.invoices.find((i) => i.id === 'INV-RW-1448-0912')
    expect(inv.status).toBe('paid')
    expect(inv.lines[2].extra).toBe('approvedWithInvoice')
  })
  it('finance approves; a case manager cannot', () => {
    asRole('caseManager')
    expect(PA.approveInvoice('CH-0309', { confirmed: true })).toEqual({ ok: false, reason: 'role' })
    asRole('finance')
    expect(PA.approveInvoice('CH-0309', { confirmed: true }).ok).toBe(true)
  })
})

describe('extras cap', () => {
  it('CH-0309 extras 2,750 of 3,120 = 4.4%, within the cap', () => {
    const iv = P.invoiceView(getState(), find('CH-0309'))
    expect(iv.cap).toMatchObject({ cap: sar(3120), used: sar(2750), ofOfferPct: 4.4, within: true })
    expect(iv.extras.map((l) => l.index)).toEqual([1, 2])
  })
  it('approving one extra works within the cap and refuses over it', () => {
    expect(PA.approveExtra('CH-0309', 2).ok).toBe(true)
    expect(PA.approveExtra('CH-0309', 2)).toEqual({ ok: false, reason: 'approved' })
    write((s) => {
      const inv = s.data.invoices.find((i) => i.id === 'INV-RW-1448-0912')
      inv.lines.push({ label: { ar: 'x', en: 'x' }, extra: 'notPreApproved', amount: sar(1000) })
    })
    expect(PA.approveExtra('CH-0309', 3)).toEqual({ ok: false, reason: 'overCap' })
  })
})

describe('dispute holds only its amount', () => {
  it('disputing the 950 brace releases 45,480 and keeps 950 held (DP-0047)', () => {
    const r = PA.openDispute('CH-0309', { items: [2], reason: 'notApproved', note: 'الدعامة ما انطلبت موافقتنا عليها قبل' })
    expect(r).toEqual({ ok: true, id: 'DP-0047', held: sar(950), released: sar(45480) })
    const c = find('CH-0309')
    expect(c.status).toBe('dispute')
    expect(caseHold(getState(), 'CH-0309')).toEqual({ funded: sar(65150), paidOut: sar(64200), held: sar(950) })
    const v = view('CH-0309')
    expect(v.onHold.amount).toBe(sar(950))
    expect(v.releasedDuringDispute).toBe(sar(45480))
    const d = P.caseDispute(getState(), 'CH-0309')
    expect(d.thread.map((m) => m.from)).toEqual(['charity', 'provider', 'nabdi'])
  })
  it('the agreed offer line cannot be disputed; a reason is required', () => {
    expect(PA.openDispute('CH-0309', { items: [0], reason: 'notApproved' })).toEqual({ ok: false, reason: 'noItems' })
    expect(PA.openDispute('CH-0309', { items: [2], reason: 'nope' })).toEqual({ ok: false, reason: 'noReason' })
  })
  it('a case manager cannot open a money dispute but can reply', () => {
    asRole('caseManager')
    expect(PA.openDispute('CH-0309', { items: [2], reason: 'notApproved' })).toEqual({ ok: false, reason: 'role' })
    asRole(null)
    PA.openDispute('CH-0309', { items: [2], reason: 'notApproved', note: 'x' })
    asRole('caseManager')
    expect(PA.replyDispute('CH-0309', 'اطلعنا على التقرير').ok).toBe(true)
    expect(P.caseDispute(getState(), 'CH-0309').thread).toHaveLength(4)
    asRole('viewer')
    expect(PA.replyDispute('CH-0309', 'x')).toEqual({ ok: false, reason: 'role' })
  })
})

describe('messages and sends', () => {
  it('message the provider needs a subject and text; viewers cannot', () => {
    expect(PA.messageProvider('CH-0312', { subject: 'datePrep', text: '' })).toEqual({ ok: false, reason: 'empty' })
    expect(PA.messageProvider('CH-0312', { subject: 'datePrep', text: 'سؤال' }).ok).toBe(true)
    asRole('viewer')
    expect(PA.messageProvider('CH-0312', { subject: 'datePrep', text: 'سؤال' })).toEqual({ ok: false, reason: 'role' })
  })
  it('send to beneficiary is never app-only', () => {
    expect(PA.sendToBeneficiary('CH-0312', { item: 'attendanceCode', channels: ['app'] })).toEqual({ ok: false, reason: 'appOnly' })
    expect(PA.sendToBeneficiary('CH-0312', { item: 'attendanceCode', channels: ['sms', 'app'] }).ok).toBe(true)
  })
})

describe('review fixes', () => {
  it('uses the case deposit % (20% of 8,900 = 1,780)', () => {
    write((s) => void (s.data.cases.find((c) => c.id === 'CH-0321').depositPct = 20))
    X.chooseOffer('CH-0321', 'OF-0321-ruya')
    expect(view('CH-0321').split).toEqual({ deposit: sar(1780), rest: sar(7120) })
    expect(PA.releaseDeposit('CH-0321').amount).toBe(sar(1780))
  })
  it('refuses to approve extras over the 5% cap; the extras transfer follows the invoice', () => {
    write((s) => s.data.invoices.find((i) => i.id === 'INV-RW-1448-0912').lines.push({ label: { ar: 'x', en: 'x' }, extra: 'notPreApproved', amount: sar(5000) }))
    expect(P.canApproveInvoice(getState(), find('CH-0309'))).toEqual({ ok: false, reason: 'overCap' })
    expect(PA.approveInvoice('CH-0309', { confirmed: true })).toEqual({ ok: false, reason: 'overCap' })
    write((s) => s.data.invoices.find((i) => i.id === 'INV-RW-1448-0912').lines.pop())
    write((s) => void (s.data.transactions.find((t) => t.id === 'CH-0309-EXT').amount = sar(1)))
    expect(PA.approveInvoice('CH-0309', { confirmed: true }).extras).toBe(sar(2750))
  })
  it('a dispute without a note posts no empty message', () => {
    PA.openDispute('CH-0309', { items: [2], reason: 'notApproved', note: '  ' })
    expect(P.caseDispute(getState(), 'CH-0309').thread.map((m) => m.from)).toEqual(['provider', 'nabdi'])
  })
  it('a no-hold case funds each payout as it goes: nothing is held, funded = paid', () => {
    write((s) => void (s.data.cases.find((c) => c.id === 'CH-0321').hold = false))
    X.chooseOffer('CH-0321', 'OF-0321-ruya')
    PA.releaseDeposit('CH-0321')
    expect(caseHold(getState(), 'CH-0321')).toEqual({ funded: sar(2670), paidOut: sar(2670), held: 0 })
    PA.simulateTreatment('CH-0321')
    PA.approveInvoice('CH-0321', { confirmed: true })
    expect(caseHold(getState(), 'CH-0321')).toEqual({ funded: sar(8900), paidOut: sar(8900), held: 0 })
  })
})

describe('stage and seed', () => {
  it('stage per status', () => {
    expect(['awaitingDeposit', 'booked', 'invoice', 'dispute', 'completed'].map((status) => P.paymentStage({ status, dateConfirmedAt: 'x' }))).toEqual([2, 3, 4, 4, 5])
    expect(P.paymentStage({ status: 'awaitingDeposit' })).toBe(1)
  })
  it('CH-0312 booked: 5,670 released, 13,230 held; CH-0309 deposit 18,720 released, 43,680 held', () => {
    expect(view('CH-0312')).toMatchObject({ deposit: { amount: sar(5670), status: 'released', by: 'U-01' }, rest: { amount: sar(13230), status: 'held' } })
    expect(view('CH-0309')).toMatchObject({ deposit: { amount: sar(18720), status: 'released' }, rest: { amount: sar(43680), status: 'held' } })
  })
  it('deposit due never before tomorrow', () => {
    expect(P.depositDueBy('2026-12-16T08:00:00+03:00')).toBe('2026-12-16')
  })
  it('user helper sanity', () => {
    expect(user('finance')).toBeTruthy()
    as('U-01')
  })
})
