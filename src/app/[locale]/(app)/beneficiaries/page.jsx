import { Suspense } from 'react'
import { BeneficiariesList, BeneficiariesListFallback } from '@/components/modules/beneficiaries/list/beneficiaries-list'

// Beneficiaries (Wave 6 list). The list reads `?tab=` (useSearchParams) → Suspense for the static export.
export default function Page() {
  return (
    <Suspense fallback={<BeneficiariesListFallback />}>
      <BeneficiariesList />
    </Suspense>
  )
}
