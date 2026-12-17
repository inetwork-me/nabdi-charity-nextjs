'use client'

// Beneficiary profile `/beneficiaries/[id]?tab=details|cases|documents` (C 2007:2056 / 768 2007:3503 · EN 2011:9502 /
// 2011:11565; WAVE6_BENEFICIARIES_MAP §3.4–3.6). The id comes from the pathname (browser-created files reach the page
// through the `_` placeholder); an unknown id shows the in-shell Not found view.
// Page top (routes.js): export = Outline «أرشف الملف» (an archived file: «رجّع الملف»), secondary = Outline «عدّل
// البيانات» → Edit, primary = «أرسل له/لها» → Send dialog (blocked with a reason when there is no current case or no
// confirmed appointment). 768: ⋯ (archive, edit) + round send.
// Body: profile head (full width) then Main 736 + Side 360 (gap 24) at 1440; one column below lg.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { findBeneficiary, recordExists } from '@/lib/domain/records'
import { crumbLabels as labelsFor } from '@/lib/domain/labels'
import { genderOf, isArchived } from '@/lib/domain/beneficiaries'
import { PageStack } from '@/components/portal/pages/module-page'
import { RouteTop, useActiveTab } from '@/components/portal/pages/route-top'
import { matchRoute } from '@/components/portal/pages/routes'
import { StateSkeleton } from '@/components/portal/pages/states'
import { NotFoundView } from '@/components/portal/pages/not-found-view'
import { ArchiveBeneficiaryDialog, SendBeneficiaryFromProfile, sendBlockKey, useRestoreBeneficiary } from '../dialogs'
import { ProfileHead } from './head'
import { DetailsTab } from './details-tab'
import { CasesTab } from './cases-tab'
import { DocumentsTab } from './documents-tab'

const DETAIL_TABS = matchRoute('/beneficiaries/_')?.route.tabs ?? []

function TabBody({ tab, ...props }) {
  if (tab === 'cases') return <CasesTab {...props} />
  if (tab === 'documents') return <DocumentsTab {...props} />
  return <DetailsTab {...props} />
}

function ActiveTabBody(props) {
  const tab = useActiveTab(DETAIL_TABS)
  return <TabBody tab={tab} {...props} />
}

export function BeneficiaryProfilePage() {
  const pathname = usePathname()
  const t = useTranslations()
  const tb = useTranslations('beneficiaries')
  const locale = useLocale()
  const router = useRouter()
  const hydrated = useHydrated()
  const m = matchRoute(pathname)
  const id = m?.params.id
  const state = useStore()
  const exists = m ? recordExists(state, m.route.path, m.params) : false
  const labels = m ? labelsFor(state, m.route.path, m.params, locale, t) : {}
  const [dialog, setDialog] = React.useState(null) // 'archive' | 'send'
  const restore = useRestoreBeneficiary()
  const b = id ? findBeneficiary(state, id) : null

  if (!m) return <NotFoundView />
  if (!exists || !b) {
    if (!hydrated) return <StateSkeleton kind="payment" />
    return <NotFoundView />
  }

  const gender = genderOf(b)
  const archived = isArchived(b)
  const sendKey = sendBlockKey(state, b)
  // «أرشف الملف» ≥ 1024 is the Outline page button (PageActions' ActionButton ignores action.variant); `variant` here
  // only colours the 768 ⋯ menu row destructive, as drawn.
  const actionOverrides = {
    export: archived ? { label: tb('actions.restore'), icon: 'undo', onClick: () => restore(b.id) } : { onClick: () => setDialog('archive'), variant: 'destructive' },
    primary: {
      label: tb('actions.sendTo', { gender }),
      ...(sendKey ? { disabledReason: tb(sendKey, { gender }) } : { onClick: () => setDialog('send') }),
    },
  }
  const close = (open) => !open && setDialog(null)
  const props = { state, b }

  return (
    <PageStack>
      <RouteTop crumbLabels={labels} actionOverrides={actionOverrides} />
      <ProfileHead state={state} b={b} />
      <React.Suspense fallback={<TabBody tab="details" {...props} />}>
        <ActiveTabBody {...props} />
      </React.Suspense>
      <ArchiveBeneficiaryDialog id={b.id} open={dialog === 'archive'} onOpenChange={close} onDone={() => router.push('/beneficiaries?tab=archived')} />
      <SendBeneficiaryFromProfile id={b.id} open={dialog === 'send'} onOpenChange={close} />
    </PageStack>
  )
}
