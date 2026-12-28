'use client'

// Team › Committee (C 2016:1883 · EN 2019:7451; map §3.3). Main 736 + Side 360 at ≥1024, one column below.
// Main: «قاعدة اللجنة» (the live charity.committee rule; Outline sm «عدّل القاعدة» → rule dialog, admin only) ·
// «آخر قرارات اللجنة» (computed from the cases: open vote with the live tally — «ممدد» after a 24 h extension —,
// approved (seeded or decided live, also after the case moved on), closed without a majority, declined; each row
// opens the case). Side: «الأعضاء» (roster order, «صوّتت على 9 حالات» = seed history + live votes; invited / paused
// members listed with their status badge, not as voters; Outline sm
// «أضف عضو» → Invite with the committee add-on ticked) + the privacy Info Alert.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { formatMoney } from '@/lib/money'
import { pick } from '@/lib/format'
import { useCan } from '@/lib/domain/session'
import { charityAdmin, committeeDecisions, committeeMembers, committeeRule, genderOf } from '@/lib/domain/team'
import { Icon } from '@/components/icons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { GroupCard } from '@/components/portal/compositions/shared/form-group'
import { InfoRows } from '@/components/portal/compositions/cases/case-card'
import { IconTile } from '@/components/portal/icon-tile'
import { MaybeBlocked, UserStatusBadge, useTeamText } from './shared'

const RLM = '‏'
const DECISION_TONE = { open: 'info', approved: 'success', noMajority: 'warning', declined: 'secondary', republished: 'secondary' }
const rowLink =
  'flex min-h-11 items-center gap-3 rounded-lg py-3 text-foreground no-underline outline-none transition-colors hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 -mx-2 px-2'

function RuleCard({ state, onEdit }) {
  const t = useTranslations('team.committee.rule')
  const tt = useTranslations('team')
  const x = useTeamText()
  const can = useCan('committeeRule').allowed
  const rule = committeeRule(state)
  const admin = charityAdmin(state)
  const amount = formatMoney(rule.threshold, x.locale, { decimals: false })
  const label = t('edit')
  return (
    <GroupCard
      title={t('title')}
      data-tour="committee-rule"
      action={
        <MaybeBlocked variant="outline" size="sm" reason={can ? null : tt('adminOnly')} label={label} onClick={onEdit} data-tour="committee-rule-edit">
          <Icon name="edit-2" size={16} aria-hidden="true" />
          {label}
        </MaybeBlocked>
      }
    >
      <InfoRows
        rows={[
          { key: 'goes', label: t('goes'), value: t('goesValue', { amount }) },
          { key: 'decision', label: t('decision'), value: t(rule.decision === 'unanimous' ? 'unanimous' : 'majority', { majority: rule.majority, members: rule.memberIds.length }) },
          { key: 'window', label: t('window'), value: t('windowValue', { hours: rule.hours }) },
          { key: 'incomplete', label: t('incomplete'), value: rule.onIncomplete === 'extend' ? t('incompleteExtend') : t('incompleteAdmin', { gender: genderOf(admin) }) },
        ]}
      />
    </GroupCard>
  )
}

function DecisionsCard({ state }) {
  const t = useTranslations('team.committee.decisions')
  const x = useTeamText()
  const list = React.useMemo(() => committeeDecisions(state), [state])
  return (
    <GroupCard title={t('title')} data-tour="committee-decisions">
      {list.length === 0 ? (
        <p className="type-body-sm text-muted-foreground">{t('empty')}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {list.map((d) => {
            const atCommittee = d.kind === 'open' || state.data.cases.some((c) => c.id === d.caseId && c.status === 'committee')
            const href = atCommittee ? `/cases/${encodeURIComponent(d.caseId)}/committee` : `/cases/${encodeURIComponent(d.caseId)}?tab=summary`
            const meta =
              d.kind === 'open'
                ? t(d.extended ? 'openExtended' : 'open', { date: x.date(d.closesAt, { year: false }), voted: d.voted, size: d.size })
                : t(d.kind, {
                    provider: pick(d.provider, x.locale),
                    amount: d.total != null ? formatMoney(d.total, x.locale, { decimals: false }) : '',
                    voted: d.voted,
                    size: d.size,
                    date: x.date(d.on, { year: false }),
                  })
            return (
              <li key={d.caseId}>
                <Link href={href} className={rowLink}>
                  <IconTile icon="security-user" />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="type-label text-foreground">
                      {x.locale === 'ar' ? RLM : null}
                      <bdi dir="ltr">{d.caseId}</bdi> · {pick(d.title, x.locale)}
                    </span>
                    <span className="type-body-sm text-muted-foreground">{meta}</span>
                  </span>
                  <Badge variant={DECISION_TONE[d.kind]} tone="soft" className="shrink-0">
                    {t(`badge.${d.kind}`)}
                  </Badge>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </GroupCard>
  )
}

function MembersCard({ state, onAdd }) {
  const t = useTranslations('team.committee.members')
  const tt = useTranslations('team')
  const x = useTeamText()
  const can = useCan('manageTeam').allowed
  const members = React.useMemo(() => committeeMembers(state), [state])
  const label = t('add')
  return (
    <GroupCard
      title={t('title')}
      data-tour="committee-roster"
      action={
        <MaybeBlocked variant="outline" size="sm" reason={can ? null : tt('adminOnly')} label={label} onClick={onAdd} data-tour="committee-add-member">
          <Icon name="add" size={16} aria-hidden="true" />
          {label}
        </MaybeBlocked>
      }
    >
      <ul className="flex flex-col divide-y divide-border">
        {members.map(({ user, votedCount, voter }) => {
          const gender = x.gender(user)
          // Invited / paused members stay listed with their status but don't vote.
          const voted = !voter ? t('notVoter', { gender }) : votedCount > 0 ? t('voted', { gender, count: votedCount }) : t('notYet', { gender })
          return (
            <li key={user.id}>
              <Link href={`/team/users/${encodeURIComponent(user.id)}`} className={cn(rowLink, 'py-2.5')}>
                <Avatar initials={pick(user.initials, x.locale)} aria-hidden="true" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate type-label-sm text-foreground">{x.name(user)}</span>
                  <span className="type-caption text-muted-foreground">
                    {pick(user.title, x.locale)} · {voted}
                  </span>
                </span>
                {voter ? null : <UserStatusBadge user={user} className="shrink-0" />}
              </Link>
            </li>
          )
        })}
      </ul>
    </GroupCard>
  )
}

export function CommitteeTab({ state, onEditRule, onAddMember }) {
  const t = useTranslations('team.committee.members')
  return (
    <div className="grid items-start gap-6 max-md:gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col gap-6 max-md:gap-4">
        <RuleCard state={state} onEdit={onEditRule} />
        <DecisionsCard state={state} />
      </div>
      <div className="flex min-w-0 flex-col gap-6 max-md:gap-4">
        <MembersCard state={state} onAdd={onAddMember} />
        <Alert variant="info" data-tour="committee-privacy">
          <AlertDescription>{t('privacy')}</AlertDescription>
        </Alert>
      </div>
    </div>
  )
}
