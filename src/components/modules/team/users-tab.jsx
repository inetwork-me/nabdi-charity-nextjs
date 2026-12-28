'use client'

// Team › Users (C 2016:139 / 768 2016:2323 · EN 2019:5116 / 2019:8132; map §3.1). Filter bar (search name / email ·
// Role · Status · Clear; 768: search + filter button) → 4 stats (computed: users active · paused, pending invites,
// committee + its rule, two-step) → table ≥1024 (User · Role · Last sign-in · Status · ⋯) / cards below. Rows stay in
// seed order; every row / card opens the user page. Filters with no rows → «ما لقينا أحد بهالاسم».
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { pick } from '@/lib/format'
import { useCurrentUser, useCan } from '@/lib/domain/session'
import { ROLE_FILTERS, USER_STATUSES, pauseRefusal, teamRows, teamStats, userStatus } from '@/lib/domain/team'
import { CHARITY_ROLES } from '@/components/portal/compositions/records/charity-permissions'
import { Icon } from '@/components/icons'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Empty } from '@/components/ui/empty'
import { Separator } from '@/components/ui/separator'
import { FilterBar } from '@/components/nabdi/filter-bar'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { StatCard } from '@/components/nabdi/stat-card'
import { DataTable } from '@/components/nabdi/data-table'
import { CaseCard } from '@/components/portal/compositions/cases'
import { UserCell, UserStatusBadge, Ltr, useTeamText } from './shared'
import { UserRowMenu } from './row-menu'

const ALL = 'all'
const EMPTY = { q: '', role: ALL, status: ALL }
const ROLE_LABEL = Object.fromEntries(CHARITY_ROLES.map((r) => [r.key, r.label]))

function Stats({ state }) {
  const t = useTranslations('team.stats')
  const x = useTeamText()
  const s = React.useMemo(() => teamStats(state), [state])
  const latest = s.invites.latest
  const missing = s.users.active - state.data.users.filter((u) => userStatus(u) === 'active' && u.twoStep).length
  return (
    <section aria-label={t('label')} data-tour="team-stats" className="grid grid-cols-2 gap-4 max-sm:grid-cols-1 lg:grid-cols-4 lg:gap-6">
      <StatCard label={t('users')} icon="profile-2-user" value={s.users.total} caption={t('usersCaption', { active: s.users.active, paused: s.users.paused })} />
      <StatCard
        label={t('invites')}
        icon="user-add"
        value={s.invites.count}
        caption={latest ? t('invitesCaption', { name: x.name(latest), date: x.date(latest.remindedAt ?? latest.invitedOn, { year: false }) }) : t('invitesNone')}
      />
      <StatCard
        label={t('committee')}
        icon="security-user"
        value={s.committee.count}
        caption={t(s.committee.decision === 'unanimous' ? 'committeeUnanimous' : 'committeeMajority', { majority: s.committee.majority, members: s.committee.count })}
      />
      <StatCard
        label={t('twoStep')}
        icon="shield-tick"
        value={t('twoStepValue', { on: s.twoStep.on, total: s.twoStep.total })}
        caption={missing > 0 ? t('twoStepMissing', { count: missing }) : t('twoStepAll')}
      />
    </section>
  )
}

function Line({ label, children }) {
  return (
    <div className="flex items-center gap-2">
      <span className="min-w-0 flex-1 truncate type-caption text-muted-foreground">{label}</span>
      <span className="min-w-0 shrink text-end type-label-sm text-foreground">{children}</span>
    </div>
  )
}

/** 768 user card (map §3.1): avatar + name + email · status; separator; Role and Last sign-in lines. */
function Cards({ rows, renderMenu }) {
  const t = useTranslations('team')
  const x = useTeamText()
  return (
    <ul className="flex flex-col gap-3 lg:hidden" aria-label={t('columns.caption')}>
      {rows.map((r) => (
        <li key={r.id} data-row={r.id}>
          <CaseCard className="relative gap-3 p-4 hover:bg-muted/50 md:p-4">
            <div className="flex items-center gap-3">
              <Avatar initials={pick(r.user.initials, x.locale)} aria-hidden="true" />
              <div className="flex min-w-0 flex-1 flex-col">
                <Link
                  href={r.href}
                  className="truncate type-label text-foreground no-underline outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
                >
                  {r.name}
                </Link>
                <span className="truncate type-caption text-muted-foreground">
                  <Ltr>{r.user.email}</Ltr>
                </span>
              </div>
              <UserStatusBadge user={r.user} className="shrink-0" />
              <div className="relative z-10 -me-2 shrink-0">{renderMenu(r)}</div>
            </div>
            <Separator />
            <div className="flex flex-col gap-2">
              <Line label={t('columns.role')}>{x.roleCell(r.user)}</Line>
              <Line label={t('columns.lastSignIn')}>{x.lastSignIn(r.user)}</Line>
            </div>
          </CaseCard>
        </li>
      ))}
    </ul>
  )
}

/** on = { role, pause, cancel }(id) dialogs; quick = { restore, resend }. */
export function UsersTab({ state, on, quick }) {
  const t = useTranslations('team')
  const tf = useTranslations('team.filters')
  const x = useTeamText()
  const me = useCurrentUser()
  const can = useCan('manageTeam').allowed
  const [filters, setFilters] = React.useState(EMPTY)
  const rows = React.useMemo(
    () =>
      teamRows(state, { q: filters.q, role: filters.role === ALL ? '' : filters.role, status: filters.status === ALL ? '' : filters.status }).map((u) => ({
        id: u.id,
        user: u,
        name: x.name(u),
        href: `/team/users/${encodeURIComponent(u.id)}`,
      })),
    [state, filters, x],
  )
  const filtered = Boolean(filters.q.trim()) || filters.role !== ALL || filters.status !== ALL
  const reset = () => setFilters(EMPTY)
  const menu = (r) => <UserRowMenu row={r} can={can} selfId={me?.id} pauseBlock={pauseRefusal(state, r.id, me?.id)} on={{ ...on, ...quick }} />

  const columns = React.useMemo(
    () => [
      { key: 'user', header: t('columns.user'), mobile: 'title', cell: (r) => <UserCell user={r.user} /> },
      { key: 'role', header: t('columns.role'), width: 200, className: 'type-body-sm', cell: (r) => x.roleCell(r.user) },
      { key: 'last', header: t('columns.lastSignIn'), width: 170, className: 'type-body-sm', cell: (r) => x.lastSignIn(r.user) },
      { key: 'status', header: t('columns.status'), width: 130, mobile: 'status', cell: (r) => <UserStatusBadge user={r.user} /> },
    ],
    [t, x],
  )

  return (
    <>
      <FilterBar
        breakpoint="lg"
        compactChipsOnly
        search={{ value: filters.q, onChange: (e) => setFilters((f) => ({ ...f, q: e.target.value })), placeholder: tf('search'), shortcut: 'hint' }}
        controls={[
          <ResponsiveSelect
            key="role"
            value={filters.role}
            onValueChange={(v) => setFilters((f) => ({ ...f, role: v }))}
            options={[{ value: ALL, label: tf('allRoles') }, ...ROLE_FILTERS.map((k) => ({ value: k, label: pick(ROLE_LABEL[k], x.locale) }))]}
            aria-label={tf('role')}
            data-tour="team-filter-role"
            title={tf('role')}
            className="w-full"
          />,
          <ResponsiveSelect
            key="status"
            value={filters.status}
            onValueChange={(v) => setFilters((f) => ({ ...f, status: v }))}
            options={[{ value: ALL, label: tf('allStatuses') }, ...USER_STATUSES.map((k) => ({ value: k, label: t(`status.${k}`) }))]}
            aria-label={tf('status')}
            data-tour="team-filter-status"
            title={tf('status')}
            className="w-full"
          />,
        ]}
        slotClassNames={['w-[180px]', 'w-[160px]']}
        onReset={reset}
        resetDisabled={!filtered}
        labels={{ reset: tf('reset') }}
        activeCount={(filters.role !== ALL ? 1 : 0) + (filters.status !== ALL ? 1 : 0)}
        results={rows.length ? t('count', { count: rows.length }) : tf('noResults')}
      />
      <Stats state={state} />
      {rows.length === 0 && filtered ? (
        <CaseCard className="items-center p-0 md:p-0">
          <Empty
            icon="search-status"
            title={t('noResults.title')}
            description={t('noResults.body')}
            action={
              <Button variant="outline" onClick={reset}>
                <Icon name="refresh" size={16} />
                {tf('reset')}
              </Button>
            }
          />
        </CaseCard>
      ) : (
        <>
          <DataTable
            className="max-lg:hidden"
            columns={columns}
            rows={rows}
            rowHref={(r) => r.href}
            rowLabel={(r) => r.name}
            rowActions={menu}
            actionsHeader={t('columns.actions')}
            caption={t('columns.caption')}
            cellClassName="h-15"
          />
          <Cards rows={rows} renderMenu={menu} />
        </>
      )}
    </>
  )
}
