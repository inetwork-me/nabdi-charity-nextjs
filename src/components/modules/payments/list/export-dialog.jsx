'use client'

// Export statement (map §5.2, C 2012:6202 / EN 2013:11023) — ResponsiveDialog 512 (Bottom Sheet below 768).
// Dates row: «من» / «إلى» Date Fields (Hijri first, shared Date Picker) with the computed Gregorian caption under each
// (formatGregorian — Figma's «22 نوفمبر» is wrong, 1 Jumada II = 11 Nov). Default = defaultExportRange() (first day of
// the previous Hijri month → today). «وش يشمل؟» 3 Checkbox Choice Rows (all ticked); «الصيغة» Radio Choice Rows PDF
// (selected) / Excel. Footer [Outline «إلغاء»][Primary «صدّر»]; Export disabled when nothing is included or from > to.
// → useStatementFiles().exportRange (logStatementExport role / range checks, file, «جهّزنا الكشف» toast with the range).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { RadioGroup } from '@/components/ui/radio-group'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { DateField } from '@/components/nabdi/date-field'
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  useResponsiveDialogIsMobile,
} from '@/components/nabdi/responsive-dialog'
import { DEMO_TODAY } from '@/lib/clock'
import { formatGregorian } from '@/lib/dates'
import { STATEMENT_INCLUDES, defaultExportRange } from '@/lib/domain/bills'
import { useStatementFiles } from '../files/statements'

function ExportBody({ onClose }) {
  const t = useTranslations('payments.export')
  const tc = useTranslations('common')
  const locale = useLocale()
  const files = useStatementFiles()
  const mobile = useResponsiveDialogIsMobile()
  const [range, setRange] = React.useState(() => defaultExportRange())
  const [include, setInclude] = React.useState(STATEMENT_INCLUDES)
  const [format, setFormat] = React.useState('pdf')
  const [busy, setBusy] = React.useState(false)
  const [refusal, setRefusal] = React.useState(null)
  const ids = { from: React.useId(), to: React.useId(), inc: React.useId(), fmt: React.useId(), err: React.useId() }
  const badRange = Boolean(range.from && range.to && range.from > range.to)
  const noInclude = include.length === 0
  const disabled = busy || badRange || noInclude || !range.from || !range.to

  const toggle = (key, on) => setInclude((list) => STATEMENT_INCLUDES.filter((k) => (k === key ? on : list.includes(k))))
  const submit = async () => {
    setBusy(true)
    setRefusal(null)
    const res = await files.exportRange({ from: range.from, to: range.to, include, format })
    setBusy(false)
    if (res?.ok) onClose()
    else if (res?.reason === 'role') setRefusal(tc('errors.forbidden'))
    else if (res?.reason === 'range') setRefusal(t('rangeError'))
    else if (res?.reason === 'empty') setRefusal(t('includeError'))
  }

  const dateField = (key) => (
    <Field data-invalid={key === 'to' && badRange ? true : undefined} className="min-w-0 flex-1">
      <FieldLabel htmlFor={ids[key]}>{t(key)}</FieldLabel>
      <DateField
        id={ids[key]}
        value={range[key]}
        onChange={(v) => setRange((r) => ({ ...r, [key]: v }))}
        today={DEMO_TODAY}
        maxDate={DEMO_TODAY}
        size={mobile ? 'xl' : 'default'}
        invalid={key === 'to' && badRange}
        aria-describedby={key === 'to' && badRange ? `${ids[key]}-g ${ids.err}` : `${ids[key]}-g`}
        className="w-full min-w-0"
      />
      <FieldDescription id={`${ids[key]}-g`} className="type-caption">
        {range[key] ? formatGregorian(range[key], locale) : ''}
      </FieldDescription>
    </Field>
  )

  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('desc')}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <div className="flex flex-col gap-1">
          <div className="flex gap-3 max-sm:flex-col" data-tour="export-dates">
            {dateField('from')}
            {dateField('to')}
          </div>
          {badRange && <FieldError id={ids.err}>{t('rangeError')}</FieldError>}
        </div>
        <div role="group" aria-labelledby={ids.inc} data-tour="export-include" className="flex flex-col gap-3">
          <span id={ids.inc} className="type-label-sm text-foreground">
            {t('include')}
          </span>
          {STATEMENT_INCLUDES.map((k) => (
            <ChoiceRow key={k} label={t(`includes.${k}`)} checked={include.includes(k)} onCheckedChange={(v) => toggle(k, v === true)} className="max-lg:min-h-11" />
          ))}
          {noInclude && <FieldError>{t('includeError')}</FieldError>}
        </div>
        <div role="group" aria-labelledby={ids.fmt} className="flex flex-col gap-3">
          <span id={ids.fmt} className="type-label-sm text-foreground">
            {t('format')}
          </span>
          <RadioGroup value={format} onValueChange={setFormat} aria-labelledby={ids.fmt} className="gap-3" data-tour="export-format">
            <ChoiceRow control="radio" value="pdf" label={t('pdf')} description={t('pdfDesc')} className="max-lg:min-h-11" />
            <ChoiceRow control="radio" value="excel" label={t('excel')} description={t('excelDesc')} className="max-lg:min-h-11" />
          </RadioGroup>
        </div>
        {refusal && (
          <Alert variant="destructive" live>
            <AlertTitle>{refusal}</AlertTitle>
          </Alert>
        )}
      </ResponsiveDialogBody>
      <ResponsiveDialogFooter>
        <Button type="button" variant="outline" onClick={onClose} data-tour="dialog-cancel">
          {t('cancel')}
        </Button>
        <Button type="button" onClick={submit} disabled={disabled} data-tour="dialog-confirm">
          {t('submit')}
        </Button>
      </ResponsiveDialogFooter>
    </>
  )
}

/** The body re-mounts on every open (fresh defaults). */
export function ExportStatementDialog({ open, onOpenChange }) {
  const [key, setKey] = React.useState(0)
  const [wasOpen, setWasOpen] = React.useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setKey((k) => k + 1)
  }
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent size="default">
        <ExportBody key={key} onClose={() => onOpenChange(false)} />
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}
