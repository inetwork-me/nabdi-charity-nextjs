// generateStaticParams for the detail routes: every seeded id + the `_` placeholder (404 id fallback,
// src/lib/id-fallback.js). Records created in the browser reach their page through the placeholder.
import { SEED } from '@/data/seed'
import { PLACEHOLDER } from '@/lib/id-fallback'
import { receiptFor } from '@/lib/domain/bills'

const d = SEED.data
const withPlaceholder = (list) => [...list, PLACEHOLDER]

export const caseParams = () => withPlaceholder(d.cases.map((c) => c.id)).map((id) => ({ id }))
export const offerParams = () => [
  // Sealed offers get no page (provider + price stay hidden); the page also refuses one reached by URL.
  ...d.offers.filter((o) => o.status !== 'sealed').map((o) => ({ id: o.caseId, offerId: o.id })),
  { id: PLACEHOLDER, offerId: PLACEHOLDER },
]
export const beneficiaryParams = () => withPlaceholder(d.beneficiaries.map((b) => b.id)).map((id) => ({ id }))
// Invoices + every Nabdi receipt (seeded, or derived from a seeded payout: RC-RW-1448-0790 …).
export const invoiceParams = () =>
  withPlaceholder([...new Set([...d.invoices.map((i) => i.id), ...d.transactions.map((t) => receiptFor(SEED, t)?.id).filter(Boolean)])]).map((id) => ({ id }))
export const userParams = () => withPlaceholder(d.users.map((u) => u.id)).map((id) => ({ id }))
