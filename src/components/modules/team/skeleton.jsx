'use client'

// Team Loading (not drawn, map §4 / gap 15): Users = 4 stat-card skeletons + one table card of 6 rows (avatar + two
// lines, a short role line, a badge); Roles = the shared `cards` kind; Committee = `payment` (main + side columns).
import { useTranslations } from 'next-intl'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { StateSkeleton } from '@/components/portal/pages/states'

export function TeamSkeleton({ tab = 'users' }) {
  const t = useTranslations('common.states')
  if (tab === 'roles') return <StateSkeleton kind="cards" />
  if (tab === 'committee') return <StateSkeleton kind="payment" />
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
            </div>
          </Card>
        ))}
      </div>
      <Card className="gap-0 p-0 md:p-0">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-6 border-b border-border px-4 py-4 last:border-b-0 md:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Skeleton className="size-8 shrink-0 rounded-full" />
              <div className="w-full max-w-[240px]">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="mt-2 h-3 w-2/3" />
              </div>
            </div>
            <Skeleton className="h-3 w-28 shrink-0 max-sm:hidden" />
            <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
          </div>
        ))}
      </Card>
    </div>
  )
}
