'use client'

// Committee `/cases/[id]/committee` (vote B 2016:4359 / 768 2016:5238 · closed 2016:4798; EN 2019:12049 / 13428 / 12738;
// WAVE4_OFFERS_MAP §3.5). Status banner (open · closed approved · no majority) above two columns: main = case strip +
// committee offer cards (2 per row from xl, 1 below; vote-count badge, no buttons) + Nabdi summary (price · date ·
// stay); side 360 = committee votes (committeeView order, «(أنتِ)» for the signed-in user). At <1024 the side column
// moves under the main one.
// Page top: open → primary «صوّتي/صوّت» (gendered by the signed-in user) → Vote dialog; disabled with a reason when
// you've voted already or aren't on this case's committee. Closed (approved) → primary «اختر عرض {provider}» → Choose
// dialog for the approved offer → /offers?tab=chosen. No majority → no page primary; the admin chooses on any card.
// A case never sent to the committee (or reopened since) → Not found; a case that moved on after the committee shows
// the closed state read-only.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { findCase } from '@/lib/domain/records'
import { crumbLabels as labelsFor } from '@/lib/domain/labels'
import { caseOffers, committeeView, providerOf } from '@/lib/domain/offers'
import { can } from '@/lib/domain/roles'
import { currentUser } from '@/lib/domain/session'
import { formatHijri } from '@/lib/dates'
import { pick } from '@/lib/format'
import { PageStack } from '@/components/portal/pages/module-page'
import { RouteTop } from '@/components/portal/pages/route-top'
import { OFFER_ACTIONS, matchRoute } from '@/components/portal/pages/routes'
import { StateSkeleton } from '@/components/portal/pages/states'
import { NotFoundView } from '@/components/portal/pages/not-found-view'
import { CaseStrip } from '@/components/portal/compositions/cases/case-strip'
import { CommitteeStatusBanner } from '@/components/portal/compositions/cases/countdown-banner'
import { VotesCard } from '@/components/portal/compositions/cases/committee-votes'
import { NabdiSummary } from '@/components/portal/compositions/cases/nabdi-summary'
import { OfferCard } from '@/components/portal/compositions/cases/offer-card'
import { useSummaryPoints } from '../shared/summary-points'
import { ChooseOfferDialog, VoteDialog } from '../dialogs/offer-dialogs'

const SHOWN = ['open', 'chosen', 'notChosen'] // a case that moved on keeps its committee offers on view
const day = (iso, locale, year = true) => (iso ? formatHijri(String(iso).slice(0, 10), locale, { year }) : '')

function buildModel(state, c) {
  if (!c?.committee) return null
  const view = committeeView(state, c)
  const me = currentUser(state)
  const votes = state.data.votes.filter((v) => v.caseId === c.id)
  const offers = caseOffers(state, c.id)
    .filter((o) => SHOWN.includes(o.status))
    .map((o) => ({ o, p: providerOf(state, o), votes: votes.filter((v) => v.offerId === o.id).length }))
  const memberIds = view.members.map((m) => m.user?.id)
  const mine = votes.find((v) => v.userId === me?.id) ?? null
  return {
    view,
    me,
    offers,
    active: c.status === 'committee',
    isMember: Boolean(me && memberIds.includes(me.id)),
    mine,
    approved: view.outcome.status === 'approved' ? offers.find((x) => x.o.id === view.outcome.offerId) ?? null : null,
  }
}

function SummaryCard({ caseId }) {
  const points = useSummaryPoints(caseId, { include: ['price', 'date', 'stay'] })
  if (!points.length) return null
  return <NabdiSummary points={points} data-tour="nabdi-summary" />
}

export function CommitteePage() {
  const pathname = usePathname()
  const router = useRouter()
  const t = useTranslations()
  const to = useTranslations('offers')
  const tc = useTranslations('cases')
  const locale = useLocale()
  const hydrated = useHydrated()
  const m = matchRoute(pathname)
  const state = useStore()
  const c = m?.params.id ? findCase(state, m.params.id) : null
  const model = buildModel(state, c)
  const [dialog, setDialog] = React.useState(null) // 'vote' | 'choose'
  const [chooseId, setChooseId] = React.useState(null) // kept after closing, so the closing dialog keeps its offer

  if (!m) return <NotFoundView />
  if (!c || !model) {
    if (!hydrated) return <StateSkeleton kind="cards" />
    return <NotFoundView />
  }

  const { view, me, offers, active, isMember, mine, approved } = model
  const status = view.outcome.status // open | approved | noMajority
  const gender = me?.gender === 'm' ? 'm' : 'f'
  const name = (p, short = false) => pick(short ? (p?.short ?? p?.name) : p?.name, locale)
  const canChoose = can(me, 'chooseProvider')
  const labels = labelsFor(state, m.route.path, m.params, locale, t)

  const openChoose = (offerId) => {
    setChooseId(offerId)
    setDialog('choose')
  }

  /* ---- page top ---- */
  let actionSpecs
  let actionOverrides
  if (!active) actionOverrides = { primary: { hidden: true } }
  else if (status === 'open') {
    const reason = !isMember ? to('committee.notMemberReason', { gender }) : mine ? to('committee.votedReason') : null
    actionOverrides = {
      primary: reason
        ? { label: to('committee.voteAction', { gender }), disabled: true, disabledReason: reason }
        : { label: to('committee.voteAction', { gender }), onClick: () => setDialog('vote') },
    }
  } else if (status === 'approved' && approved) {
    actionSpecs = { primary: OFFER_ACTIONS.choose }
    actionOverrides = { primary: { label: to('committee.chooseAction', { provider: name(approved.p, true) }), onClick: () => openChoose(approved.o.id) } }
  } else actionOverrides = { primary: { hidden: true } }

  /* ---- banner ---- */
  const left = view.size - view.voted
  const banner =
    status === 'approved' ? (
      <CommitteeStatusBanner data-tour="committee-banner" as="h2" state="closed" total={view.size} provider={name(approved?.p)} votes={approved?.votes ?? 0} />
    ) : status === 'noMajority' ? (
      <CommitteeStatusBanner
        data-tour="committee-banner"
        as="h2"
        state="noMajority"
        title={to('committee.noMajority.title')}
        text={to('committee.noMajority.text', { voted: view.voted, total: view.size, majority: view.majority })}
        chipLabel={to('committee.noMajority.chip')}
      />
    ) : (
      <CommitteeStatusBanner
        data-tour="committee-banner"
        as="h2"
        state="open"
        until={day(view.closesAt, locale)}
        voted={view.voted}
        total={view.size}
        majority={view.majority}
        // «وباقي صوتك» only when the signed-in member's vote is the one left.
        youVoted={!(isMember && !mine && left === 1)}
      />
    )

  /* ---- case strip ---- */
  const count = to('offersCount', { n: offers.length })
  const meta = [c.id, c.specialty && tc(`specialties.${c.specialty}`), c.city && tc(`cities.${c.city}`), count].filter(Boolean).join(' · ')

  /* ---- votes card ---- */
  const members = view.members
    .filter((x) => x.user)
    .map(({ user, vote }) => {
      const you = user.id === me?.id
      const g = user.gender === 'm' ? 'm' : 'f'
      const voted = vote ? (vote.offerId ? name(offers.find((x) => x.o.id === vote.offerId)?.p, true) : to('dialogs.vote.none')) : null
      return {
        id: user.id,
        name: you ? to('committee.you', { name: pick(user.name, locale), gender: g }) : pick(user.name, locale),
        role: pick(user.committeeTitle ?? user.title, locale),
        initials: pick(user.initials, locale),
        vote: voted,
        gender: g === 'm' ? 'male' : 'female',
        comment: vote?.comment ? pick(vote.comment, locale) : null,
      }
    })
  const sender = view.sentBy
  const sentBy = sender ? to('committee.sentBy', { name: pick(sender.name, locale), gender: sender.gender === 'm' ? 'm' : 'f', date: day(view.sentAt, locale) }) : undefined

  const close = (open) => !open && setDialog(null)
  const chooseOnCards = active && status === 'noMajority' && canChoose

  return (
    <PageStack>
      <RouteTop crumbLabels={labels} actionSpecs={actionSpecs} actionOverrides={actionOverrides} />
      {banner}
      <div className="grid items-start gap-6 max-md:gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6 max-md:gap-4">
          <CaseStrip
            title={pick(c.title, locale)}
            meta={
              <>
                {locale === 'ar' ? '‏' : ''}
                {meta}
              </>
            }
            badges={[{ label: count, variant: 'offer' }]}
          />
          <section aria-label={to('committee.offersLabel')} data-tour="committee-offers" className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {offers.map(({ o, p, votes }) => (
              <OfferCard
                key={o.id}
                name={name(p)}
                rating={p?.rating}
                reviews={p?.reviews}
                total={o.total}
                votes={votes}
                showVatCaption={false}
                rows={[
                  { key: 'earliest', label: to('committee.rows.earliest'), value: day(o.earliest, locale) },
                  { key: 'stay', label: to('committee.rows.stay'), value: to(`stayLabel.${o.stay ?? 'none'}`) },
                ]}
                onChoose={chooseOnCards && o.status === 'open' ? () => openChoose(o.id) : undefined}
              />
            ))}
          </section>
          <SummaryCard caseId={c.id} />
        </div>
        <VotesCard members={members} description={sentBy} data-tour="committee-votes" />
      </div>
      <VoteDialog caseId={c.id} open={dialog === 'vote'} onOpenChange={close} />
      <ChooseOfferDialog
        caseId={c.id}
        offerId={chooseId}
        open={dialog === 'choose' && Boolean(chooseId)}
        onOpenChange={close}
        onDone={() => router.push('/offers?tab=chosen')}
      />
    </PageStack>
  )
}
