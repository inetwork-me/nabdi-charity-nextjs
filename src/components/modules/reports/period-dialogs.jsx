'use client'

// Reports overlays (WAVE7_REPORTS_MAP §5) — ResponsiveDialog (Bottom Sheet below 768).
// Export report (C 2025:2362 / EN 2027:6280, 512): «التقرير» Select (the 4 ready-made reports) · «من» / «إلى» Date
//   Fields (Hijri first, shared Date Picker, Gregorian caption under each; default = the period on screen) · «الصيغة»
//   Radio Choice Rows PDF (selected) / Excel · Checkbox «أرسل نسخة لإيميل المسؤولة المالية» (ticked; disabled with a
//   reason when there is no active finance user). Footer [Outline «إلغاء»][Primary «صدّر»] → useReportFiles().exportReport.
// Custom period (C 2025:2687 / EN 2027:6377, sm 400): «من» / «إلى» stacked → «اعرض التقرير» navigates to
//   `/reports?period=custom&from=&to=`. Both: From ≤ To (error under the dates), To ≤ today (picker max).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { RadioGroup } from '@/components/ui/radio-group'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { DateField } from '@/components/nabdi/date-field'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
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
import { useStore } from '@/lib/store/use-store'
import { READY_REPORTS } from '@/lib/domain/reports'
import { reportCopyRecipient } from '@/lib/domain/report-actions'
import { useReportFiles } from './files'

/** Re-mount the body on every open (fresh defaults). */
function useOpenKey(open) {
  const [key, setKey] = React.useState(0)
  const [wasOpen, setWasOpen] = React.useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setKey((k) => k + 1)
  }
  return key
}

/** From / To Date Fields with the Gregorian caption; stacked = one under the other (Custom period). */
function DateRange({ ns, range, setRange, stacked = false }) {
  const t = useTranslations(ns)
  const locale = useLocale()
  const mobile = useResponsiveDialogIsMobile()
  const ids = { from: React.useId(), to: React.useId(), err: React.useId() }
  const bad = Boolean(range.from && range.to && range.from > range.to)
  const field = (key) => (
    <Field data-invalid={key === 'to' && bad ? true : undefined} className="min-w-0 flex-1">
      <FieldLabel htmlFor={ids[key]}>{t(key)}</FieldLabel>
      <DateField
        id={ids[key]}
        value={range[key]}
        onChange={(v) => setRange((r) => ({ ...r, [key]: v }))}
        today={DEMO_TODAY}
        maxDate={DEMO_TODAY}
        size={mobile ? 'xl' : 'default'}
        invalid={key === 'to' && bad}
        aria-describedby={key === 'to' && bad ? `${ids[key]}-g ${ids.err}` : `${ids[key]}-g`}
        className="w-full min-w-0"
      />
      <FieldDescription id={`${ids[key]}-g`} className="type-caption">
        {range[key] ? formatGregorian(range[key], locale, { month: 'long' }) : ''}
      </FieldDescription>
    </Field>
  )
  return (
    <div className="flex flex-col gap-1">
      <div className={stacked ? 'flex flex-col gap-4' : 'flex gap-3 max-sm:flex-col'}>
        {field('from')}
        {field('to')}
      </div>
      {bad && <FieldError id={ids.err}>{t('rangeError')}</FieldError>}
    </div>
  )
}

const rangeOk = (r) => Boolean(r.from && r.to && r.from <= r.to)

function ExportBody({ initial, onClose }) {
  const t = useTranslations('reports')
  const tc = useTranslations('common')
  const files = useReportFiles()
  const recipient = useStore(reportCopyRecipient)
  const [report, setReport] = React.useState('spending')
  const [range, setRange] = React.useState(initial)
  const [format, setFormat] = React.useState('pdf')
  const [copy, setCopy] = React.useState(true)
  const [busy, setBusy] = React.useState(false)
  const [refusal, setRefusal] = React.useState(null)
  const ids = { report: React.useId(), fmt: React.useId() }
  const submit = async () => {
    setBusy(true)
    setRefusal(null)
    const res = await files.exportReport({ report, from: range.from, to: range.to, format, copy: copy && Boolean(recipient) })
    setBusy(false)
    if (res?.ok) onClose()
    else if (res?.reason === 'role') setRefusal(tc('errors.forbidden'))
    else if (res?.reason === 'range') setRefusal(t('export.rangeError'))
  }
  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('export.title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('export.desc')}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <Field data-tour="export-report">
          <FieldLabel htmlFor={ids.report}>{t('export.report')}</FieldLabel>
          <ResponsiveSelect
            id={ids.report}
            title={t('export.report')}
            value={report}
            onValueChange={setReport}
            options={READY_REPORTS.map((r) => ({ value: r.key, label: t(`ready.items.${r.key}.title`) }))}
            className="w-full"
          />
        </Field>
        <DateRange ns="reports.export" range={range} setRange={setRange} />
        <div role="group" aria-labelledby={ids.fmt} className="flex flex-col gap-3">
          <span id={ids.fmt} className="type-label-sm text-foreground">
            {t('export.format')}
          </span>
          <RadioGroup value={format} onValueChange={setFormat} aria-labelledby={ids.fmt} className="gap-3" data-tour="export-format">
            <ChoiceRow control="radio" value="pdf" label={t('export.pdf')} className="max-lg:min-h-11" />
            <ChoiceRow control="radio" value="excel" label={t('export.excel')} className="max-lg:min-h-11" />
          </RadioGroup>
        </div>
        <ChoiceRow
          label={t('export.copy')}
          data-tour="export-copy"
          description={recipient ? undefined : t('export.copyNone')}
          checked={copy && Boolean(recipient)}
          disabled={!recipient}
          onCheckedChange={(v) => setCopy(v === true)}
          className="max-lg:min-h-11"
        />
        {refusal && (
          <Alert variant="destructive" live>
            <AlertTitle>{refusal}</AlertTitle>
          </Alert>
        )}
      </ResponsiveDialogBody>
      <ResponsiveDialogFooter>
        <Button type="button" variant="outline" onClick={onClose} data-tour="dialog-cancel">
          {t('export.cancel')}
        </Button>
        <Button type="button" onClick={submit} disabled={busy || !rangeOk(range)} loading={busy} data-tour="dialog-confirm">
          {t('export.submit')}
        </Button>
      </ResponsiveDialogFooter>
    </>
  )
}

/** initial = { from, to } (the period on screen). */
export function ExportReportDialog({ open, onOpenChange, initial }) {
  const key = useOpenKey(open)
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent size="default">
        <ExportBody key={key} initial={initial} onClose={() => onOpenChange(false)} />
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}

function CustomBody({ initial, onSubmit, onClose }) {
  const t = useTranslations('reports.customDialog')
  const [range, setRange] = React.useState(initial)
  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('desc')}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <DateRange ns="reports.customDialog" range={range} setRange={setRange} stacked />
      </ResponsiveDialogBody>
      <ResponsiveDialogFooter>
        <Button type="button" variant="outline" onClick={onClose} data-tour="dialog-cancel">
          {t('cancel')}
        </Button>
        <Button type="button" disabled={!rangeOk(range)} onClick={() => onSubmit(range)} data-tour="dialog-confirm">
          {t('submit')}
        </Button>
      </ResponsiveDialogFooter>
    </>
  )
}

/** onSubmit({ from, to }) — the page navigates to the custom report. */
export function CustomPeriodDialog({ open, onOpenChange, initial, onSubmit }) {
  const key = useOpenKey(open)
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent size="sm">
        <CustomBody key={key} initial={initial} onSubmit={onSubmit} onClose={() => onOpenChange(false)} />
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}
