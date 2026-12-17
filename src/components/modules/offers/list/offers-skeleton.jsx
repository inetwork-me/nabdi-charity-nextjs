'use client'

// Pending offers Loading (B 2017:3880 / EN 2019:14002, map §3.6): the page top stays (caller), then 4 stat-card
// skeletons (big block + 2 lines) and 2 card skeletons, each with 4 pairs of skeleton lines at the start.
// Lives here because states.jsx StateSkeleton `cards` has no KPI row (map §9 #15).
import { useTranslations } from 'next-intl'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { CaseCard } from '@/components/portal/compositions/cases/case-card'

function Pair() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-3 w-40 max-w-full" />
      <Skeleton className="h-3 w-64 max-w-full" />
    </div>
  )
}

export function OffersSkeleton({ stats = true }) {
  const t = useTranslations('common.states')
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-6 max-md:gap-4">
      <span className="sr-only">{t('loading')}</span>
      {stats && (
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
      )}
      <div className="flex flex-col gap-4">
        {Array.from({ length: 2 }, (_, i) => (
          <CaseCard key={i} className="gap-4">
            {Array.from({ length: 4 }, (_, j) => (
              <Pair key={j} />
            ))}
          </CaseCard>
        ))}
      </div>
    </div>
  )
}
