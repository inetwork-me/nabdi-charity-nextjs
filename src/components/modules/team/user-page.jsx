'use client'

// User detail `/team/users/[id]` (C 2016:3120 · EN 2019:9027; map §3.4). The id comes from the pathname (an invited user
// made in the browser reaches the page through the `_` placeholder); an unknown id shows the in-shell Not found view.
// Page top (routes.js, manageTeam): Outline «أوقف الحساب» + Primary «غيّر الدور». Not drawn, filled here: a paused
// user → Outline «رجّع الحساب»; an invited user → Outline «ألغِ الدعوة» + Primary «أعد إرسال الدعوة»; yourself →
// Pause stays disabled with the reason. Others (not admin) see both disabled with the role tooltip.
// Body: profile head (avatar, name, «انضمت 3 محرم 1447 · email», gendered status + role badges) → a state Alert
// (self / paused / invited) → Main 736 (Account card · «وش تقدر تسوي» from the permission matrix, gendered) + Side 360
// («آخر نشاط»: records + seeded history + the store log, newest first). One column below lg.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { formatMoney } from '@/lib/money'
import { pick } from '@/lib/format'
import { crumbLabels as labelsFor } from '@/lib/domain/labels'
import { useCurrentUser } from '@/lib/domain/session'
import { abilitiesFor, committeeRule, findUser, mainRole, pauseRefusal, userActivity, userStatus } from '@/lib/domain/team'
import { findBeneficiary } from '@/lib/domain/records'
import { maskMobile } from '@/components/portal/compositions/records'
import { CHARITY_ROLES } from '@/components/portal/compositions/records/charity-permissions'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardTitle } from '@/components/ui/card'
import { InfoRows } from '@/components/portal/compositions/cases/case-card'
import { CaseCard } from '@/components/portal/compositions/cases/case-card'
import { TimelineCard } from '@/components/portal/compositions/money/timeline'
import { IconTile } from '@/components/portal/icon-tile'
import { PageStack } from '@/components/portal/pages/module-page'
import { RouteTop } from '@/components/portal/pages/route-top'
import { matchRoute } from '@/components/portal/pages/routes'
import { StateSkeleton } from '@/components/portal/pages/states'
import { NotFoundView } from '@/components/portal/pages/not-found-view'
import { LTR, Ltr, UserStatusBadge, useTeamText } from './shared'
import { TeamDialogs, useQuickTeamActions } from './dialogs'

const ROLE_LABEL = Object.fromEntries(CHARITY_ROLES.map((r) => [r.key, r.label]))
const CARD = 'gap-4 md:px-6 md:py-5'

function Head({ user }) {
  const t = useTranslations('team.user')
  const x = useTeamText()
  const gender = x.gender(user)
  const invited = userStatus(user) === 'invited'
  const when = invited ? t('invitedOn', { date: x.date(user.invitedOn) }) : user.joinedOn ? t('joined', { gender, date: x.date(user.joinedOn) }) : null
  return (
    <CaseCard className="gap-3 md:flex-row md:items-center" data-tour="user-head">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar initials={pick(user.initials, x.locale)} aria-hidden="true" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="type-h4 text-foreground">{x.name(user)}</h2>
          <p className="type-body-sm text-muted-foreground">
            {when ? <>{when} · </> : null}
            <Ltr>{user.email}</Ltr>
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        <UserStatusBadge user={user} gendered />
        <Badge variant="primary" tone="soft">
          {pick(user.title, x.locale)}
        </Badge>
        {user.role && user.committee ? (
          <Badge variant="primary" tone="soft">
            {pick(ROLE_LABEL.committee, x.locale)}
          </Badge>
        ) : null}
      </div>
    </CaseCard>
  )
}

function AccountCard({ user }) {
  const t = useTranslations('team.user.account')
  const x = useTeamText()
  const mobile = user.mobile ? maskMobile(user.mobile) : user.mobileMasked ? `‪${user.mobileMasked}‬` : '—'
  const signIn = x.lastSignIn(user)
  const city = pick(user.lastSignInCity, x.locale)
  return (
    <Card className={CARD} data-tour="user-account">
      <CardTitle as="h2">{t('title')}</CardTitle>
      <InfoRows
        rows={[
          { key: 'email', label: t('email'), value: <Ltr>{user.email}</Ltr> },
          { key: 'mobile', label: t('mobile'), value: <bdi>{mobile}</bdi> },
          { key: 'last', label: t('lastSignIn'), value: user.lastSignIn && city ? `${signIn} · ${city}` : signIn },
          { key: 'twoStep', label: t('twoStep'), value: user.twoStep ? t('twoStepOn', { via: t(`via.${user.twoStepVia ?? 'sms'}`) }) : t('twoStepOff') },
          { key: 'role', label: t('role'), value: user.role && user.committee ? x.roleCell(user) : pick(user.title, x.locale) },
        ]}
      />
    </Card>
  )
}

function CanCard({ user, state }) {
  const t = useTranslations('team')
  const x = useTeamText()
  const gender = x.gender(user)
  const items = abilitiesFor(user)
  const amount = formatMoney(committeeRule(state).threshold, x.locale, { decimals: false })
  const paused = userStatus(user) === 'paused'
  return (
    <Card className={CARD} data-tour="user-can">
      <CardTitle as="h2">{t('user.can.title', { gender })}</CardTitle>
      {paused ? <p className="type-body-sm text-muted-foreground">{t('user.can.paused', { gender })}</p> : null}
      <ul className="flex flex-col divide-y divide-border">
        {items.map((it) => (
          <li key={it.key} className="flex min-h-11 items-center gap-3 py-3">
            <IconTile icon={it.icon} tone={paused ? 'secondary' : 'primary'} />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="type-label text-foreground">{t(`abilities.${it.key}.title`, { gender })}</span>
              <span className="type-body-sm text-muted-foreground">{t(`abilities.${it.key}.sub`, { gender, amount })}</span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function ActivityCard({ user, state }) {
  const t = useTranslations('team')
  const x = useTeamText()
  const gender = x.gender(user)
  const list = React.useMemo(() => userActivity(state, user.id), [state, user.id])
  const steps = list.map((e) => {
    const ben = e.beneficiaryId ? findBeneficiary(state, e.beneficiaryId) : null
    const other = e.userId ? findUser(state, e.userId) : null
    // An event about a removed user (a cancelled invite) names them as logged, never whoever holds the record now.
    const logged = e.name ? pick(e.name, x.locale) : null
    const name = ben ? x.name(ben) : logged && (!other || e.type === 'inviteCancelled') ? logged : other ? x.name(other) : (logged ?? '')
    return { key: e.key, state: 'done', title: t(`activity.${e.type}`, { gender, id: e.caseId ? LTR(e.caseId) : '', name }), desc: x.when(e) }
  })
  if (!steps.length)
    return (
      <Card className={CARD} data-tour="user-activity">
        <CardTitle as="h3">{t('user.activity.title')}</CardTitle>
        <p className="type-body-sm text-muted-foreground">{userStatus(user) === 'invited' ? t('never', { gender }) : t('user.activity.empty', { gender })}</p>
      </Card>
    )
  return <TimelineCard title={t('user.activity.title')} steps={steps} data-tour="user-activity" />
}

function StateAlert({ user, self }) {
  const t = useTranslations('team.user')
  const x = useTeamText()
  const gender = x.gender(user)
  const st = userStatus(user)
  if (st === 'paused') return <Alert variant="warning"><AlertDescription>{t('pausedAlert', { gender, date: x.date(user.pausedOn ?? user.lastSignIn) })}</AlertDescription></Alert>
  if (st === 'invited') return <Alert variant="info"><AlertDescription>{t('invitedAlert', { gender, date: x.date(user.remindedAt ?? user.invitedOn, { year: false }) })}</AlertDescription></Alert>
  if (self) return <Alert variant="info"><AlertDescription>{t('self')}</AlertDescription></Alert>
  return null
}

export function UserPage() {
  const pathname = usePathname()
  const t = useTranslations()
  const tt = useTranslations('team')
  const locale = useLocale()
  const router = useRouter()
  const hydrated = useHydrated()
  const state = useStore()
  const me = useCurrentUser()
  const quick = useQuickTeamActions()
  const [dialog, setDialog] = React.useState(null)
  // A cancelled invite removes the user: keep the Loading view while we go back to the list (no Not found flash).
  const [leaving, setLeaving] = React.useState(false)
  const m = matchRoute(pathname)
  const id = m?.params.id
  const user = id ? findUser(state, id) : null
  const labels = m ? labelsFor(state, m.route.path, m.params, locale, t) : {}

  if (!m) return <NotFoundView />
  if (!user) {
    if (!hydrated || leaving) return <StateSkeleton kind="payment" />
    return <NotFoundView />
  }

  const st = userStatus(user)
  const self = me?.id === user.id
  const pauseBlock = st === 'active' ? pauseRefusal(state, user.id, me?.id) : null
  const open = (kind) => setDialog({ kind, id: user.id })
  let actionOverrides
  if (st === 'invited')
    actionOverrides = {
      secondary: { label: tt('actions.cancelInvite'), icon: 'close-circle', onClick: () => open('cancelInvite') },
      primary: { label: tt('actions.resendInvite'), icon: 'send-2', onClick: () => quick.resend(user.id) },
    }
  else
    actionOverrides = {
      secondary:
        st === 'paused'
          ? { label: tt('actions.restore'), icon: 'refresh', onClick: () => quick.restore(user.id) }
          : ['self', 'lastAdmin', 'committeeTooSmall'].includes(pauseBlock)
            ? { disabled: true, disabledReason: tt(`refusal.${pauseBlock}`) }
            : { onClick: () => open('pause') },
      primary: { onClick: () => open('role') },
    }

  return (
    <PageStack>
      <RouteTop crumbLabels={labels} actionOverrides={actionOverrides} />
      <Head user={user} />
      <StateAlert user={user} self={self} />
      <div className="grid items-start gap-6 max-md:gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6 max-md:gap-4">
          <AccountCard user={user} />
          {mainRole(user) ? <CanCard user={user} state={state} /> : null}
        </div>
        <div className="flex min-w-0 flex-col gap-6 max-md:gap-4">
          <ActivityCard user={user} state={state} />
        </div>
      </div>
      <TeamDialogs dialog={dialog} onClose={() => setDialog(null)} onDone={(kind) => {
          if (kind !== 'cancelInvite') return
          setLeaving(true)
          router.push('/team')
        }}
      />
    </PageStack>
  )
}
