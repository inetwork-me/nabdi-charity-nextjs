'use client'

// Payments Loading (C 2012:5156 / EN 2013:9758): the page top stays (caller), then 4 Skeleton stat cards and one table
// card of 6 rows (Line · Line · Avatar). states.jsx 'finance' draws a different body (map §10 gap 11), so it lives here.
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

export function PaymentsSkeleton() {
  const t = useTranslations('common.states')
  return (
    <div role="status" aria-busy="true" data-testid="payments-loading" className="flex flex-col gap-6 max-md:gap-4">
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
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-6 border-b border-border px-4 py-4 last:border-b-0 md:px-6">
            <TwoLines className="w-full max-w-[260px] flex-1" />
            <TwoLines className="w-28 shrink-0 max-sm:hidden" />
            <Skeleton className="size-10 shrink-0 rounded-full" />
          </div>
        ))}
      </Card>
    </div>
  )
}
