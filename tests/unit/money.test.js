// Brief §6b worked examples (Wave 0: the composition helpers + the shared formatter). Wave 1 adds the store-level ones.
import { describe, expect, it } from 'vitest'
import { sar, withVat, vat, formatMoney } from '@/lib/money'
import { depositSplit, extrasCap, stillHeld, percentOf } from '@/components/portal/compositions/money/money-math'

describe('worked examples (brief §6b)', () => {
  it('CH-0321 Al-Ruya 8,900: deposit 30% = 2,670, rest 6,230', () => {
    expect(depositSplit(sar(8900), 30)).toEqual({ deposit: sar(2670), rest: sar(6230) })
  })
  it('CH-0309 62,400: cap 5% = 3,120; extras 1,800 + 950 = 2,750 = 4.4%', () => {
    const r = extrasCap(sar(62400), sar(1800) + sar(950), 5)
    expect(r.cap).toBe(sar(3120))
    expect(r.used).toBe(sar(2750))
    expect(r.ofOfferPct).toBe(4.4)
    expect(r.within).toBe(true)
    expect(Math.round(r.ratio * 1000) / 1000).toBe(0.881)
  })
  it('held after choosing CH-0321: 90,200 funded − 24,390 released = 65,810', () => {
    const funded = sar(62400) + sar(18900) + sar(8900)
    const released = sar(18720) + sar(5670)
    expect(funded).toBe(sar(90200))
    expect(stillHeld(funded, released)).toBe(sar(65810))
  })
  it('invoice CH-0295: 14,382.61 + VAT 15% 2,157.39 = 16,540.00', () => {
    expect(vat(sar(14382.61))).toBe(sar(2157.39))
    expect(withVat(sar(14382.61))).toBe(sar(16540))
  })
  it('1448 spend = 412,650 on 23 cases', () => {
    const months = [48200, 61900, 55300, 72400, 64100, 68350, 42400].map(sar)
    expect(months.reduce((a, b) => a + b, 0)).toBe(sar(412650))
  })
  it('percentOf clamps', () => {
    expect(percentOf(5, 0)).toBe(0)
    expect(percentOf(150, 100)).toBe(100)
  })
})

describe('formatMoney (Charity Figma: Arabic number first, ر.س after)', () => {
  it('Arabic reads number then ر.س; English SAR first', () => {
    expect(formatMoney(sar(8900), 'ar', { decimals: false })).toBe('8,900 ر.س')
    expect(formatMoney(sar(8900), 'en', { decimals: false })).toBe('SAR 8,900')
  })
})
