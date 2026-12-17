'use client'

// Approve invoice (B 2022:4166 / EN 2023:12684; WAVE5_PAYMENTS_MAP §4.2). Title «تعتمدون الفاتورة النهائية؟», desc
// «{total} شامل الضريبة · الفاتورة {id}»; kv from paymentView.approve: «نحرر من المحجوز» (fromHold) · «الإضافات
// تحوّلونها» (extras, only when > 0) · «يوصل المستشفى» (toProvider). Transfer box (muted) only when extras are due:
// «حوّلوا الإضافات {extras} لحساب نبضي» + bank (charity.nabdiHold.bankFull) · IBAN (LTR) · reference (the extras
// transaction id, e.g. CH-0309-EXT). ChoiceRow «تأكدنا إن العلاج انتهى والإضافات صحيحة» starts UNTICKED (Figma draws
// it ticked) and enables the primary. → approveInvoice(id, { confirmed: true }) → «اعتمدتوا الفاتورة» toast.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { pick } from '@/lib/format'
import { findProvider } from '@/lib/domain/records'
import { canApproveInvoice, invoiceView, paymentView } from '@/lib/domain/payments'
import { approveInvoice } from '@/lib/domain/payment-actions'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { notify } from '@/components/nabdi/notify'
import { ResponsiveDialogBody, ResponsiveDialogDescription, ResponsiveDialogHeader, ResponsiveDialogTitle } from '@/components/nabdi/responsive-dialog'
import { DialogActions, Kv, PaymentDialogShell, RefusalAlert, ltr, providerKind, useFormatters, useFrozen, useRefusal } from './shared'

function model(s, c) {
  const view = paymentView(s, c)
  const iv = invoiceView(s, c)
  if (!view || !iv) return null
  const hold = s.data.charity?.nabdiHold ?? {}
  return {
    total: iv.total,
    invoiceId: iv.invoice.providerRef ?? iv.invoice.id,
    approve: view.approve,
    extrasRef: view.extras?.id ?? `${c.id}-EXT`,
    bank: hold.bankFull ?? hold.bank ?? null,
    iban: hold.iban ?? hold.ibanMasked ?? '',
    kind: providerKind(findProvider(s, c.providerId)),
    check: canApproveInvoice(s, c),
  }
}

function ApproveBody({ c, onOpenChange }) {
  const t = useTranslations('cases.paymentDialogs')
  const { locale, money } = useFormatters()
  const refusal = useRefusal()
  const live = useStore((s) => model(s, c), (a, b) => JSON.stringify(a) === JSON.stringify(b))
  const [m, freeze] = useFrozen(live)
  const [confirmed, setConfirmed] = React.useState(false)
  const [error, setError] = React.useState(null)
  const errId = React.useId()
  if (!m) return null
  const blocked = !m.check.ok ? refusal(m.check.reason, 'approve') : null
  const extras = m.approve.extras > 0

  const submit = () => {
    freeze()
    const res = approveInvoice(c.id, { confirmed: true })
    if (!res?.ok) {
      setError(refusal(res?.reason, 'approve'))
      return
    }
    notify.success(t('toasts.approved.title'), { description: t('toasts.approved.body', { amount: money(res.released), extras: res.extras > 0 ? 'yes' : 'no' }) })
    onOpenChange(false)
  }

  const notice = error ?? blocked
  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('approve.title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('approve.desc', { total: money(m.total), id: ltr(m.invoiceId) })}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <dl className="flex flex-col divide-y divide-border" data-tour="approve-kv">
          <Kv label={t('approve.fromHold')} value={money(m.approve.fromHold)} />
          {extras && <Kv label={t('approve.extras')} value={money(m.approve.extras)} />}
          <Kv label={t('approve.toProvider', { kind: m.kind })} value={money(m.approve.toProvider)} />
        </dl>
        {extras && (
          <div className="flex flex-col gap-1 rounded-lg bg-muted px-4 py-3" data-tour="approve-transfer">
            <p className="type-label-sm text-foreground">{t('approve.transferTitle', { amount: money(m.approve.extras) })}</p>
            <dl className="flex flex-col">
              {m.bank && <Kv label={t('approve.bank')} value={pick(m.bank, locale)} />}
              <Kv
                label={t('approve.iban')}
                value={
                  <bdi dir="ltr" className="tabular-nums">
                    {m.iban}
                  </bdi>
                }
              />
              <Kv
                label={t('approve.reference')}
                value={
                  <bdi dir="ltr" className="tabular-nums">
                    {m.extrasRef}
                  </bdi>
                }
              />
            </dl>
          </div>
        )}
        {!blocked && (
          <ChoiceRow
            data-tour="approve-confirm"
            label={t('approve.confirm')}
            checked={confirmed}
            onCheckedChange={(v) => {
              setConfirmed(v === true)
              setError(null)
            }}
            className="max-lg:min-h-11"
          />
        )}
        <RefusalAlert id={errId}>{notice}</RefusalAlert>
      </ResponsiveDialogBody>
      <DialogActions
        cancelLabel={t('cancel')}
        submitLabel={t('approve.submit')}
        onCancel={() => onOpenChange(false)}
        onSubmit={submit}
        disabled={!confirmed || Boolean(notice)}
        describedBy={notice ? errId : undefined}
      />
    </>
  )
}

export function ApproveDialog({ caseId, open, onOpenChange }) {
  return (
    <PaymentDialogShell caseId={caseId} open={open} onOpenChange={onOpenChange}>
      {(c) => <ApproveBody c={c} onOpenChange={onOpenChange} />}
    </PaymentDialogShell>
  )
}
