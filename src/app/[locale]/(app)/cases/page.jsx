import { Suspense } from 'react'
import { CasesList, CasesListFallback } from '@/components/modules/cases/list/cases-list'

// My cases (Wave 3 list). The list reads `?tab=` (useSearchParams) → Suspense for the static export.
export default function Page() {
  return (
    <Suspense fallback={<CasesListFallback />}>
      <CasesList />
    </Suspense>
  )
}
