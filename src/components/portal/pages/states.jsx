'use client'

// Empty · Loading · Error states per module (WAVE1_MAP §3), DS parts only (Card + Empty + Skeleton + Button).
// Empty: one centred Card, a 48 round primary-soft icon circle, Title, Body sm muted, then the action (or none).
// Error: destructive Alert + Outline «جرّبوا مرة ثانية» (see ErrorWithIcon).
// The page top (crumbs, tabs row, actions) stays above every state: the caller renders <RouteTop> first.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Link } from '@/i18n/navigation'
import { Icon } from '@/components/icons'
import { notify } from '@/components/nabdi/notify'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Empty } from '@/components/ui/empty'
import { Skeleton, SkeletonLines } from '@/components/ui/skeleton'
import { SimpleTooltip } from '@/components/ui/tooltip'
import { useCurrentUser } from '@/lib/domain/session'
import { allowed } from './tab-access'
import { MODULES } from './routes'

function StateCard({ children, className }) {
  return <Card className={cn('items-center justify-center py-10 md:py-12', className)}>{children}</Card>
}

/** Wave 1 body: the page has no content yet (it arrives with its module wave). */
export function PagePlaceholder({ icon, title }) {
  const t = useTranslations('common')
  return (
    <StateCard>
      <Empty icon={icon} title={title} description={t('comingSoon')} />
    </StateCard>
  )
}

/** The designed Empty state of a module (§3). */
/** className: on the Empty block (e.g. a wider body so the drawn one-line description fits). */
export function ModuleEmpty({ moduleKey, className }) {
  const mod = MODULES[moduleKey]
  const t = useTranslations(mod.ns)
  const tc = useTranslations('common')
  const user = useCurrentUser()
  const spec = mod.empty
  // Only modules whose Empty has a button carry `empty.action` (Payments / Notifications don't: no MISSING_MESSAGE).
  const label = spec.noAction ? null : t('empty.action')
  const ok = allowed(user, spec)
  let action
  if (spec.noAction) {
    action = undefined
  } else if (!ok) {
    action = (
      <SimpleTooltip label={tc('errors.forbidden')}>
        <span tabIndex={0} role="button" aria-disabled="true" aria-label={label} className="inline-flex rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Button disabled tabIndex={-1}>
            {label}
          </Button>
        </span>
      </SimpleTooltip>
    )
  } else if (spec.href) {
    action = (
      <Button asChild>
        <Link href={spec.href}>{label}</Link>
      </Button>
    )
  } else {
    const soon = () => {
      // Wave 8: a drawn empty-state action without a target is a wiring gap → dev warning (users still get the toast).
      if (process.env.NODE_ENV !== 'production') console.warn(`[ModuleEmpty] "${mod.ns}.empty.action" has no href → coming-soon toast`)
      notify.info(tc('comingSoon'))
    }
    action = <Button onClick={soon}>{label}</Button>
  }
  return (
    <StateCard>
      <Empty icon={spec.icon} title={t('empty.title')} description={t('empty.body')} action={action} className={className} />
    </StateCard>
  )
}

/**
 * No access (not drawn, review #4): a page whose ability the user lacks (e.g. Payments without `seePayments`). Same
 * state card + DS Empty with the lock icon; copy from `<ns>.noAccess.{title,body}`. The caller hides the page actions.
 */
export function NoAccess({ ns }) {
  const t = useTranslations(ns)
  return (
    <StateCard>
      <Empty role="status" icon="lock" title={t('noAccess.title')} description={t('noAccess.body')} data-testid="no-access" />
    </StateCard>
  )
}

/** The designed Error state (§3) with the destructive-soft circle. onRetry = error.jsx `retry`. */
export function ModuleError({ moduleKey, onRetry }) {
  const mod = MODULES[moduleKey]
  return <ErrorWithIcon ns={mod.ns} retryOnly={mod.errorRetryOnly} onRetry={onRetry} />
}


/**
 * Error (Figma Cases 2009:10887, Offers 2017:4576, Payment release failed 2022:3463): destructive Alert (title + body)
 * with an Outline «جرّبوا مرة ثانية» (refresh) under it on the start side. Modules without an Error frame use the
 * same pattern with the common copy (common.error, not drawn).
 */
export function ErrorWithIcon({ ns, onRetry }) {
  const t = useTranslations(ns)
  const tc = useTranslations('common.states')
  return (
    <div className="flex flex-col items-start gap-3">
      <Alert variant="destructive" icon="info-circle" className="w-full">
        <AlertTitle>{t('error.title')}</AlertTitle>
        <AlertDescription>{t('error.body')}</AlertDescription>
      </Alert>
      <Button variant="outline" onClick={onRetry}>
        <Icon name="refresh" size={16} />
        {tc('tryAgainPlural')}
      </Button>
    </div>
  )
}

/* ---------- Loading: Skeleton blocks that keep the page layout (§3) ---------- */

function Kpis({ n = 4 }) {
  return (
    <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1 lg:grid-cols-4">
      {Array.from({ length: n }, (_, i) => (
        <Card key={i} className="gap-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-7 w-16" />
          <Skeleton className="h-3 w-32" />
        </Card>
      ))}
    </div>
  )
}

function Rows({ n = 8 }) {
  return (
    <Card className="gap-0 p-0 md:p-0">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-b-0 md:px-6">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <SkeletonLines className="flex-1" />
        </div>
      ))}
    </Card>
  )
}

function Table({ n = 7, cols = 4 }) {
  return (
    <Card className="gap-0 p-0 md:p-0">
      <div className="flex items-center gap-6 border-b border-border bg-muted/50 px-4 py-3 md:px-6">
        {Array.from({ length: cols }, (_, c) => (
          <Skeleton key={c} className="h-3 flex-1" />
        ))}
      </div>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="flex items-center gap-6 border-b border-border px-4 py-4 last:border-b-0 md:px-6">
          {Array.from({ length: cols }, (_, c) => (
            <Skeleton key={c} className={cn('h-3 flex-1', c === 0 && 'flex-[2]')} />
          ))}
        </div>
      ))}
    </Card>
  )
}

function Block({ className, lines = 3 }) {
  return (
    <Card className={cn('gap-3', className)}>
      <Skeleton className="h-4 w-40" />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn('h-3', i % 2 ? 'w-2/3' : 'w-full')} />
      ))}
    </Card>
  )
}

/** Card of full-width 32 px skeleton lines (Payment tab loading, B 2022:3047). */
function SkeletonCard({ lines }) {
  return (
    <Card className="gap-3 shadow-none md:py-5">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className="h-8 w-full" />
      ))}
    </Card>
  )
}

function FormCard() {
  return (
    <Card className="gap-5">
      <Skeleton className="h-4 w-40" />
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex min-w-0 flex-col gap-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-9 w-full" />
          </div>
        ))}
      </div>
    </Card>
  )
}

const SKELETONS = {
  dashboard: () => (
    <>
      <Kpis />
      <div className="grid gap-4 lg:grid-cols-2">
        <Block lines={5} />
        <Block lines={5} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Block lines={5} />
        <Block lines={5} />
      </div>
    </>
  ),
  rows: () => <Rows n={8} />,
  table7: () => <Table n={7} />,
  table8: () => <Table n={8} />,
  homeCare: () => (
    <>
      <Kpis />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Table n={6} />
        <Block lines={6} />
      </div>
    </>
  ),
  finance: () => (
    <>
      <Kpis />
      <div className="grid gap-4 lg:grid-cols-2">
        <Block lines={4} />
        <Block lines={4} />
      </div>
      <Table n={5} />
    </>
  ),
  reviews: () => (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <Block lines={2} />
        <Block lines={2} />
        <Block lines={2} />
      </div>
      {Array.from({ length: 3 }, (_, i) => (
        <Block key={i} lines={3} />
      ))}
    </>
  ),
  settings: () => (
    <>
      <FormCard />
      <FormCard />
      <FormCard />
    </>
  ),
  // Case Payment tab (B 2022:3047): Main 3 cards × 4 lines of 32 + Side 1 card × 5 lines; two columns at 1440 (Main
  // 736 + Side 360, gap 24), one column below lg (Main first).
  payment: () => (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        {Array.from({ length: 3 }, (_, i) => (
          <SkeletonCard key={i} lines={4} />
        ))}
      </div>
      <div className="flex flex-col gap-4 lg:w-[360px] lg:shrink-0">
        <SkeletonCard lines={5} />
      </div>
    </div>
  ),
  cards: () => (
    <div className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: 4 }, (_, i) => (
        <Block key={i} lines={3} />
      ))}
    </div>
  ),
}

/** Loading body for a module (or 'dashboard'). */
export function StateSkeleton({ kind }) {
  const t = useTranslations('common.states')
  const Body = SKELETONS[kind] ?? SKELETONS.cards
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-4">
      <span className="sr-only">{t('loading')}</span>
      <Body />
    </div>
  )
}
