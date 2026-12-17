'use client'

// Help article (WAVE7_NOTIFICATIONS_HELP_MAP §5.1, C 2016:9332 / EN 2019:16925): a centred Dialog 720 (Figma; the
// brief's "sheet" is superseded), Bottom Sheet below 768. Header: title + «قراءة 3 دقايق · آخر تحديث 1 رجب 1448».
// Body: heading + paragraph per section. Footer [Outline «سكّر»][Primary «أفادني»]; «أفادني» logs the vote, closes
// and says a small thanks (Success toast, not drawn — decided).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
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
import { notify } from '@/components/nabdi/notify'
import { formatHijri } from '@/lib/dates'
import { pick } from '@/lib/format'
import { articleById } from '@/lib/domain/help'
import { markHelpful } from '@/lib/domain/help-actions'

export function ArticleDialog({ articleId, open, onOpenChange }) {
  const t = useTranslations('help')
  const locale = useLocale()
  const a = articleById(articleId)
  const helpful = () => {
    if (a) markHelpful(a.id)
    onOpenChange(false)
    notify.success(t('article.thanks'))
  }
  return (
    <ResponsiveDialog open={Boolean(open && a)} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent size="lg">
        {a ? (
          <>
            <ResponsiveDialogHeader>
              <ResponsiveDialogTitle>{pick(a.title, locale)}</ResponsiveDialogTitle>
              <ResponsiveDialogDescription>
                {t('article.meta', { read: t('readTime', { minutes: a.minutes }), date: formatHijri(a.updated, locale) })}
              </ResponsiveDialogDescription>
            </ResponsiveDialogHeader>
            <ResponsiveDialogBody>
              <div className="flex flex-col gap-4">
                {a.sections.map((x, i) => (
                  <section key={i} className="flex flex-col gap-1">
                    <h3 className="type-label text-foreground">{pick(x.heading, locale)}</h3>
                    <p className="type-body-sm text-muted-foreground">{pick(x.body, locale)}</p>
                  </section>
                ))}
              </div>
            </ResponsiveDialogBody>
            <ResponsiveDialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-tour="dialog-cancel">
                {t('article.close')}
              </Button>
              <Button type="button" onClick={helpful} data-tour-fallback="dialog-cancel">
                {t('article.helpful')}
              </Button>
            </ResponsiveDialogFooter>
          </>
        ) : null}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}
