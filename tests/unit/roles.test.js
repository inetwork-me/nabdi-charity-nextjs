import { describe, expect, it } from 'vitest'
import { can, rolesFor, rolesOf, flowForUser, FLOWS, roleOverride } from '@/lib/domain/roles'

const u = (role, committee = false) => ({ role, committee })

describe('roles (Figma matrix C 2016:1613 + flow table)', () => {
  it('admin can everything in the matrix', () => {
    for (const a of ['publishCase', 'chooseProvider', 'releasePayments', 'manageTeam', 'editCharity', 'reports']) expect(can(u('admin'), a)).toBe(true)
  })
  it('vote needs the committee add-on unless committee', () => {
    expect(can(u('admin'), 'vote')).toBe(false)
    expect(can(u('admin', true), 'vote')).toBe(true)
    expect(can(u('finance', true), 'vote')).toBe(true)
  })
  it('case manager opens only non-money disputes', () => {
    expect(can(u('caseManager'), 'openDispute')).toBe(false)
    expect(can(u('caseManager'), 'openDispute', { nonMoney: true })).toBe(true)
  })
  it('viewer reads payments and reports, changes nothing', () => {
    expect(can(u('viewer'), 'seePayments')).toBe(true)
    expect(can(u('viewer'), 'reports')).toBe(true)
    expect(can(u('viewer'), 'publishCase')).toBe(false)
    expect(can(u('viewer'), 'releasePayments')).toBe(false)
  })
  it('finance releases and approves, cannot choose', () => {
    expect(can(u('finance'), 'releasePayments')).toBe(true)
    expect(can(u('finance'), 'approveInvoices')).toBe(true)
    expect(can(u('finance'), 'chooseProvider')).toBe(false)
  })
  it('rolesFor lists who can', () => {
    expect(rolesFor('releasePayments')).toEqual(['admin', 'finance'])
    expect(rolesFor('sendToBeneficiary')).toEqual(['admin', 'caseManager'])
  })
  it('25 flows; vote tour only for committee holders', () => {
    expect(FLOWS).toHaveLength(25)
    const vote = FLOWS.find((f) => f.key === 'vote')
    expect(flowForUser(vote, u('admin'))).toBe(false)
    expect(flowForUser(vote, u('admin', true))).toBe(true)
    expect(rolesOf(u('finance', true))).toEqual(['finance', 'committee'])
  })
  it('?as= override', () => {
    expect(roleOverride('finance')).toEqual({ role: 'finance', committee: false })
    expect(roleOverride('committee')).toEqual({ role: 'caseManager', committee: true })
    expect(roleOverride('nope')).toBeNull()
  })
})
