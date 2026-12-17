// The signed-in charity (WAVE1_SEED_MAP §1). All demo data is fictional: placeholder licence, VAT, IBAN and phones.
import { h, sar, tx } from './h'

export const charity = {
  id: 'CHA-WASL',
  name: tx('جمعية وصل الصحية', 'Wasl Health Charity'),
  city: tx('الرياض', 'Riyadh'),
  district: tx('الملقا', 'Al-Malqa'),
  licence: { no: '4410', expires: h(9, 12, 1449) },
  vatNo: '300000000000003',
  accreditedOn: h(10, 14, 1446),
  status: 'approved',
  email: 'info@wasl.org.sa',
  phone: '011 455 2380',
  website: 'wasl.org.sa',
  contactUserId: 'U-01',
  bank: { name: tx('مصرف الراجحي', 'Al Rajhi Bank'), ibanMasked: 'SA44 8000 •••• •••• 3961', verifiedOn: h(10, 14, 1446) },
  // iban = the full (fictional) account the extras transfer box shows (B 2022:4166); ibanMasked elsewhere.
  nabdiHold: { bank: tx('البنك الأهلي', 'SNB'), bankFull: tx('البنك الأهلي السعودي', 'Saudi National Bank'), ibanMasked: 'SA03 1000 •••• 0457', iban: 'SA03 1000 0002 4810 3366 0457' },
  documents: [
    { key: 'licence', no: '4410', expires: h(9, 12, 1449) },
    { key: 'vat', no: '300000000000003', expires: null },
    { key: 'authLetter', expires: h(7, 30) },
    { key: 'authId', holderUserId: 'U-01', expiresYear: 1452 },
  ],
  policy: {
    holdByDefault: true,
    depositPct: 30,
    offerWindowDays: 7,
    neutralSummary: true,
    extrasCapPct: 5, // fixed by Nabdi
    anonymisation: true, // locked
  },
  committee: { threshold: sar(50000), majority: 3, members: 4, hours: 48, memberIds: ['U-01', 'U-03', 'U-04', 'U-05'] },
}
