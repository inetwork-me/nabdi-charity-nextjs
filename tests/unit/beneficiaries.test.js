// Wave 6 · Beneficiaries (WAVE6_BENEFICIARIES_MAP): the seed's computed totals (46 · 5 = 3 + 2 · 21 · 9 · 6 new),
// statuses from the cases, Hijri ages, masking, search, the profile view of B-0128, and the store actions (add →
// B-0156, edit, archive / restore, send never app-only, role refusals).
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
const B = await import('@/lib/domain/beneficiaries')
const A = await import('@/lib/domain/beneficiary-actions')
const { formatHijri, fromHijri, weekdayName } = await import('@/lib/dates')

beforeEach(() => {
  localStorage.clear()
  __resetForTests()
})
const find = (id) => getState().data.beneficiaries.find((b) => b.id === id)
const asRole = (role) => write((s) => void (s.session.asRole = role))
const sample = (over = {}) => ({
  ...B.emptyBeneficiaryForm(),
  fullName: 'عائشة محمد البقمي',
  nationalId: '1094523318',
  dob: fromHijri(1395, 1, 2),
  sex: 'f',
  mobile: '55 371 8044',
  district: 'uraija',
  address: 'raua 7742',
  income: 290000,
  household: '4',
  insurance: 'none',
  consent: true,
  ...over,
})

describe('seed totals (computed, never stored)', () => {
  it('46 · 5 with active cases (3 awaiting offers · 2 in treatment) · 21 completed since 1448 · 9 archived · 6 new', () => {
    const st = B.beneficiaryStats(getState())
    expect(st.all).toEqual({ value: 46, newThisMonth: 6 })
    expect(st.active).toEqual({ value: 5, awaiting: 3, inTreatment: 2 })
    expect(st.completed.value).toBe(21)
    expect(st.completed.year).toBe(1448)
    expect(st.archived.value).toBe(9)
  })
  it('tabs: all 46 · active 5 (drawn order) · archived 9', () => {
    const s = getState()
    expect(B.beneficiaryRows(s, 'all')).toHaveLength(46)
    expect(B.beneficiaryRows(s, 'active').map((b) => b.id)).toEqual(['B-0142', 'B-0151', 'B-0155', 'B-0117', 'B-0128'])
    expect(B.beneficiaryRows(s, 'archived').slice(0, 3).map((b) => b.id)).toEqual(['B-0074', 'B-0098', 'B-0061'])
    expect(B.beneficiaryRows(s, 'archived')).toHaveLength(9)
  })
  it('the next file number is B-0156; ids are unique and fictional-format', () => {
    const s = getState()
    expect(B.nextBeneficiaryId(s)).toBe('B-0156')
    const ids = s.data.beneficiaries.map((b) => b.id)
    expect(new Set(ids).size).toBe(46)
    for (const b of s.data.beneficiaries) if (b.nationalId) expect(b.nationalId, b.id).toMatch(/^[12]\d{9}$/)
  })
  it('status is computed: draft CH-0324 leaves B-0136 with no open case', () => {
    const s = getState()
    expect(B.beneficiaryStatus(s, find('B-0136'))).toBe('none')
    expect(B.beneficiaryStatus(s, find('B-0128'))).toBe('inTreatment')
    expect(B.beneficiaryStatus(s, find('B-0151'))).toBe('active')
    expect(B.beneficiaryStatus(s, find('B-0048'))).toBe('archived')
  })
  it('cases cell as drawn', () => {
    const s = getState()
    expect(B.casesCell(s, find('B-0128'))).toEqual({ kind: 'current', caseId: 'CH-0312', state: { key: 'booked', date: '2026-12-22' } })
    expect(B.casesCell(s, find('B-0142')).state.key).toBe('sealed')
    expect(B.casesCell(s, find('B-0096'))).toEqual({ kind: 'completed', count: 1 })
    expect(B.casesCell(s, find('B-0061'))).toEqual({ kind: 'completed', count: 2 })
    expect(B.casesCell(s, find('B-0048'))).toEqual({ kind: 'none' })
    expect(B.casesCell(s, find('B-0136'))).toMatchObject({ kind: 'other', caseId: 'CH-0324', state: { key: 'draft' } })
  })
})

describe('people', () => {
  it('Hijri ages: B-0128 born 9 Shawwal 1408 is 39 on 6 Rajab 1448; drawn rows keep their age', () => {
    expect(B.ageOf(find('B-0128'))).toBe(39)
    expect(B.ageOf(find('B-0142'))).toBe(64)
    expect(B.hijriAge(fromHijri(1395, 1, 2))).toBe(53)
  })
  it('masks the national ID as drawn', () => {
    expect(B.maskNationalId('1087421437')).toBe('‪1•••••••437‬')
    expect(B.maskNationalId('')).toBe('')
  })
  it('names, initials, mobiles', () => {
    expect(B.shortName('عائشة محمد البقمي')).toBe('عائشة البقمي')
    expect(B.initialsOf('هيلة العتيبي')).toBe('هع')
    expect(B.initialsOf('Aishah Al-Buqami')).toBe('AB')
    expect(B.normalizeMobile('0553 718 044')).toBe('0553718044')
    expect(B.normalizeMobile('55 371 8044')).toBe('0553718044')
    expect(B.normalizeMobile('+966 55 371 8044')).toBe('0553718044')
    expect(B.normalizeMobile('0453718044')).toBeNull()
    expect(B.parseAltContact('زوجته نورة · 0551 330 902')).toEqual({ name: 'زوجته نورة', mobile: '0551 330 902' })
  })
  it('search matches name, B-number and national ID; city + status filters', () => {
    const s = getState()
    const all = s.data.beneficiaries
    expect(B.filterBeneficiaries(s, all, { q: 'العنزي' }).map((b) => b.id)).toEqual(expect.arrayContaining(['B-0128', 'B-0099', 'B-0152']))
    expect(B.filterBeneficiaries(s, all, { q: 'b-0128' }).map((b) => b.id)).toEqual(['B-0128'])
    expect(B.filterBeneficiaries(s, all, { q: '1087421437' }).map((b) => b.id)).toEqual(['B-0128'])
    expect(B.filterBeneficiaries(s, all, { q: 'عبدالرحمن القحطاني' })).toHaveLength(0)
    expect(B.filterBeneficiaries(s, all, { city: 'kharj' }).every((b) => B.cityKeyOf(b) === 'kharj')).toBe(true)
    expect(B.filterBeneficiaries(s, all, { status: 'inTreatment' }).map((b) => b.id).sort()).toEqual(['B-0117', 'B-0128'])
  })
})

describe('profile B-0128', () => {
  it('2 cases, 21,250 spent since 1447, first case 2 Dhu al-Hijjah 1447', () => {
    const v = B.profileView(getState(), find('B-0128'))
    expect(v.current.id).toBe('CH-0312')
    expect(v.counts).toEqual({ total: 2, inTreatment: 1, active: 0, completed: 1 })
    expect(v.spent).toBe(2125000)
    expect(v.spentSinceYear).toBe(1447)
    expect(formatHijri(v.firstOn, 'ar')).toBe('2 ذو الحجة 1447')
  })
  it('13 Rajab 1448 is a Tuesday (the send preview computes the weekday)', () => {
    expect(weekdayName(fromHijri(1448, 7, 13), 'ar', 'long')).toBe('الثلاثاء')
  })
})

describe('actions', () => {
  it('add → B-0156 at the top, Hijri age, short name, consent kept', () => {
    const res = A.addBeneficiary(sample())
    expect(res).toEqual({ ok: true, id: 'B-0156' })
    const b = find('B-0156')
    expect(b.name).toEqual({ ar: 'عائشة البقمي', en: 'عائشة البقمي' })
    expect(b.initials.ar).toBe('عب')
    expect(b.mobile).toBe('0553 718 044')
    expect(b.address).toBe('RAUA 7742')
    expect(b.age).toBe(53)
    expect(b.social).toMatchObject({ monthlyIncome: 290000, household: 4, insurance: false })
    expect(getState().data.beneficiaries[0].id).toBe('B-0156')
    expect(B.beneficiaryStats(getState()).all).toEqual({ value: 47, newThisMonth: 7 })
  })
  it('validation: name, ID format, duplicate ID, DOB, mobile; consent required', () => {
    const s = getState()
    expect(B.beneficiaryErrors(s, sample({ fullName: ' ', nationalId: '10874', mobile: '', dob: null }))).toEqual({
      fullName: 'nameRequired',
      nationalId: 'idFormat',
      dob: 'dobRequired',
      mobile: 'mobileRequired',
    })
    expect(B.beneficiaryErrors(s, sample({ nationalId: '1087421437' })).nationalId).toBe('idDuplicate')
    expect(B.beneficiaryErrors(s, sample({ nationalId: '1087421437' }), { editingId: 'B-0128' }).nationalId).toBeUndefined()
    expect(B.beneficiaryErrors(s, sample({ mobile: '0453718044' })).mobile).toBe('mobileFormat')
    expect(A.addBeneficiary(sample({ consent: false }))).toEqual({ ok: false, reason: 'consent' })
    expect(A.addBeneficiary(sample({ nationalId: '3' })).reason).toBe('invalid')
  })
  it('edit keeps the other language and the bilingual alternative contact', () => {
    const form = B.formFromBeneficiary(find('B-0128'), 'ar')
    expect(form).toMatchObject({ fullName: 'محمد سعد العنزي', nationalId: '1087421437', mobile: '55 921 4237', prefers: 'whatsappSms', city: 'riyadh', district: 'shifa', income: 380000, household: '5', insurance: 'none' })
    expect(A.updateBeneficiary('B-0128', { ...form, address: 'RSFA 3128' }, 'ar').ok).toBe(true)
    const b = find('B-0128')
    expect(b.name.en).toBe('Mohammed Al-Anazi')
    expect(b.altContact.name.en).toBe('His wife Noura')
    expect(b.address).toBe('RSFA 3128')
    expect(b.social.assessedOn).toBe(fromHijri(1448, 5, 14)) // unchanged social data keeps its assessment date
  })
  it('edit: stale `channels` follow the new preference (WhatsApp dropped), app / email kept', () => {
    write((s) => void (s.data.beneficiaries.find((b) => b.id === 'B-0128').channels = ['sms', 'whatsapp', 'app']))
    const form = B.formFromBeneficiary(find('B-0128'), 'ar')
    expect(A.updateBeneficiary('B-0128', { ...form, prefers: 'sms' }, 'ar').ok).toBe(true)
    expect(find('B-0128').prefers).toEqual(['sms'])
    expect(find('B-0128').channels).toEqual(['sms', 'app'])
  })
  it('income: a value that is not a number («.») is flagged, never saved as NaN', () => {
    const s = getState()
    expect(B.beneficiaryErrors(s, sample({ income: null, incomeText: '.' })).income).toBe('income')
    expect(B.beneficiaryErrors(s, sample({ income: Number.NaN })).income).toBe('income')
    expect(B.beneficiaryErrors(s, sample({ income: 350000, incomeText: '3500' })).income).toBeUndefined()
    expect(B.beneficiaryErrors(s, sample({ income: null, incomeText: '' })).income).toBeUndefined()
  })
  it('search by national-ID digits only when allowed', () => {
    const s = getState()
    const all = s.data.beneficiaries
    expect(B.filterBeneficiaries(s, all, { q: '1087421437', byNationalId: false })).toHaveLength(0)
    expect(B.filterBeneficiaries(s, all, { q: 'B-0128', byNationalId: false }).map((b) => b.id)).toEqual(['B-0128'])
  })
  it('archive needs a reason; restore brings it back', () => {
    expect(A.archiveBeneficiary('B-0128', {}).reason).toBe('noReason')
    expect(A.archiveBeneficiary('B-0128', { reason: 'moved' }).ok).toBe(true)
    expect(B.beneficiaryStatus(getState(), find('B-0128'))).toBe('archived')
    expect(B.beneficiaryStats(getState()).archived.value).toBe(10)
    expect(A.restoreBeneficiary('B-0128').ok).toBe(true)
    expect(find('B-0128').archived).toBeUndefined()
    expect(B.beneficiaryStatus(getState(), find('B-0128'))).toBe('inTreatment')
  })
  it('send: never app-only, needs a current case, logged on the case', () => {
    expect(A.sendToBeneficiaryDirect('B-0128', { item: 'appointmentCode', channels: ['app'] }).reason).toBe('appOnly')
    expect(A.sendToBeneficiaryDirect('B-0096', { item: 'x', channels: ['sms'] }).reason).toBe('noCase')
    expect(A.sendToBeneficiaryDirect('B-0128', { item: 'appointmentCode', channels: ['sms', 'whatsapp'] })).toEqual({ ok: true, caseId: 'CH-0312' })
    const c = getState().data.cases.find((x) => x.id === 'CH-0312')
    expect(c.log.at(-1)).toMatchObject({ type: 'sentToBeneficiary', channels: ['sms', 'whatsapp'] })
  })
  it('roles: finance / viewer are refused', () => {
    asRole('viewer')
    expect(A.addBeneficiary(sample()).reason).toBe('role')
    expect(A.archiveBeneficiary('B-0128', { reason: 'moved' }).reason).toBe('role')
    expect(A.sendToBeneficiaryDirect('B-0128', { channels: ['sms'] }).reason).toBe('role')
    expect(A.exportBeneficiaries({ tab: 'all', count: 46 }).reason).toBe('role')
    asRole('finance')
    expect(A.updateBeneficiary('B-0128', B.formFromBeneficiary(find('B-0128'), 'ar')).reason).toBe('role')
    asRole('caseManager')
    expect(A.exportBeneficiaries({ tab: 'all', count: 46 }).ok).toBe(true)
  })
})
