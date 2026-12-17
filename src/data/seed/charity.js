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
  // status 'verified' | 'review' (a change after the OTP waits for Nabdi; `pending` holds the new account until then).
  bank: {
    name: tx('مصرف الراجحي', 'Al Rajhi Bank'),
    iban: 'SA44 8000 0000 6080 1016 3961', // fictional; the verified account a change can't repeat
    ibanMasked: 'SA44 8000 •••• •••• 3961',
    accountName: tx('جمعية وصل الصحية', 'Wasl Health Charity'),
    verifiedOn: h(10, 14, 1446),
    status: 'verified',
    pending: null,
  },
  // iban = the full (fictional) account the extras transfer box shows (B 2022:4166); ibanMasked elsewhere.
  nabdiHold: { bank: tx('البنك الأهلي', 'SNB'), bankFull: tx('البنك الأهلي السعودي', 'Saudi National Bank'), ibanMasked: 'SA03 1000 •••• 0457', iban: 'SA03 1000 0002 4810 3366 0457' },
  documents: [
    { key: 'licence', no: '4410', expires: h(9, 12, 1449) },
    { key: 'vat', no: '300000000000003', expires: null },
    // `review` = a renewal Nabdi is checking ({ file, expires, sentAt }); the current one stays valid meanwhile.
    { key: 'authLetter', expires: h(7, 30), review: null },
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
  // decision 'majority' | 'unanimous' (majority = the votes needed); onIncomplete 'admin' (the admin decides) | 'extend'
  // (24 more hours). Read by cases / offers (threshold, majority, hours, memberIds) — saved from Team › Committee.
  committee: {
    threshold: sar(50000),
    decision: 'majority',
    majority: 3,
    members: 4,
    hours: 48,
    onIncomplete: 'admin',
    memberIds: ['U-01', 'U-03', 'U-04', 'U-05'],
  },
  // Notification preferences (WAVE1_SEED_MAP §1e, C 2016:5057): the defaults every user starts with + each user's own
  // saved choice (byUser[userId]). Channels portal · email · sms; quietHours = no SMS window ('22-07' | '23-06' | 'off').
  notificationPrefs: {
    defaults: {
      events: {
        offersArrived: { portal: true, email: true, sms: false },
        decisionNeeded: { portal: true, email: true, sms: true },
        committeeVote: { portal: true, email: true, sms: true },
        dateConfirmed: { portal: true, email: true, sms: false },
        approvalWaiting: { portal: true, email: true, sms: true },
        paymentMade: { portal: true, email: false, sms: false },
        documentExpiring: { portal: true, email: true, sms: false },
        monthlyStatement: { portal: false, email: true, sms: false },
      },
      quietHours: '22-07',
    },
    byUser: {},
  },
}
