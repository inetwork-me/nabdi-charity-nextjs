'use client'

// Shared bits of the Wave 4 offer dialogs (WAVE4_OFFERS_MAP §4): every dialog = ResponsiveDialog 512 with a body that
// re-mounts on each open (fresh defaults) and freezes its model once submitted, so the closing animation never shows
// the after-write state (e.g. a "blocked" notice after the offer was chosen).
import * as React from 'react'
import { useLocale } from 'next-intl'
import { Button } from '@/components/ui/button'
import { useStore } from '@/lib/store/use-store'
import { findCase } from '@/lib/domain/records'
import { formatHijri } from '@/lib/dates'
import { formatMoney } from '@/lib/money'
import { ResponsiveDialog, ResponsiveDialogContent, ResponsiveDialogFooter, useResponsiveDialogIsMobile } from '@/components/nabdi/responsive-dialog'

/** A counter that steps each time `open` turns true (use as the body key). */
export function useOpenKey(open) {
  const [state, setState] = React.useState({ open, key: 0 })
  if (open !== state.open) setState({ open, key: open ? state.key + 1 : state.key })
  return state.key
}

/**
 * The dialog shell: root + content 512; `children(c)` renders the body for the case (only when the case exists).
 * The body keeps its own state between store writes and starts over on every open.
 */
export function OfferDialogShell({ caseId, open, onOpenChange, children }) {
  const c = useStore((s) => findCase(s, caseId))
  const key = useOpenKey(Boolean(open))
  return (
    <ResponsiveDialog open={Boolean(open && c)} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent size="default">{c ? <React.Fragment key={key}>{children(c)}</React.Fragment> : null}</ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}

/** Live model until submit, then the model as it was at submit. */
export function useFrozen(live) {
  const [frozen, setFrozen] = React.useState(null)
  return [frozen ?? live, () => setFrozen(live)]
}

/** Footer in reading order [Outline «إلغاء», Primary] (primary rightmost in AR, stacked first in the Bottom Sheet). */
export function DialogActions({ cancelLabel, submitLabel, onCancel, onSubmit, disabled, describedBy }) {
  return (
    <ResponsiveDialogFooter>
      <Button type="button" variant="outline" onClick={onCancel} data-tour="dialog-cancel">
        {cancelLabel}
      </Button>
      <Button type="button" onClick={onSubmit} disabled={disabled} aria-describedby={describedBy} data-tour="dialog-confirm">
        {submitLabel}
      </Button>
    </ResponsiveDialogFooter>
  )
}

/** Field sizes inside the Bottom Sheet (below 768): xl 48 / Textarea xl. */
export function useFieldSize() {
  return useResponsiveDialogIsMobile() ? 'xl' : 'default'
}

export function useFormatters() {
  const locale = useLocale()
  return {
    locale,
    money: (h) => formatMoney(h, locale, { decimals: 'auto' }),
    day: (iso, year = false) => (iso ? formatHijri(String(iso).slice(0, 10), locale, { year }) : ''),
  }
}
