'use client'

// Profile · Cases (C 2007:2629 · EN 2011:10203; map §3.5). Main «حالاته» + «المجموع اللي صرفته الجمعية عليه: 21,250 ر.س»,
// case rows (Icon tile + title + «‏CH-0312 · مركز ابتسامة نجد · محجوز 13 رجب 1448», badge, amount). A live case row
// opens the case (completed → Summary, in progress → Payment, draft → the wizard); an older case kept on the file only
// (history) has no page. Side «ملخص»: count + split · spent since · first case. No cases → Empty (not drawn).
import { useTranslations } from 'next-intl'
import { pick } from '@/lib/format'
import { formatHijri } from '@/lib/dates'
import { formatMoney } from '@/lib/money'
import { findProvider } from '@/lib/domain/records'
import { OPEN_STATUSES, TREATMENT_STATUSES, profileView } from '@/lib/domain/beneficiaries'
import { Link } from '@/i18n/navigation'
import { Badge } from '@/components/ui/badge'
import { CardDescription } from '@/components/ui/card'
import { Empty } from '@/components/ui/empty'
import { Separator } from '@/components/ui/separator'
import { IconTile } from '@/components/portal/icon-tile'
import { CaseCard } from '@/components/portal/compositions/cases/case-card'
import { caseHref } from '@/components/modules/cases/list/list-model'
import { SideCardHead } from '@/components/modules/cases/detail/parts'
import { Id, RLM, useBenText } from '../shared'
import { ProfileColumns } from './details-tab'

const BADGE = {
  active: 'primary',
  inTreatment: 'info',
  completed: 'success',
  draft: 'secondary',
  cancelled: 'destructive',
  noOffers: 'warning',
}
const rowKind = (status) => (OPEN_STATUSES.includes(status) ? 'active' : TREATMENT_STATUSES.includes(status) ? 'inTreatment' : status)

function CaseRow({ state, row }) {
  const t = useTranslations('beneficiaries.profile.cases')
  const x = useBenText()
  const kind = rowKind(row.status)
  const provider = row.providerId ? pick(findProvider(state, row.providerId)?.short, x.locale) : null
  const st = x.t(`caseState.${row.state.key}`, { date: row.state.date ? formatHijri(row.state.date, x.locale) : '' })
  const meta = (
    <span className="type-caption text-muted-foreground">
      {x.locale === 'ar' ? RLM : null}
      <Id>{row.id}</Id>
      {provider ? ` · ${provider}` : null} · {st}
      {!row.live ? ` · ${t('oldCase')}` : null}
    </span>
  )
  const inner = (
    <>
      <IconTile icon="clipboard-text" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="type-label text-foreground">{pick(row.title, x.locale)}</span>
        {meta}
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3">
        <Badge variant={BADGE[kind] ?? 'secondary'} tone="soft">
          {t(`status.${kind}`)}
        </Badge>
        <bdi className="min-w-20 text-end type-label tabular-nums text-foreground">{row.amount != null ? formatMoney(row.amount, x.locale, { decimals: false }) : x.t('dash')}</bdi>
      </span>
    </>
  )
  const cls = 'flex min-h-[74px] items-center gap-3 py-3'
  if (!row.live) return <div className={cls}>{inner}</div>
  return (
    <Link href={caseHref(row.case)} data-tour="ben-case-row" className={`${cls} -mx-2 rounded-lg px-2 no-underline outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50`}>
      {inner}
    </Link>
  )
}

function SummaryLine({ icon, title, caption }) {
  return (
    <div className="flex items-start gap-3 py-3">
      <IconTile icon={icon} size={32} />
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="type-label-sm text-foreground">{title}</span>
        {caption ? <span className="type-caption text-muted-foreground">{caption}</span> : null}
      </div>
    </div>
  )
}

export function CasesTab({ state, b }) {
  const t = useTranslations('beneficiaries.profile.cases')
  const x = useBenText()
  const v = profileView(state, b)
  const gender = x.gender(b)
  const money = formatMoney(v.spent, x.locale, { decimals: false })
  const split = [
    v.counts.inTreatment ? t('summary.inTreatment', { count: v.counts.inTreatment }) : null,
    v.counts.active ? t('summary.active', { count: v.counts.active }) : null,
    v.counts.completed ? t('summary.completed', { count: v.counts.completed }) : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const main = (
    <CaseCard data-tour="ben-cases">
      <div className="flex flex-col gap-1">
        <SideCardHead title={t('title', { gender })} as="h2" />
        {v.rows.length ? <CardDescription>{t('spent', { gender, amount: money })}</CardDescription> : null}
      </div>
      {v.rows.length ? (
        <div className="flex flex-col">
          {v.rows.map((row, i) => (
            <div key={row.id}>
              {i > 0 && <Separator />}
              <CaseRow state={state} row={row} />
            </div>
          ))}
        </div>
      ) : (
        <Empty icon="clipboard-text" title={t('emptyTitle', { gender })} description={t('emptyBody', { gender })} />
      )}
    </CaseCard>
  )
  const side = (
    <CaseCard>
      <SideCardHead title={t('summary.title')} />
      <div className="flex flex-col divide-y divide-border">
        <SummaryLine icon="clipboard-text" title={t('summary.count', { count: v.counts.total })} caption={split || undefined} />
        <SummaryLine icon="wallet-money" title={<bdi>{money}</bdi>} caption={v.spentSinceYear ? t('summary.since', { year: String(v.spentSinceYear) }) : t('summary.noSpend')} />
        {v.firstOn ? <SummaryLine icon="calendar" title={t('summary.first', { date: formatHijri(v.firstOn, x.locale) })} /> : null}
      </div>
    </CaseCard>
  )
  return <ProfileColumns main={main} side={side} />
}
