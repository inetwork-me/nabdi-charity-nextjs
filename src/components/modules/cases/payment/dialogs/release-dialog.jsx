'use client'

// Release deposit (B 2022:4037 / EN 2023:12633; WAVE5_PAYMENTS_MAP §4.1). Title «تحرر العربون ل{short}؟», desc
// «{deposit} من المبلغ المحجوز في نبضي، يوصلهم خلال يوم عمل.»; kv held now / released now / stays held (paymentView);
// Info alert «يرجع لكم العربون كامل لو ألغى المزود الموعد.».
// → releaseDeposit(id, { fail: ?sim=releaseFail }):
//   'bank' → the tab's Release failed alert (setReleaseFailed) and close; ok → «انحرر العربون» toast and close;
//   any other refusal → inline Destructive alert.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { arTo, pick } from '@/lib/format'
import { findProvider } from '@/lib/domain/records'
import { canReleaseDeposit, paymentView } from '@/lib/domain/payments'
import { releaseDeposit } from '@/lib/domain/payment-actions'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { notify } from '@/components/nabdi/notify'
import { ResponsiveDialogBody, ResponsiveDialogDescription, ResponsiveDialogHeader, ResponsiveDialogTitle } from '@/components/nabdi/responsive-dialog'
import { isReleaseSim, setReleaseFailed } from '../payment-ui'
import { DialogActions, Kv, PaymentDialogShell, RefusalAlert, useFormatters, useFrozen, useRefusal } from './shared'

function model(s, c) {
  const view = paymentView(s, c)
  if (!view) return null
  const p = findProvider(s, c.providerId)
  const held = view.hold.held
  const release = view.split.deposit
  return { short: p?.short ?? p?.name ?? null, held, release, stays: Math.max(0, held - release), check: canReleaseDeposit(s, c) }
}

function ReleaseBody({ c, onOpenChange }) {
  const t = useTranslations('cases.paymentDialogs')
  const { locale, money } = useFormatters()
  const refusal = useRefusal()
  const live = useStore((s) => model(s, c), (a, b) => JSON.stringify(a) === JSON.stringify(b))
  const [m, freeze] = useFrozen(live)
  const [error, setError] = React.useState(null)
  const errId = React.useId()
  if (!m) return null
  const blocked = !m.check.ok ? refusal(m.check.reason) : null
  const provider = pick(m.short, locale)

  const submit = () => {
    freeze()
    const res = releaseDeposit(c.id, { fail: isReleaseSim() })
    if (!res?.ok) {
      if (res?.reason === 'bank') {
        setReleaseFailed(c.id, true)
        onOpenChange(false)
        return
      }
      setError(refusal(res?.reason))
      return
    }
    setReleaseFailed(c.id, false)
    notify.success(t('toasts.released.title'), { description: t('toasts.released.body', { provider }) })
    onOpenChange(false)
  }

  const notice = error ?? blocked
  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('release.title', { provider, toProvider: locale === 'ar' ? arTo(provider) : provider })}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('release.desc', { amount: money(m.release) })}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <dl className="flex flex-col divide-y divide-border">
          <Kv label={t('release.held')} value={money(m.held)} />
          <Kv label={t('release.released')} value={money(m.release)} />
          <Kv label={t('release.stays')} value={money(m.stays)} />
        </dl>
        {notice ? (
          <RefusalAlert id={errId}>{notice}</RefusalAlert>
        ) : (
          <Alert variant="info">
            <AlertTitle>{t('release.info')}</AlertTitle>
          </Alert>
        )}
      </ResponsiveDialogBody>
      <DialogActions
        cancelLabel={t('cancel')}
        submitLabel={t('release.submit')}
        onCancel={() => onOpenChange(false)}
        onSubmit={submit}
        disabled={Boolean(notice)}
        describedBy={notice ? errId : undefined}
      />
    </>
  )
}

export function ReleaseDialog({ caseId, open, onOpenChange }) {
  return (
    <PaymentDialogShell caseId={caseId} open={open} onOpenChange={onOpenChange}>
      {(c) => <ReleaseBody c={c} onOpenChange={onOpenChange} />}
    </PaymentDialogShell>
  )
}
