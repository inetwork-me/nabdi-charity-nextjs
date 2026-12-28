'use client'

// Message the provider (B 2022:4411 / EN 2023:12827; WAVE5_PAYMENTS_MAP §4.4). Title «رسالة للمزود», desc «توصلهم في
// بوابة المزودين وبالإيميل، والرد يجيكم في الإشعارات.»; «الموضوع» DS Select over MESSAGE_SUBJECTS (only «الموعد
// والتجهيز» is drawn, preselected as drawn; the others are written here); «رسالتك» Textarea whose drawn sample is the
// placeholder, gendered for the case's beneficiary. Send waits for a message.
// → messageProvider(id, { subject, text }) → «انرسلت رسالتك» toast.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { findBeneficiary } from '@/lib/domain/records'
import { MESSAGE_SUBJECTS, canMessageProvider } from '@/lib/domain/payments'
import { messageProvider } from '@/lib/domain/payment-actions'
import { Field, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { notify } from '@/components/nabdi/notify'
import { ResponsiveDialogBody, ResponsiveDialogDescription, ResponsiveDialogHeader, ResponsiveDialogTitle } from '@/components/nabdi/responsive-dialog'
import { DialogActions, PaymentDialogShell, RefusalAlert, useFieldSize, useFrozen, useRefusal } from './shared'

function model(s, c) {
  const sex = c?.medical?.sex ?? findBeneficiary(s, c.beneficiaryId)?.sex
  return { gender: sex === 'f' ? 'female' : 'male', check: canMessageProvider(s, c) }
}

function MessageBody({ c, onOpenChange }) {
  const t = useTranslations('cases.paymentDialogs')
  const size = useFieldSize()
  const refusal = useRefusal()
  const live = useStore((s) => model(s, c), (a, b) => JSON.stringify(a) === JSON.stringify(b))
  const [m, freeze] = useFrozen(live)
  const [subject, setSubject] = React.useState(MESSAGE_SUBJECTS[0])
  const [text, setText] = React.useState('')
  const [error, setError] = React.useState(null)
  const ids = { subject: React.useId(), text: React.useId(), err: React.useId() }
  const blocked = !m.check.ok ? refusal(m.check.reason) : null

  const submit = () => {
    freeze()
    const res = messageProvider(c.id, { subject, text: text.trim() })
    if (!res?.ok) {
      setError(refusal(res?.reason))
      return
    }
    notify.success(t('toasts.sent.title'), { description: t('toasts.sent.body') })
    onOpenChange(false)
  }

  const notice = error ?? blocked
  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('message.title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('message.desc')}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <Field data-tour="message-subject">
          <FieldLabel htmlFor={ids.subject}>{t('message.subject')}</FieldLabel>
          <ResponsiveSelect
            id={ids.subject}
            size={size}
            title={t('message.subject')}
            value={subject}
            onValueChange={(v) => {
              setSubject(v)
              setError(null)
            }}
            disabled={Boolean(blocked)}
            options={MESSAGE_SUBJECTS.map((k) => ({ value: k, label: t(`message.subjects.${k}`) }))}
            className="w-full"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={ids.text}>{t('message.text')}</FieldLabel>
          <Textarea
            id={ids.text}
            data-tour="message-text"
            size={size}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setError(null)
            }}
            placeholder={t('message.placeholder', { gender: m.gender })}
            maxLength={1000}
            disabled={Boolean(blocked)}
          />
        </Field>
        <RefusalAlert id={ids.err}>{notice}</RefusalAlert>
      </ResponsiveDialogBody>
      <DialogActions
        cancelLabel={t('cancel')}
        submitLabel={t('message.submit')}
        onCancel={() => onOpenChange(false)}
        onSubmit={submit}
        disabled={!text.trim() || Boolean(notice)}
        describedBy={notice ? ids.err : undefined}
      />
    </>
  )
}

export function MessageDialog({ caseId, open, onOpenChange }) {
  return (
    <PaymentDialogShell caseId={caseId} open={open} onOpenChange={onOpenChange}>
      {(c) => <MessageBody c={c} onOpenChange={onOpenChange} />}
    </PaymentDialogShell>
  )
}
