'use client'

// Shared bits of the Payment-tab dialogs (WAVE5_PAYMENTS_MAP §4). The dialog shell, frozen model, footer, field size
// and formatters are the Wave 4 offer-dialog ones (same ResponsiveDialog 512 / Bottom Sheet below md, body re-mounted
// on each open, footer [Outline «إلغاء»][Primary] with the primary rightmost in Arabic and last in English).
// Here: the kv rows, the refusal → copy mapping (domain guards' reasons) and the inline Destructive alert.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { Alert, AlertTitle } from '@/components/ui/alert'

export { DialogActions, OfferDialogShell as PaymentDialogShell, useFieldSize, useFormatters, useFrozen } from '@/components/modules/offers/dialogs/shared'

/** LTR isolate for ids / IBAN / codes inside a translated sentence. */
export const ltr = (s) => `\u2066${s}\u2069`

/** 'hospital' when the provider is a hospital (copy «المستشفى»), else 'other' («المزود»). */
export const providerKind = (p) => (/hospital/i.test(p?.name?.en ?? '') ? 'hospital' : 'other')

/** Key/value row of a dialog list (label muted at the start, value at the end). */
export function Kv({ label, value, strong = false }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <dt className="type-body-sm text-muted-foreground">{label}</dt>
      <dd className={strong ? 'text-end type-label text-foreground' : 'text-end type-label-sm text-foreground'}>{value}</dd>
    </div>
  )
}

/** reason ('role', 'noItems', …) → copy. scope picks a dialog-specific key first (e.g. approve.notConfirmed). */
export function useRefusal() {
  const t = useTranslations('cases.paymentDialogs.refusal')
  return React.useCallback(
    (reason, scope) => {
      const scoped = scope && reason ? `${scope}${reason[0].toUpperCase()}${reason.slice(1)}` : null
      if (scoped && t.has(scoped)) return t(scoped)
      return reason && t.has(reason) ? t(reason) : t('generic')
    },
    [t],
  )
}

/** The refusal of the last submit (or a pre-check), as a Destructive alert announced to screen readers. */
export function RefusalAlert({ id, children }) {
  if (!children) return null
  return (
    <Alert variant="destructive" id={id} live>
      <AlertTitle>{children}</AlertTitle>
    </Alert>
  )
}
