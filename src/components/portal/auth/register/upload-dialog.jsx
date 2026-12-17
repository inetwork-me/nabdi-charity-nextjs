'use client'

// Upload document dialog (Figma A 21:9198 · EN 24:12976; WAVE2_AUTH_MAP §4.1): ResponsiveDialog 512 (Bottom Sheet below
// 768). Title per document (gap §8.9): «ارفعوا {name}» / "Upload the {name}". DS Dropzone (one file, ≤ 10 MB, PDF or
// photo) → the selected-file row («جاهز»). A file that fails the check still shows here (destructive reason); «ارفع»
// then closes and the documents list shows the row's failed state (§3.13). The letter gets a «تاريخ الخطاب» Hijri
// Date Field; the date is cosmetic (uploadDoc keeps name / size / type only).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { DEMO_TODAY } from '@/lib/dates'
import { DOC_TYPES, MAX_DOC_BYTES } from '@/lib/domain/auth'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { DateField } from '@/components/nabdi/date-field'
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
import { Dropzone } from '@/components/portal/compositions/cases/documents'
import { GregorianCaption, sizeText } from './shared'

/**
 * Props: { docKey, open, onOpenChange, onUpload({ meta, problem }) (the screen stores it / marks the row failed),
 * onCloseAutoFocus (focus back on the row's button) }.
 */
export function UploadDialog({ docKey, open, onOpenChange, onUpload, onCloseAutoFocus, replacing = false }) {
  const t = useTranslations('auth.register')
  const locale = useLocale()
  const [picked, setPicked] = React.useState(null) // { meta: { name, size, type }, problem: null | 'size' | 'type' }
  const [letterDate, setLetterDate] = React.useState(DEMO_TODAY)

  // The screen remounts this (key) on every open, so the state above starts fresh.
  if (!docKey) return null
  const docName = locale === 'ar' ? t(`documents.names.${docKey}`) : t(`documents.hintOneNames.${docKey}`)
  const bad = picked?.problem

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent size="default" onCloseAutoFocus={onCloseAutoFocus}>
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>{t('upload.title', { doc: docName })}</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>{t('upload.desc')}</ResponsiveDialogDescription>
        </ResponsiveDialogHeader>
        <ResponsiveDialogBody>
          <Dropzone
            multiple={false}
            types={DOC_TYPES}
            maxBytes={MAX_DOC_BYTES}
            error={false}
            title={t('upload.drop')}
            label={t('upload.choose')}
            hint=""
            onFiles={(metas) => setPicked({ meta: metas[0], problem: null })}
            onReject={(reason, meta) => setPicked({ meta, problem: reason })}
          />
          <div aria-live="polite">
            {picked && (
              <div data-slot="selected-file" className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                <IconTile icon="document-text" tone={bad ? 'destructive' : 'primary'} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate type-label-sm text-foreground">
                    <bdi>{picked.meta.name}</bdi>
                  </span>
                  <span className={cn('type-caption', bad ? 'text-destructive' : 'text-muted-foreground')}>
                    {bad
                      ? t(bad === 'size' ? 'documents.tooBig' : 'documents.wrongType')
                      : t('upload.readyMeta', {
                          size: sizeText(t, picked.meta.size),
                        })}
                  </span>
                </div>
                <Badge variant={bad ? 'destructive' : 'success'} tone="soft">
                  {bad ? t('documents.badges.failed') : t('upload.ready')}
                </Badge>
              </div>
            )}
          </div>
          {docKey === 'authLetter' && (
            <Field>
              <FieldLabel htmlFor="reg-letter-date">{t('upload.letterDate')}</FieldLabel>
              <DateField
                id="reg-letter-date"
                calendar="hijri"
                value={letterDate}
                onChange={setLetterDate}
                today={DEMO_TODAY}
                maxDate={DEMO_TODAY}
                aria-describedby="reg-letter-date-greg"
              />
              <GregorianCaption id="reg-letter-date-greg" iso={letterDate} />
            </Field>
          )}
        </ResponsiveDialogBody>
        <ResponsiveDialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-tour="dialog-cancel">
            {t('upload.cancel')}
          </Button>
          <Button type="button" disabled={!picked || (bad && replacing)} onClick={() => picked && onUpload(picked)} data-tour="dialog-confirm">
            {t('upload.upload')}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}
