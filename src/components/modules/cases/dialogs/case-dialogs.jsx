'use client'

// CONTRACT (Wave 3): the case dialogs used by the list row menu and the case detail page top.
// Callers rely only on these props:
//   <ExtendDialog caseId open onOpenChange onDone? />   — B 2011:7072; on success: store write + «تمدّد الموعد» toast, onDone()
//   <CancelCaseDialog caseId open onOpenChange onDone? /> — B 2011:7217; on confirm: store write + «انلغت الحالة» toast, onDone()
// WAVE3_CASES_MAP §4.1 / §4.2. The drawn count word («الأربعة» / "four") follows the case's sealed offers.
// Focus returns to the element that opened the dialog (Radix FocusScope).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { addDays } from '@/lib/dates'
import { DEMO_TODAY } from '@/lib/clock'
import { useStore } from '@/lib/store/use-store'
import { findCase } from '@/lib/domain/records'
import { EXTEND_MAX_DAYS, EXTEND_REASONS, extendLimit, offersOf } from '@/lib/domain/cases'
import { cancelCase, extendDeadline } from '@/lib/domain/case-actions'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { DateField } from '@/components/nabdi/date-field'
import { notify } from '@/components/nabdi/notify'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from '@/components/nabdi/responsive-dialog'
import { gregorian, hijri } from '../detail/parts'

const sealedCount = (s, id) => offersOf(s, id).filter((o) => o.status === 'sealed').length

/* ---------------- Extend deadline (ResponsiveDialog 512) ---------------- */

function ExtendBody({ c, sealed, onOpenChange, onDone }) {
  const t = useTranslations('cases')
  const locale = useLocale()
  const limit = extendLimit(c)
  const min = addDays(c.deadline, 1)
  // Drawn default: current deadline + 5 days (10 → 15 Rajab).
  const [date, setDate] = React.useState(() => {
    const d = addDays(c.deadline, 5)
    return d > limit ? limit : d
  })
  const [reason, setReason] = React.useState(EXTEND_REASONS[0])
  const [error, setError] = React.useState(null)
  const dateId = React.useId()
  const hintId = React.useId()
  const errId = React.useId()
  const reasonId = React.useId()

  const submit = () => {
    const res = extendDeadline(c.id, date, reason)
    if (!res?.ok) {
      setError(res?.reason === 'tooFar' ? t('dialogs.extend.errTooFar', { days: String(EXTEND_MAX_DAYS) }) : t('dialogs.extend.errNotLater'))
      return
    }
    notify.success(t('toasts.extended.title'), { description: t('toasts.extended.body', { date: hijri(date, locale) }) })
    onOpenChange(false)
    onDone?.()
  }

  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('dialogs.extend.title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('dialogs.extend.desc')}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <Field data-invalid={error ? true : undefined} data-tour="extend-date">
          <FieldLabel htmlFor={dateId}>{t('dialogs.extend.date')}</FieldLabel>
          <DateField
            id={dateId}
            value={date}
            onChange={(v) => {
              setDate(v)
              setError(null)
            }}
            today={DEMO_TODAY}
            minDate={min}
            maxDate={limit}
            invalid={Boolean(error)}
            aria-describedby={error ? `${hintId} ${errId}` : hintId}
          />
          <FieldDescription id={hintId} className="type-caption">
            {t('dialogs.extend.hint', { gregorian: gregorian(date, locale), days: EXTEND_MAX_DAYS })}
          </FieldDescription>
          {error && <FieldError id={errId}>{error}</FieldError>}
        </Field>
        <Field>
          <FieldLabel htmlFor={reasonId}>{t('dialogs.extend.reason')}</FieldLabel>
          <ResponsiveSelect
            id={reasonId}
            title={t('dialogs.extend.reason')}
            value={reason}
            onValueChange={setReason}
            options={EXTEND_REASONS.map((r) => ({ value: r, label: t(`extendReasons.${r}`) }))}
          />
        </Field>
        <Alert variant="info">
          <AlertTitle>{t('dialogs.extend.notify', { count: sealed })}</AlertTitle>
        </Alert>
      </ResponsiveDialogBody>
      <ResponsiveDialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-tour="dialog-cancel">
          {t('dialogs.extend.cancel')}
        </Button>
        <Button type="button" onClick={submit} disabled={!date} data-tour="dialog-confirm">
          {t('dialogs.extend.submit')}
        </Button>
      </ResponsiveDialogFooter>
    </>
  )
}

export function ExtendDialog({ caseId, open, onOpenChange, onDone }) {
  const c = useStore((s) => findCase(s, caseId))
  const sealed = useStore((s) => sealedCount(s, caseId))
  return (
    <ResponsiveDialog open={Boolean(open && c)} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent size="default">
        {c && <ExtendBody key={c.deadline} c={c} sealed={sealed} onOpenChange={onOpenChange} onDone={onDone} />}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}

/* ---------------- Cancel case (Alert Dialog 440, no close X) ---------------- */

export function CancelCaseDialog({ caseId, open, onOpenChange, onDone }) {
  const t = useTranslations('cases')
  const c = useStore((s) => findCase(s, caseId))
  const sealed = useStore((s) => sealedCount(s, caseId))
  const draft = c?.status === 'draft'

  const confirm = () => {
    const ok = cancelCase(caseId)
    if (ok) notify.info(t('toasts.cancelled.title'), draft ? undefined : { description: t('toasts.cancelled.body') })
    onOpenChange(false)
    if (ok) onDone?.()
  }

  return (
    <AlertDialog open={Boolean(open && c)} onOpenChange={onOpenChange}>
      <AlertDialogContent tone="destructive" className="max-w-[min(440px,calc(100%-2rem))]">
        <AlertDialogHeader>
          <AlertDialogTitle>{t('dialogs.cancel.title', { id: caseId })}</AlertDialogTitle>
          <AlertDialogDescription>{draft ? t('dialogs.cancel.descDraft') : t('dialogs.cancel.desc', { count: sealed })}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-tour="dialog-cancel">{t('dialogs.cancel.keep')}</AlertDialogCancel>
          <AlertDialogAction
            data-tour="dialog-confirm"
            onClick={(e) => {
              e.preventDefault()
              confirm()
            }}
          >
            {t('dialogs.cancel.confirm')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
