'use client'

// Open dispute (B 2022:4305 / EN 2023:12750; WAVE5_PAYMENTS_MAP §4.3). Title «افتح اعتراض على الفاتورة», desc «نوقف
// المبلغ المعترض عليه بس، والباقي نحرره للمستشفى عادي.»; «البنود المعترض عليها» = one ChoiceRow checkbox per EXTRA line
// («{label} · {amount}», sub = its approval state; the agreed-offer line can't be disputed); «السبب» = DS Select over
// DISPUTE_REASONS (only the first is drawn, the others are written here); «وضّحوا لنا» Textarea; Info alert «يرد عليكم
// فريق حل النزاعات…». Nothing is pre-ticked (Figma draws the brace ticked): the primary waits for ≥ 1 item + a reason.
// → openDispute(id, { items, reason, note }) → «انفتح الاعتراض {id}» toast.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { pick } from '@/lib/format'
import { findProvider } from '@/lib/domain/records'
import { DISPUTE_REASONS, canOpenDispute, invoiceView } from '@/lib/domain/payments'
import { openDispute } from '@/lib/domain/payment-actions'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Field, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { notify } from '@/components/nabdi/notify'
import { ResponsiveDialogBody, ResponsiveDialogDescription, ResponsiveDialogHeader, ResponsiveDialogTitle } from '@/components/nabdi/responsive-dialog'
import { DialogActions, PaymentDialogShell, RefusalAlert, ltr, providerKind, useFieldSize, useFormatters, useFrozen, useRefusal } from './shared'

function model(s, c) {
  const iv = invoiceView(s, c)
  if (!iv) return null
  return {
    extras: iv.extras.map((l) => ({ index: l.index, label: l.label, amount: l.amount, extra: l.extra, approvedOn: l.approvedOn ?? null })),
    kind: providerKind(findProvider(s, c.providerId)),
    check: canOpenDispute(s, c),
  }
}

function DisputeBody({ c, onOpenChange }) {
  const t = useTranslations('cases.paymentDialogs')
  const { locale, money, day } = useFormatters()
  const size = useFieldSize()
  const refusal = useRefusal()
  const live = useStore((s) => model(s, c), (a, b) => JSON.stringify(a) === JSON.stringify(b))
  const [m, freeze] = useFrozen(live)
  const [items, setItems] = React.useState([])
  const [reason, setReason] = React.useState('')
  const [note, setNote] = React.useState('')
  const [error, setError] = React.useState(null)
  const ids = { legend: React.useId(), reason: React.useId(), note: React.useId(), err: React.useId() }
  if (!m) return null
  const blocked = !m.check.ok ? refusal(m.check.reason) : null
  const sub = (l) => (l.extra === 'notPreApproved' ? t('dispute.notPreApproved') : l.approvedOn ? t('dispute.approvedOn', { date: day(l.approvedOn) }) : t('dispute.approved'))
  const toggle = (index, on) => {
    setItems((p) => (on ? [...new Set([...p, index])] : p.filter((i) => i !== index)))
    setError(null)
  }

  const submit = () => {
    freeze()
    const res = openDispute(c.id, { items, reason, note: note.trim() })
    if (!res?.ok) {
      setError(refusal(res?.reason))
      return
    }
    notify.success(t('toasts.disputed.title', { id: ltr(res.id) }), { description: t('toasts.disputed.body', { kind: m.kind }) })
    onOpenChange(false)
  }

  const notice = error ?? blocked
  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('dispute.title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('dispute.desc', { kind: m.kind })}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <fieldset className="flex flex-col gap-3" data-tour="dispute-items">
          <legend id={ids.legend} className="mb-3 type-label-sm text-foreground">
            {t('dispute.items')}
          </legend>
          {m.extras.map((l) => (
            <ChoiceRow
              key={l.index}
              label={t('dispute.item', { label: pick(l.label, locale), amount: money(l.amount) })}
              description={sub(l)}
              checked={items.includes(l.index)}
              onCheckedChange={(v) => toggle(l.index, v === true)}
              disabled={Boolean(blocked)}
              className="max-lg:min-h-11"
            />
          ))}
        </fieldset>
        <Field data-tour="dispute-reason">
          <FieldLabel htmlFor={ids.reason}>{t('dispute.reason')}</FieldLabel>
          <ResponsiveSelect
            id={ids.reason}
            size={size}
            title={t('dispute.reason')}
            placeholder={t('dispute.reasonPlaceholder')}
            value={reason || undefined}
            onValueChange={(v) => {
              setReason(v)
              setError(null)
            }}
            disabled={Boolean(blocked)}
            options={DISPUTE_REASONS.map((r) => ({ value: r, label: t(`dispute.reasons.${r}`) }))}
            className="w-full"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={ids.note}>{t('dispute.note')}</FieldLabel>
          <Textarea
            id={ids.note}
            size={size}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('dispute.notePlaceholder')}
            maxLength={500}
            disabled={Boolean(blocked)}
          />
        </Field>
        {notice ? (
          <RefusalAlert id={ids.err}>{notice}</RefusalAlert>
        ) : (
          <Alert variant="info">
            <AlertTitle>{t('dispute.info')}</AlertTitle>
          </Alert>
        )}
      </ResponsiveDialogBody>
      <DialogActions
        cancelLabel={t('cancel')}
        submitLabel={t('dispute.submit')}
        onCancel={() => onOpenChange(false)}
        onSubmit={submit}
        disabled={!items.length || !reason || Boolean(notice)}
        describedBy={notice ? ids.err : undefined}
      />
    </>
  )
}

export function DisputeDialog({ caseId, open, onOpenChange }) {
  return (
    <PaymentDialogShell caseId={caseId} open={open} onOpenChange={onOpenChange}>
      {(c) => <DisputeBody c={c} onOpenChange={onOpenChange} />}
    </PaymentDialogShell>
  )
}
