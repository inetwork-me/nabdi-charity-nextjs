'use client'

// None suit us (B 2017:5829 / EN 2019:16079; WAVE4_OFFERS_MAP §4.4). RadioGroup: reopen (selected; nested DS DateField
// «موعد العروض الجديد», default today + 14, Gregorian caption) / cancel case; «السبب (لكم بس)» Textarea. The count word
// in the desc («العروض الثلاثة») follows the open offers. → noneSuit → reopen «‏{id} انفتحت من جديد» success toast,
// or cancel = the Wave 3 «انلغت الحالة» info toast → onDone({ ok, caseId, mode }).
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { DEMO_TODAY } from '@/lib/clock'
import { addDays } from '@/lib/dates'
import { defaultReopenDeadline, openOffers } from '@/lib/domain/offers'
import { noneSuit } from '@/lib/domain/offer-actions'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { RadioGroup } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { DateField } from '@/components/nabdi/date-field'
import { notify } from '@/components/nabdi/notify'
import { ResponsiveDialogBody, ResponsiveDialogDescription, ResponsiveDialogHeader, ResponsiveDialogTitle } from '@/components/nabdi/responsive-dialog'
import { GregorianCaption } from '@/components/portal/compositions/shared/form-group'
import { DialogActions, OfferDialogShell, useFieldSize, useFormatters, useFrozen } from './shared'

function NoneBody({ c, onOpenChange, onDone }) {
  const t = useTranslations('offers')
  const tc = useTranslations('cases')
  const { day } = useFormatters()
  const size = useFieldSize()
  const liveCount = useStore((s) => openOffers(s, c.id).length)
  const [count, freeze] = useFrozen(liveCount)
  const [mode, setMode] = React.useState('reopen')
  const [deadline, setDeadline] = React.useState(() => defaultReopenDeadline())
  const [reason, setReason] = React.useState('')
  const [error, setError] = React.useState(null) // { field: 'date' | 'form', text }
  const ids = { legend: React.useId(), date: React.useId(), hint: React.useId(), err: React.useId(), reason: React.useId() }
  const dateError = error?.field === 'date' ? error.text : null

  const submit = () => {
    freeze()
    const res = noneSuit(c.id, { mode, deadline: mode === 'reopen' ? deadline : undefined, reason: reason.trim() })
    if (!res?.ok) {
      setError(res?.reason === 'badDeadline' ? { field: 'date', text: t('dialogs.none.errBadDeadline') } : { field: 'form', text: t('dialogs.none.errNotDeciding') })
      return
    }
    if (mode === 'reopen') {
      notify.success(t('toasts.reopened.title', { id: c.id }), { description: t('toasts.reopened.body', { date: day(deadline, true) }) })
    } else {
      notify.info(tc('toasts.cancelled.title'), { description: t('toasts.cancelled.body') })
    }
    onOpenChange(false)
    onDone?.({ ok: true, caseId: c.id, mode })
  }

  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('dialogs.none.title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('dialogs.none.desc', { count })}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <span id={ids.legend} className="sr-only">
          {t('dialogs.none.legend')}
        </span>
        <RadioGroup
          value={mode}
          onValueChange={(v) => {
            setMode(v)
            setError(null)
          }}
          aria-labelledby={ids.legend}
          className="gap-3"
          data-tour="none-options"
        >
          <ChoiceRow control="radio" value="reopen" label={t('dialogs.none.reopen')} description={t('dialogs.none.reopenDesc')} />
          {mode === 'reopen' && (
            <Field data-invalid={dateError ? true : undefined} className="ps-7" data-tour="none-deadline">
              <FieldLabel htmlFor={ids.date}>{t('dialogs.none.newDeadline')}</FieldLabel>
              <DateField
                id={ids.date}
                size={size}
                value={deadline}
                onChange={(v) => {
                  setDeadline(v)
                  setError(null)
                }}
                today={DEMO_TODAY}
                minDate={addDays(DEMO_TODAY, 1)}
                invalid={Boolean(dateError)}
                aria-describedby={dateError ? `${ids.hint} ${ids.err}` : ids.hint}
              />
              <GregorianCaption id={ids.hint} iso={deadline} localized />
              {dateError && <FieldError id={ids.err}>{dateError}</FieldError>}
            </Field>
          )}
          <ChoiceRow control="radio" value="cancel" data-tour="none-cancel" label={t('dialogs.none.cancelCase')} description={t('dialogs.none.cancelDesc')} />
        </RadioGroup>
        <Field>
          <FieldLabel htmlFor={ids.reason}>{t('dialogs.none.reason')}</FieldLabel>
          <Textarea id={ids.reason} data-tour="none-reason" size={size} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} />
        </Field>
        {error?.field === 'form' && (
          <Alert variant="destructive" live>
            <AlertTitle>{error.text}</AlertTitle>
          </Alert>
        )}
      </ResponsiveDialogBody>
      <DialogActions
        cancelLabel={t('dialogs.cancel')}
        submitLabel={t('dialogs.none.submit')}
        onCancel={() => onOpenChange(false)}
        onSubmit={submit}
        disabled={(mode === 'reopen' && !deadline) || error?.field === 'form'}
      />
    </>
  )
}

export function NoneSuitDialog({ caseId, open, onOpenChange, onDone }) {
  return (
    <OfferDialogShell caseId={caseId} open={open} onOpenChange={onOpenChange}>
      {(c) => <NoneBody c={c} onOpenChange={onOpenChange} onDone={onDone} />}
    </OfferDialogShell>
  )
}
