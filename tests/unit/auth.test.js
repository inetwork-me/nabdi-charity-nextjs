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
const { signOut } = await import('@/lib/store/actions')
const A = await import('@/lib/domain/auth')

beforeEach(() => {
  localStorage.clear()
  __resetForTests()
})

const pdf = (size = 300 * 1024, name = 'x.pdf') => ({ name, size, type: 'application/pdf' })

describe('sign in', () => {
  it('a short password is wrong (3 tries left, as drawn); the fourth miss locks for 15 minutes', () => {
    signOut()
    const t0 = 1_000_000
    expect(A.attemptSignIn({ identifier: 'noura@wasl.org.sa', password: '123' }, t0)).toEqual({ ok: false, reason: 'wrong', triesLeft: 3 })
    expect(A.attemptSignIn({ identifier: 'noura@wasl.org.sa', password: '123' }, t0)).toEqual({ ok: false, reason: 'wrong', triesLeft: 2 })
    expect(A.attemptSignIn({ identifier: 'noura@wasl.org.sa', password: '123' }, t0)).toEqual({ ok: false, reason: 'wrong', triesLeft: 1 })
    const third = A.attemptSignIn({ identifier: 'noura@wasl.org.sa', password: '123' }, t0)
    expect(third.reason).toBe('locked')
    expect(A.attemptSignIn({ identifier: 'a', password: 'longenough1' }, t0 + 60_000).reason).toBe('locked')
    expect(A.attemptSignIn({ identifier: 'a', password: 'longenough1' }, t0 + 15 * 60_000).ok).toBe(true)
    expect(getState().session.signedIn).toBe(true)
  })
  it('a good sign-in opens the seeded charity, even after a fresh first run', () => {
    A.enterFreshPortal()
    expect(getState().data.cases).toHaveLength(0)
    signOut()
    expect(A.attemptSignIn({ identifier: 'noura@wasl.org.sa', password: 'longenough1' }).ok).toBe(true)
    const s = getState()
    expect(s.session.dataset).toBe('seed')
    expect(s.session.firstRun).toBe(false)
    expect(s.data.cases.length).toBeGreaterThan(0)
  })
})

describe('register', () => {
  it('starts with the drawn demo values, which pass the checks', () => {
    const r = A.registration(getState())
    expect(r.details.vat).toBe('300000000000003')
    expect(A.detailErrors(r.details)).toEqual({})
  })
  it('field checks', () => {
    const e = A.detailErrors({ ...A.DEMO_DETAILS, vat: '123', email: 'x', mobile: '123', nationalId: '1', password: 'abcdefgh', confirm: 'zzz', name: '' })
    expect(e).toEqual({ name: 'required', vat: 'vat', email: 'email', mobile: 'mobile', nationalId: 'nationalId', password: 'password', confirm: 'confirm' })
  })
  it('documents: ≤ 10 MB, PDF or photo; continue needs 4 of 4', () => {
    expect(A.checkDoc(pdf(11 * 1024 * 1024))).toBe('size')
    expect(A.checkDoc({ name: 'a.exe', size: 10, type: 'application/x-msdownload' })).toBe('type')
    expect(A.uploadDoc('authLetter', pdf(11 * 1024 * 1024))).toEqual({ ok: false, reason: 'size' })
    for (const k of A.REG_DOCS) expect(A.uploadDoc(k, pdf()).ok).toBe(true)
    expect(A.docsDone(A.registration(getState()))).toBe(4)
    A.removeDoc('vat')
    expect(A.docsDone(A.registration(getState()))).toBe(3)
  })
  it('submit → under review → approved → fresh first-run portal from the details', () => {
    A.saveDetails({ name: 'جمعية تجربة' })
    A.submitRegistration()
    expect(A.registration(getState())).toMatchObject({ status: 'submitted', requestId: 'CR-1448-0418' })
    A.approveRegistration()
    A.enterFreshPortal()
    const s = getState()
    expect(s.session).toMatchObject({ signedIn: true, firstRun: true, dataset: 'fresh' })
    expect(s.data.charity.name).toEqual({ ar: 'جمعية تجربة', en: 'جمعية تجربة' })
    expect(s.data.users).toHaveLength(1)
    expect(s.data.users[0].role).toBe('admin')
    expect(s.data.users[0].committee).toBe(false)
    expect(s.data.beneficiaries).toHaveLength(0)
    expect(s.data.providers.length).toBeGreaterThan(0)
  })
  it('returned keeps the reason', () => {
    A.submitRegistration()
    A.returnRegistration()
    expect(A.registration(getState())).toMatchObject({ status: 'returned', returnedReason: 'authLetterStamp' })
  })
})

describe('forgot password', () => {
  it('rules: 8+, a number, a letter', () => {
    expect(A.PASSWORD_RULES.length('1234567')).toBe(false)
    expect(A.PASSWORD_RULES.number('abcdefgh')).toBe(false)
    expect(A.PASSWORD_RULES.letter('12345678')).toBe(false)
    expect(A.PASSWORD_RULES.letter('١٢٣٤')).toBe(false)
    expect(A.passwordOk('wasl2026')).toBe(true)
    expect(A.passwordOk('وصل20261')).toBe(true)
  })
  it('code: any 6 digits; mobile end', () => {
    A.requestReset('0551 234 876')
    expect(A.verifyResetCode('12')).toBe(false)
    expect(A.verifyResetCode('482916')).toBe(true)
    expect(getState().session.reset.verified).toBe(true)
    expect(A.mobileEnd('0551 234 876')).toBe('876')
    expect(A.mobileEnd('noura@wasl.org.sa')).toBe(null)
    A.setNewPassword()
    expect(getState().session.reset).toBe(null)
  })
})

describe('returned → fix', () => {
  it('reopens step 2 without the letter', () => {
    for (const k of A.REG_DOCS) A.uploadDoc(k, pdf())
    A.submitRegistration()
    A.returnRegistration()
    A.reopenForFix()
    const r = A.registration(getState())
    expect(r).toMatchObject({ status: 'draft', step: 2 })
    expect(A.docsDone(r)).toBe(3)
  })
})

describe('review fixes', () => {
  it('a miss older than 15 minutes no longer counts', () => {
    signOut()
    const t0 = 5_000_000
    expect(A.attemptSignIn({ identifier: 'a', password: '1' }, t0).triesLeft).toBe(3)
    expect(A.attemptSignIn({ identifier: 'a', password: '1' }, t0 + 16 * 60_000).triesLeft).toBe(3)
  })
  it('fresh portal keeps the seed document shape and derives initials', () => {
    A.saveDetails({ fullName: 'سارة العتيبي', licence: '9911', licenceExpiry: '2028-01-01' })
    A.enterFreshPortal()
    const s = getState()
    const licence = s.data.charity.documents.find((d) => d.key === 'licence')
    expect(licence).toMatchObject({ no: '9911', expires: '2028-01-01' })
    expect(s.data.users[0].initials.ar).toBe('سع')
  })
})
