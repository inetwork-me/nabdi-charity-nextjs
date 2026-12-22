'use client'

// Register · Review, step 3 of 3 (Figma A 17:6280 / 17:6798 · EN 24:9220; WAVE2_AUTH_MAP §3.5).
// Two equal-height summary cards (Charity · Authorised contact; stacked below 640), the Documents card (4 of 4, 2 × 2),
// Alert info, the declaration (starts checked as drawn; «أرسل» is disabled while it is unticked).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { formatHijri } from '@/lib/dates'
import { REG_DOCS, docsDone, submitRegistration } from '@/lib/domain/auth'
import { Icon } from '@/components/icons'
import { notify } from '@/components/nabdi/notify'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { InfoRow } from '@/components/portal/auth/auth-layout'
import { StatusPill } from '@/components/portal/compositions/cases/case-card'
import { ActionRow, localized } from './shared'

function SummaryCard({ title, editLabel, onEdit, chip, children }) {
  const titleId = React.useId()
  return (
    <Card className="h-full gap-4 md:px-6 md:py-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <CardTitle as="h2" id={titleId}>
            {title}
          </CardTitle>
          {chip}
        </div>
        <Button type="button" variant="outline" size="sm" aria-describedby={titleId} onClick={onEdit}>
          <Icon name="edit-2" size={16} aria-hidden="true" />
          {editLabel}
        </Button>
      </div>
      {children}
    </Card>
  )
}

/** InfoRows with Separators between. rows: [[label, value, latin]] */
function Rows({ rows }) {
  return (
    <div className="flex flex-col gap-3">
      {rows.map(([label, value, latin], i) => (
        <React.Fragment key={label}>
          {i > 0 && <Separator />}
          <InfoRow label={label} value={value || '—'} latin={latin} />
        </React.Fragment>
      ))}
    </div>
  )
}

export function ReviewStep({ reg, go, leave }) {
  const t = useTranslations('auth.register')
  const tt = useTranslations('auth.toasts.sent')
  const locale = useLocale()
  const [declared, setDeclared] = React.useState(true)
  const d = reg.details ?? {}
  const v = (k) => localized(d[k], locale)
  const r = (k) => t(`review.rows.${k}`)
  const done = docsDone(reg)

  const submit = () => {
    if (!declared) return
    submitRegistration()
    notify.success(tt('title'), { description: tt('body') })
    leave('/register/status')
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <SummaryCard title={t('review.charity')} editLabel={t('review.edit')} onEdit={() => go(1)}>
          <Rows
            rows={[
              [r('name'), v('name')],
              [r('licence'), v('licence'), true],
              [r('licenceExpiry'), d.licenceExpiry ? formatHijri(d.licenceExpiry, locale) : ''],
              [r('city'), d.city ? t(`details.cities.${d.city}`) : ''],
              [r('vat'), v('vat'), true],
            ]}
          />
        </SummaryCard>
        <SummaryCard title={t('review.contact')} editLabel={t('review.edit')} onEdit={() => go(1)}>
          <Rows
            rows={[
              [r('name'), v('fullName')],
              [r('jobTitle'), v('jobTitle')],
              [r('mobile'), v('mobile'), true],
              [r('email'), v('email'), true],
              [r('nationalId'), v('nationalId'), true],
            ]}
          />
        </SummaryCard>
      </div>

      <SummaryCard
        title={t('review.documents')}
        editLabel={t('review.edit')}
        onEdit={() => go(2)}
        chip={
          <StatusPill tone="success" className="tabular-nums">
            {t('documents.count', {
              done: String(done),
              total: String(REG_DOCS.length),
            })}
          </StatusPill>
        }
      >
        <ul className="grid gap-3 sm:grid-cols-2">
          {REG_DOCS.map((k) => (
            <li key={k} className="flex items-center gap-2 type-body-sm text-foreground">
              <Icon name="tick-circle" size={16} className="shrink-0 text-success" aria-hidden="true" />
              {t(`documents.names.${k}`)}
            </li>
          ))}
        </ul>
      </SummaryCard>

      <Alert variant="info">
        <AlertDescription>{t('review.info')}</AlertDescription>
      </Alert>

      <ChoiceRow label={t('review.declaration')} checked={declared} onCheckedChange={(c) => setDeclared(c === true)} />

      <ActionRow wizard>
        <Button type="button" variant="outline" onClick={() => go(2)}>
          {t('back')}
        </Button>
        <Button type="button" disabled={!declared} onClick={submit} data-tour="register-submit">
          <Icon name="send-2" size={16} aria-hidden="true" />
          {t('review.submit')}
        </Button>
      </ActionRow>
    </>
  )
}
