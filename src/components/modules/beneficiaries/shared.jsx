'use client'

// Beneficiaries · shared bits (WAVE6_BENEFICIARIES_MAP §3): text helpers (sub line, place, cases cell, archive
// reason), the status Badge, the person cell (Avatar + name + sub), and the role-guarded button pattern.
// Arabic order «64 سنة · ذكر · B-0142», English "B-0142 · 64 · male" (map §3.1). Ids are LTR isolates.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { pick } from '@/lib/format'
import { formatHijri } from '@/lib/dates'
import { ageOf, casesCell, firstName, genderOf, isArchived, STATUS_TONE } from '@/lib/domain/beneficiaries'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SimpleTooltip } from '@/components/ui/tooltip'

export const RLM = '‏'
export const Id = ({ children }) => <bdi dir="ltr">{children}</bdi>

/** Text helpers bound to the locale. */
export function useBenText() {
  const t = useTranslations('beneficiaries')
  const locale = useLocale()
  return React.useMemo(() => {
    const name = (b) => pick(b?.name, locale)
    const gender = (b) => genderOf(b)
    const age = (b) => {
      const a = ageOf(b)
      if (a == null) return null
      return locale === 'ar' ? t('person.age', { age: a }) : String(a)
    }
    const sex = (b) => (b?.sex ? t(`person.sex.${b.sex}`) : null)
    const guardian = (b) => (b?.guardian ? t('person.guardian', { gender: gender(b), name: pick(b.guardian, locale) }) : null)
    /** Sub line parts (strings + the id node): AR age · sex · guardian · id; EN id · age · sex · guardian. */
    const subParts = (b, extra = []) => {
      const rest = [age(b), sex(b), guardian(b), ...extra].filter(Boolean)
      const id = <Id key="id">{b.id}</Id>
      return locale === 'ar' ? [...rest, id] : [id, ...rest]
    }
    const place = (b) => [pick(b?.city, locale), pick(b?.district, locale)].filter(Boolean).join(' · ') || t('dash')
    const reason = (b) => (b?.archived?.reason ? t(`archiveReasons.${b.archived.reason}`, { gender: gender(b) }) : t('dash'))
    const date = (iso, opts) => (iso ? formatHijri(String(iso).slice(0, 10), locale, opts) : t('dash'))
    const caseStateText = (state) => (state ? t(`caseState.${state.key}`, { date: state.date ? formatHijri(state.date, locale, { year: state.key === 'completed' }) : '' }) : '')
    /** «‏CH-0312 · محجوز 13 رجب» as { id, text } (id null for the count / none lines). */
    const cell = (s, b) => {
      const c = casesCell(s, b)
      if (c.kind === 'current' || c.kind === 'other') return { id: c.caseId, text: caseStateText(c.state) }
      if (c.kind === 'completed') return { id: null, text: t('completedCount', { count: c.count }) }
      return { id: null, text: t('noCases', { gender: gender(b) }) }
    }
    return { t, locale, name, first: (b) => firstName(name(b)), gender, age, sex, guardian, subParts, place, reason, date, cell, caseStateText }
  }, [t, locale])
}

/** Parts joined by « · » (nodes allowed). */
export function Dotted({ parts, className }) {
  return (
    <span className={className}>
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 ? ' · ' : null}
          {p}
        </React.Fragment>
      ))}
    </span>
  )
}

/** The cases cell: «‏CH-0312 · محجوز 13 رجب» (RLM-led in Arabic as drawn). */
export function CasesCellText({ state, b, className }) {
  const x = useBenText()
  const c = x.cell(state, b)
  if (!c.id) return <span className={className}>{c.text}</span>
  return (
    <span className={className}>
      {x.locale === 'ar' ? RLM : null}
      <Id>{c.id}</Id> · {c.text}
    </span>
  )
}

export function StatusBadge({ status, className }) {
  const t = useTranslations('beneficiaries.status')
  return (
    <Badge variant={STATUS_TONE[status] ?? 'secondary'} tone="soft" className={className}>
      {t(status)}
    </Badge>
  )
}

/** Avatar + name (Label) + sub (Caption muted). size: 'sm' (table) | 'default' (cards). */
export function PersonCell({ b, size = 'sm', nameClassName, className }) {
  const x = useBenText()
  return (
    <span className={cn('flex min-w-0 items-center gap-3', className)}>
      <Avatar size={size} initials={pick(b.initials, x.locale)} aria-hidden="true" />
      <span className="flex min-w-0 flex-col">
        <span className={cn('truncate type-label-sm text-foreground', nameClassName)}>{x.name(b)}</span>
        <Dotted parts={x.subParts(b)} className="truncate type-caption text-muted-foreground" />
      </span>
    </span>
  )
}

/** A button that may be blocked (role / no current case): visible, disabled, the reason as a tooltip (brief §6h). */
export function MaybeBlocked({ reason, label, children, 'data-tour': tour, ...props }) {
  if (!reason) return <Button data-tour={tour} {...props}>{children}</Button>
  return (
    <SimpleTooltip label={reason}>
      <span tabIndex={0} role="button" aria-disabled="true" aria-label={`${label}. ${reason}`} data-tour={tour} className="inline-flex rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Button {...props} type="button" disabled tabIndex={-1} aria-hidden="true" onClick={undefined}>
          {children}
        </Button>
      </span>
    </SimpleTooltip>
  )
}

export { isArchived }
