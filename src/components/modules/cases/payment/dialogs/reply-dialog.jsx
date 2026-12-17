'use client'

// Dispute reply (B 2022:4508 / EN 2023:12869; WAVE5_PAYMENTS_MAP §4.5). Title «ردك على الاعتراض {id}», desc «يشوفه
// المستشفى وفريق حل النزاعات في نبضي.»; «ردك» Textarea (the drawn sample is case-specific, so the field starts empty).
// → replyDispute(id, text) (appends a charity bubble to the thread) → «انضاف ردك» toast.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { findProvider } from '@/lib/domain/records'
import { canReplyDispute, caseDispute } from '@/lib/domain/payments'
import { replyDispute } from '@/lib/domain/payment-actions'
import { Field, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { notify } from '@/components/nabdi/notify'
import { ResponsiveDialogBody, ResponsiveDialogDescription, ResponsiveDialogHeader, ResponsiveDialogTitle } from '@/components/nabdi/responsive-dialog'
import { DialogActions, PaymentDialogShell, RefusalAlert, ltr, providerKind, useFieldSize, useFrozen, useRefusal } from './shared'

function model(s, c) {
  const d = caseDispute(s, c.id)
  return { disputeId: d?.id ?? c.disputeId ?? '', kind: providerKind(findProvider(s, c.providerId)), check: canReplyDispute(s, c) }
}

function ReplyBody({ c, onOpenChange }) {
  const t = useTranslations('cases.paymentDialogs')
  const size = useFieldSize()
  const refusal = useRefusal()
  const live = useStore((s) => model(s, c), (a, b) => JSON.stringify(a) === JSON.stringify(b))
  const [m, freeze] = useFrozen(live)
  const [text, setText] = React.useState('')
  const [error, setError] = React.useState(null)
  const ids = { text: React.useId(), err: React.useId() }
  const blocked = !m.check.ok ? refusal(m.check.reason) : null

  const submit = () => {
    freeze()
    const res = replyDispute(c.id, text.trim())
    if (!res?.ok) {
      setError(refusal(res?.reason))
      return
    }
    notify.success(t('toasts.replied.title'), { description: t('toasts.replied.body') })
    onOpenChange(false)
  }

  const notice = error ?? blocked
  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('reply.title', { id: ltr(m.disputeId) })}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('reply.desc', { kind: m.kind })}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <Field data-tour="reply-text">
          <FieldLabel htmlFor={ids.text}>{t('reply.text')}</FieldLabel>
          <Textarea
            id={ids.text}
            size={size}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setError(null)
            }}
            maxLength={1000}
            disabled={Boolean(blocked)}
          />
        </Field>
        <RefusalAlert id={ids.err}>{notice}</RefusalAlert>
      </ResponsiveDialogBody>
      <DialogActions
        cancelLabel={t('cancel')}
        submitLabel={t('reply.submit')}
        onCancel={() => onOpenChange(false)}
        onSubmit={submit}
        disabled={!text.trim() || Boolean(notice)}
        describedBy={notice ? ids.err : undefined}
      />
    </>
  )
}

export function ReplyDialog({ caseId, open, onOpenChange }) {
  return (
    <PaymentDialogShell caseId={caseId} open={open} onOpenChange={onOpenChange}>
      {(c) => <ReplyBody c={c} onOpenChange={onOpenChange} />}
    </PaymentDialogShell>
  )
}
