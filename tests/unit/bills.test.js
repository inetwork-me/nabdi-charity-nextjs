// Wave 6 · Payments & bills: stats, lists, receipts, invoice breakdown and statements are all computed from the
// store (docs/WAVE6_PAYMENTS_BILLS_MAP.md §7): pre-choice seed vs after the demo chooses Al-Ruya for CH-0321.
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
const B = await import('@/lib/domain/bills')
const PA = await import('@/lib/domain/payment-actions')
const X = await import('@/lib/domain/offer-actions')
const { sar } = await import('@/lib/money')

beforeEach(() => {
  localStorage.clear()
  __resetForTests()
})
const choose = () => X.chooseOffer('CH-0321', 'OF-0321-ruya')

describe('stats', () => {
  it('pre-choice: 56,910 held of 81,300 for 2 cases; 2 actions; 412,650 spent on 23 cases', () => {
    const s = B.payStats(getState())
    expect(s.held).toEqual({ funded: sar(81300), held: sar(56910), cases: 2 })
    expect(s.action.count).toBe(2)
    expect(s.action.kinds).toEqual(['invoice', 'extras'])
    expect(s.spent).toEqual({ year: 1448, amount: sar(412650), cases: 23 })
  })
  it('post-choice: 65,810 of 90,200 for 3; 3 actions «فاتورة · عربون · تحويل إضافات»', () => {
    choose()
    const s = B.payStats(getState())
    expect(s.held).toEqual({ funded: sar(90200), held: sar(65810), cases: 3 })
    expect(s.action.kinds).toEqual(['invoice', 'deposit', 'extras'])
  })
  it('paid to providers in the last 30 days counts the CH-0295 deposit (49,190 · 5; Figma 44,228 · 4)', () => {
    expect(B.paidOutStats(getState())).toEqual({ amount: sar(49190), count: 5 })
  })
  it('a release in the demo moves paid-out and spent together', () => {
    choose()
    PA.releaseDeposit('CH-0321')
    const s = B.payStats(getState())
    expect(s.paid).toEqual({ amount: sar(49190 + 2670), count: 6 })
    expect(s.spent).toEqual({ year: 1448, amount: sar(412650 + 2670), cases: 24 })
  })
})

describe('payments list', () => {
  it('last 30 days, newest first, with direction + status keys', () => {
    const rows = B.paymentRows(getState())
    expect(rows.map((r) => r.id)).toEqual(['RL-48-0871', 'CH-0309-EXT', 'TR-48-2187', 'RL-48-0832', 'RL-48-0846', 'TR-48-2164', 'RL-48-0815', 'RL-48-0790'])
    expect(rows[0]).toMatchObject({ direction: 'toProvider', status: 'paidOut', amount: sar(5670) })
    expect(rows[1]).toMatchObject({ direction: 'toNabdi', status: 'awaitingTransfer' })
  })
  it('the choice adds TR-48-2213 on top (received)', () => {
    choose()
    const r = B.paymentRows(getState())[0]
    expect(r).toMatchObject({ kind: 'holdFunding', caseId: 'CH-0321', status: 'received', amount: sar(8900) })
  })
  it('filters by type, status and query', () => {
    const st = getState()
    expect(B.paymentRows(st, { type: 'holdFunding' }).map((r) => r.id)).toEqual(['TR-48-2187', 'TR-48-2164'])
    expect(B.paymentRows(st, { status: 'awaitingTransfer' }).map((r) => r.id)).toEqual(['CH-0309-EXT'])
    expect(B.paymentRows(st, { q: 'ch-0295' }).map((r) => r.id)).toEqual(['RL-48-0832', 'RL-48-0790'])
    expect(B.paymentRows(st, { q: 'سما' }).map((r) => r.id)).toEqual(['RL-48-0815'])
  })
})

describe('held amounts', () => {
  it('CH-0309 approve invoice · CH-0312 appointment · CH-0321 release 2,670 by 9 Rajab', () => {
    choose()
    const held = B.heldCases(getState())
    expect(held.map((h) => h.case.id)).toEqual(['CH-0309', 'CH-0312', 'CH-0321'])
    expect(held[0]).toMatchObject({ badge: 'awaitingApproval', full: sar(62400), paid: sar(18720), held: sar(43680), step: { kind: 'approveInvoice', on: '2026-12-11' } })
    expect(held[1]).toMatchObject({ badge: 'booked', held: sar(13230), step: { kind: 'appointment', at: '2026-12-22T10:30:00+03:00' } })
    expect(held[2]).toMatchObject({ badge: 'depositDue', paid: 0, ratio: 0, step: { kind: 'releaseDeposit', amount: sar(2670), by: '2026-12-18' } })
  })
})

describe('invoices & receipts', () => {
  it('7 documents as drawn, newest first', () => {
    expect(B.documents(getState()).map((d) => d.id)).toEqual([
      'RC-NJ-1448-0233', 'INV-RW-1448-0912', 'RC-RW-1448-0901', 'INV-RW-1448-0874', 'INV-SM-1448-0412', 'INV-HR-1448-0157', 'INV-SM-1448-0388',
    ])
  })
  it('a deposit released in the demo adds its receipt', () => {
    choose()
    PA.releaseDeposit('CH-0321')
    const d = B.documents(getState())[0]
    expect(d).toMatchObject({ id: 'RC-RU-1448-0872', kind: 'receipt', caseId: 'CH-0321', amount: sar(2670), derived: true })
    expect(B.findDocument(getState(), 'RC-RU-1448-0872')?.receiptKind).toBe('deposit')
  })
  it('filters by provider, status and query', () => {
    const st = getState()
    expect(B.documents(st, { provider: 'P-SAMA' }).map((d) => d.id)).toEqual(['INV-SM-1448-0412', 'INV-SM-1448-0388'])
    expect(B.documents(st, { status: 'awaitingApproval' }).map((d) => d.id)).toEqual(['INV-RW-1448-0912'])
    expect(B.documents(st, { q: 'CH-0312' }).map((d) => d.id)).toEqual(['RC-NJ-1448-0233'])
  })
  it('INV-RW-1448-0874: 14,382.61 + 2,157.39 = 16,540.00 (net lines)', () => {
    const inv = B.findDocument(getState(), 'INV-RW-1448-0874')
    expect(B.invoiceBreakdown(inv)).toMatchObject({ subtotal: 1438261, vat: 215739, total: 1654000, linesNet: true })
  })
  it('INV-RW-1448-0912: VAT split from the inclusive total (56,652.17 + 8,497.83)', () => {
    const inv = B.findDocument(getState(), 'INV-RW-1448-0912')
    expect(B.invoiceBreakdown(inv)).toMatchObject({ subtotal: 5665217, vat: 849783, total: 6515000, linesNet: false })
  })
  it('trail and receipts for CH-0295 as drawn', () => {
    const st = getState()
    const inv = B.findDocument(st, 'INV-RW-1448-0874')
    expect(B.invoiceTrail(st, inv)).toEqual([
      { key: 'held', at: '2026-11-12T12:00:00+03:00', amount: sar(16540) },
      { key: 'deposit', at: '2026-11-19T12:00:00+03:00', amount: sar(4962) },
      { key: 'treatment', at: '2026-11-26' },
      { key: 'approved', at: '2026-12-02', by: 'U-01' },
      { key: 'rest', at: '2026-12-03T12:00:00+03:00', amount: sar(11578) },
    ])
    expect(B.invoiceReceipts(st, inv).map((r) => [r.id, r.receiptKind])).toEqual([
      ['RC-RW-1448-0790', 'deposit'],
      ['RC-RW-1448-0832', 'final'],
    ])
  })
})

describe('statements', () => {
  it('Rajab so far + Jumada II 14 · Jumada I 9 · Rabi II 11 · Rabi I 7', () => {
    const m = B.monthlyStatements(getState())
    expect(m.map((x) => [x.month, x.current, x.transactions])).toEqual([
      [7, true, 2], // RL-48-0871 + CH-0309-EXT (the choice adds TR-48-2213)
      [6, false, 14],
      [5, false, 9],
      [4, false, 11],
      [3, false, 7],
    ])
    expect(m[0].to).toBe('2026-12-15')
  })
  it('default export range = 1 Jumada II → today (11 Nov → 15 Dec 2026)', () => {
    expect(B.defaultExportRange()).toEqual({ from: '2026-11-11', to: '2026-12-15' })
  })
  it('statement data for Jumada II: payments in range, held now, invoices issued in range', () => {
    const { from, to } = B.monthRange(1448, 6)
    const d = B.statementData(getState(), { from, to })
    expect(d.payments).toHaveLength(8)
    expect(d.invoices.map((i) => i.id)).toEqual(['RC-RW-1448-0901', 'INV-RW-1448-0874', 'INV-SM-1448-0412'])
    expect(d.totals.out).toBe(sar(47060))
    expect(d.held.map((h) => h.case.id)).toEqual(['CH-0309', 'CH-0312'])
  })
  it('monthly statement goes to Sarah (finance) and Noura (admin); Khalid is still invited', () => {
    expect(B.financeRecipients(getState()).map((u) => u.id)).toEqual(['U-04', 'U-01'])
  })
})
