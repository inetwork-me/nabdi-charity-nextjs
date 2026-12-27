'use client'

// «جولة سريعة» in the user menu (header avatar, sidebar user card, rail avatar), like Nabdi Supply's account menu and
// the Main Portal (7a5a8a5): on every page, the flows of this page's module that the user can run, so nobody needs
// Help to start one.
//   1 tour   → a plain menu item that starts it.
//   2+ tours → desktop: a sub-menu (the page's own tour first, ✓ on done ones) + «كل الجولات» (the Help Sheet in place);
//              below md: a second Bottom Sheet, 48 px rows.
// A case page follows its tab (Offers → offer flows, Payment → money flows): the query is read when the menu opens
// (refresh), so the header needs no Suspense boundary. A running tour carries on where it is (useTourStart).
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { usePathname } from '@/i18n/navigation'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { currentUser } from '@/lib/domain/session'
import { pageTourModules, quickTourGroups, suggestedFor, tourCard, tourProgress } from '@/lib/domain/tours'
import { useStore } from '@/lib/store/use-store'
import { useTours } from './context'
import { useTourStart } from './use-tour-start'
import { ToursSheet } from './tours-sheet'

const doneOf = (s) => Object.keys(tourProgress(s).done ?? {}).join(',')
const suggestedOf = (s) => suggestedFor(currentUser(s)).map((t) => t.key).join(',')
const cardOf = (s) => tourCard(s, currentUser(s))
const readSearch = () => (typeof window === 'undefined' ? '' : window.location.search)

/**
 * { rows: [{ key, title, done }] (every group, flattened), groups: [{ key: 'here'|'section'|'shell', heading, rows }]
 * (V1.1, like Supply v1.5: headings only when there is more than one group), start(key), refresh(),
 * all: { open, setOpen, card } } — rows empty when none.
 */
export function useQuickTours() {
  const tours = useTours()
  const start = useTourStart()
  const pathname = usePathname()
  const tt = useTranslations('tours')
  const done = useStore(doneOf)
  const suggested = useStore(suggestedOf)
  const card = useStore(cardOf)
  const [allOpen, setAllOpen] = React.useState(false)
  const [search, setSearch] = React.useState('')
  // A new page: read its query once (tabs change it without a new pathname; refresh() catches those on open).
  React.useEffect(() => {
    const id = window.setTimeout(() => setSearch(readSearch()), 0)
    return () => window.clearTimeout(id)
  }, [pathname])
  const parts = React.useMemo(() => {
    if (!tours?.ready) return { here: [], section: [], shell: [] }
    return quickTourGroups(pathname, search, tours.available, tours.forPage(pathname)?.key ?? null, suggested ? suggested.split(',') : [])
  }, [tours, pathname, search, suggested])
  const doneSet = React.useMemo(() => new Set(done ? done.split(',') : []), [done])
  const row = (key) => ({ key, title: tt(`${key}.title`), done: doneSet.has(key) })
  const mod = pageTourModules(pathname, search)?.[0] ?? null
  const filled = [
    { key: 'here', heading: tt('ui.quickHere'), rows: parts.here.map(row) },
    { key: 'section', heading: mod ? tt('ui.quickSection', { section: tt(`card.modules.${mod}`) }) : tt('card.title'), rows: parts.section.map(row) },
    { key: 'shell', heading: tt('ui.quickShell'), rows: parts.shell.map(row) },
  ].filter((g) => g.rows.length)
  const groups = filled.length > 1 ? filled : filled.map((g) => ({ ...g, heading: null }))
  const rows = groups.flatMap((g) => g.rows)
  return {
    rows,
    groups,
    start: (key) => start?.(key),
    refresh: () => setSearch(readSearch()),
    all: { open: allOpen, setOpen: setAllOpen, card },
  }
}

/** «كل الجولات (N)»: the Help Sheet, opened from the user menu. */
export function QuickAllToursSheet({ quick }) {
  const { open, setOpen, card } = quick.all
  return (
    <ToursSheet
      open={open}
      onOpenChange={setOpen}
      groups={card.groups}
      total={card.total}
      onStart={(key) => {
        setOpen(false)
        quick.start(key)
      }}
    />
  )
}

/** Below md: the page's tours as a second Bottom Sheet (the user menu is a Bottom Sheet there). */
export function QuickTourSheet({ open, onOpenChange, quick }) {
  const t = useTranslations('shell.user')
  const tu = useTranslations('tours.ui')
  const pick = (fn) => () => {
    onOpenChange(false)
    window.setTimeout(fn, 0)
  }
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="bg-card pb-8" data-slot="quick-tour-sheet">
        <DrawerHeader className="gap-1 px-4 pt-2 text-start">
          <DrawerTitle className="type-title text-foreground">{t('quickTour')}</DrawerTitle>
          <DrawerDescription className="type-body-sm text-muted-foreground">{t('quickTourDesc')}</DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-col overflow-y-auto px-4">
          {quick.groups.map((g) => (
            <section key={g.key} data-quick-group={g.key} className="flex flex-col">
              {g.heading && <h3 className="pt-3 type-label-sm text-muted-foreground">{g.heading}</h3>}
              <ul className="flex flex-col divide-y divide-border">
                {g.rows.map((r) => (
                  <li key={r.key}>
                    <button
                      type="button"
                      data-quick-tour={r.key}
                      onClick={pick(() => quick.start(r.key))}
                      className="flex min-h-12 w-full items-center gap-3 py-3 text-start type-body text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      <Icon name={r.done ? 'tick-circle' : 'video'} size={20} className={r.done ? 'text-success' : 'text-primary'} />
                      <span className="min-w-0 flex-1">{r.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="px-4 pt-3">
          <Button variant="outline" className="h-11 w-full" onClick={pick(() => quick.all.setOpen(true))} data-quick-tour="all">
            <Icon name="video" size={16} />
            {tu('allTours')}
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
