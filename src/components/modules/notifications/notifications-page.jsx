'use client'

// Notifications `/notifications?tab=all|action|unread` (WAVE7_NOTIFICATIONS_HELP_MAP §2–§4, §6, §8; C 2016:5871 /
// 768 2016:6311 / Empty 2016:6703). Page top: tabs (Segmented) + Primary «علّم الكل كمقروء» (round icon below 1024),
// hidden while nothing is unread. Body 1440: Main (day cards «اليوم · أمس · هالأسبوع · أقدم», rows with separators) +
// Side 360 («تفضيلات التنبيهات» summary + Outline «عدّل التفضيلات» → Settings › Notifications); one column below 1024.
// No rows → the drawn Empty «ما عندكم شي جديد» (Unread / All) or «ما فيه شي يحتاج إجراء منكم» (Needs action), no side card.
// Mark all read → Info toast «علّمنا الكل كمقروء», the page stays on its tab (Unread then shows the Empty).
// Before hydration → Loading rows. Dev only: `?state=loading|empty|error`.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { Empty } from '@/components/ui/empty'
import { notify } from '@/components/nabdi/notify'
import { RouteTop, useActiveTab } from '@/components/portal/pages/route-top'
import { PageStack } from '@/components/portal/pages/module-page'
import { ErrorWithIcon, ModuleEmpty, StateSkeleton } from '@/components/portal/pages/states'
import { matchRoute } from '@/components/portal/pages/routes'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { notificationsView } from '@/lib/domain/notifications'
import { markAllRead } from '@/lib/domain/notification-actions'
import { NoteRow } from './note-row'

const TABS = matchRoute('/notifications')?.route.tabs ?? []
const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b)

function DevState({ children }) {
  const state = useSearchParams().get('state')
  if (process.env.NODE_ENV === 'production' || !state) return children
  if (state === 'loading') return <StateSkeleton kind="rows" />
  if (state === 'empty') return <ModuleEmpty moduleKey="notifications" />
  if (state === 'error') return <ErrorWithIcon ns="common" onRetry={() => window.location.reload()} />
  return children
}

function DayCard({ group }) {
  const t = useTranslations('notifications.groups')
  const id = React.useId()
  return (
    <Card className="gap-3 p-5 md:p-5" data-group={group.key}>
      <CardTitle as="h2" id={id}>
        {t(group.key)}
      </CardTitle>
      <ul aria-labelledby={id} className="flex flex-col divide-y divide-border">
        {group.items.map((n) => (
          <NoteRow key={n.id} n={n} />
        ))}
      </ul>
    </Card>
  )
}

function PrefsCard() {
  const t = useTranslations('notifications.prefs')
  const rows = [
    { icon: 'notification', title: t('portal'), desc: t('portalDesc') },
    { icon: 'sms', title: t('sms'), desc: t('smsDesc') },
  ]
  return (
    <>
      <Card className="gap-3 p-5 md:p-5" data-tour="notes-prefs">
        <CardTitle as="h2">{t('title')}</CardTitle>
        <ul className="flex flex-col divide-y divide-border">
          {rows.map((r) => (
            <li key={r.icon} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <Icon name={r.icon} size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="type-label-sm text-foreground">{r.title}</span>
                <span className="type-caption text-muted-foreground">{r.desc}</span>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <Button variant="outline" asChild className="self-start">
        <Link href="/settings/notifications" data-tour="notes-prefs-edit">
          <Icon name="setting-2" size={16} />
          {t('edit')}
        </Link>
      </Button>
    </>
  )
}

function NoRows({ tab }) {
  const t = useTranslations('notifications')
  const key = tab === 'action' ? 'actionEmpty' : 'empty'
  return (
    <Card className="items-center justify-center py-10 md:py-12" data-testid="notifications-empty">
      <Empty icon="notification" title={t(`${key}.title`)} description={t(`${key}.body`)} />
    </Card>
  )
}

function Body({ tab }) {
  const t = useTranslations('notifications.tabs')
  const view = useStore((s) => notificationsView(s, tab), sameJson)
  if (!view.groups.length) return <NoRows tab={tab} />
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
      <section aria-label={t(tab)} className="flex min-w-0 flex-1 flex-col gap-4 lg:gap-6">
        {view.groups.map((g) => (
          <DayCard key={g.key} group={g} />
        ))}
      </section>
      <aside className="flex flex-col gap-4 lg:w-[360px] lg:shrink-0">
        <PrefsCard />
      </aside>
    </div>
  )
}

export function NotificationsPage() {
  const t = useTranslations('notifications')
  const hydrated = useHydrated()
  const tab = useActiveTab(TABS) ?? 'all'
  const unread = useStore((s) => s.data.notifications.filter((n) => !n.read).length)
  const onMarkAll = React.useCallback(() => {
    const r = markAllRead()
    if (r.ok) notify.info(t('toasts.read.title'), { description: t('toasts.read.body') })
  }, [t])
  const actionOverrides = React.useMemo(() => (unread ? { primary: { onClick: onMarkAll } } : { primary: { hidden: true } }), [unread, onMarkAll])

  return (
    <PageStack>
      <RouteTop noActions={hydrated && !unread} actionOverrides={actionOverrides} />
      {hydrated ? (
        <DevState>
          <Body tab={tab} />
        </DevState>
      ) : (
        <StateSkeleton kind="rows" />
      )}
    </PageStack>
  )
}

/** Suspense fallback (useSearchParams): the page top + Loading rows. */
export function NotificationsPageFallback() {
  return (
    <PageStack>
      <RouteTop />
      <StateSkeleton kind="rows" />
    </PageStack>
  )
}
