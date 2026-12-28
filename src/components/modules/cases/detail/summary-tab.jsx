'use client'

// Case detail · Summary (B 2009:8287 / 768 2009:9254 · EN 2013:18771 / 2013:20220; WAVE3_CASES_MAP §3.3).
// Receiving: sealed countdown banner (computed progress). Other statuses: no banner (Waves 4–5 draw theirs).
// 1440: main column + side column 360, gap 24. Below lg: banner → Case details → What providers see → Beneficiary →
// Payment → Case stages. The beneficiary's name stays with the charity; providers see age / sex / medical only.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { formatMoney } from '@/lib/money'
import { pick } from '@/lib/format'
import { caseStages, offersOf, sealedProgress } from '@/lib/domain/cases'
import { findBeneficiary, findUser } from '@/lib/domain/records'
import { CaseCard, InfoRows } from '@/components/portal/compositions/cases/case-card'
import { CountdownBanner } from '@/components/portal/compositions/cases/countdown-banner'
import { DocList } from '@/components/portal/compositions/cases/documents'
import { maskMobile } from '@/components/portal/compositions/records'
import { TimelineCard } from '@/components/portal/compositions/money/timeline'
import { fileIcon, fileMeta, gregorian, hijri, PersonRow, SideCardHead } from './parts'

export function SealedSummaryBanner({ state, c }) {
  const t = useTranslations('cases')
  const locale = useLocale()
  const sealed = offersOf(state, c.id).filter((o) => o.status === 'sealed').length
  const { percent, daysLeft } = sealedProgress(c)
  return (
    <CountdownBanner
      title={t('summary.banner.title', { date: hijri(c.deadline, locale) })}
      text={`${t('summary.banner.received', { count: sealed })} ${t('summary.banner.opens', { days: daysLeft })}`}
      timeLeft={t('summary.banner.daysLeft', { days: daysLeft })}
      progress={percent}
      publishedLabel={c.publishedAt ? t('summary.banner.published', { date: hijri(c.publishedAt, locale) }) : undefined}
      opensLabel={t('summary.banner.opensOn', { date: hijri(c.deadline, locale) })}
    />
  )
}

function DetailsCard({ state, c }) {
  const t = useTranslations('cases')
  const locale = useLocale()
  const dash = t('dash')
  const publisher = c.publishedBy ? findUser(state, c.publishedBy) : null
  const rows = [
    { key: 'specialty', label: t('summary.details.specialty'), value: c.specialty ? t(`specialties.${c.specialty}`) : dash },
    { key: 'procedure', label: t('summary.details.procedure'), value: pick(c.procedure ?? c.title, locale) || dash },
    { key: 'city', label: t('summary.details.city'), value: c.city ? t(`cities.${c.city}`) : dash },
    { key: 'priority', label: t('summary.details.priority'), value: c.priority ? t(`priority.${c.priority}`) : dash },
    {
      key: 'deadline',
      label: t('summary.details.deadline'),
      value: c.deadline ? t('summary.details.twin', { hijri: hijri(c.deadline, locale), gregorian: gregorian(c.deadline, locale) }) : dash,
    },
    {
      key: 'budget',
      label: t('summary.details.budget'),
      value: c.budget != null ? t('summary.details.budgetValue', { amount: formatMoney(c.budget, locale, { decimals: 'auto' }) }) : dash,
    },
    {
      key: 'publishedBy',
      label: t('summary.details.publishedBy'),
      value: c.publishedAt ? t('summary.details.by', { name: publisher ? pick(publisher.name, locale) : dash, date: hijri(c.publishedAt, locale) }) : dash,
    },
  ]
  return (
    <CaseCard data-tour="case-details">
      <SideCardHead title={t('summary.details.title')} />
      <InfoRows rows={rows} />
    </CaseCard>
  )
}

function ProvidersSeeCard({ state, c }) {
  const t = useTranslations('cases')
  const locale = useLocale()
  const b = findBeneficiary(state, c.beneficiaryId)
  const sex = c.medical?.sex ?? b?.sex
  const age = c.medical?.age ?? b?.age
  const person = sex && age ? t(`person.${sex}`, { age: String(age) }) : null
  const chronic = pick(c.medical?.chronic, locale)
  const line = [person, chronic].filter(Boolean).join(' · ')
  const diagnosis = pick(c.medical?.diagnosis, locale)
  const shared = (c.files ?? []).filter((f) => f.shared)
  return (
    <CaseCard data-tour="case-providers-see">
      <SideCardHead title={t('summary.providers.title')} badge={t('summary.providers.badge')} badgeVariant="success" />
      {(line || diagnosis) && (
        <div className="flex flex-col gap-1">
          {line && <p className="type-label-sm text-foreground">{line}</p>}
          {diagnosis && <p className="type-body-sm text-muted-foreground">{diagnosis}</p>}
        </div>
      )}
      {shared.length > 0 && (
        <DocList
          dense
          docs={shared.map((f) => ({
            id: f.id,
            name: pick(f.name, locale),
            meta: fileMeta(t, f, locale),
            icon: fileIcon(f, locale),
            state: f.anonymised ? 'anonymised' : 'uploaded',
          }))}
        />
      )}
    </CaseCard>
  )
}

function BeneficiaryCard({ state, c }) {
  const t = useTranslations('cases')
  const locale = useLocale()
  const b = findBeneficiary(state, c.beneficiaryId)
  const dash = t('dash')
  const caption = b ? (
    <>
      <bdi>{b.id}</bdi>
      {b.sex && b.age ? ` · ${t(`person.${b.sex}`, { age: String(b.age) })}` : null}
    </>
  ) : null
  // A record edited since the seed keeps a real `mobile` (mobileMasked dropped): mask it like the Payment tab does.
  const mobile = b?.mobile ? maskMobile(b.mobile) : (b?.mobileMasked ?? null)
  return (
    <CaseCard data-tour="case-beneficiary">
      <SideCardHead title={t('summary.beneficiary.title')} badge={t('summary.beneficiary.badge')} />
      {b ? (
        <PersonRow
          initials={pick(b.initials, locale)}
          name={pick(b.name, locale)}
          caption={caption}
          href={`/beneficiaries/${encodeURIComponent(b.id)}`}
          linkLabel={t('summary.beneficiary.openProfile', { name: pick(b.name, locale) })}
        />
      ) : (
        <p className="type-body-sm text-muted-foreground">{dash}</p>
      )}
      <InfoRows
        rows={[
          {
            key: 'mobile',
            label: t('summary.beneficiary.mobile'),
            value: mobile ? (
              <bdi dir="ltr" className="tabular-nums">
                {mobile}
              </bdi>
            ) : (
              dash
            ),
          },
          { key: 'name', label: t('summary.beneficiary.nameShownTo'), value: t('summary.beneficiary.chosenOnly') },
        ]}
      />
    </CaseCard>
  )
}

function PaymentCard({ c, policy }) {
  const t = useTranslations('cases')
  const pct = c.depositPct ?? policy?.depositPct ?? null
  return (
    <CaseCard data-tour="case-payment-card">
      <SideCardHead title={t('summary.payment.title')} />
      <InfoRows
        rows={[
          { key: 'hold', label: t('summary.payment.hold'), value: t(c.hold === false ? 'summary.payment.off' : 'summary.payment.on') },
          {
            key: 'deposit',
            label: t('summary.payment.deposit'),
            value: pct != null ? <bdi>{t('summary.payment.depositValue', { pct: String(pct) })}</bdi> : t('dash'),
          },
          { key: 'method', label: t('summary.payment.method'), value: t(`paymentMethods.${c.paymentMethod ?? 'bankNabdi'}`) },
        ]}
      />
    </CaseCard>
  )
}

function StagesCard({ state, c }) {
  const t = useTranslations('cases')
  const locale = useLocale()
  const steps = caseStages(state, c).map((s) => {
    let desc
    if (s.key === 'published' && s.date) desc = hijri(s.date, locale)
    if (s.key === 'collecting') desc = s.count ? t('status.sealed', { count: s.count }) : s.state === 'current' ? t('status.awaitingOffers') : undefined
    if (s.key === 'open' && s.date) desc = hijri(s.date, locale)
    return { key: s.key, state: s.state, title: t(`stages.${s.key}`), desc }
  })
  return <TimelineCard title={t('summary.stages.title')} steps={steps} className="h-auto" data-tour="case-stages" />
}

export function SummaryTab({ state, c }) {
  return (
    <div className="flex flex-col gap-6 max-md:gap-4">
      {c.status === 'receiving' && <SealedSummaryBanner state={state} c={c} />}
      <div className="flex flex-col gap-6 max-md:gap-4 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6 max-md:gap-4">
          <DetailsCard state={state} c={c} />
          <ProvidersSeeCard state={state} c={c} />
        </div>
        <div className="flex flex-col gap-6 max-md:gap-4 lg:w-[360px] lg:shrink-0">
          <BeneficiaryCard state={state} c={c} />
          <PaymentCard c={c} policy={state.data.charity?.policy} />
          <StagesCard state={state} c={c} />
        </div>
      </div>
    </div>
  )
}
