import { describe, expect, it } from 'vitest'
import { seedState } from '@/lib/store/store'
import { navCounts } from '@/lib/domain/counts'
import { caseHold, holdTotals } from '@/lib/domain/money-state'
import { casesInTab } from '@/lib/domain/cases'
import { depositSplit, extrasCap, committeeOutcome, needsCommittee, releasableDuringDispute, fitsCap } from '@/lib/domain/money'
import { recordExists } from '@/lib/domain/records'
import { toHijri, formatHijri } from '@/lib/dates'
import { DEMO_TODAY, today, daysFromToday } from '@/lib/clock'

const s = seedState()
const d = s.data

describe('seed integrity', () => {
  it('every reference resolves', () => {
    const ids = (list) => new Set(list.map((x) => x.id))
    const ben = ids(d.beneficiaries)
    const prov = ids(d.providers)
    const cases = ids(d.cases)
    for (const c of d.cases) if (c.beneficiaryId) expect(ben.has(c.beneficiaryId), c.id).toBe(true)
    for (const c of d.cases) if (c.providerId) expect(prov.has(c.providerId), c.id).toBe(true)
    for (const o of d.offers) expect(cases.has(o.caseId), o.id).toBe(true)
    for (const t of d.transactions) expect(cases.has(t.caseId), t.id).toBe(true)
    for (const i of d.invoices) expect(cases.has(i.caseId), i.id).toBe(true)
    for (const v of d.votes) expect(d.users.some((u) => u.id === v.userId)).toBe(true)
  })
  it('ids are unique', () => {
    for (const key of ['users', 'beneficiaries', 'cases', 'offers', 'transactions', 'invoices', 'notifications', 'providers']) {
      const list = d[key].map((x) => x.id)
      expect(new Set(list).size, key).toBe(list.length)
    }
  })
  it('dates are the drawn Hijri ones', () => {
    expect(DEMO_TODAY).toBe('2026-12-15')
    expect(today()).toBe('2026-12-15')
    expect(toHijri('2026-12-15')).toEqual({ year: 1448, month: 7, day: 6 })
    const ch0318 = d.cases.find((c) => c.id === 'CH-0318')
    expect(ch0318.deadline).toBe('2026-12-19') // 10 Rajab
    expect(daysFromToday(ch0318.deadline)).toBe(4) // «باقي 4 أيام»
    expect(formatHijri('2026-12-15', 'en')).toMatch(/6 Rajab 1448/)
  })
  it('CH-0321 offer items add up to their totals', () => {
    for (const o of d.offers.filter((x) => x.caseId === 'CH-0321')) {
      expect(o.items.reduce((a, i) => a + i.amount, 0), o.id).toBe(o.total)
    }
  })
  it('invoice INV-RW-1448-0874 lines + VAT = total', () => {
    const inv = d.invoices.find((i) => i.id === 'INV-RW-1448-0874')
    const net = inv.lines.reduce((a, l) => a + l.amount, 0)
    expect(net).toBe(1438261)
    expect(inv.amount - net).toBe(215739) // VAT 2,157.39
  })
})

describe('computed from the store', () => {
  it('sidebar counts', () => {
    expect(navCounts(s)).toEqual({ cases: 3, offers: 2, notifications: 3 }) // Figma post-choice: notifications 4
  })
  it('held in Nabdi before the choice = 56,910 of 81,300 funded (2 cases)', () => {
    expect(holdTotals(s)).toEqual({ funded: 8130000, held: 5691000, cases: 2 })
    expect(caseHold(s, 'CH-0309').held).toBe(4368000)
    expect(caseHold(s, 'CH-0312').held).toBe(1323000)
    expect(caseHold(s, 'CH-0295').held).toBe(0)
  })
  it('My cases tabs', () => {
    expect(casesInTab(d.cases, 'active').map((c) => c.id)).toEqual(['CH-0318', 'CH-0321', 'CH-0322'])
    expect(casesInTab(d.cases, 'in-progress').map((c) => c.id)).toEqual(['CH-0309', 'CH-0312'])
    expect(casesInTab(d.cases, 'drafts').map((c) => c.id)).toEqual(['CH-0324', 'CH-0290', 'CH-0283'])
  })
  it('records exist / unknown ids do not', () => {
    expect(recordExists(s, '/cases/:id', { id: 'CH-0318' })).toBe(true)
    expect(recordExists(s, '/cases/:id', { id: 'CH-9999' })).toBe(false)
    expect(recordExists(s, '/cases/:id/offers/:offerId', { id: 'CH-0321', offerId: 'OF-0321-ruya' })).toBe(true)
    expect(recordExists(s, '/cases/:id/offers/:offerId', { id: 'CH-0318', offerId: 'OF-0321-ruya' })).toBe(false)
    expect(recordExists(s, '/settings/:section', { section: 'bank' })).toBe(true)
    expect(recordExists(s, '/settings/:section', { section: 'x' })).toBe(false)
  })
})

describe('money rules', () => {
  it('deposit, cap, dispute, committee', () => {
    expect(depositSplit(890000)).toEqual({ deposit: 267000, rest: 623000 })
    expect(extrasCap(6240000, 275000)).toMatchObject({ cap: 312000, ofOfferPct: 4.4, within: true })
    expect(fitsCap(6240000, 275000, 37000)).toBe(true)
    expect(fitsCap(6240000, 275000, 37100)).toBe(false)
    expect(releasableDuringDispute(4643000, 95000)).toBe(4548000) // the rest + extra night released, brace held
    expect(needsCommittee(5000000)).toBe(false)
    expect(needsCommittee(6240000)).toBe(true)
    // CH-0322 seed: Fahad Wateen, Sarah Sama, Abdulrahman Wateen → open; Noura's Wateen vote → approved 3 of 4.
    const seeded = d.votes.filter((v) => v.caseId === 'CH-0322')
    expect(committeeOutcome(seeded)).toEqual({ status: 'open' })
    expect(committeeOutcome([...seeded, { offerId: 'OF-0322-wateen' }])).toEqual({ status: 'approved', offerId: 'OF-0322-wateen' })
    expect(committeeOutcome([...seeded, { offerId: 'OF-0322-sama' }])).toEqual({ status: 'noMajority' })
  })
})
