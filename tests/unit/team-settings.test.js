// Wave 7 · Team & roles + Settings (docs/WAVE7_TEAM_SETTINGS_MAP.md): computed team figures (8 users = 6 active ·
// 1 paused · 1 invited, role cards 1 · 3 · 2 · 4 · 1, committee 3 of 4, two-step 7 of 8), members' vote counts, the
// committee decisions, abilities per role, activity, and the store actions with their role / self / last-admin guards;
// settings: document status, IBAN, OTP, the committee rule and case policy writes that the domain reads.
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
const T = await import('@/lib/domain/team')
const TA = await import('@/lib/domain/team-actions')
const S = await import('@/lib/domain/settings')
const SA = await import('@/lib/domain/settings-actions')
const { needsCommittee } = await import('@/lib/domain/money')
const { emptyCaseForm, committeeRequired } = await import('@/lib/domain/cases')
const { formatClock, relativeClock } = await import('@/lib/format')
const { DEMO_NOW } = await import('@/lib/clock')

beforeEach(() => {
  localStorage.clear()
  __resetForTests()
})
const user = (id) => getState().data.users.find((u) => u.id === id)
const asRole = (role) => write((s) => void (s.session.asRole = role))
const signInAs = (id) => write((s) => void (s.session.userId = id))
const invite = (over = {}) => ({ name: 'لمى الزهراني', email: 'lama@wasl.org.sa', mobile: '55 421 9730', role: 'caseManager', gender: 'f', committee: false, ...over })

describe('team figures (computed)', () => {
  it('8 users: 6 active · 1 paused · 1 invited (Khalid, sent 5 Rajab); committee 4 by majority 3; two-step 7 of 8', () => {
    const st = T.teamStats(getState())
    expect(st.users).toEqual({ total: 8, active: 6, paused: 1, invited: 1 })
    expect(st.invites.count).toBe(1)
    expect(st.invites.latest.id).toBe('U-08')
    expect(st.committee).toMatchObject({ count: 4, majority: 3, decision: 'majority' })
    expect(st.twoStep).toMatchObject({ on: 7, total: 8, allActive: true })
  })
  it('role cards 1 · 3 · 2 · 4 · 1 (paused + invited counted, committee = add-on)', () => {
    expect(T.roleCounts(getState())).toEqual({ admin: 1, caseManager: 3, finance: 2, committee: 4, viewer: 1 })
  })
  it('search by name (either language, hamza-insensitive) or email; role + status filters', () => {
    const ids = (f) => T.teamRows(getState(), f).map((u) => u.id)
    expect(ids({ q: 'امل' })).toEqual(['U-02'])
    expect(ids({ q: 'khalid@' })).toEqual(['U-08'])
    expect(ids({ q: 'Fahad' })).toEqual(['U-03'])
    expect(ids({ role: 'committee' })).toEqual(['U-01', 'U-03', 'U-04', 'U-05'])
    expect(ids({ status: 'paused' })).toEqual(['U-07'])
  })
  it('members vote counts = seed history + live votes (9 · 9 · 8 · 7 as drawn)', () => {
    const m = T.committeeMembers(getState()).map((x) => [x.user.id, x.votedCount])
    expect(m).toEqual([
      ['U-01', 9],
      ['U-03', 9],
      ['U-04', 8],
      ['U-05', 7],
    ])
  })
  it('decisions: CH-0322 open 3 of 4 (seed votes), CH-0309 approved Rawa 4 of 4 on 20 Jum II, CH-0274 republished', () => {
    const d = T.committeeDecisions(getState())
    expect(d.map((x) => [x.caseId, x.kind])).toEqual([
      ['CH-0322', 'open'],
      ['CH-0309', 'approved'],
      ['CH-0274', 'republished'],
    ])
    expect(d[0]).toMatchObject({ voted: 3, size: 4 })
    expect(d[1]).toMatchObject({ voted: 4, size: 4, total: 6240000 })
  })
})

describe('abilities + activity', () => {
  it('case manager: cases · beneficiaries + social · choose · non-money dispute (the drawn four)', () => {
    expect(T.abilitiesFor(user('U-02')).map((a) => a.key)).toEqual(['cases', 'beneficiariesSocial', 'choose', 'disputeNonMoney'])
  })
  it('viewer sees offers / payments / reports; committee-only votes; admin can manage team + charity', () => {
    expect(T.abilitiesFor(user('U-07')).map((a) => a.key)).toEqual(['viewOffers', 'seePayments', 'reports'])
    expect(T.abilitiesFor(user('U-05')).map((a) => a.key)).toEqual(['vote'])
    const admin = T.abilitiesFor(user('U-01')).map((a) => a.key)
    expect(admin).toEqual(expect.arrayContaining(['team', 'charity', 'money', 'disputeAll', 'vote']))
  })
  it("Amal's activity follows the seed: note 4 Rajab 14:15, added B-0155 3 Rajab; never CH-0318 / CH-0322 (Noura's)", () => {
    const a = T.userActivity(getState(), 'U-02')
    expect(a.map((e) => e.type)).toEqual(['beneficiaryNote', 'beneficiaryAdded', 'beneficiaryAssessed'])
    expect(a[0].at).toContain('T14:15')
    const noura = T.userActivity(getState(), 'U-01').map((e) => `${e.type}:${e.caseId ?? ''}`)
    expect(noura).toContain('sentToCommittee:CH-0322')
    expect(noura).toContain('casePublished:CH-0318')
  })
  it('spoken Saudi clock for last sign-in', () => {
    expect(relativeClock(user('U-01').lastSignIn, 'ar', DEMO_NOW)).toBe('الحين')
    expect(relativeClock(user('U-02').lastSignIn, 'ar', DEMO_NOW)).toBe('اليوم 9:40 الصبح')
    expect(relativeClock(user('U-03').lastSignIn, 'ar', DEMO_NOW)).toBe('أمس 6:20 المغرب')
    expect(formatClock(user('U-03').lastSignIn, 'en')).toBe('6:20 PM')
  })
})

describe('team actions', () => {
  it('invite → U-09 invited, committee add-on joins the roster, logged by the admin', () => {
    const res = TA.inviteUser(invite({ committee: true }))
    expect(res).toMatchObject({ ok: true, id: 'U-09' })
    const u = user('U-09')
    expect(u).toMatchObject({ status: 'invited', role: 'caseManager', gender: 'f', mobile: '0554 219 730' })
    expect(u.title.ar).toBe('مسؤولة حالات')
    expect(getState().data.charity.committee).toMatchObject({ members: 5, majority: 3 })
    expect(getState().log[0]).toMatchObject({ type: 'userInvited', userId: 'U-09', by: 'U-01' })
  })
  it('invite validation: email taken, bad mobile, no role', () => {
    const res = TA.inviteUser(invite({ email: 'amal@wasl.org.sa', mobile: '123', role: '' }))
    expect(res.ok).toBe(false)
    expect(res.errors).toMatchObject({ email: 'emailTaken', mobile: 'mobile', role: 'role' })
  })
  it('only the admin manages the team', () => {
    asRole('caseManager')
    expect(TA.inviteUser(invite())).toEqual({ ok: false, reason: 'role' })
    expect(TA.pauseUser('U-02')).toEqual({ ok: false, reason: 'role' })
    expect(TA.saveCommitteeRule({ threshold: 100, decision: 'majority', hours: 48, onIncomplete: 'admin' })).toEqual({ ok: false, reason: 'role' })
  })
  it("change role: Amal → finance + committee; title follows her gender; can't demote yourself / the last admin", () => {
    expect(TA.changeRole('U-02', { role: 'finance', committee: true })).toEqual({ ok: true })
    expect(user('U-02')).toMatchObject({ role: 'finance', committee: true })
    expect(user('U-02').title.ar).toBe('مسؤولة مالية')
    expect(TA.changeRole('U-01', { role: 'viewer', committee: true })).toEqual({ ok: false, reason: 'self' })
  })
  it('the committee keeps at least 3 members', () => {
    expect(TA.changeRole('U-03', { role: 'caseManager', committee: false })).toEqual({ ok: true })
    expect(TA.changeRole('U-04', { role: 'finance', committee: false })).toEqual({ ok: false, reason: 'committeeTooSmall' })
  })
  it("pause / restore; can't pause yourself; resend + cancel an invite", () => {
    expect(TA.pauseUser('U-01')).toEqual({ ok: false, reason: 'self' })
    expect(TA.pauseUser('U-02')).toEqual({ ok: true })
    expect(user('U-02').status).toBe('paused')
    expect(TA.restoreUser('U-02')).toEqual({ ok: true })
    expect(user('U-02').status).toBe('active')
    expect(TA.resendInvite('U-08')).toEqual({ ok: true })
    expect(user('U-08').remindedAt).toBe(DEMO_NOW)
    expect(TA.cancelInvite('U-08')).toEqual({ ok: true })
    expect(user('U-08')).toBeUndefined()
  })
  it('saving the committee rule writes the fields the domain reads', () => {
    expect(TA.parseThreshold('80,000')).toBe(8000000)
    expect(TA.parseThreshold('٣٠٠٠٠')).toBe(3000000)
    expect(TA.saveCommitteeRule({ threshold: 8000000, decision: 'unanimous', hours: 72, onIncomplete: 'extend' })).toEqual({ ok: true })
    const c = getState().data.charity.committee
    expect(c).toMatchObject({ threshold: 8000000, decision: 'unanimous', majority: 4, members: 4, hours: 72, onIncomplete: 'extend' })
    expect(c.memberIds).toEqual(['U-01', 'U-03', 'U-04', 'U-05'])
    expect(needsCommittee(6240000, c.threshold)).toBe(false)
    expect(committeeRequired(9000000, c.threshold)).toBe(true)
  })
})

describe('settings', () => {
  it('documents: authorisation letter expiring in 24 days; others valid; renewal → under review', () => {
    const docs = S.documentsView(getState())
    expect(docs.map((d) => [d.key, d.status])).toEqual([
      ['licence', 'valid'],
      ['vat', 'valid'],
      ['authLetter', 'expiring'],
      ['authId', 'valid'],
    ])
    expect(docs[2].days).toBe(24)
    expect(SA.renewDocument('authLetter', { file: { name: 'letter.pdf', size: 1000 }, expires: '2027-12-28' })).toEqual({ ok: true })
    expect(S.docStatus(getState().data.charity.documents[2])).toBe('review')
    expect(S.expiringDocument(getState())).toBeNull()
  })
  it('IBAN: SA + 22 digits, masked as the card draws it; OTP any 6 digits but 000000', () => {
    expect(S.validIban('sa03 1000 0000 4821 9007 1135')).toBe(true)
    expect(S.validIban('SA03 1000')).toBe(false)
    expect(S.maskIban('SA0310000000482190071135')).toBe('SA03 1000 •••• •••• 1135')
    expect(S.otpValid('482916')).toBe(true)
    expect(S.otpValid('000000')).toBe(false)
  })
  it('bank change: wrong code refused, then the new account waits for review', () => {
    const form = { bank: 'snb', iban: 'SA03 1000 0000 4821 9007 1135', accountName: 'جمعية وصل الصحية', proof: { name: 'iban.pdf', size: 2000 } }
    expect(SA.checkBankChange({ ...form, proof: null })).toMatchObject({ ok: false, errors: { proof: 'proof' } })
    expect(SA.checkBankChange(form)).toEqual({ ok: true })
    expect(SA.confirmBankChange(form, '000000')).toEqual({ ok: false, reason: 'code' })
    expect(SA.confirmBankChange(form, '482916')).toEqual({ ok: true })
    const b = getState().data.charity.bank
    expect(b.status).toBe('review')
    expect(b.pending.ibanMasked).toBe('SA03 1000 •••• •••• 1135')
    expect(b.ibanMasked).toBe('SA44 8000 •••• •••• 3961')
  })
  it('charity info validates and saves; finance can read but not save', () => {
    const form = S.charityInfoForm(getState().data.charity)
    expect(form).toMatchObject({ city: 'riyadh', district: 'malqa', licenceNo: '4410' })
    expect(S.charityInfoErrors(form)).toEqual({})
    expect(SA.saveCharityInfo({ ...form, vatNo: '123' })).toMatchObject({ ok: false, errors: { vatNo: 'vatNo' } })
    expect(SA.saveCharityInfo({ ...form, phone: '011 455 9999' })).toEqual({ ok: true })
    expect(getState().data.charity.phone).toBe('011 455 9999')
    asRole('finance')
    expect(SA.saveCharityInfo(form)).toEqual({ ok: false, reason: 'role' })
    expect(SA.savePolicy(S.policyForm(getState().data.charity))).toEqual({ ok: false, reason: 'role' })
  })
  it('case policy writes charity.policy (deposit + offer window feed new cases); anonymisation stays on', () => {
    expect(SA.savePolicy({ holdByDefault: false, depositPct: 40, offerWindowDays: 10, neutralSummary: false })).toEqual({ ok: true })
    const p = getState().data.charity.policy
    expect(p).toMatchObject({ holdByDefault: false, depositPct: 40, offerWindowDays: 10, neutralSummary: false, anonymisation: true, extrasCapPct: 5 })
    const f = emptyCaseForm(getState())
    expect(f).toMatchObject({ hold: false, depositPct: 40 })
  })
  it('notification prefs: defaults as drawn, saved per user (a committee-only member too)', () => {
    const p = S.notificationPrefsFor(getState(), 'U-02')
    expect(p.events.monthlyStatement).toEqual({ portal: false, email: true, sms: false })
    expect(p.quietHours).toBe('22-07')
    signInAs('U-05')
    const events = { ...p.events, paymentMade: { portal: true, email: true, sms: true } }
    expect(SA.saveNotificationPrefs({ events, quietHours: 'off' })).toEqual({ ok: true })
    expect(S.notificationPrefsFor(getState(), 'U-05')).toMatchObject({ quietHours: 'off', saved: true })
    expect(S.notificationPrefsFor(getState(), 'U-05').events.paymentMade.sms).toBe(true)
    expect(S.notificationPrefsFor(getState(), 'U-02').saved).toBe(false)
  })
})
