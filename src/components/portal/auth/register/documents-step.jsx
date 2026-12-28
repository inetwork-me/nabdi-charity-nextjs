'use client'

// Register · Documents, step 2 of 3 (Figma A 17:4972 3 of 4 · 17:5737 4 of 4 · 20:8385 empty · 20:8909 upload failed;
// WAVE2_AUTH_MAP §3.3, §3.4, §3.12, §3.13). RequiredDocsHead (count chip + 6 px meter) + the four REG_DOCS rows.
// A failed attempt (over 10 MB / wrong type) is kept here per document until the next good upload.
// «كمّل» stays focusable while disabled (aria-disabled) and is described by the hint naming what is missing.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { formatHijri } from '@/lib/dates'
import { withBase } from '@/lib/demo'
import { REG_DOCS, docsDone, uploadDoc } from '@/lib/domain/auth'
import { Icon } from '@/components/icons'
import { notify } from '@/components/nabdi/notify'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { DocList, RequiredDocsHead } from '@/components/portal/compositions/cases/documents'
import { ActionRow, kindKey, sizeText } from './shared'
import { UploadDialog } from './upload-dialog'

export function DocumentsStep({ reg, go }) {
  const t = useTranslations('auth.register')
  const tt = useTranslations('auth.toasts')
  const locale = useLocale()
  const listRef = React.useRef(null)
  const [failed, setFailed] = React.useState({}) // key → 'size' | 'type'
  const [dialog, setDialog] = React.useState({ open: false, key: null, n: 0 })
  const hintId = React.useId()

  const done = docsDone(reg)
  const total = REG_DOCS.length
  const complete = done >= total
  const missing = REG_DOCS.filter((k) => !reg.documents?.[k])
  const expiry = reg.details?.licenceExpiry

  const open = (key) => setDialog((d) => ({ open: true, key, n: d.n + 1 }))
  const setOpen = (v) => setDialog((d) => ({ ...d, open: v }))

  const meta = (key, doc) => {
    const kind = kindKey(doc.type, doc.name)
    return [
      kind && t(`documents.kinds.${kind}`),
      sizeText(t, doc.size),
      key === 'licence' && expiry && t('documents.validUntil', { date: formatHijri(expiry, locale) }),
      key === 'authLetter' && t('documents.signed'),
    ]
      .filter(Boolean)
      .join(' · ')
  }

  const docs = REG_DOCS.map((key) => {
    const doc = reg.documents?.[key]
    const name = t(`documents.names.${key}`)
    if (failed[key] && !doc)
      return {
        id: key,
        name,
        state: 'failed',
        meta: t(failed[key] === 'size' ? 'documents.tooBig' : 'documents.wrongType'),
        badgeLabel: t('documents.badges.failed'),
        actionLabel: t('documents.tryAgain'),
      }
    if (doc)
      return {
        id: key,
        name,
        state: 'uploaded',
        meta: meta(key, doc),
        badgeLabel: t('documents.badges.uploaded'),
        actionLabel: t('documents.replace'),
      }
    return {
      id: key,
      name,
      state: 'missing',
      meta: t(`documents.hints.${key}`),
      badgeLabel: t('documents.badges.missing'),
      actionLabel: t('documents.upload'),
    }
  })

  const onUpload = ({ meta: file, problem }) => {
    const key = dialog.key
    const reason = problem ?? (uploadDoc(key, file).ok ? null : 'type')
    if (reason) {
      setFailed((f) => ({ ...f, [key]: reason }))
    } else {
      setFailed(({ [key]: _gone, ...rest }) => rest)
      const count = REG_DOCS.filter((k) => k === key || reg.documents?.[k]).length
      notify.success(tt('uploaded.title'), {
        description: tt('uploaded.body', {
          doc: t(`documents.names.${key}`),
          done: count,
        }),
      })
    }
    setOpen(false)
  }

  // Focus back on the row's button (it may have turned from «ارفع» into «بدّل» or «جرّبوا مرة ثانية»).
  const focusRow = (e) => {
    e.preventDefault()
    const row = listRef.current?.querySelectorAll('[data-slot="doc-row"]')[REG_DOCS.indexOf(dialog.key)]
    row?.querySelector('button')?.focus()
  }

  const hint = complete
    ? null
    : missing.length === 1
      ? t('documents.hintOne', {
          doc: t(`documents.hintOneNames.${missing[0]}`),
        })
      : t('documents.hintAll')

  return (
    <>
      <Card className="gap-3 md:px-6 md:py-5" data-tour="register-docs">
        <RequiredDocsHead done={done} total={total} title={t('documents.head')} description={t('documents.desc')} />
        <Separator />
        <div ref={listRef}>
          <DocList docs={docs.map((d, i) => (i === docs.findIndex((x) => x.state !== 'uploaded') ? { ...d, actionTour: 'register-doc-upload' } : d))} onAction={(d) => open(d.id)} />
        </div>
      </Card>

      {!reg.documents?.authLetter && (
        <div className="flex flex-col gap-3 rounded-xl bg-primary-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="type-label text-foreground">{t('documents.template.title')}</p>
            <p className="type-body-sm text-muted-foreground">{t('documents.template.text')}</p>
          </div>
          <Button variant="outline" size="sm" className="self-end sm:self-auto" asChild>
            <a href={withBase('/templates/nabdi-authorisation-letter.pdf')} download data-tour="register-template">
              <Icon name="document-download" size={16} aria-hidden="true" />
              {t('documents.template.action')}
            </a>
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <ActionRow wizard>
          <Button type="button" variant="outline" onClick={() => go(1)} data-tour="register-back">
            {t('back')}
          </Button>
          <Button
            type="button"
            data-tour="register-continue"
            aria-disabled={!complete || undefined}
            aria-describedby={hint ? hintId : undefined}
            className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-primary"
            onClick={() => complete && go(3)}
          >
            {t('continue')}
          </Button>
        </ActionRow>
        {hint && (
          <p
            id={hintId}
            className={locale === 'ar' ? 'type-caption text-start text-muted-foreground' : 'type-caption text-end text-muted-foreground'}
          >
            {hint}
          </p>
        )}
      </div>

      <UploadDialog key={dialog.n} docKey={dialog.key} open={dialog.open} onOpenChange={setOpen} replacing={Boolean(reg.documents?.[dialog.key])} onUpload={onUpload} onCloseAutoFocus={focusRow} />
    </>
  )
}
