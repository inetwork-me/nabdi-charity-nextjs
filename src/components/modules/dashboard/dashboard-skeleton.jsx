'use client'

// Dashboard Loading (A 28:7570 / EN 29:8236, map §2): breadcrumb only above (no greeting, no page actions — the page
// renders RouteTop without a greeting), then 4 skeleton stat cards and one row of two cards (Main 736 + Side 360 at
// 1440; drawn Side first = start side in the frame's order), each 5 rows of a 40 round avatar + 2 lines + a line.
// 768 isn't drawn: the same blocks stacked (stats 2 × 2, cards full width).
import { useTranslations } from 'next-intl'
import { Card } from '@/components/ui/card'
import { Skeleton, SkeletonLines } from '@/components/ui/skeleton'

function RowsCard({ n = 5 }) {
  return (
    <Card className="h-full gap-4">
      <Skeleton className="h-4 w-40" />
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <SkeletonLines className="flex-1" />
          <Skeleton className="h-3 w-16 shrink-0" />
        </div>
      ))}
    </Card>
  )
}

export function DashboardSkeleton() {
  const t = useTranslations('dashboard')
  return (
    <div role="status" aria-busy="true" data-testid="dashboard-loading" className="flex flex-col gap-6 max-md:gap-4">
      <span className="sr-only">{t('loading')}</span>
      <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i} className="min-h-[166px] gap-3 p-5 md:p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-16" />
            <Skeleton className="mt-auto h-3 w-32" />
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
        <RowsCard />
        <RowsCard />
      </div>
    </div>
  )
}
