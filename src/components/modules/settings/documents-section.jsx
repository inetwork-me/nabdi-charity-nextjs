'use client'

// Settings › Documents & accreditation (C 2016:3952 · EN 2019:10353; map §3.6). Warning Alert for the first document
// expiring within 30 days (or expired) → «مستندات الاعتماد» rows (tile · name · meta · Soft badge · button):
// valid → Outline sm «شوف» (a generated view copy, PDF) · expiring / expired → Primary sm «جدّد» → Renew dialog ·
// under review (after a renewal, not drawn) → Info «نراجعه», meta «وصلنا الجديد … · ينتهي …», no button.
// «حالة الاعتماد» info rows. Renew = Dropzone (PDF / image ≤ 10 MB) + the new expiry (Date Field Hijri + Gregorian),
// Primary disabled until both → renewDocument → «وصلنا الخطاب». Renewing needs `editCharity`.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { formatGregorian, formatHijri, addDays } from '@/lib/dates'
import { DEMO_TODAY } from '@/lib/clock'
import { pick } from '@/lib/format'
import { documentPdf, downloadBlob } from '@/lib/pdf'
import { useStore } from '@/lib/store/use-store'
import { useCan } from '@/lib/domain/session'
import { documentsView, expiringDocument } from '@/lib/domain/settings'
import { renewDocument } from '@/lib/domain/settings-actions'
import { findUser } from '@/lib/domain/team'
import { Icon } from '@/components/icons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { DateField } from '@/components/nabdi/date-field'
import { notify } from '@/components/nabdi/notify'
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from '@/components/nabdi/responsive-dialog'
import { DocRow, Dropzone } from '@/components/portal/compositions/cases/documents'
import { InfoRows } from '@/components/portal/compositions/cases/case-card'
import { GroupCard } from '@/components/portal/compositions/shared/form-group'
import { IconTile } from '@/components/portal/icon-tile'
import { MaybeBlocked } from '@/components/modules/team/shared'

const TONE = { valid: 'success', expiring: 'warning', expired: 'destructive', review: 'info' }
const TILE = { valid: 'primary', expiring: 'warning', expired: 'destructive', review: 'info' }
const LTR = (s) => `⁦${s}⁩`
const RLM = '‏'

function useDocText() {
  const t = useTranslations('settings.documents')
  const locale = useLocale()
  const state = useStore()
  return React.useCallback(
    (d) => {
      const date = (iso, year = true) => formatHijri(iso, locale, { year })
      let meta
      if (d.status === 'review') meta = t('review', { date: date(d.review.sentAt.slice(0, 10), false), expires: date(d.review.expires) })
      else if (d.key === 'authId') meta = t('holder', { name: pick(findUser(state, d.holderUserId)?.name, locale), year: String(d.expiresYear ?? '') })
      else if (d.key === 'vat') meta = `${locale === 'ar' ? RLM : ''}${LTR(d.no)} · ${t('noExpiry')}`
      else if (d.status === 'expired') meta = t('expired', { date: date(d.expires) })
      else if (d.status === 'expiring') meta = t('expiresIn', { date: date(d.expires), days: d.days })
      else meta = d.no ? t('metaNo', { no: LTR(d.no), date: date(d.expires) }) : t('expiresIn', { date: date(d.expires), days: d.days })
      return { name: t(`names.${d.key}`), short: t(`short.${d.key}`), meta }
    },
    [t, locale, state],
  )
}

function RenewDialog({ doc, open, onOpenChange }) {
  const t = useTranslations('settings')
  const locale = useLocale()
  const text = useDocText()
  const [file, setFile] = React.useState(null)
  const [expires, setExpires] = React.useState('')
  const [error, setError] = React.useState(null)
  const close = (o) => {
    if (!o) {
      setFile(null)
      setExpires('')
      setError(null)
    }
    onOpenChange(o)
  }
  if (!doc) return null
  const { short } = text(doc)
  const letter = doc.key === 'authLetter'
  const min = addDays(doc.expires && doc.expires > DEMO_TODAY ? doc.expires : DEMO_TODAY, 1)
  const submit = () => {
    const res = renewDocument(doc.key, { file, expires })
    if (!res?.ok) {
      if (res?.errors?.expires) return setError(t(`renew.errors.${res.errors.expires}`))
      return notify.error(t('toasts.failed'), { description: t('toasts.role') })
    }
    const toast = letter ? 'docLetter' : 'doc'
    notify.success(t(`toasts.${toast}.title`), { description: t(`toasts.${toast}.body`) })
    close(false)
  }
  return (
    <ResponsiveDialog open={open} onOpenChange={close}>
      <ResponsiveDialogContent size="default">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>{t('renew.title', { doc: short })}</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>{t('renew.desc')}</ResponsiveDialogDescription>
        </ResponsiveDialogHeader>
        <ResponsiveDialogBody>
          <Dropzone multiple={false} onFiles={(m) => setFile(m[0])} onReject={() => setFile(null)} />
          <div aria-live="polite">{file ? <DocRow dense name={file.name} state="uploaded" /> : null}</div>
          <Field data-invalid={error ? true : undefined} data-tour="renew-expires">
            <FieldLabel htmlFor="renew-expires">{t('renew.expires')}</FieldLabel>
            <DateField
              id="renew-expires"
              calendar="hijri"
              invalid={Boolean(error)}
              aria-describedby="renew-expires-hint"
              value={expires || undefined}
              onChange={(v) => {
                setExpires(v)
                setError(null)
              }}
              today={DEMO_TODAY}
              minDate={min}
            />
            <FieldDescription id="renew-expires-hint" className={error ? 'text-destructive' : undefined}>
              {error ?? (expires ? formatGregorian(expires, locale, { month: 'long' }) : null)}
            </FieldDescription>
          </Field>
        </ResponsiveDialogBody>
        <ResponsiveDialogFooter>
          <Button type="button" variant="outline" onClick={() => close(false)} data-tour="dialog-cancel">
            {t('cancel')}
          </Button>
          <Button type="button" disabled={!file || !expires} onClick={submit} data-tour="dialog-confirm">
            {t(letter ? 'renew.submitLetter' : 'renew.submit')}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}

export function DocumentsSection() {
  const t = useTranslations('settings')
  const td = useTranslations('settings.documents')
  const locale = useLocale()
  const state = useStore()
  const can = useCan('editCharity').allowed
  const text = useDocText()
  const docs = React.useMemo(() => documentsView(state), [state])
  const warn = React.useMemo(() => expiringDocument(state), [state])
  const [renewKey, setRenewKey] = React.useState(null)
  const [lastKey, setLastKey] = React.useState(null)
  // `?renew=<docKey>` (Needs-action rows on Notifications / Dashboard) opens that document's Renew dialog once.
  const renewParam = useSearchParams().get('renew')
  const [paramUsed, setParamUsed] = React.useState(false)
  if (renewParam && !paramUsed && can && docs.some((d) => d.key === renewParam && (d.status === 'expiring' || d.status === 'expired'))) {
    setParamUsed(true)
    setRenewKey(renewParam)
  }
  if (renewKey && renewKey !== lastKey) setLastKey(renewKey)
  const renewDoc = docs.find((d) => d.key === (renewKey ?? lastKey)) ?? null
  const charity = state.data.charity

  const view = async (d) => {
    const { name, meta } = text(d)
    const blob = await documentPdf({
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      title: name,
      subtitle: td('pdfSubtitle'),
      sections: [
        {
          heading: pick(charity.name, locale),
          rows: [[td('statusLabel'), td(`status.${d.status}`)], [name, meta.replace(/[⁦-⁩‏]/g, '')], { text: td('pdfNote') }],
        },
      ],
      footer: pick(charity.name, locale),
    })
    downloadBlob(`nabdi-${d.key}.pdf`, blob)
  }

  const twin = (iso) => `${formatHijri(iso, locale)} · ${formatGregorian(iso, locale, { month: 'long' })}`

  return (
    <>
      {warn ? (
        <Alert variant="warning" icon="danger">
          <AlertDescription>{td(warn.status === 'expired' ? 'expiredAlert' : 'expiringAlert', { doc: text(warn).short, date: formatHijri(warn.expires, locale, { year: false }) })}</AlertDescription>
        </Alert>
      ) : null}
      <GroupCard title={td('title')} data-tour="docs-list">
        <ul className="flex flex-col divide-y divide-border">
          {docs.map((d) => {
            const { name, meta } = text(d)
            const renew = d.status === 'expiring' || d.status === 'expired'
            const actionLabel = renew ? td('renew') : td('view')
            return (
              <li key={d.key} className="flex flex-wrap items-center gap-3 py-3 md:min-h-[74px]">
                <IconTile icon="document-text" tone={TILE[d.status]} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="type-label text-foreground">{name}</span>
                  <span className="type-caption text-muted-foreground">{meta}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2 md:gap-3">
                  <Badge variant={TONE[d.status]} tone="soft">
                    {td(`status.${d.status}`)}
                  </Badge>
                  {d.status === 'review' ? null : renew ? (
                    <MaybeBlocked size="sm" reason={can ? null : t('adminOnly')} label={td('actionFor', { action: actionLabel, name })} onClick={() => setRenewKey(d.key)} aria-label={td('actionFor', { action: actionLabel, name })} data-tour="doc-renew">
                      <Icon name="refresh" size={16} aria-hidden="true" />
                      <span aria-hidden="true">{actionLabel}</span>
                    </MaybeBlocked>
                  ) : (
                    <Button type="button" variant="outline" size="sm" aria-label={td('actionFor', { action: actionLabel, name })} onClick={() => view(d)} data-tour="settings-doc-view">
                      <Icon name="eye" size={16} aria-hidden="true" />
                      <span aria-hidden="true">{actionLabel}</span>
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </GroupCard>
      <GroupCard title={td('accreditation')} data-tour="docs-accreditation">
        <InfoRows
          rows={[
            { key: 'status', label: td('statusLabel'), value: td('approved') },
            { key: 'since', label: td('since'), value: charity.accreditedOn ? twin(charity.accreditedOn) : '—' },
            { key: 'next', label: td('nextReview'), value: td('nextReviewValue') },
          ]}
        />
      </GroupCard>
      <RenewDialog doc={renewDoc} open={Boolean(renewKey)} onOpenChange={(o) => !o && setRenewKey(null)} />
    </>
  )
}
