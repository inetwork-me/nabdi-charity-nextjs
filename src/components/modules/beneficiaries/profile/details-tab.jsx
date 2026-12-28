'use client'

// Profile · Details (C 2007:2056 / 768 2007:3503; map §3.4). Main: Personal details · Contact · Social assessment
// («داخلي»). Side: Current case (linked to the case) · Internal notes · privacy Alert. 768 order = the same, stacked.
// National ID and every number are masked here (the Edit form shows them in full). The social assessment and the
// internal notes are hidden from roles without `socialAssessment` (finance, viewer). Missing values show «—».
import { useTranslations } from 'next-intl'
import { pick } from '@/lib/format'
import { formatGregorian, formatHijri } from '@/lib/dates'
import { formatMoney } from '@/lib/money'
import { useCan } from '@/lib/domain/session'
import { findProvider, findUser } from '@/lib/domain/records'
import { ageOf, caseState, currentCase, maskNationalId, prefersKey } from '@/lib/domain/beneficiaries'
import { Link } from '@/i18n/navigation'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { CardDescription } from '@/components/ui/card'
import { IconTile } from '@/components/portal/icon-tile'
import { CaseCard, InfoRows } from '@/components/portal/compositions/cases/case-card'
import { maskEmail, maskMobile } from '@/components/portal/compositions/records/send-to-beneficiary'
import { caseHref } from '@/components/modules/cases/list/list-model'
import { SideCardHead } from '@/components/modules/cases/detail/parts'
import { Id, RLM, useBenText } from '../shared'

const LRE = '‪'
const PDF = '‬'
const masked = (v) => (v ? (v.startsWith(LRE) ? v : `${LRE}${v}${PDF}`) : null)

export function ProfileColumns({ main, side }) {
  return (
    <div className="grid grid-cols-1 gap-6 max-md:gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col gap-6 max-md:gap-4">{main}</div>
      <div className="flex min-w-0 flex-col gap-6 max-md:gap-4 lg:self-start">{side}</div>
    </div>
  )
}

function PersonalCard({ b }) {
  const t = useTranslations('beneficiaries.profile')
  const tf = useTranslations('beneficiaries.form.options')
  const x = useBenText()
  const dash = x.t('dash')
  const gender = x.gender(b)
  const age = ageOf(b)
  const nationality = b.nationality ? (typeof b.nationality === 'string' ? tf(`nationality.${b.nationality}`, { gender }) : pick(b.nationality, x.locale)) : null
  const rows = [
    { key: 'id', label: t('personal.nationalId'), value: maskNationalId(b.nationalId) || dash },
    { key: 'dob', label: t('personal.dob'), value: b.dob ? t('personal.dobValue', { date: formatHijri(b.dob, x.locale), age: age ?? 0 }) : dash },
    { key: 'greg', label: t('personal.gregorian'), value: b.dob ? formatGregorian(b.dob, x.locale, { month: 'long' }) : dash },
    { key: 'sex', label: t('personal.sex'), value: b.sex ? t(`sexValue.${b.sex}`) : dash },
    { key: 'nat', label: t('personal.nationality'), value: nationality || dash },
    { key: 'marital', label: t('personal.marital'), value: pick(b.marital, x.locale) || dash },
  ]
  return (
    <CaseCard data-tour="ben-personal">
      <SideCardHead title={t('personal.title')} as="h2" />
      <InfoRows rows={rows} />
    </CaseCard>
  )
}

function ContactCard({ b }) {
  const t = useTranslations('beneficiaries.profile')
  const tf = useTranslations('beneficiaries.form.options')
  const x = useBenText()
  const dash = x.t('dash')
  const gender = x.gender(b)
  const mobile = b.mobile ? maskMobile(b.mobile) : masked(b.mobileMasked)
  const prefers = prefersKey(b.prefers ?? b.channels)
  const whatsapp = b.whatsapp
    ? maskMobile(b.whatsapp)
    : (b.whatsappSameAsMobile || (prefers && prefers !== 'sms')) && mobile
      ? t('contact.sameAsMobile')
      : dash
  const alt = b.altContact ? [pick(b.altContact.name, x.locale), b.altContact.mobile ? maskMobile(b.altContact.mobile) || b.altContact.mobile : null].filter(Boolean).join(' · ') : null
  const rows = [
    { key: 'mobile', label: t('contact.mobile'), value: mobile || dash },
    { key: 'wa', label: t('contact.whatsapp'), value: whatsapp },
    { key: 'email', label: t('contact.email'), value: b.email ? maskEmail(b.email) : t('contact.none', { gender }) },
    { key: 'prefers', label: t('contact.prefers', { gender }), value: prefers ? tf(`prefers.${prefers}`) : dash },
    { key: 'alt', label: t('contact.alt'), value: alt || dash },
    {
      key: 'address',
      label: t('contact.address'),
      value: b.address ? (
        <>
          <Id>{b.address}</Id>
          {b.city ? ` · ${pick(b.city, x.locale)}` : null}
        </>
      ) : (
        dash
      ),
    },
  ]
  return (
    <CaseCard data-tour="ben-contact">
      <SideCardHead title={t('contact.title')} as="h2" />
      <InfoRows rows={rows} />
    </CaseCard>
  )
}

function SocialCard({ state, b }) {
  const t = useTranslations('beneficiaries.profile')
  const x = useBenText()
  const dash = x.t('dash')
  const gender = x.gender(b)
  const s = b.social ?? {}
  const by = s.assessedBy ? findUser(state, s.assessedBy) : null
  const rows = [
    { key: 'income', label: t('social.income'), value: s.monthlyIncome != null ? <bdi>{formatMoney(s.monthlyIncome, x.locale, { decimals: false })}</bdi> : dash },
    { key: 'household', label: t('social.household'), value: s.household != null ? String(s.household) : dash },
    { key: 'insurance', label: t('social.insurance'), value: s.insurance == null ? dash : s.insurance ? t('social.insuranceHas', { gender }) : t('social.insuranceNone', { gender }) },
    {
      key: 'assessed',
      label: t('social.assessed'),
      value: s.assessedOn ? t('social.assessedValue', { date: formatHijri(s.assessedOn, x.locale), name: by ? pick(by.name, x.locale) : dash }) : dash,
    },
  ]
  return (
    <CaseCard>
      <div className="flex flex-col gap-1">
        <SideCardHead title={t('social.title')} badge={t('social.badge')} as="h2" />
        <CardDescription>{t('social.desc')}</CardDescription>
      </div>
      <InfoRows rows={rows} />
    </CaseCard>
  )
}

function CurrentCaseCard({ state, b }) {
  const t = useTranslations('beneficiaries.profile')
  const x = useBenText()
  const c = currentCase(state, b)
  if (!c) return null
  const provider = c.providerId ? pick(findProvider(state, c.providerId)?.short, x.locale) : null
  const cs = caseState(c)
  const st = x.t(`caseState.${cs.key}`, { date: cs.date ? formatHijri(cs.date, x.locale) : '' })
  const caption = [st.charAt(0).toUpperCase() + st.slice(1), provider].filter(Boolean).join(' · ')
  return (
    <CaseCard>
      <SideCardHead title={t('current.title', { gender: x.gender(b) })} />
      <Link
        href={caseHref(c)}
        data-tour="ben-current-case"
        aria-label={t('current.open', { id: c.id })}
        className="-mx-2 flex items-start gap-3 rounded-lg px-2 py-2 no-underline outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <IconTile icon="calendar-tick" />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="type-label-sm text-foreground">
            {x.locale === 'ar' ? RLM : null}
            <Id>{c.id}</Id> · {pick(c.title, x.locale)}
          </span>
          <span className="type-caption text-muted-foreground">{caption}</span>
        </span>
      </Link>
    </CaseCard>
  )
}

function NotesCard({ state, b }) {
  const t = useTranslations('beneficiaries.profile')
  const x = useBenText()
  if (!b.note) return null
  const by = b.note.by ? findUser(state, b.note.by) : null
  return (
    <CaseCard>
      <div className="flex flex-col gap-1">
        <SideCardHead title={t('notes.title')} />
        <CardDescription>{t('notes.by', { name: by ? pick(by.name, x.locale) : x.t('dash'), date: formatHijri(b.note.on, x.locale) })}</CardDescription>
      </div>
      <p className="type-body-sm text-foreground">{pick(b.note.text, x.locale)}</p>
    </CaseCard>
  )
}

export function PrivacyAlert({ b }) {
  const t = useTranslations('beneficiaries.profile')
  const x = useBenText()
  return (
    <Alert variant="info">
      <AlertTitle className="type-body-sm">{t('privacy', { gender: x.gender(b) })}</AlertTitle>
    </Alert>
  )
}

export function DetailsTab({ state, b }) {
  const { allowed: social } = useCan('socialAssessment')
  return (
    <ProfileColumns
      main={
        <>
          <PersonalCard b={b} />
          <ContactCard b={b} />
          {social ? <SocialCard state={state} b={b} /> : null}
        </>
      }
      side={
        <>
          <CurrentCaseCard state={state} b={b} />
          {social ? <NotesCard state={state} b={b} /> : null}
          <PrivacyAlert b={b} />
        </>
      }
    />
  )
}
