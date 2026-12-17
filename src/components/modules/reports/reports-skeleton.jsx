'use client'

// Reports Loading (C 2024:2813 / EN 2027:5034): the page top stays (caller, no period line), then 4 Skeleton stat
// cards and one body row of two cards (Main + Side 360), each with 5 rows of Skeleton Avatar 40 + Line.
import { useTranslations } from 'next-intl'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

function RowsCard() {
  return (
    <Card className="gap-0 shadow-none md:px-6 md:py-5">
      <Skeleton className="mb-4 h-4 w-40" />
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 py-3">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3 w-full max-w-[240px]" />
            <Skeleton className="h-3 w-2/3 max-w-[160px]" />
          </div>
        </div>
      ))}
    </Card>
  )
}

export function ReportsSkeleton() {
  const t = useTranslations('common.states')
  return (
    <div role="status" aria-busy="true" data-testid="reports-loading" className="flex flex-col gap-6 max-md:gap-4">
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
      <div className="grid gap-6 max-md:gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <RowsCard />
        <RowsCard />
      </div>
    </div>
  )
}
