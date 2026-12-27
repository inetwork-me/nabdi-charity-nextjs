'use client'

// User menu (Shell 8:3623 / EN 11:5261; brief §5d): DS Dropdown Menu (w-56) from the header avatar, the sidebar user
// card and the rail avatar. Label = the user's name · ملفي الشخصي · بيانات الجمعية · المساعدة · English (the other
// language, keeps the page) · separator · سجّلي خروجك (destructive → Sign in). Logout lives ONLY here.
// Below md: DS Bottom Sheet menu with 48 rows.
// «جولة سريعة» after Help (as in Nabdi Supply / the Main Portal; user 2026-12-22): this page's module flows for the
// user's role, on every page (quick-tour-menu.jsx): one tour = an item; more = a sub-menu (desktop) or a second
// Bottom Sheet (below md). The Dashboard lists the user's suggested tours.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Icon } from '@/components/icons'
import { usePathname, useRouter } from '@/i18n/navigation'
import { pick } from '@/lib/format'
import { useMediaQuery } from '@/hooks/use-media-query'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ResponsiveMenu } from '@/components/nabdi/responsive-dialog'
import { DEMO_USER } from '@/components/portal/nav-config'
import { useCurrentUser } from '@/lib/domain/session'
import { QuickAllToursSheet, QuickTourSheet, useQuickTours } from '@/components/portal/tours/quick-tour-menu'

/** Default targets; onSelect(key) replaces the routing when given. Profile = the signed-in user's own page (Wave 8). */
const TARGETS = { profile: '/team', settings: '/settings', help: '/help', logout: '/sign-in' }
const profileHref = (id) => (id ? `/team/users/${encodeURIComponent(id)}` : TARGETS.profile)
const OTHER = { ar: { locale: 'en', label: 'English' }, en: { locale: 'ar', label: 'العربية' } }

export function UserMenu({ trigger, user = DEMO_USER, onLogout, onSelect, extraItems = [], align = 'end', side }) {
  const t = useTranslations('shell.user')
  const tq = useTranslations('tours.ui')
  const quick = useQuickTours()
  const [tourSheet, setTourSheet] = React.useState(false)
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const desktop = useMediaQuery('(min-width: 768px)')
  const selfId = useCurrentUser()?.id ?? user.id
  const go = (key) => () => (onSelect ? onSelect(key) : router.push(key === 'profile' ? profileHref(selfId) : TARGETS[key]))
  const other = OTHER[locale] ?? OTHER.ar
  const switchLanguage = () => {
    const query = Object.fromEntries(new URLSearchParams(window.location.search))
    router.replace({ pathname, query }, { locale: other.locale, scroll: false })
  }
  const items = [
    { key: 'profile', icon: 'user', label: t('profile'), onSelect: go('profile') },
    { key: 'settings', icon: 'setting-2', label: t('settings'), onSelect: go('settings') },
    { key: 'help', icon: 'message-question', label: t('help'), onSelect: go('help') },
    ...(quick.rows.length === 1
      ? [{ key: 'quick-tour', icon: 'routing-2', label: t('quickTour'), onSelect: () => setTimeout(() => quick.start(quick.rows[0].key), 0) }]
      : quick.rows.length > 1
        ? [{ key: 'quick-tour', icon: 'routing-2', label: t('quickTour'), sub: true, onSelect: () => setTimeout(() => setTourSheet(true), 0) }]
        : []),
    ...extraItems,
    { key: 'language', icon: 'translate', label: <span lang={other.locale}>{other.label}</span>, onSelect: switchLanguage },
    { key: 'logout', icon: 'logout', label: t('logout'), variant: 'destructive', separatorBefore: true, onSelect: onLogout ?? go('logout') },
  ]
  // Figma 8:3925: AR label = name · role; EN 11:5261 = name only.
  const name = locale === 'ar' && user.role ? `${pick(user.name, locale)} · ${pick(user.role, locale)}` : pick(user.name, locale)

  // The page's tab decides a case page's flows: read the query as the menu opens.
  const armed = React.isValidElement(trigger)
    ? React.cloneElement(trigger, {
        onPointerDown: (e) => {
          trigger.props.onPointerDown?.(e)
          quick.refresh()
        },
        onKeyDown: (e) => {
          trigger.props.onKeyDown?.(e)
          quick.refresh()
        },
      })
    : trigger

  if (!desktop) {
    return (
      <>
        <ResponsiveMenu mode="mobile" title={name} trigger={armed} items={items} />
        {quick.rows.length > 1 && <QuickTourSheet open={tourSheet} onOpenChange={setTourSheet} quick={quick} />}
        <QuickAllToursSheet quick={quick} />
      </>
    )
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{armed}</DropdownMenuTrigger>
        <DropdownMenuContent align={align} side={side} className="w-56">
          <DropdownMenuLabel className="type-label-sm text-foreground">{name}</DropdownMenuLabel>
          {items.map((it) => (
            <React.Fragment key={it.key}>
              {it.separatorBefore && <DropdownMenuSeparator />}
              {it.sub ? (
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger data-tour={`user-menu-${it.key}`}>
                    <Icon name={it.icon} size={16} />
                    {it.label}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="max-h-[min(70vh,560px)] w-80 overflow-y-auto" data-slot="quick-tour-menu">
                    {quick.groups.map((g, gi) => (
                      <React.Fragment key={g.key}>
                        {gi > 0 && <DropdownMenuSeparator />}
                        {g.heading && (
                          <DropdownMenuLabel data-quick-group={g.key} className="type-caption text-muted-foreground">
                            {g.heading}
                          </DropdownMenuLabel>
                        )}
                        {g.rows.map((r) => (
                          <DropdownMenuItem key={r.key} data-quick-tour={r.key} onSelect={() => setTimeout(() => quick.start(r.key), 0)}>
                            <Icon name={r.done ? 'tick-circle' : 'video'} size={16} className={r.done ? 'text-success' : undefined} />
                            <span className="min-w-0 flex-1">{r.title}</span>
                          </DropdownMenuItem>
                        ))}
                      </React.Fragment>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem data-quick-tour="all" onSelect={() => setTimeout(() => quick.all.setOpen(true), 0)}>
                      <Icon name="video" size={16} />
                      {tq('allTours')}
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              ) : (
                <DropdownMenuItem variant={it.variant} disabled={it.disabled} onSelect={it.onSelect} data-tour={`user-menu-${it.key}`}>
                  <Icon name={it.icon} size={16} />
                  {it.label}
                </DropdownMenuItem>
              )}
            </React.Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <QuickAllToursSheet quick={quick} />
    </>
  )
}
