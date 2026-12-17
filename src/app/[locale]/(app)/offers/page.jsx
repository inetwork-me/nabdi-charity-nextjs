import { Suspense } from 'react'
import { OffersList, OffersListFallback } from '@/components/modules/offers/list/offers-list'

// Pending offers (Wave 4 list). The list reads `?tab=` (useSearchParams) → Suspense for the static export.
export default function Page() {
  return (
    <Suspense fallback={<OffersListFallback />}>
      <OffersList />
    </Suspense>
  )
}
