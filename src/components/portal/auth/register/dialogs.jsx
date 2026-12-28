'use client'

// Register overlays (WAVE2_AUTH_MAP §4.2, §4.3): Terms (ResponsiveDialog 720, close X) and Saved for later
// (Alert Dialog 440, no X). Footers in reading order [outline, primary]; the DS footer puts the primary rightmost.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { notify } from '@/components/nabdi/notify'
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

const TERMS = ['a', 'b', 'c', 'd', 'e']

/** «شروط بوابة الجمعيات»: «إغلاق» and X close; «أوافق» ticks the terms (onAgree) and closes. */
export function TermsDialog({ open, onOpenChange, onAgree }) {
  const t = useTranslations('auth.register.terms')
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent size="lg">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>{t('title')}</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>{t('updated')}</ResponsiveDialogDescription>
        </ResponsiveDialogHeader>
        <ResponsiveDialogBody>
          {TERMS.map((k) => (
            <p key={k} className="type-body-sm text-foreground">
              {t(`items.${k}`)}
            </p>
          ))}
        </ResponsiveDialogBody>
        <ResponsiveDialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t('close')}
          </Button>
          <Button
            type="button"
            data-tour="terms-agree"
            onClick={() => {
              onAgree?.()
              onOpenChange(false)
            }}
          >
            {t('agree')}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}

/** «حفظنا طلبكم»: «كمّلوا التسجيل» stays on the step; «تمام، أكمّل بعدين» → saved toast + Sign in. */
export function SavedDialog({ open, onOpenChange }) {
  const t = useTranslations('auth.register.saved')
  const tt = useTranslations('auth.toasts.saved')
  const router = useRouter()
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-[min(440px,calc(100%-2rem))]">
        <AlertDialogHeader>
          <AlertDialogTitle>{t('title')}</AlertDialogTitle>
          <AlertDialogDescription>{t('desc')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-tour="saved-keep">{t('keep')}</AlertDialogCancel>
          <AlertDialogAction
            data-tour="saved-later"
            onClick={() => {
              notify.success(tt('title'), { description: tt('body') })
              router.push('/sign-in')
            }}
          >
            {t('later')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
