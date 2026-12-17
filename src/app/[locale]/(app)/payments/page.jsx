import { Suspense } from 'react'
import { PaymentsPage, PaymentsPageFallback } from '@/components/modules/payments/list/payments-page'

// Payments & bills (Wave 6 list). The page reads `?tab=` (useSearchParams) → Suspense for the static export.
export default function Page() {
  return (
    <Suspense fallback={<PaymentsPageFallback />}>
      <PaymentsPage />
    </Suspense>
  )
}
