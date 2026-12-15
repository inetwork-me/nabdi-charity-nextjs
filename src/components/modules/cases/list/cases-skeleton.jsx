'use client'

// Cases Loading (B 2009:10108): the page top stays (caller), then 4 stat-card skeletons (big block + 2 lines) and one
// table card with 5 rows (avatar circle + 2 lines at the start, two 2-line cells at the end). No filter bar.
// Lives here because states.jsx StateSkeleton has no matching kind (map §9 gap 2).
import { useTranslations } from 'next-intl'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

function TwoLines({ className }) {
  return (
    <div className={className}>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="mt-2 h-3 w-2/3" />
    </div>
  )
}

export function CasesSkeleton() {
  const t = useTranslations('common.states')
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-6 max-md:gap-4">
      <span className="sr-only">{t('loading')}</span>
      <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1 lg:grid-cols-4 lg:gap-6">
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i} className="min-h-[166px] gap-3 p-5 md:p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-20" />
            <div className="mt-auto flex flex-col gap-2">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
          </Card>
        ))}
      </div>
      <Card className="gap-0 p-0 md:p-0">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex items-center gap-6 border-b border-border px-4 py-4 last:border-b-0 md:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <TwoLines className="w-full max-w-[220px]" />
            </div>
            <TwoLines className="w-24 shrink-0 max-sm:hidden" />
            <TwoLines className="w-24 shrink-0" />
          </div>
        ))}
      </Card>
    </div>
  )
}
