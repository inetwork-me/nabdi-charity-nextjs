'use client'

// Profile head (C 2007:2056, full-width card, gap 12): Avatar «مع» + name (Heading) + meta «39 سنة · ذكر · الرياض ·
// الشفا · B-0128» (EN "B-0128 · 39 · male · Riyadh · Al-Shifa"); badges at the end: status («في التنفيذ») + Success
// «مؤهل لين 29 رمضان 1448» when the file has an eligibility end. An archived file adds a muted line «انأرشف ملفه … · سبب».
import { useTranslations } from 'next-intl'
import { pick } from '@/lib/format'
import { beneficiaryStatus } from '@/lib/domain/beneficiaries'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { CaseCard } from '@/components/portal/compositions/cases/case-card'
import { Dotted, Id, StatusBadge, useBenText } from '../shared'

export function ProfileHead({ state, b }) {
  const t = useTranslations('beneficiaries.profile')
  const x = useBenText()
  const status = beneficiaryStatus(state, b)
  const gender = x.gender(b)
  const where = [pick(b.city, x.locale), pick(b.district, x.locale)].filter(Boolean)
  const rest = [x.age(b), x.sex(b), x.guardian(b), ...where].filter(Boolean)
  const parts = x.locale === 'ar' ? [...rest, <Id key="id">{b.id}</Id>] : [<Id key="id">{b.id}</Id>, ...rest]
  return (
    <CaseCard className="gap-3 md:flex-row md:items-center" data-tour="ben-profile-head">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar initials={pick(b.initials, x.locale)} aria-hidden="true" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="type-h4 text-foreground">{x.name(b)}</h2>
          <Dotted parts={parts} className="type-body-sm text-muted-foreground" />
          {b.archived ? <span className="type-caption text-muted-foreground">{t('archivedNote', { gender, date: x.date(b.archived.on), reason: x.reason(b) })}</span> : null}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        <StatusBadge status={status} />
        {b.eligibleUntil && !b.archived ? (
          <Badge variant="success" tone="soft">
            {t('eligible', { gender, date: x.date(b.eligibleUntil) })}
          </Badge>
        ) : null}
      </div>
    </CaseCard>
  )
}
