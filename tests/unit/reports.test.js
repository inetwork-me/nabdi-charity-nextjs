// Wave 7 · Reports: every drawn figure of «1448 حتى الآن» and «1447» is computed from the store (ledger archive +
// live transactions, docs/WAVE7_REPORTS_MAP.md §7.3), and the scripted demo steps move them (§7.4).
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
const R = await import('@/lib/domain/reports')
const RA = await import('@/lib/domain/report-actions')
const B = await import('@/lib/domain/bills')
const PA = await import('@/lib/domain/payment-actions')
const X = await import('@/lib/domain/offer-actions')
const { sar } = await import('@/lib/money')
const { fromHijri, toHijri } = await import('@/lib/dates')
const { formatNumber } = await import('@/components/ui/chart')

beforeEach(() => {
  localStorage.clear()
  __resetForTests()
})

const report = (period, extra = {}) => R.reportFor(getState(), R.resolvePeriod({ period, ...extra }))
const months = (r) => r.months.map((m) => Math.round(m.spent / 100))
const providers = (r) => r.providers.map((p) => [p.id, p.cases, Math.round(p.amount / 100)])
const specialty = (r) => r.specialty.map((s) => [s.key, s.count])
const signIn = (userId) => write((s) => void (s.session.userId = userId))

describe('periods', () => {
  it('tabs from the clock: 1448 so far (1 Muharram → 6 Rajab) and 1447 (whole, 29 Dhu al-Hijjah computed)', () => {
    const p = R.reportPeriods()
    expect(p.current).toMatchObject({ value: '1448', year: 1448, from: '2026-06-16', to: '2026-12-15', soFar: true })
    expect(p.previous).toMatchObject({ value: '1447', year: 1447, from: '2025-06-26', to: '2026-06-15', soFar: false })
    expect(toHijri(p.previous.to)).toEqual({ year: 1447, month: 12, day: 29 })
  })
  it('resolvePeriod: default + unknown → the current year; custom swaps a reversed range and cuts at today', () => {
    expect(R.resolvePeriod({})).toMatchObject({ period: '1448', from: '2026-06-16', to: '2026-12-15' })
    expect(R.resolvePeriod({ period: '1440' }).period).toBe('1448')
    expect(R.resolvePeriod({ period: 'custom', from: '2026-12-01', to: '2026-11-01' })).toMatchObject({ from: '2026-11-01', to: '2026-12-01', custom: true })
    expect(R.resolvePeriod({ period: 'custom', from: '2026-12-01', to: '2027-03-01' }).to).toBe('2026-12-15')
    expect(R.resolvePeriod({ period: 'custom', from: 'x' })).toMatchObject({ from: '2026-06-16', to: '2026-12-15' })
  })
})

describe('1448 so far (seed, pre-choice) — every drawn figure', () => {
  it('stats: 23 cases · 21 beneficiaries · 412,650 incl. 9,870 extras · saved 96,400 (19%) · 6 days', () => {
    const r = report('1448')
    expect(r.empty).toBeNull()
    expect(r.stats).toEqual({ cases: 23, beneficiaries: 21, spent: sar(412650), extras: sar(9870), saved: sar(96400), savedPct: 19, chooseDays: 6 })
  })
  it('ties to Payments: spent and cases = spentInYear', () => {
    const r = report('1448')
    const p = B.spentInYear(getState())
    expect([r.stats.spent, r.stats.cases]).toEqual([p.amount, p.cases])
  })
  it('months: 48.2 · 61.9 · 55.3 · 72.4 · 64.1 · 68.4 · 42.4 (Rajab so far); highest Rabi II 72,400', () => {
    const r = report('1448')
    expect(months(r)).toEqual([48200, 61900, 55300, 72400, 64100, 68350, 42400])
    expect(r.months.map((m) => formatNumber(m.spent / 100000, { minimumFractionDigits: 1, maximumFractionDigits: 1 }))).toEqual(['48.2', '61.9', '55.3', '72.4', '64.1', '68.4', '42.4'])
    expect(r.months.filter((m) => m.partial).map((m) => m.month)).toEqual([7])
    expect(r.soFar?.month).toBe(7)
    expect(r.highest).toMatchObject({ month: 4, spent: sar(72400) })
  })
  it('donut: 14 direct · 9 through the committee = 23; threshold 50,000', () => {
    const r = report('1448')
    expect(r.path).toEqual({ direct: 14, committee: 9, total: 23 })
    expect(r.threshold).toBe(sar(50000))
  })
  it('specialty: Ortho 6 · Cardio 4 · Eye 4 · Dental 3 · Physio 3 · Other 3 (general 2 + neuro 1)', () => {
    const r = report('1448')
    expect(specialty(r)).toEqual([['ortho', 6], ['cardio', 4], ['eye', 4], ['dental', 3], ['physio', 3], ['other', 3]])
    expect(r.topSpecialty).toBe('ortho')
  })
  it('top providers: Rawa 5·168,400 · Sama 4·96,200 · Al-Ruya 4·52,800 · Najd 3·31,900 · Haraka 3·18,600', () => {
    expect(providers(report('1448'))).toEqual([
      ['P-RAWA', 5, 168400],
      ['P-SAMA', 4, 96200],
      ['P-RUYA', 4, 52800],
      ['P-NAJD', 3, 31900],
      ['P-HARAKA', 3, 18600],
    ])
  })
})

describe('1447 (archive only)', () => {
  it('stats: 31 · 28 beneficiaries · 538,900 incl. 12,450 · saved 121,300 (18%) · 7 days', () => {
    const r = report('1447')
    expect(r.stats).toEqual({ cases: 31, beneficiaries: 28, spent: sar(538900), extras: sar(12450), saved: sar(121300), savedPct: 18, chooseDays: 7 })
  })
  it('12 months (no so-far month), highest Ramadan 58,700', () => {
    const r = report('1447')
    expect(months(r)).toEqual([38500, 41200, 44800, 39600, 47300, 52100, 45900, 49400, 58700, 36200, 42600, 42600])
    expect(r.months.some((m) => m.partial)).toBe(false)
    expect(r.soFar).toBeNull()
    expect(r.highest).toMatchObject({ month: 9, spent: sar(58700) })
  })
  it('donut 19 / 12; specialty 8 · 6 · 5 · 5 · 4 · 3; providers as drawn', () => {
    const r = report('1447')
    expect(r.path).toEqual({ direct: 19, committee: 12, total: 31 })
    expect(specialty(r)).toEqual([['ortho', 8], ['cardio', 6], ['eye', 5], ['dental', 5], ['physio', 4], ['other', 3]])
    expect(providers(r)).toEqual([
      ['P-RAWA', 7, 214300],
      ['P-SAMA', 6, 131500],
      ['P-RUYA', 5, 63900],
      ['P-NAJD', 5, 48200],
      ['P-HARAKA', 4, 27400],
    ])
  })
})

describe('custom ranges', () => {
  it('a range before joining (1 Ramadan → 10 Shawwal 1446) → Empty «before joining»', () => {
    const r = report('custom', { from: fromHijri(1446, 9, 1), to: fromHijri(1446, 10, 10) })
    expect(r.empty).toBe('beforeJoining')
    expect(r.joinedOn).toBe(fromHijri(1446, 10, 14))
  })
  it('1 Muharram 1448 → today = the 1448 tab', () => {
    const a = report('custom', { from: '2026-06-16', to: '2026-12-15' })
    expect(a.stats).toEqual(report('1448').stats)
  })
  it('a range that cuts a month: whole archived months + the live store only (no year archive)', () => {
    // 1 Jumada II → 6 Rajab: Jum II archive (whole) + its seeded payouts; Rajab so far whole too.
    const r = report('custom', { from: fromHijri(1448, 6, 1), to: '2026-12-15' })
    expect(months(r)).toEqual([68350, 42400])
    expect(r.stats.cases).toBe(4) // the store's paid cases only
    expect(r.stats.extras).toBe(0)
    // 10 Jumada II → today: Jum II is cut → only its live payouts count.
    const cut = report('custom', { from: fromHijri(1448, 6, 10), to: '2026-12-15' })
    expect(cut.months[0]).toMatchObject({ month: 6, partial: true, spent: sar(18720 + 11578 + 8260) })
  })
  it('a range that starts before joining is cut at the joining day', () => {
    const r = report('custom', { from: '2025-01-01', to: fromHijri(1446, 12, 1) })
    expect(r.from).toBe(fromHijri(1446, 10, 14))
    expect(r.empty).toBe('noData')
  })
})

describe('demo steps (map §7.4)', () => {
  it('choosing Al-Ruya for CH-0321 changes nothing (no payout yet)', () => {
    const before = report('1448')
    X.chooseOffer('CH-0321', 'OF-0321-ruya')
    expect(report('1448').stats).toEqual(before.stats)
  })
  it('release CH-0321 deposit 2,670 → 415,320 · Rajab 45.1 · 24 cases · 22 beneficiaries · Al-Ruya 5·55,470 · Eye 5 · saved 96,850', () => {
    X.chooseOffer('CH-0321', 'OF-0321-ruya')
    expect(PA.releaseDeposit('CH-0321').ok).toBe(true)
    const r = report('1448')
    expect(r.stats).toMatchObject({ cases: 24, beneficiaries: 22, spent: sar(415320), saved: sar(96850), savedPct: 19 })
    expect(months(r).at(-1)).toBe(45070)
    expect(providers(r).find((p) => p[0] === 'P-RUYA')).toEqual(['P-RUYA', 5, 55470])
    expect(specialty(r).slice(0, 3)).toEqual([['ortho', 6], ['eye', 5], ['cardio', 4]])
    expect(r.path).toEqual({ direct: 15, committee: 9, total: 24 })
  })
  it('approve CH-0309 invoice → +43,680 final + 2,750 extras: spent +46,430, extras 12,620, Rawa +46,430', () => {
    expect(PA.approveInvoice('CH-0309', { confirmed: true }).ok).toBe(true)
    const r = report('1448')
    expect(r.stats).toMatchObject({ cases: 23, spent: sar(412650 + 46430), extras: sar(9870 + 2750) })
    expect(providers(r)[0]).toEqual(['P-RAWA', 5, 168400 + 46430])
  })
})

describe('ready-made report contents', () => {
  it('spending: 6 seeded payouts + 7 archived month lines; totals tie', () => {
    const s = getState()
    const r = report('1448')
    const d = R.spendingRows(s, r)
    expect(d.payouts.map((p) => p.id)).toEqual(['RL-48-0772', 'RL-48-0790', 'RL-48-0815', 'RL-48-0846', 'RL-48-0832', 'RL-48-0871'])
    expect(d.archived).toHaveLength(7)
    expect(d.payouts.reduce((a, p) => a + p.amount, 0) + d.archived.reduce((a, m) => a + m.archived, 0)).toBe(d.total)
  })
  it('cases & beneficiaries: the 4 live paid cases by file number + 19 archived', () => {
    const d = R.caseRows(getState(), report('1448'))
    expect(d.rows.map((x) => [x.caseId, x.beneficiaryId, x.via])).toEqual([
      ['CH-0288', 'B-0074', 'direct'],
      ['CH-0295', 'B-0096', 'direct'],
      ['CH-0309', 'B-0117', 'committee'],
      ['CH-0312', 'B-0128', 'direct'],
    ])
    expect(d.archivedCases).toBe(19)
  })
  it('committee: store records in 1448 = CH-0274 declined, CH-0309 approved 4/4, CH-0322 open; 8 archived', () => {
    const d = R.committeeRows(getState(), report('1448'))
    expect(d.rows.map((x) => [x.caseId, x.result])).toEqual([
      ['CH-0274', 'declined'],
      ['CH-0309', 'approved'],
      ['CH-0322', 'open'],
    ])
    expect(d.archived).toBe(8)
  })
  it('providers: every provider of the period (8), sorted by amount', () => {
    const list = R.providerRows(report('1448'))
    expect(list).toHaveLength(8)
    expect(list.reduce((a, p) => a + p.amount, 0)).toBe(sar(412650))
  })
})

describe('actions', () => {
  it('admin, finance and viewer may export; case manager may not', () => {
    expect(RA.canSeeReports(getState())).toBe(true)
    const range = { report: 'spending', from: '2026-06-16', to: '2026-12-15', format: 'pdf', copy: true }
    expect(RA.logReportExport(range)).toMatchObject({ ok: true, copyTo: 'U-04' })
    signIn('U-07') // viewer
    expect(RA.canSeeReports(getState())).toBe(true)
    signIn('U-04') // finance
    expect(RA.canSeeReports(getState())).toBe(true)
    signIn('U-02')
    expect(RA.canSeeReports(getState())).toBe(false)
    expect(RA.logReportExport(range)).toEqual({ ok: false, reason: 'role' })
  })
  it('refuses a reversed range or an unknown report', () => {
    expect(RA.logReportExport({ report: 'spending', from: '2026-12-15', to: '2026-06-16' })).toEqual({ ok: false, reason: 'range' })
    expect(RA.logReportExport({ report: 'nope', from: '2026-06-16', to: '2026-12-15' })).toEqual({ ok: false, reason: 'report' })
  })
  it('no copy to finance when unticked', () => {
    expect(RA.logReportExport({ report: 'committee', from: '2026-06-16', to: '2026-12-15', copy: false })).toMatchObject({ ok: true, copyTo: null })
  })
})
