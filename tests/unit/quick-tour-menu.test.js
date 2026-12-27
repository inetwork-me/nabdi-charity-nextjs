import { describe, it, expect } from 'vitest'
import { TOURS, TOUR_BY_KEY, isCoreTour, quickTourGroups, sectionTours as allSectionTours } from '@/lib/domain/tours'

// The 25 core tours only: the V1.1 every-flow tours grow these lists module by module.
const CORE = TOURS.filter(isCoreTour).map((t) => t.key)
const TOUR_KEYS = CORE
const sectionTours = (path, search = '', available = CORE, ...rest) => allSectionTours(path, search, available, ...rest)

// User menu «جولة سريعة»: the flows of the page's module (a case page follows its tab), the page's own tour first.
describe('sectionTours', () => {
  it('lists every flow of a module in registry order', () => {
    expect(sectionTours('/beneficiaries')).toEqual(['add-beneficiary'])
    expect(sectionTours('/cases')).toEqual(['publish-case', 'edit-case', 'follow-execution'])
    expect(sectionTours('/offers')).toEqual(['read-offers', 'compare-offers', 'send-to-committee', 'vote', 'choose-provider'])
    expect(sectionTours('/payments')).toEqual(['pay-deposit', 'send-to-beneficiary', 'follow-execution', 'approve-extra', 'review-report', 'pay-final', 'dispute', 'payments'])
    expect(sectionTours('/settings/bank')).toEqual(['charity-profile', 'bank-policy', 'notification-prefs'])
    expect(sectionTours('/team')).toEqual(['invite-user', 'committee-rule'])
  })
  it('a case page follows its tab', () => {
    expect(sectionTours('/cases/CH-0324')).toEqual(['publish-case', 'edit-case'])
    expect(sectionTours('/cases/CH-0324', '?tab=offers')).toContain('choose-provider')
    expect(sectionTours('/cases/CH-0324', '?tab=payment')[0]).toBe('pay-deposit')
    expect(sectionTours('/cases/CH-0324/compare')).toContain('compare-offers')
  })
  it('puts the page tour first, keeps only what the role can run, Dashboard = suggested', () => {
    expect(sectionTours('/payments', '', TOUR_KEYS, 'payments')[0]).toBe('payments')
    expect(sectionTours('/payments', '', ['payments', 'reports'])).toEqual(['payments'])
    expect(sectionTours('/reports', '', ['payments'])).toEqual([])
    expect(sectionTours('/', '', TOUR_KEYS, null, ['publish-case', 'vote'])).toEqual(['publish-case', 'vote'])
    expect(sectionTours('/', '', ['vote'], null, ['publish-case', 'vote'])).toEqual(['vote'])
  })
})

describe('quickTourGroups (V1.1)', () => {
  it('splits this page, the rest of the module and the app-wide tours', () => {
    const g = quickTourGroups('/payments', '', CORE, 'payments')
    expect(g.here[0]).toBe('payments')
    expect(g.section).not.toContain('payments')
    expect(g.section).toContain('pay-deposit')
    expect(g.shell).toEqual([])
  })
  it('lists every tour the user can run once, shell tours only under shell', () => {
    const all = TOURS.map((t) => t.key)
    for (const path of ['/', '/cases', '/payments', '/team', '/settings', '/help']) {
      const g = quickTourGroups(path, '', all, null, [])
      const keys = [...g.here, ...g.section, ...g.shell]
      expect(new Set(keys).size, path).toBe(keys.length)
      for (const k of [...g.here, ...g.section]) expect(TOUR_BY_KEY[k].shell, `${path} ${k}`).toBe(false)
      for (const k of g.shell) expect(TOUR_BY_KEY[k].shell, `${path} ${k}`).toBe(true)
    }
  })
})
