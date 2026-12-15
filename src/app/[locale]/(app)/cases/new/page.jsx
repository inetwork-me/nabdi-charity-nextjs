import { Suspense } from 'react'
import { PublishPage, PublishSkeleton } from '@/components/modules/cases/publish/publish-page'

// Publish a case (?step=1|2|3, &id= draft / receiving case, &copy= case). Suspense: the page reads the search params (static export).
export default function Page() {
  return (
    <Suspense fallback={<PublishSkeleton />}>
      <PublishPage />
    </Suspense>
  )
}
