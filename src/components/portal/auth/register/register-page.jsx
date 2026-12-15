'use client'

// Register (Figma A 4:2, WAVE2_AUTH_MAP §3.2–3.5): one route, the step in the URL (?step=1|2|3), kept in sync with the
// store (goToStep). A submitted / approved / returned request lives on /register/status. Step 3 needs 4 of 4 documents.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useRouter } from '@/i18n/navigation'
import { useStore, useHydrated } from '@/lib/store/use-store'
import { registration, goToStep, docsDone, REG_DOCS } from '@/lib/domain/auth'
import { Skeleton } from '@/components/ui/skeleton'
import { AuthLayout, AuthTitle } from '@/components/portal/auth/auth-layout'
import { StepIndicator } from '@/components/portal/compositions/shared/step-indicator'
import { DetailsStep } from './details-step'
import { DocumentsStep } from './documents-step'
import { ReviewStep } from './review-step'

const STEPS = ['details', 'documents', 'review']
const SUB = { 1: 'details.sub', 2: 'documents.sub', 3: 'review.sub' }
const parseStep = (v) => (['1', '2', '3'].includes(v) ? Number(v) : null)

/** Quiet placeholder before the browser store is in use (also the Suspense fallback for useSearchParams). */
export function RegisterSkeleton() {
  return (
    <AuthLayout width="wide" top>
      <div className="flex flex-col gap-3" aria-busy="true">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-full max-w-[480px]" />
      </div>
      <Skeleton className="h-7 w-full" />
      <Skeleton className="h-64 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-xl" />
    </AuthLayout>
  )
}

export function RegisterPage() {
  const t = useTranslations('auth.register')
  const router = useRouter()
  const hydrated = useHydrated()
  const reg = useStore(registration)
  const urlStep = parseStep(useSearchParams().get('step'))
  const leaving = React.useRef(false)

  const done = docsDone(reg)
  const closed = ['submitted', 'approved', 'returned'].includes(reg.status)
  let step = urlStep ?? reg.step ?? 1
  if (step === 3 && done < REG_DOCS.length) step = 2

  // Keep the URL and the store step in sync; send finished requests to the status page.
  React.useEffect(() => {
    if (!hydrated || leaving.current) return
    if (closed) {
      leaving.current = true
      router.replace('/register/status')
      return
    }
    if (urlStep !== step) router.replace(`/register?step=${step}`)
    if (reg.step !== step) goToStep(step)
  }, [hydrated, closed, urlStep, step, reg.step, router])

  // The URL leads: the effect above writes the store step once the URL changed (no ping-pong between the two).
  const go = React.useCallback(
    (n) => {
      router.push(`/register?step=${n}`)
      window.scrollTo({ top: 0 })
    },
    [router],
  )

  const leave = React.useCallback(
    (href) => {
      leaving.current = true
      router.push(href)
    },
    [router],
  )

  if (!hydrated || closed) return <RegisterSkeleton />

  return (
    <AuthLayout width="wide" top>
      <AuthTitle title={t('title')} sub={t(SUB[step])} />
      <StepIndicator
        steps={STEPS.map((key) => ({ key, label: t(`steps.${key}`) }))}
        current={step - 1}
        connector="line"
        compactLabels={false}
        label={t('stepsLabel')}
      />
      {step === 1 && <DetailsStep key="details" reg={reg} go={go} leave={leave} />}
      {step === 2 && <DocumentsStep key="documents" reg={reg} go={go} />}
      {step === 3 && <ReviewStep key="review" reg={reg} go={go} leave={leave} />}
    </AuthLayout>
  )
}
