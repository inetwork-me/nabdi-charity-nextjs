import { Suspense } from 'react'
import { HelpPage, HelpPageFallback } from '@/components/modules/help/help-page'

// Help (Wave 7). The page reads `?support=` (useSearchParams) → Suspense for the static export.
export default function Page() {
  return (
    <Suspense fallback={<HelpPageFallback />}>
      <HelpPage />
    </Suspense>
  )
}
