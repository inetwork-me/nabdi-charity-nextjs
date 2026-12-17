import { Suspense } from 'react'
import { DashboardPage, DashboardPageFallback } from '@/components/modules/dashboard/dashboard-page'

// Dashboard (Wave 8). The dev `?state=` switch reads useSearchParams → Suspense for the static export.
export default function Page() {
  return (
    <Suspense fallback={<DashboardPageFallback />}>
      <DashboardPage />
    </Suspense>
  )
}
