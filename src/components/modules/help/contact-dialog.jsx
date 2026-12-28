'use client'

// Contact support (WAVE7_NOTIFICATIONS_HELP_MAP §5.2, C 2016:9430 / EN 2019:16959): ResponsiveDialog 512 (Bottom
// Sheet below 768). «الموضوع» DS Select (the 6 Help topics + «الدفعات والفواتير» as drawn + «شي ثاني»), «الحالة
// (اختياري)» DS Select («بدون حالة» + the charity's cases «‏CH-0309 · تثبيت فقرات قطنية»), «رسالتكم» Textarea.
// Empty by default; `prefill` ({ topic, caseId }) comes from `/help?support=1&topic=…&case=…`. Send waits for a topic
// and a message → sendSupport → ticket SUP-48-1192… → Success toast «وصلت رسالتكم · رقم التذكرة …».
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Field, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { notify } from '@/components/nabdi/notify'
import { ResponsiveDialog, ResponsiveDialogBody, ResponsiveDialogContent, ResponsiveDialogDescription, ResponsiveDialogHeader, ResponsiveDialogTitle } from '@/components/nabdi/responsive-dialog'
import { DialogActions, useFieldSize, useOpenKey } from '@/components/modules/offers/dialogs/shared'
import { useStore } from '@/lib/store/use-store'
import { pick } from '@/lib/format'
import { CONTACT_TOPICS, supportCases, topicByKey } from '@/lib/domain/help'
import { sendSupport } from '@/lib/domain/help-actions'

const RLM = '‏'
const LRI = '⁦'
const PDI = '⁩'
const NONE = 'none'
const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b)

function ContactBody({ prefill, onClose }) {
  const t = useTranslations('help.contact')
  const th = useTranslations('help')
  const locale = useLocale()
  const size = useFieldSize()
  const cases = useStore((s) => supportCases(s).map((c) => ({ id: c.id, title: c.title })), sameJson)
  const [topic, setTopic] = React.useState(CONTACT_TOPICS.includes(prefill?.topic) ? prefill.topic : undefined)
  const [caseId, setCaseId] = React.useState(prefill?.caseId && cases.some((c) => c.id === prefill.caseId) ? prefill.caseId : NONE)
  const [message, setMessage] = React.useState('')
  const [error, setError] = React.useState(null)
  const ids = { topic: React.useId(), case: React.useId(), message: React.useId(), err: React.useId() }

  const topicLabel = (k) => (t.has(`topics.${k}`) ? t(`topics.${k}`) : pick(topicByKey(k)?.title, locale))
  const caseLabel = (c) => `${locale === 'ar' ? RLM : ''}${c.id} · ${pick(c.title, locale)}`

  const submit = () => {
    const res = sendSupport({ topic, caseId: caseId === NONE ? null : caseId, message })
    if (!res.ok) {
      setError(t('failed'))
      return
    }
    onClose()
    notify.success(th('toasts.sent.title'), { description: th('toasts.sent.body', { id: `${LRI}${res.id}${PDI}` }) })
  }

  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('desc')}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <Field data-tour="contact-topic">
          <FieldLabel htmlFor={ids.topic}>{t('topic')}</FieldLabel>
          <ResponsiveSelect
            id={ids.topic}
            size={size}
            title={t('topic')}
            placeholder={t('topicPlaceholder')}
            value={topic}
            onValueChange={(v) => {
              setTopic(v)
              setError(null)
            }}
            options={CONTACT_TOPICS.map((k) => ({ value: k, label: topicLabel(k) }))}
            className="w-full"
          />
        </Field>
        <Field data-tour="contact-case">
          <FieldLabel htmlFor={ids.case}>{t('case')}</FieldLabel>
          <ResponsiveSelect
            id={ids.case}
            size={size}
            title={t('case')}
            value={caseId}
            onValueChange={(v) => {
              setCaseId(v)
              setError(null)
            }}
            options={[{ value: NONE, label: t('noCase') }, ...cases.map((c) => ({ value: c.id, label: caseLabel(c) }))]}
            className="w-full"
          />
        </Field>
        <Field data-tour="contact-message">
          <FieldLabel htmlFor={ids.message}>{t('message')}</FieldLabel>
          <Textarea
            id={ids.message}
            size={size}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value)
              setError(null)
            }}
            placeholder={t('messagePlaceholder')}
            maxLength={2000}
          />
        </Field>
        {error && (
          <Alert variant="destructive" id={ids.err} live>
            <AlertTitle>{error}</AlertTitle>
          </Alert>
        )}
      </ResponsiveDialogBody>
      <DialogActions
        cancelLabel={t('cancel')}
        submitLabel={t('send')}
        onCancel={onClose}
        onSubmit={submit}
        disabled={!topic || !message.trim()}
        describedBy={error ? ids.err : undefined}
      />
    </>
  )
}

export function ContactDialog({ open, onOpenChange, prefill }) {
  const key = useOpenKey(Boolean(open))
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent size="default">
        <ContactBody key={key} prefill={prefill} onClose={() => onOpenChange(false)} />
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}
