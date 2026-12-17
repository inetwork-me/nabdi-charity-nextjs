'use client'

// Team & roles `/team?tab=users|roles|committee` (C 2016:139 · 2016:1260 · 2016:1883 / EN 2019:5116 · 6586 · 7451;
// WAVE7_TEAM_SETTINGS_MAP §3.1–3.3). Page top: the 3 tabs + Primary «ادعُ مستخدم» (768: round icon) → Invite dialog
// (manageTeam; others see it disabled with the role tooltip). Everyone can read every tab.
// States: before hydration → Loading (stats + table on Users, cards elsewhere); dev `?state=loading|error`.
import * as React from 'react'
import { useSearchParams } from 'next/navigation'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { PageStack } from '@/components/portal/pages/module-page'
import { RouteTop, useActiveTab } from '@/components/portal/pages/route-top'
import { matchRoute } from '@/components/portal/pages/routes'
import { ErrorWithIcon } from '@/components/portal/pages/states'
import { TeamDialogs, useQuickTeamActions } from './dialogs'
import { UsersTab } from './users-tab'
import { RolesTab } from './roles-tab'
import { CommitteeTab } from './committee-tab'
import { TeamSkeleton } from './skeleton'

const TABS = matchRoute('/team')?.route.tabs ?? []

function DevState({ tab, children }) {
  const state = useSearchParams().get('state')
  if (process.env.NODE_ENV === 'production' || !state) return children
  if (state === 'loading') return <TeamSkeleton tab={tab} />
  if (state === 'error') return <ErrorWithIcon ns="team" onRetry={() => window.location.reload()} />
  return children
}

export function TeamPage() {
  const hydrated = useHydrated()
  const state = useStore()
  const tab = useActiveTab(TABS) ?? 'users'
  const [dialog, setDialog] = React.useState(null)
  const quick = useQuickTeamActions()
  const open = React.useCallback((kind, extra = {}) => setDialog({ kind, ...extra }), [])
  const on = React.useMemo(
    () => ({ role: (id) => open('role', { id }), pause: (id) => open('pause', { id }), cancel: (id) => open('cancelInvite', { id }) }),
    [open],
  )
  const actionOverrides = React.useMemo(() => ({ primary: { onClick: () => open('invite') } }), [open])

  let body
  if (!hydrated) body = <TeamSkeleton tab={tab} />
  else if (tab === 'roles') body = <RolesTab state={state} />
  else if (tab === 'committee') body = <CommitteeTab state={state} onEditRule={() => open('rule')} onAddMember={() => open('invite', { committee: true })} />
  else body = <UsersTab state={state} on={on} quick={quick} />

  return (
    <PageStack>
      <RouteTop actionOverrides={actionOverrides} />
      <DevState tab={tab}>{body}</DevState>
      <TeamDialogs dialog={dialog} onClose={() => setDialog(null)} />
    </PageStack>
  )
}

/** Suspense fallback (useSearchParams): the page top + the Loading skeleton. */
export function TeamPageFallback() {
  return (
    <PageStack>
      <RouteTop />
      <TeamSkeleton />
    </PageStack>
  )
}
