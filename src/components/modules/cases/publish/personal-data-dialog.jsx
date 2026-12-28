'use client'

// «لقينا بيانات شخصية في الملف» (B 2011:7299 / EN 2013:24014, docs/WAVE3_CASES_MAP.md §4.3), width 512, close X.
// Findings rows (gap 8): muted, radius lg, padding 10 × 12, `eye-slash` 16 destructive + Label sm + Caption at the end.
// No DS component for the finding row (§9 gap 4): composed from tokens.
// «ارفع ملف ثاني» (and X / Esc) drops the file; «اخفها وكمّل» anonymises it (the caller adds it + the hidden toast).
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from '@/components/nabdi/responsive-dialog'

/** pending = { record, findings } | null. */
export function PersonalDataDialog({ pending, onDrop, onHide }) {
  const t = useTranslations('cases.publish.found')
  const listId = React.useId()
  return (
    <ResponsiveDialog open={Boolean(pending)} onOpenChange={(v) => !v && onDrop()}>
      <ResponsiveDialogContent>
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>{t('title')}</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>{pending ? t.rich('desc', { name: <bdi>{pending.record.name}</bdi> }) : null}</ResponsiveDialogDescription>
        </ResponsiveDialogHeader>
        <ResponsiveDialogBody>
          <p id={listId} className="sr-only">
            {t('listLabel')}
          </p>
          <ul aria-labelledby={listId} className="flex flex-col gap-2">
            {(pending?.findings ?? []).map((f) => (
              <li key={`${f.key}-${f.page}-${f.line}`} className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2.5">
                <Icon name="eye-slash" size={16} aria-hidden="true" className="shrink-0 text-destructive" />
                <span className="min-w-0 flex-1 type-label-sm text-foreground">{t(`items.${f.key}`)}</span>
                <span className="shrink-0 type-caption text-muted-foreground tabular-nums">{t('where', { page: f.page, line: f.line })}</span>
              </li>
            ))}
          </ul>
        </ResponsiveDialogBody>
        <ResponsiveDialogFooter>
          <Button type="button" variant="outline" onClick={onDrop} data-tour="found-another">
            {t('another')}
          </Button>
          <Button type="button" onClick={onHide} data-tour="found-hide">
            {t('hide')}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}
