'use client'

// Pending offers `/offers?tab=waiting|committee|chosen` (WAVE4_OFFERS_MAP §3.1, B 2014:57 / 2015:1517 · 2015:568 ·
// 2015:1060). Page top (tabs only, no actions) → 4 stats (same on every tab) → the tab's group cards.
// States (§3.6): before hydration → Loading skeleton (KPI row + 2 cards); Waiting with nothing at all (no deciding and
// no opening-soon case) → the module Empty in a card, no stats, sidebar counts hidden; With committee / Chosen with
// no case → a small Empty in a card (copy not drawn). Dev only: `?state=loading|empty|error` shows the designed states.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useRouter } from '@/i18n/navigation'
import { StatCard } from '@/components/nabdi/stat-card'
import { Empty } from '@/components/ui/empty'
import { CaseCard } from '@/components/portal/compositions/cases/case-card'
import { RouteTop, useActiveTab } from '@/components/portal/pages/route-top'
import { PageStack } from '@/components/portal/pages/module-page'
import { ModuleEmpty, ErrorWithIcon } from '@/components/portal/pages/states'
import { matchRoute } from '@/components/portal/pages/routes'
import { HideNavCounts } from '@/components/portal/app-shell/page-crumbs'
import { SendToCommitteeDialog, NoneSuitDialog } from '@/components/modules/offers/dialogs/offer-dialogs'
import { useStore, useHydrated } from '@/lib/store/use-store'
import { useCan, useCurrentUser } from '@/lib/domain/session'
import { pendingGroups, pendingStats, providerOf } from '@/lib/domain/offers'
import { COMMITTEE_MEMBERS } from '@/lib/domain/money'
import { committeeRule } from '@/lib/domain/team'
import { formatHijri } from '@/lib/dates'
import { formatMoney } from '@/lib/money'
import { OffersSkeleton } from './offers-skeleton'
import { DecidingCard, SoonCard, CommitteeCard, ChosenCard } from './offer-group-cards'

const TABS = matchRoute('/offers')?.route.tabs ?? []
const RLM = '‏'

/* ---------------- stats ---------------- */

function IdCaption({ children }) {
  const locale = useLocale()
  return (
    <>
      {locale === 'ar' ? RLM : null}
      {children}
    </>
  )
}

function Stats({ stats }) {
  const t = useTranslations('offers.list.stats')
  const locale = useLocale()
  const short = (iso) => formatHijri(iso.slice(0, 10), locale, { year: false })
  const { waiting, committee, soon, chosen } = stats
  return (
    <section aria-label={t('label')} data-tour="offers-stats" className="grid grid-cols-2 gap-4 max-sm:grid-cols-1 lg:grid-cols-4 lg:gap-6">
      <StatCard
        label={t('waiting')}
        icon="ticket-discount"
        value={waiting.value}
        caption={waiting.caseId && waiting.on ? <IdCaption>{t('waitingCaption', { id: waiting.caseId, date: short(waiting.on) })}</IdCaption> : undefined}
      />
      <StatCard
        label={t('committee')}
        icon="profile-2-user"
        value={committee.value}
        caption={committee.closesAt ? t('committeeCaption', { date: short(committee.closesAt) }) : undefined}
      />
      <StatCard
        label={t('soon')}
        icon="lock"
        value={soon.value}
        caption={soon.caseId && soon.on ? <IdCaption>{t('soonCaption', { id: soon.caseId, date: short(soon.on) })}</IdCaption> : undefined}
      />
      <StatCard
        label={t('chosen')}
        icon="tick-circle"
        value={chosen.value}
        caption={chosen.value ? t('chosenCaption', { amount: formatMoney(chosen.total, locale, { decimals: 'auto' }) }) : undefined}
      />
    </section>
  )
}

/* ---------------- tabs ---------------- */

function TabEmpty({ tab }) {
  const t = useTranslations('offers.list.emptyTabs')
  return (
    <CaseCard className="items-center p-0 md:p-0">
      <Empty icon={tab === 'committee' ? 'profile-2-user' : 'tick-circle'} title={t(`${tab}.title`)} description={t(`${tab}.body`)} />
    </CaseCard>
  )
}

/** The committee tally of a chosen case: the stored decision, or the votes on the chosen offer. */
function decisionOf(state, c) {
  if (c.committeeDecision?.votes != null) return { votes: c.committeeDecision.votes, of: c.committeeDecision.of ?? COMMITTEE_MEMBERS }
  if (!c.viaCommittee || !c.offerId) return null
  const votes = state.data.votes.filter((v) => v.caseId === c.id && v.offerId === c.offerId).length
  const of = c.committee?.memberIds?.length || committeeRule(state).members || COMMITTEE_MEMBERS
  return votes ? { votes, of } : null
}

function TabBody({ state, tab }) {
  const t = useTranslations('offers.list')
  const tc = useTranslations('common')
  const router = useRouter()
  const user = useCurrentUser()
  const send = useCan('sendToCommittee').allowed
  const choose = useCan('chooseProvider').allowed
  const vote = useCan('vote').allowed
  const forbidden = tc('errors.forbidden')
  const [dialog, setDialog] = React.useState({ kind: null, id: null })
  const groups = React.useMemo(() => pendingGroups(state, tab), [state, tab])
  const providers = React.useCallback((o) => providerOf(state, o), [state])
  const close = (open) => !open && setDialog((d) => ({ ...d, kind: null }))

  let content
  if (tab === 'committee') {
    content = groups.length ? (
      groups.map((g) => <CommitteeCard key={g.c.id} g={g} providers={providers} user={user} canVote={vote} forbidden={forbidden} />)
    ) : (
      <TabEmpty tab="committee" />
    )
  } else if (tab === 'chosen') {
    content = groups.length ? groups.map((g) => <ChosenCard key={g.c.id} g={g} decision={decisionOf(state, g.c)} />) : <TabEmpty tab="chosen" />
  } else {
    content = (
      <>
        {groups.deciding.map((g) => (
          <DecidingCard
            key={g.c.id}
            g={g}
            providers={providers}
            can={{ send, choose }}
            forbidden={forbidden}
            onSend={(id) => setDialog({ kind: 'send', id })}
            onNoneSuit={(id) => setDialog({ kind: 'none', id })}
          />
        ))}
        {groups.soon.length > 0 && (
          <>
            <h2 className="type-label text-muted-foreground">{t('soonHeading')}</h2>
            {groups.soon.map((g) => (
              <SoonCard key={g.c.id} g={g} />
            ))}
          </>
        )}
      </>
    )
  }

  return (
    <>
      <div className="flex flex-col gap-4">{content}</div>
      {dialog.id && (
        <>
          <SendToCommitteeDialog
            caseId={dialog.id}
            open={dialog.kind === 'send'}
            onOpenChange={close}
            onDone={() => router.push('/offers?tab=committee')}
          />
          <NoneSuitDialog caseId={dialog.id} open={dialog.kind === 'none'} onOpenChange={close} onDone={() => setDialog({ kind: null, id: null })} />
        </>
      )}
    </>
  )
}

/* ---------------- page ---------------- */

const isWaitingEmpty = (state) => {
  const { deciding, soon } = pendingGroups(state, 'waiting')
  return deciding.length === 0 && soon.length === 0
}

function OffersEmpty() {
  return (
    <>
      <HideNavCounts only={['offers']} />
      <ModuleEmpty moduleKey="offers" />
    </>
  )
}

function DevState({ children }) {
  const state = useSearchParams().get('state')
  if (process.env.NODE_ENV === 'production' || !state) return children
  if (state === 'loading') return <OffersSkeleton />
  if (state === 'empty') return <OffersEmpty />
  if (state === 'error') return <ErrorWithIcon ns="offers" onRetry={() => window.location.reload()} />
  return children
}

export function OffersList() {
  const hydrated = useHydrated()
  const state = useStore()
  const tab = useActiveTab(TABS) ?? 'waiting'
  const stats = React.useMemo(() => pendingStats(state), [state])
  const waitingEmpty = React.useMemo(() => isWaitingEmpty(state), [state])

  let body
  if (!hydrated) body = <OffersSkeleton />
  else if (tab === 'waiting' && waitingEmpty) body = <OffersEmpty />
  else
    body = (
      <>
        <Stats stats={stats} />
        <TabBody state={state} tab={tab} />
      </>
    )

  return (
    <PageStack>
      <RouteTop />
      <DevState>{body}</DevState>
    </PageStack>
  )
}

/** Suspense fallback (useSearchParams): the page top + the Loading skeleton. */
export function OffersListFallback() {
  return (
    <PageStack>
      <RouteTop />
      <OffersSkeleton />
    </PageStack>
  )
}
