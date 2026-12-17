'use client'

// Settings `/settings/[section]` (C 2016:3516 · 3952 · 4351 · 4689 · 5057 / EN 2019:9680 …; map §3.5–3.9). No tabs, no
// page actions. Settings nav 248 (card of 5 items: icon + label, active = accent) at the start + content 848 (stacked
// Form / Group cards, gap 16) at ≥1024; below 1024 the «القسم» Select sits above the content (SectionNav).
// Everyone can open every section: editing info / documents / bank needs `editCharity`, the case policy `casePolicy`
// (admin; others read with a lock note and disabled controls); notification preferences are each user's own.
// States: before hydration → Loading (3 Form cards); dev `?state=loading|error`.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { usePathname } from '@/i18n/navigation'
import { useHydrated } from '@/lib/store/use-store'
import { SECTION_ICONS } from '@/lib/domain/settings'
import { SectionNav } from '@/components/portal/section-nav'
import { PageStack } from '@/components/portal/pages/module-page'
import { RouteTop } from '@/components/portal/pages/route-top'
import { SETTINGS_SECTIONS, matchRoute } from '@/components/portal/pages/routes'
import { ErrorWithIcon, StateSkeleton } from '@/components/portal/pages/states'
import { InfoSection } from './info-section'
import { DocumentsSection } from './documents-section'
import { BankSection } from './bank-section'
import { PolicySection } from './policy-section'
import { NotificationsSection } from './notifications-section'

const SECTIONS = { info: InfoSection, documents: DocumentsSection, bank: BankSection, policy: PolicySection, notifications: NotificationsSection }

function DevState({ children }) {
  const state = useSearchParams().get('state')
  if (process.env.NODE_ENV === 'production' || !state) return children
  if (state === 'loading') return <StateSkeleton kind="settings" />
  if (state === 'error') return <ErrorWithIcon ns="settings" onRetry={() => window.location.reload()} />
  return children
}

export function SettingsPage() {
  const t = useTranslations('settings')
  const pathname = usePathname()
  const hydrated = useHydrated()
  const section = matchRoute(pathname)?.params.section
  const key = SETTINGS_SECTIONS.includes(section) ? section : 'info'
  const Section = SECTIONS[key]
  const items = SETTINGS_SECTIONS.map((k) => ({ key: k, label: t(`sections.${k}`), icon: SECTION_ICONS[k], href: `/settings/${k}` }))
  return (
    <PageStack>
      <RouteTop />
      <div className="grid items-start gap-6 max-lg:gap-4 lg:grid-cols-[248px_minmax(0,1fr)]">
        <SectionNav items={items} value={key} label={t('sectionLabel')} className="lg:sticky lg:top-4" data-tour="settings-nav" />
        <div className="flex min-w-0 flex-col gap-4" data-section={key}>
          <React.Suspense fallback={<StateSkeleton kind="settings" />}>
            <DevState>{hydrated ? <Section /> : <StateSkeleton kind="settings" />}</DevState>
          </React.Suspense>
        </div>
      </div>
    </PageStack>
  )
}
