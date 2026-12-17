// The demo seed (brief §6a, docs/WAVE1_SEED_MAP.md): one moment in time, DEMO_TODAY = Tue 6 Rajab 1448 / 15 Dec 2026,
// before Al-Ruya is chosen for CH-0321. All data is fictional. Pages compute every count from this, never from Figma.
import { charity } from './charity'
import { users } from './users'
import { providers, network } from './providers'
import { beneficiaries } from './beneficiaries'
import { cases } from './cases'
import { offers, votes } from './offers'
import { transactions, invoices } from './money'
import { notifications } from './notifications'
import { ledger } from './ledger'
import { tx } from './h'

// Nabdi's own people the charity talks to (B 2021:2940): the disputes team contact.
const nabdi = {
  disputes: {
    name: tx('سلمان العمري', 'Salman Al-Omari'),
    team: tx('حل النزاعات', 'Disputes'),
    initials: tx('سع', 'SO'),
    ack: tx('استلمنا رد المستشفى. نراجع التقرير ونرجع لكم بقرار خلال 3 أيام عمل.', 'We have the hospital’s reply. We’ll review the report and come back with a decision within 3 working days.'),
  },
}

export const SEED = {
  session: { userId: 'U-01' },
  data: { charity, users, providers, network, beneficiaries, cases, offers, votes, transactions, invoices, notifications, disputes: [], nabdi, ledger },
}
