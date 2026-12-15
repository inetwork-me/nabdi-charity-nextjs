// generateStaticParams for the detail routes: every seeded id + the `_` placeholder (404 id fallback,
// src/lib/id-fallback.js). Records created in the browser reach their page through the placeholder.
import { SEED } from '@/data/seed'
import { PLACEHOLDER } from '@/lib/id-fallback'

const d = SEED.data
const withPlaceholder = (list) => [...list, PLACEHOLDER]

export const caseParams = () => withPlaceholder(d.cases.map((c) => c.id)).map((id) => ({ id }))
export const offerParams = () => [
  ...d.offers.map((o) => ({ id: o.caseId, offerId: o.id })),
  { id: PLACEHOLDER, offerId: PLACEHOLDER },
]
export const beneficiaryParams = () => withPlaceholder(d.beneficiaries.map((b) => b.id)).map((id) => ({ id }))
export const invoiceParams = () => withPlaceholder(d.invoices.map((i) => i.id)).map((id) => ({ id }))
export const userParams = () => withPlaceholder(d.users.map((u) => u.id)).map((id) => ({ id }))
