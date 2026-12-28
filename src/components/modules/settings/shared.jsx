'use client'

// Settings · shared bits: the field block (Label + DS control + error | hint), the end-of-form row (Outline «إلغاء» ·
// Primary «احفظ التغييرات», AR primary rightmost, role-blocked with the tooltip), the read-only note for users who
// can't edit a section, and the 2-up field row (stays 2-up at 768 as drawn).
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { ActionRow } from '@/components/portal/compositions/shared/form-group'
import { MaybeBlocked } from '@/components/modules/team/shared'

export const fid = (key) => `settings-${key}`
/** useStore isEqual for small form snapshots (keeps the same object while the values match). */
export const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b)

export function FieldBlock({ name, label, error, hint, control }) {
  const id = fid(name)
  const errId = error ? `${id}-error` : undefined
  const hintId = !error && hint ? `${id}-hint` : undefined
  return (
    <Field data-invalid={error ? true : undefined} data-tour={`field-${name}`}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {control({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': errId ?? hintId })}
      {error ? <FieldError id={errId}>{error}</FieldError> : hint ? <FieldDescription id={hintId}>{hint}</FieldDescription> : null}
    </Field>
  )
}

export function Row({ two = false, children }) {
  return <div className={cn('grid items-start gap-4', two && 'grid-cols-1 sm:grid-cols-2')}>{children}</div>
}

/** Focus the first field with an error (order = keys). */
export function focusFirst(keys, errors) {
  const first = keys.find((k) => errors[k])
  if (!first) return
  const el = document.getElementById(fid(first))
  ;(el && el.tagName === 'DIV' ? el.querySelector('button, input') : el)?.focus()
}

/** End-of-form row: Cancel (reset) · Save. canSave false → Save blocked with the admin-only tooltip. */
export function SaveRow({ onCancel, onSave, canSave = true, dirty = true }) {
  const t = useTranslations('settings')
  const label = t('save')
  return (
    <ActionRow className="max-sm:[&>*]:flex-1">
      <Button type="button" variant="outline" onClick={onCancel} disabled={!canSave || !dirty} data-tour="settings-cancel">
        {t('cancel')}
      </Button>
      <MaybeBlocked type="button" reason={canSave ? null : t('adminOnly')} label={label} onClick={onSave} data-tour="settings-save">
        {label}
      </MaybeBlocked>
    </ActionRow>
  )
}

export function ReadOnlyNote() {
  const t = useTranslations('settings')
  return (
    <Alert variant="info" icon="lock">
      <AlertDescription>{t('readOnly')}</AlertDescription>
    </Alert>
  )
}
