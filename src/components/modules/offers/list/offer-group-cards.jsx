'use client'

// Pending offers tab content (WAVE4_OFFERS_MAP §3.1): one OfferGroupCard per case.
//   Waiting: deciding cases (3 facts + mini rows + Compare · Send to committee · None suit us), then «تنفتح قريب» and
//            receiving cases with sealed offers (Opens · Time left · Budget, «شوف الحالة»; never provider or price).
//   With committee: Votes · Voting ends · Offers range, mini rows provider · votes · price, «صوّتي الحين».
//   Chosen: Provider · Offer (+ committee tally) · Chosen on, «تابع التنفيذ».
// Buttons: English reading order [outline…, primary] → primaryRightmost (AR primary rightmost, EN primary last).
// Role-only actions stay visible, disabled with the «ما عندك صلاحية» tooltip (GuardedButton, Wave 3 pattern).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Icon } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { OfferGroupCard, CardAction } from '@/components/portal/compositions/cases/offer-group-card'
import { GuardedButton } from '@/components/modules/cases/publish/form-bits'
import { formatHijri } from '@/lib/dates'
import { formatMoney } from '@/lib/money'
import { pick } from '@/lib/format'
import { primaryRightmost } from '@/lib/reading-order'

const RLM = '‏'
const dateOf = (iso, locale, opts) => (iso ? formatHijri(iso.slice(0, 10), locale, opts) : null)

/** «‏CH-0321 · طب العيون · الرياض · هيلة العتيبي» (Caption muted, id LTR isolate, RLM in Arabic). */
function Meta({ id, parts }) {
  const locale = useLocale()
  return (
    <span className="block truncate type-caption text-muted-foreground">
      {locale === 'ar' ? RLM : null}
      <bdi dir="ltr">{id}</bdi>
      {parts.filter(Boolean).map((p, i) => (
        <span key={i}> · {p}</span>
      ))}
    </span>
  )
}

function GroupMeta({ g, city = true }) {
  const t = useTranslations('cases')
  const locale = useLocale()
  return (
    <Meta
      id={g.c.id}
      parts={[g.c.specialty ? t(`specialties.${g.c.specialty}`) : '', city && g.c.city ? t(`cities.${g.c.city}`) : '', pick(g.beneficiary?.name, locale)]}
    />
  )
}

function Money({ value }) {
  const locale = useLocale()
  return <bdi className="whitespace-nowrap tabular-nums">{formatMoney(value, locale, { decimals: 'auto' })}</bdi>
}

/** «من 7,950 إلى 9,350 ر.س» / "SAR 7,950 to 9,350"; one price when they're equal. */
function Range({ prices }) {
  const t = useTranslations('offers.list')
  const locale = useLocale()
  if (!prices) return null
  if (prices.min === prices.max) return <Money value={prices.min} />
  const n = (v) => formatMoney(v, locale, { decimals: 'auto', currency: false })
  return <bdi className="tabular-nums">{t('range', { low: n(prices.min), high: n(prices.max) })}</bdi>
}

/** Disabled-with-tooltip when `reason` is set; otherwise a Link button (href) or a plain button (onClick). */
function Action({ href, onClick, reason, label, icon, variant = 'outline', tour }) {
  const body = (
    <>
      {icon && <Icon name={icon} size={16} />}
      {label}
    </>
  )
  let el
  if (reason) {
    el = (
      <GuardedButton variant={variant} size="sm" reason={reason} label={label} data-tour={tour}>
        {body}
      </GuardedButton>
    )
  } else if (href) {
    el = (
      <Button asChild variant={variant} size="sm">
        <Link href={href} data-tour={tour}>{body}</Link>
      </Button>
    )
  } else {
    el = (
      <Button variant={variant} size="sm" onClick={onClick} data-tour={tour}>
        {body}
      </Button>
    )
  }
  return <CardAction>{el}</CardAction>
}

function Actions({ children }) {
  const locale = useLocale()
  return primaryRightmost(children, locale)
}

/* ---------------- Waiting ---------------- */

/** g = pendingGroups(state,'waiting').deciding[i]. can = { send, choose } abilities; forbidden = tooltip. */
export function DecidingCard({ g, providers, can, forbidden, onSend, onNoneSuit }) {
  const t = useTranslations('offers')
  const locale = useLocale()
  const id = encodeURIComponent(g.c.id)
  return (
    <OfferGroupCard
      title={pick(g.c.title, locale)}
      meta={<GroupMeta g={g} />}
      href={`/cases/${id}?tab=offers`}
      data-row={g.c.id}
      badge={
        <Badge variant="offer" tone="soft">
          {t('offersCount', { n: g.offers.length })}
        </Badge>
      }
      facts={[
        { key: 'prices', label: t('list.facts.prices'), value: <Range prices={g.prices} /> },
        { key: 'earliest', label: t('list.facts.earliest'), value: dateOf(g.earliest, locale) ?? '—' },
        { key: 'opened', label: t('list.facts.opened'), value: dateOf(g.c.offersOpenedOn, locale) ?? '—' },
      ]}
      rowsLabel={t('list.rowsLabel', { id: g.c.id })}
      rows={g.offers.map((o) => ({
        key: o.id,
        name: pick(providers(o)?.name, locale),
        middle: dateOf(o.earliest, locale),
        price: <Money value={o.total} />,
      }))}
      actions={
        <Actions>
          <Action label={t('actions.noneSuit')} reason={can.choose ? null : forbidden} onClick={() => onNoneSuit(g.c.id)} tour="offers-none-suit" />
          <Action icon="profile-2-user" label={t('actions.sendToCommittee')} reason={can.send ? null : forbidden} onClick={() => onSend(g.c.id)} />
          <Action variant="default" icon="arrow-swap-horizontal" label={t('actions.compare')} href={`/cases/${id}/compare`} tour="offers-compare" />
        </Actions>
      }
    />
  )
}

/** g = pendingGroups(state,'waiting').soon[i]: sealed → never provider or price. */
export function SoonCard({ g }) {
  const t = useTranslations('offers')
  const locale = useLocale()
  const href = `/cases/${encodeURIComponent(g.c.id)}?tab=offers`
  return (
    <OfferGroupCard
      title={pick(g.c.title, locale)}
      meta={<GroupMeta g={g} />}
      href={href}
      data-row={g.c.id}
      badge={
        <Badge variant="offer" tone="soft">
          {t('sealedCount', { n: g.sealed })}
        </Badge>
      }
      facts={[
        { key: 'opens', label: t('list.facts.opens'), value: dateOf(g.c.deadline, locale) ?? '—' },
        { key: 'left', label: t('list.facts.timeLeft'), value: t('list.days', { n: g.daysLeft }) },
        { key: 'budget', label: t('list.facts.budget'), value: g.c.budget ? <Money value={g.c.budget} /> : '—' },
      ]}
      actions={<Action label={t('list.actions.viewCase')} href={href} tour="offers-view-case" />}
    />
  )
}

/* ---------------- With committee ---------------- */

/** g = pendingGroups(state,'committee')[i]. user = signed-in user; canVote = `vote` ability. */
export function CommitteeCard({ g, providers, user, canVote, forbidden }) {
  const t = useTranslations('offers')
  const tc = useTranslations('portal.cases.offer')
  const locale = useLocale()
  const { view } = g
  const href = `/cases/${encodeURIComponent(g.c.id)}/committee`
  const me = view.members.find((m) => m.user?.id === user?.id)
  const open = view.outcome?.status === 'open'
  const myTurn = Boolean(me) && !me.vote && open
  const votes = t(myTurn ? 'list.votesLeft' : 'list.votesCount', { voted: view.voted, total: view.size })
  const voteLabel = t('list.actions.voteNow', { gender: user?.gender === 'f' ? 'f' : 'm' })
  let action
  // Voting over (approved / no majority): everyone just opens the committee page, whatever their role.
  if (!open) action = <Action label={t('list.actions.viewVoting')} href={href} />
  else if (!canVote) action = <Action variant="default" icon="tick-square" label={voteLabel} reason={forbidden} />
  else if (myTurn) action = <Action variant="default" icon="tick-square" label={voteLabel} href={href} />
  else action = <Action label={t('list.actions.viewVoting')} href={href} />
  return (
    <OfferGroupCard
      title={pick(g.c.title, locale)}
      meta={<GroupMeta g={g} />}
      href={href}
      data-row={g.c.id}
      badge={
        <Badge variant="primary" tone="soft">
          {t('list.badges.committee')}
        </Badge>
      }
      facts={[
        { key: 'votes', label: t('list.facts.votes'), value: <bdi>{votes}</bdi> },
        { key: 'ends', label: t('list.facts.votingEnds'), value: dateOf(view.closesAt, locale) ?? '—' },
        { key: 'offers', label: t('list.facts.offers'), value: <Range prices={g.prices} /> },
      ]}
      rowsLabel={t('list.rowsLabel', { id: g.c.id })}
      rows={g.offers.map((o) => {
        const n = view.tally[o.id] ?? 0
        return { key: o.id, name: pick(providers(o)?.name, locale), middle: tc('votes', { n, count: n }), price: <Money value={o.total} /> }
      })}
      actions={action}
    />
  )
}

/* ---------------- Chosen ---------------- */

/** g = pendingGroups(state,'chosen')[i]; decision = { votes, of } | null (committee tally). */
export function ChosenCard({ g, decision }) {
  const t = useTranslations('offers')
  const locale = useLocale()
  const href = `/cases/${encodeURIComponent(g.c.id)}?tab=payment`
  const amount = formatMoney(g.c.total ?? 0, locale, { decimals: 'auto' })
  const offer = g.c.viaCommittee && decision ? t('list.offerViaCommittee', { amount, votes: decision.votes, of: decision.of }) : amount
  return (
    <OfferGroupCard
      title={pick(g.c.title, locale)}
      meta={<GroupMeta g={g} city={false} />}
      href={href}
      data-row={g.c.id}
      badge={
        <Badge variant="success" tone="soft">
          {t('list.badges.chosen')}
        </Badge>
      }
      facts={[
        { key: 'provider', label: t('list.facts.provider'), value: pick(g.provider?.name, locale) || '—' },
        { key: 'offer', label: t('list.facts.offer'), value: <bdi className="tabular-nums">{offer}</bdi> },
        { key: 'on', label: t('list.facts.chosenOn'), value: dateOf(g.c.chosenOn, locale) ?? '—' },
      ]}
      actions={<Action label={t('list.actions.follow')} href={href} tour="offers-follow" />}
    />
  )
}
