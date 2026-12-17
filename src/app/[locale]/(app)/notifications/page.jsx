import { Suspense } from 'react'
import { NotificationsPage, NotificationsPageFallback } from '@/components/modules/notifications/notifications-page'

// Notifications (Wave 7). The page reads `?tab=` (useSearchParams) → Suspense for the static export.
export default function Page() {
  return (
    <Suspense fallback={<NotificationsPageFallback />}>
      <NotificationsPage />
    </Suspense>
  )
}
