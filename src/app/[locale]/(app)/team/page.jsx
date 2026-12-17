import { Suspense } from 'react'
import { TeamPage, TeamPageFallback } from '@/components/modules/team/team-page'

// Team & roles (Wave 7). The page reads `?tab=` (useSearchParams) → Suspense for the static export.
export default function Page() {
  return (
    <Suspense fallback={<TeamPageFallback />}>
      <TeamPage />
    </Suspense>
  )
}
