import { describe, it, expect } from 'vitest'
import { TOUR_KEYS, sectionTours } from '@/lib/domain/tours'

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
