'use client'

// Profile · Documents (C 2007:3029 · EN 2011:10848; map §3.6). Main «المستندات» + Outline sm «أضف مستند»; doc rows
// (Icon tile + name + meta «3 رجب 1447 · ملف PDF» + visibility badge «داخلي» / Success «للمزود بعد الإخفاء» + Outline
// sm `eye` «شوف»). Side «مين يشوف المستندات؟». «شوف» downloads a generated demo copy (PDF, client-side) — the real
// files never leave the browser in this demo. «أضف مستند» (not drawn here) = the Cases Add-document pattern (Dropzone
// + Internal / Shared radio). Internal documents are hidden from roles without `socialAssessment`; adding needs
// `editBeneficiaries`.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { pick } from '@/lib/format'
import { formatHijri } from '@/lib/dates'
import { DEMO_TODAY } from '@/lib/clock'
import { useCan } from '@/lib/domain/session'
import { currentCase } from '@/lib/domain/beneficiaries'
import { addBeneficiaryDocument } from '@/lib/domain/beneficiary-actions'
import { documentPdf, downloadBlob } from '@/lib/pdf'
import { Icon } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { RadioGroup } from '@/components/ui/radio-group'
import { ChoiceRow } from '@/components/nabdi/choice-row'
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
import { IconTile } from '@/components/portal/icon-tile'
import { CaseCard } from '@/components/portal/compositions/cases/case-card'
import { DocsCardHead, Dropzone } from '@/components/portal/compositions/cases/documents'
import { SideCardHead } from '@/components/modules/cases/detail/parts'
import { Id, MaybeBlocked, RLM, useBenText } from '../shared'
import { ProfileColumns } from './details-tab'

const clean = (s) => String(s ?? '').replace(/[‎‏‪-‮⁦-⁩]/g, '')

function DocRow({ doc, onView }) {
  const t = useTranslations('beneficiaries.profile.docs')
  const x = useBenText()
  const name = pick(doc.name, x.locale)
  const type = t(doc.kind === 'pdf' ? 'pdf' : 'image')
  const date = formatHijri(doc.on, x.locale)
  const meta = doc.caseId ? (
    <>
      {x.locale === 'ar' ? RLM : null}
      <Id>{doc.caseId}</Id> · {date}
    </>
  ) : (
    t('meta', { date, type })
  )
  const shared = doc.visibility === 'shared'
  return (
    <div className="flex min-h-[74px] items-center gap-3 py-3">
      <IconTile icon={doc.kind === 'pdf' ? 'document-text' : 'gallery'} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate type-label text-foreground">
          <bdi>{name}</bdi>
        </span>
        <span className="type-caption text-muted-foreground">{meta}</span>
      </span>
      <span className="flex shrink-0 flex-wrap items-center justify-end gap-2 md:gap-3">
        <Badge variant={shared ? 'success' : 'secondary'} tone="soft">
          {t(shared ? 'shared' : 'internal')}
        </Badge>
        <Button type="button" variant="outline" size="sm" className="max-lg:min-h-11" aria-label={t('viewFor', { name })} onClick={() => onView(doc)} data-tour="ben-doc-view">
          <Icon name="eye" size={16} aria-hidden="true" />
          <span aria-hidden="true">{t('view')}</span>
        </Button>
      </span>
    </div>
  )
}

function AddDocBody({ state, b, onOpenChange }) {
  const t = useTranslations('beneficiaries')
  const td = useTranslations('beneficiaries.profile.docs.dialog')
  const x = useBenText()
  const [picked, setPicked] = React.useState(null)
  const [visibility, setVisibility] = React.useState('internal')
  const [error, setError] = React.useState(null)
  const c = currentCase(state, b)
  const gender = x.gender(b)
  const submit = () => {
    if (!picked) return
    const res = addBeneficiaryDocument(b.id, picked, { visibility })
    if (!res?.ok) {
      setError(res?.reason === 'type' ? td('errType') : res?.reason === 'size' ? td('errSize') : t('refusal.generic'))
      return
    }
    notify.success(t('toasts.docAdded.title'), { description: t('toasts.docAdded.body', { name: x.name(b) }) })
    onOpenChange(false)
  }
  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{td('title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{td('desc', { name: x.name(b) })}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <Dropzone
          multiple={false}
          error={error}
          onFiles={(metas) => {
            setPicked(metas[0])
            setError(null)
          }}
          onReject={() => setPicked(null)}
        />
        {picked ? (
          <p className="type-body-sm text-foreground" aria-live="polite">
            <bdi>{picked.name}</bdi>
          </p>
        ) : null}
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 type-label-sm text-foreground">{td('visibility')}</legend>
          <RadioGroup value={visibility} onValueChange={setVisibility} className="gap-3" data-tour="ben-doc-visibility">
            <ChoiceRow control="radio" value="internal" label={td('internal')} description={td('internalDesc')} className="max-md:min-h-11" />
            <ChoiceRow
              control="radio"
              value="shared"
              disabled={!c}
              label={td('shared')}
              description={c ? td('sharedDesc', { gender, id: `⁦${c.id}⁩` }) : td('sharedNoCase', { gender })}
              className="max-md:min-h-11"
            />
          </RadioGroup>
        </fieldset>
      </ResponsiveDialogBody>
      <ResponsiveDialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-tour="dialog-cancel">
          {td('cancel')}
        </Button>
        <Button type="button" onClick={submit} disabled={!picked} data-tour="dialog-confirm">
          {td('submit')}
        </Button>
      </ResponsiveDialogFooter>
    </>
  )
}

export function DocumentsTab({ state, b }) {
  const t = useTranslations('beneficiaries.profile.docs')
  const tb = useTranslations('beneficiaries')
  const tc = useTranslations('common')
  const x = useBenText()
  const { allowed: internal } = useCan('socialAssessment')
  const { allowed: canAdd } = useCan('editBeneficiaries')
  const [adding, setAdding] = React.useState(false)
  const docs = (b.documents ?? []).filter((d) => internal || d.visibility === 'shared')

  const view = async (doc) => {
    try {
      const name = clean(pick(doc.name, x.locale))
      const blob = await documentPdf({
        dir: x.locale === 'ar' ? 'rtl' : 'ltr',
        title: name,
        subtitle: t('file.subtitle', { name: x.name(b), id: b.id }),
        sections: [
          {
            rows: [
              [t('file.type'), t(doc.kind === 'pdf' ? 'pdf' : 'image')],
              [t('file.added'), formatHijri(doc.on, x.locale)],
              [t('file.visibility'), t(doc.visibility === 'shared' ? 'shared' : 'internal')],
              doc.caseId ? [t('file.case'), doc.caseId] : null,
            ].filter(Boolean),
          },
          { rows: [{ text: t('file.demo') }] },
        ],
        footer: `${pick(state.data.charity?.name, x.locale)} · ${formatHijri(DEMO_TODAY, x.locale)}`,
      })
      downloadBlob(`${b.id}-${doc.id}.pdf`, blob)
      notify.success(tb('toasts.fileReady'))
    } catch {
      notify.error(tb('toasts.fileFailed'))
    }
  }

  const addLabel = t('add')
  const addButton = (
    <MaybeBlocked key="add" data-tour="ben-doc-add" type="button" variant="outline" size="sm" className="max-lg:min-h-11" label={addLabel} reason={canAdd ? null : tc('errors.forbidden')} onClick={() => setAdding(true)}>
      <Icon name="add" size={16} aria-hidden="true" />
      {addLabel}
    </MaybeBlocked>
  )

  const main = (
    <CaseCard data-tour="ben-docs">
      <DocsCardHead title={t('title')} action={[addButton]} />
      {docs.length ? (
        <div className="flex flex-col">
          {docs.map((d, i) => (
            <div key={d.id}>
              {i > 0 && <Separator />}
              <DocRow doc={d} onView={view} />
            </div>
          ))}
        </div>
      ) : (
        <p className="type-body-sm text-muted-foreground">{t('empty')}</p>
      )}
    </CaseCard>
  )
  const side = (
    <CaseCard>
      <SideCardHead title={t('who.title')} />
      <div className="flex flex-col divide-y divide-border">
        <div className="flex items-start gap-3 py-3">
          <Icon name="lock" size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
          <span className="flex flex-col gap-0.5">
            <span className="type-label-sm text-foreground">{t('who.internal')}</span>
            <span className="type-caption text-muted-foreground">{t('who.internalDesc')}</span>
          </span>
        </div>
        <div className="flex items-start gap-3 py-3">
          <Icon name="eye" size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-success" />
          <span className="flex flex-col gap-0.5">
            <span className="type-label-sm text-foreground">{t('who.shared')}</span>
            <span className="type-caption text-muted-foreground">{t('who.sharedDesc')}</span>
          </span>
        </div>
      </div>
    </CaseCard>
  )
  return (
    <>
      <ProfileColumns main={main} side={side} />
      <ResponsiveDialog open={adding} onOpenChange={setAdding}>
        <ResponsiveDialogContent size="default">{adding ? <AddDocBody state={state} b={b} onOpenChange={setAdding} /> : null}</ResponsiveDialogContent>
      </ResponsiveDialog>
    </>
  )
}
