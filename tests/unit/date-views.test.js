import { describe, it, expect } from 'vitest'
import { yearBlockStart, yearAltLine, monthAltLine, yearBounds, monthBounds, spanAllowed, yearOf } from '@/lib/dates'

const plain = (s) => s.replace(/[\u2066\u2069]/g, '')

describe('year → month → day helpers', () => {
  it('12-year block starts 2 years before (1448 → 1446–1457)', () => {
    expect(yearBlockStart(1448)).toBe(1446)
    expect(yearBlockStart(1448) + 11).toBe(1457)
  })
  it('Hijri month → Gregorian months, Latin even in Arabic', () => {
    expect(plain(monthAltLine('hijri', 1449, 9, 'ar'))).toBe('Jan – Feb')
    expect(monthAltLine('hijri', 1449, 9, 'en')).toBe('Jan – Feb')
    expect(monthAltLine('hijri', 1448, 7, 'en')).toBe('Dec – Jan')
  })
  it('Gregorian month → the Hijri month on the 1st', () => {
    expect(monthAltLine('gregorian', 2028, 2, 'ar')).toBe('رمضان')
    expect(monthAltLine('gregorian', 2028, 2, 'en')).toBe('Ramadan')
  })
  it('year spans both ways', () => {
    expect(plain(yearAltLine('hijri', 1449, 'ar'))).toBe('2027 – 2028')
    expect(yearAltLine('gregorian', 2028, 'ar')).toBe('1449 – 1450هـ') // with هـ: Arabic order, not isolated
    expect(yearAltLine('hijri', 1449, 'ar')).toBe('\u20662027 – 2028\u2069') // isolated LTR inside Arabic
    expect(yearAltLine('gregorian', 2028, 'en')).toBe('1449 – 1450 AH')
  })
  it('bounds are whole periods', () => {
    expect(yearBounds('gregorian', 2027)).toEqual({ first: '2027-01-01', last: '2027-12-31' })
    const r = monthBounds('hijri', 1448, 7)
    expect(r.first).toBe('2026-12-10')
    expect(yearOf('hijri', r.last)).toBe(1448)
  })
  it('min / max disable whole periods', () => {
    const y = yearBounds('hijri', 1447)
    expect(spanAllowed(y, '2026-12-15')).toBe(false) // 1447 ends before today
    expect(spanAllowed(yearBounds('hijri', 1448), '2026-12-15')).toBe(true)
    expect(spanAllowed(monthBounds('gregorian', 2027, 1), undefined, '2026-12-15')).toBe(false)
    expect(spanAllowed(monthBounds('gregorian', 2026, 12), undefined, '2026-12-15')).toBe(true)
  })
  it('switching calendars keeps the anchor day: each view re-reads it in the other calendar', () => {
    const anchor = monthBounds('hijri', 1449, 9).first // 1 Ramadan 1449
    // Months view: Hijri 1449 → Gregorian 2028 (the year holding the anchor)
    expect(yearOf('gregorian', anchor)).toBe(2028)
    // Years view: blocks start 2 before the anchor's year in each calendar
    expect(yearBlockStart(yearOf('hijri', anchor))).toBe(1447)
    expect(yearBlockStart(yearOf('gregorian', anchor))).toBe(2026)
    // Days view: the Gregorian month holding 1 Ramadan 1449 is Jan 2028
    expect(anchor.slice(0, 7)).toBe('2028-01')
  })
})
