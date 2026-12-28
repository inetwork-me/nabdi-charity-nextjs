'use client'

// Add document (B 2011:7407 / EN 2013:24058; WAVE3_CASES_MAP §4.4): ResponsiveDialog 512 (Bottom Sheet below 768).
// DS Dropzone (one file per add, PDF or image ≤ 10 MB) → the picked file as a DocRow; RadioGroup of two ChoiceRows:
// Shared with providers (default; anonymised before it's shared) · Internal, charity only (never sent).
// A shared PDF shows an info line that personal data is hidden in the providers' copy (not drawn). Primary →
// addCaseDocument (Documents list + a «docAdded» log event) → «انضاف المستند» toast.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { addCaseDocument } from '@/lib/domain/case-actions'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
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
import { DocRow, Dropzone } from '@/components/portal/compositions/cases/documents'
import { fileIcon, fileMeta } from '../detail/parts'
import { PersonalDataDialog } from '../publish/personal-data-dialog'

const isPdf = (m) => m.type === 'application/pdf' || /\.pdf$/i.test(m.name)

function AddBody({ caseId, onOpenChange, onDone }) {
  const t = useTranslations('cases')
  const locale = useLocale()
  const [picked, setPicked] = React.useState(null) // { name, size, type }
  const [visibility, setVisibility] = React.useState('shared')
  const shared = visibility === 'shared'
  const legendId = React.useId()

  const pickedRecord = picked && { name: picked.name, kind: isPdf(picked) ? 'pdf' : 'image', shared }

  // A shared file with personal data goes through «لقينا بيانات شخصية» first, like the Publish wizard.
  const [found, setFound] = React.useState(null) // { record, findings }
  const submit = (anonymised = false) => {
    if (!picked) return
    const res = addCaseDocument(caseId, picked, { shared, anonymised })
    if (res?.reason === 'personalData') return setFound({ record: res.record, findings: res.findings })
    if (!res?.ok) return
    setFound(null)
    notify.success(t('toasts.doc.title'), { description: t('toasts.doc.body') })
    onOpenChange(false)
    onDone?.()
  }

  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('dialogs.addDoc.title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('dialogs.addDoc.desc')}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <Dropzone multiple={false} onFiles={(metas) => setPicked(metas[0])} onReject={() => setPicked(null)} />
        <div aria-live="polite">
          {pickedRecord && (
            <DocRow
              dense
              name={picked.name}
              meta={fileMeta(t, pickedRecord, locale, { withVisibility: true })}
              icon={fileIcon(pickedRecord, locale)}
              state={shared ? 'uploaded' : 'internal'}
            />
          )}
        </div>
        <div role="group" aria-labelledby={legendId} className="flex flex-col gap-3">
          <span id={legendId} className="sr-only">
            {t('dialogs.addDoc.visibility')}
          </span>
          <RadioGroup value={visibility} onValueChange={setVisibility} className="gap-3" data-tour="case-doc-visibility">
            <ChoiceRow control="radio" value="shared" label={t('dialogs.addDoc.shared')} description={t('dialogs.addDoc.sharedDesc')} />
            <ChoiceRow control="radio" value="internal" label={t('dialogs.addDoc.internal')} description={t('dialogs.addDoc.internalDesc')} />
          </RadioGroup>
        </div>
        {picked && shared && isPdf(picked) && (
          <Alert variant="info">
            <AlertDescription>{t('dialogs.addDoc.willHide')}</AlertDescription>
          </Alert>
        )}
      </ResponsiveDialogBody>
      <ResponsiveDialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-tour="dialog-cancel">
          {t('dialogs.addDoc.cancel')}
        </Button>
        <Button type="button" onClick={() => submit()} disabled={!picked} data-tour="dialog-confirm">
          {t('dialogs.addDoc.submit')}
        </Button>
      </ResponsiveDialogFooter>
      <PersonalDataDialog
        pending={found}
        onDrop={() => {
          setFound(null)
          setPicked(null)
        }}
        onHide={() => submit(true)}
      />
    </>
  )
}

/** Props: { caseId, open, onOpenChange, onDone? }. The content unmounts when closed, so every open starts fresh. */
export function AddDocumentDialog({ caseId, open, onOpenChange, onDone }) {
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent size="default"><AddBody caseId={caseId} onOpenChange={onOpenChange} onDone={onDone} /></ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}
