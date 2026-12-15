'use client'

// Registration status = one route, the view follows registration.status (WAVE2_AUTH_MAP §3.6–3.8):
//   submitted → Under review (Figma A 18:7409 / 18:8052 · EN 24:9851); after ~3 s the review "finishes" → Approved.
//   approved  → Approved (18:7732 / 18:8230 · EN 24:10217) → «ادخلوا البوابة» = the fresh first-run portal (brief §6g).
//   returned  → Request returned (20:9191 · EN 24:12794) → «عدّلوا المستند» = back to register step 2.
//   draft / none → a short "no request yet" view with the way to register.
// Demo hook: /register/status?result=returned makes the timer return the request instead of approving it.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { Link, useRouter } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { IconTile } from '@/components/portal/icon-tile'
import { MeterBar } from '@/components/portal/compositions/shared/meter-bar'
import { useStore, useHydrated } from '@/lib/store/use-store'
import { formatHijri } from '@/lib/dates'
import { formatTime, pick } from '@/lib/format'
import {
  registration as registrationOf,
  approveRegistration,
  returnRegistration,
  reopenForFix,
  enterFreshPortal,
} from '@/lib/domain/auth'
import { AuthLayout, AuthTitle, AuthCard, StatusTile, InfoRow } from '../auth-layout'

const REVIEW_MS = 3000

/** «6 رجب 1448 · 4:30 م» / "6 Rajab 1448 · 4:30 PM". */
const stamp = (iso, locale) => (iso ? `${formatHijri(iso.slice(0, 10), locale)} · ${formatTime(iso, locale)}` : '')

function RequestNumber({ id }) {
  const t = useTranslations('auth.status')
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="type-body-sm text-muted-foreground">{t('requestNumber')}</span>
      <span className="type-label text-foreground" dir="ltr" style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
        {id}
      </span>
    </div>
  )
}

/** Review step row: status icon (20) at the start, name Label 16 + Caption meta. */
function ReviewStep({ state, title, meta }) {
  return (
    <li className={cn('flex items-start gap-3', state === 'pending' && 'text-muted-foreground')}>
      <span className="flex size-5 shrink-0 items-center justify-center pt-0.5">
        {state === 'done' ? (
          <Icon name="tick-circle" size={20} className="text-success" />
        ) : state === 'progress' ? (
          <Spinner size={20} className="text-primary" />
        ) : (
          <span aria-hidden className="size-5 rounded-full border border-border" />
        )}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className={cn('type-label', state === 'pending' ? 'text-muted-foreground' : 'text-foreground')}>{title}</span>
        <span className="type-caption text-muted-foreground">{meta}</span>
      </span>
    </li>
  )
}

function UnderReview({ reg, result }) {
  const t = useTranslations('auth.status')
  const locale = useLocale()
  React.useEffect(() => {
    const id = window.setTimeout(() => (result === 'returned' ? returnRegistration() : approveRegistration()), REVIEW_MS)
    return () => window.clearTimeout(id)
  }, [result])
  const steps = [
    ['done', 'received', reg.submittedAt ? t('review.steps.received.meta', { date: formatHijri(reg.submittedAt.slice(0, 10), locale), time: formatTime(reg.submittedAt, locale) }) : ''],
    ['done', 'documents', t('review.steps.documents.meta')],
    ['progress', 'licence', t('review.steps.licence.meta')],
    ['pending', 'approval', t('review.steps.approval.meta')],
  ]
  return (
    <>
      <StatusTile icon="search-status" tone="primary" />
      <AuthTitle center title={t('review.title')} sub={t('review.sub')} />
      <AuthCard>
        <RequestNumber id={reg.requestId} />
        <MeterBar value={60} label={t('review.title')} />
        <ol className="flex flex-col gap-4">
          {steps.map(([state, key, meta], i) => (
            <React.Fragment key={key}>
              {i > 0 ? <Separator aria-hidden /> : null}
              <ReviewStep state={state} title={t(`review.steps.${key}.title`)} meta={meta} />
            </React.Fragment>
          ))}
        </ol>
      </AuthCard>
      <p className="type-caption text-center text-muted-foreground">{t('review.note')}</p>
    </>
  )
}

const NEXT = [
  ['profile-2-user', 'beneficiary'],
  ['clipboard-text', 'case'],
  ['security-user', 'team'],
]

function Approved({ reg }) {
  const t = useTranslations('auth.status.approved')
  const locale = useLocale()
  const router = useRouter()
  const enter = () => {
    enterFreshPortal()
    router.replace('/')
  }
  return (
    <>
      <StatusTile icon="tick-circle" tone="success" />
      <AuthTitle center title={t('title')} sub={t('sub', { name: pick(reg.details?.name, locale) })} />
      <AuthCard>
        <h2 className="type-title text-foreground">{t('next')}</h2>
        <ul className="flex flex-col gap-4">
          {NEXT.map(([icon, key], i) => (
            <React.Fragment key={key}>
              {i > 0 ? <Separator aria-hidden /> : null}
              <li className="flex items-center gap-3">
                <IconTile icon={icon} tone="primary" />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="type-label text-foreground">{t(`steps.${key}.title`)}</span>
                  <span className="type-caption text-muted-foreground">{t(`steps.${key}.text`)}</span>
                </span>
              </li>
            </React.Fragment>
          ))}
        </ul>
      </AuthCard>
      <Button className="w-full" onClick={enter}>
        {t('enter')}
      </Button>
    </>
  )
}

function Returned({ reg }) {
  const t = useTranslations('auth.status')
  const td = useTranslations('auth.register.documents.names')
  const locale = useLocale()
  const router = useRouter()
  const reason = reg.returnedReason ?? 'authLetterStamp'
  const fix = () => {
    reopenForFix()
    router.push({ pathname: '/register', query: { step: 2 } })
  }
  return (
    <>
      <StatusTile icon="danger" tone="warning" />
      <AuthTitle center title={t('returned.title')} sub={t('returned.sub')} />
      <AuthCard className="gap-4">
        <RequestNumber id={reg.requestId} />
        <Separator />
        <InfoRow label={t('returned.toFix')} value={td('authLetter')} />
        <Separator />
        <InfoRow label={t('returned.note')} value={t(`returned.reasons.${reason}`)} />
        <Separator />
        {/* No return time is stored (returnRegistration); the demo returns it right after submitting. */}
        <InfoRow label={t('returned.returnedOn')} value={stamp(reg.returnedAt ?? reg.submittedAt, locale)} />
      </AuthCard>
      <Button className="w-full" onClick={fix}>
        <Icon name="edit-2" size={16} />
        {t('returned.fix')}
      </Button>
    </>
  )
}

function NoRequest() {
  const t = useTranslations('auth.status.none')
  return (
    <>
      <AuthTitle center title={t('title')} />
      <Button className="w-full" asChild>
        <Link href="/register">
          <Icon name="add" size={16} />
          {t('action')}
        </Link>
      </Button>
    </>
  )
}

function Status() {
  const hydrated = useHydrated()
  const result = useSearchParams().get('result')
  const reg = useStore((s) => s.registration ?? null)
  if (!hydrated) return <AuthLayout width="status">{null}</AuthLayout>
  const r = reg ?? registrationOf({})
  return (
    <AuthLayout width="status">
      {r.status === 'submitted' ? (
        <UnderReview reg={r} result={result} />
      ) : r.status === 'approved' ? (
        <Approved reg={r} />
      ) : r.status === 'returned' ? (
        <Returned reg={r} />
      ) : (
        <NoRequest />
      )}
    </AuthLayout>
  )
}

export function RegistrationStatus() {
  return (
    <React.Suspense fallback={<AuthLayout width="status">{null}</AuthLayout>}>
      <Status />
    </React.Suspense>
  )
}
