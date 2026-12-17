'use client'

// Team · shared bits (WAVE7_TEAM_SETTINGS_MAP §3.1–3.4): text helpers (name, role cell, last sign-in in spoken Saudi
// time «اليوم 9:40 الصبح», Hijri dates), the status Badge (list = neutral «نشط», detail = gendered «نشطة»), the user
// cell, the admin-only guard and the refusal → message helper. Emails / ids / phones are LTR isolates.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { DEMO_NOW } from '@/lib/clock'
import { formatHijri } from '@/lib/dates'
import { arTo, formatClock, pick, relativeClock } from '@/lib/format'
import { firstName } from '@/lib/domain/beneficiaries'
import { STATUS_TONE, genderOf, userStatus } from '@/lib/domain/team'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SimpleTooltip } from '@/components/ui/tooltip'

/** LTR isolate for ids / emails inside a translated sentence. */
export const LTR = (s) => `⁦${s}⁩`
export const Ltr = ({ children, className }) => (
  <bdi dir="ltr" className={className}>
    {children}
  </bdi>
)

/** Arabic «ل» + name attaches («للمى», «لخالد», «ال…» → «لل…»); English "to Lama" is the plain name. */
export const toName = (name, locale) => (locale === 'ar' ? arTo(name) : name)

export function useTeamText() {
  const t = useTranslations('team')
  const locale = useLocale()
  return React.useMemo(() => {
    const name = (u) => pick(u?.name, locale)
    const first = (u) => firstName(name(u))
    const gender = (u) => genderOf(u)
    const date = (iso, opts) => (iso ? formatHijri(String(iso).slice(0, 10), locale, opts) : '—')
    /** «مسؤولة حالات · لجنة» · «عضو اللجنة» (committee-only). */
    const roleCell = (u) => {
      const title = pick(u?.title, locale)
      return u?.role && u.committee ? t('roleCell', { title }) : title
    }
    /** «الحين» · «اليوم 9:40 الصبح» · «أمس 6:20 المغرب» · «3 رجب 1448» · «ما دخل للحين». */
    const lastSignIn = (u) => {
      if (!u?.lastSignIn) return t('never', { gender: gender(u) })
      return relativeClock(u.lastSignIn, locale, DEMO_NOW) ?? date(u.lastSignIn)
    }
    /** An activity time: today / yesterday words, else «4 رجب · 2:15 العصر»; a date-only entry → «4 رجب». */
    const when = (e) => {
      if (e.at) return relativeClock(e.at, locale, DEMO_NOW) ?? `${date(e.at, { year: false })} · ${formatClock(e.at, locale)}`
      return e.on ? date(e.on, { year: false }) : ''
    }
    return { t, locale, name, first, gender, date, roleCell, lastSignIn, when }
  }, [t, locale])
}

/** Status badge. gendered: the detail page form («نشطة»); the list keeps the neutral «نشط» as drawn. */
export function UserStatusBadge({ user, gendered = false, className }) {
  const t = useTranslations('team')
  const st = userStatus(user)
  return (
    <Badge variant={STATUS_TONE[st]} tone="soft" className={className}>
      {gendered ? t(`statusOf.${st}`, { gender: genderOf(user) }) : t(`status.${st}`)}
    </Badge>
  )
}

/** Avatar + name (Label sm) + email (Caption, LTR). */
export function UserCell({ user, size = 'sm', className }) {
  const x = useTeamText()
  return (
    <span className={cn('flex min-w-0 items-center gap-3', className)}>
      <Avatar size={size} initials={pick(user.initials, x.locale)} aria-hidden="true" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate type-label-sm text-foreground">{x.name(user)}</span>
        {user.email ? (
          <span className="truncate type-caption text-muted-foreground">
            <Ltr>{user.email}</Ltr>
          </span>
        ) : null}
      </span>
    </span>
  )
}

/** A button blocked by role / a rule: visible, disabled, the reason as a tooltip (brief §6h). */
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

/** A refusal reason → its message (team.refusal.*). */
export function useRefusal() {
  const t = useTranslations('team.refusal')
  return React.useCallback((reason) => (reason && t.has(reason) ? t(reason) : t('generic')), [t])
}
