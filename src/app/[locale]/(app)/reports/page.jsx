import { Suspense } from 'react'
import { ReportsPage, ReportsPageFallback } from '@/components/modules/reports/reports-page'

// Reports (Wave 7). The page reads `?period=` (useSearchParams) → Suspense for the static export.
export default function Page() {
  return (
    <Suspense fallback={<ReportsPageFallback />}>
      <ReportsPage />
    </Suspense>
  )
}
