// Record lookups shared by the pages (ids from the pathname, so records created in the browser work too).
import { findDocument } from './bills'

export const findCase = (s, id) => s.data.cases.find((c) => c.id === id) ?? null
export const findOffer = (s, id) => s.data.offers.find((o) => o.id === id) ?? null
export const findBeneficiary = (s, id) => s.data.beneficiaries.find((b) => b.id === id) ?? null
export const findInvoice = (s, id) => s.data.invoices.find((i) => i.id === id) ?? null
export const findUser = (s, id) => s.data.users.find((u) => u.id === id) ?? null
export const findProvider = (s, id) => s.data.providers.find((p) => p.id === id) ?? null

const SETTINGS = ['info', 'documents', 'bank', 'policy', 'notifications']

/** Does the record a route path points at exist? Non-detail routes always do. */
export function recordExists(s, path, params) {
  switch (path) {
    case '/cases/:id':
    case '/cases/:id/compare':
    case '/cases/:id/committee':
      return Boolean(findCase(s, params.id))
    case '/cases/:id/offers/:offerId': {
      const o = findOffer(s, params.offerId)
      return Boolean(findCase(s, params.id) && o && o.caseId === params.id)
    }
    case '/beneficiaries/:id':
    case '/beneficiaries/:id/edit':
      return Boolean(findBeneficiary(s, params.id))
    case '/payments/invoices/:id':
      return Boolean(findDocument(s, params.id)) // receipts derived from payouts too
    case '/team/users/:id':
      return Boolean(findUser(s, params.id))
    case '/settings/:section':
      return SETTINGS.includes(params.section)
    default:
      return true
  }
}
