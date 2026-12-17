'use client'

// Payment tab page actions + dialogs (Wave 5, WAVE5_PAYMENTS_MAP §2, §4). Same contract as useCaseOffersTop:
// → null (not a payment status) | { actionSpecs: { ns: 'cases', export?, secondary?, primary? }, actionOverrides, dialogs }.
//   awaitingDeposit  export «أرسل للمستفيد» (not drawn) · secondary «راسل المزود» · primary «حرّر العربون»
//   booked           secondary «أرسل للمستفيد» (not drawn) · primary «راسل المزود»
//   invoice          export «نزّل الفاتورة» · secondary «افتح اعتراض» · primary «اعتمد الفاتورة»
//   dispute          export «نزّل الفاتورة» · primary «أضف رد»
//   completed        primary «نزّل تقرير الحالة»
// Below 1024 page-top folds export / secondary into ⋯ next to the round primary. Role blocks come from each spec's
// `ability` (route-top: disabled + «ما عندك صلاحية…»); state blocks are `disabledReason` overrides (release / send
// before the date is confirmed, a dispute on an invoice without extras). The tab body opens dialogs through
// usePaymentDialogRequest (e.g. 'release' from «جرّبوا مرة ثانية»). Called on every tab: no useSearchParams, and the
// only store read is a tiny selector.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { PAYMENT_ACTIONS } from '@/components/portal/pages/routes'
import { invoiceView, isPaymentCase } from '@/lib/domain/payments'
import { usePaymentDialogRequest } from './payment-ui'
import { usePaymentFiles } from './files'
import { ReleaseDialog } from './dialogs/release-dialog'
import { ApproveDialog } from './dialogs/approve-dialog'
import { DisputeDialog } from './dialogs/dispute-dialog'
import { MessageDialog } from './dialogs/message-dialog'
import { ReplyDialog } from './dialogs/reply-dialog'
import { SendBeneficiaryDialog } from './dialogs/send-dialog'

/** «أرسل للمستفيد» (not drawn on B 2004:4; brief §6f). Label in cases.paymentDialogs.top.send. */
export const SEND_TO_BENEFICIARY = { label: 'paymentDialogs.top.send', icon: 'send-2', ability: 'sendToBeneficiary' }

export const PAYMENT_DIALOGS = ['release', 'approve', 'dispute', 'message', 'reply', 'send']

/** The action slots per status (map §2 + the undrawn send action in a free slot). */
function slotsFor(status) {
  switch (status) {
    case 'awaitingDeposit':
      return { export: 'send', secondary: 'message', primary: 'release' }
    case 'booked':
      return { secondary: 'send', primary: 'message' }
    case 'invoice':
      return { export: 'downloadInvoice', secondary: 'dispute', primary: 'approve' }
    case 'dispute':
      return { export: 'downloadInvoice', primary: 'reply' }
    case 'completed':
      return { primary: 'caseReport' }
    default:
      return null
  }
}

const specOf = (key) => (key === 'send' ? SEND_TO_BENEFICIARY : PAYMENT_ACTIONS[key])

export function useCasePaymentTop(c) {
  const t = useTranslations('cases.paymentDialogs.top')
  const pay = isPaymentCase(c)
  const caseId = pay ? c.id : null
  const [open, setOpen] = React.useState(null) // one of PAYMENT_DIALOGS
  const [busy, setBusy] = React.useState(null) // a download in progress
  const files = usePaymentFiles(pay ? c : null)
  const openDialog = React.useCallback((name) => PAYMENT_DIALOGS.includes(name) && setOpen(name), [])
  usePaymentDialogRequest(caseId, openDialog)
  // Extras on the invoice (a dispute needs one): a number, so the selector stays cheap and stable.
  const extras = useStore((s) => (c?.status === 'invoice' ? (invoiceView(s, c)?.extras.length ?? 0) : 0))

  if (!pay) return null
  const slots = slotsFor(c.status)
  const download = (key, fn) => ({
    loading: busy === key,
    onClick: async () => {
      if (busy) return
      setBusy(key)
      try {
        await fn()
      } finally {
        setBusy(null)
      }
    },
  })
  const confirmed = Boolean(c.dateConfirmedAt && c.appointment)

  const overrideFor = (key) => {
    switch (key) {
      case 'release':
        return confirmed ? { onClick: () => setOpen('release') } : { disabledReason: t('releaseNotConfirmed') }
      case 'send':
        return confirmed ? { onClick: () => setOpen('send') } : { disabledReason: t('sendNotConfirmed') }
      case 'dispute':
        return extras > 0 ? { onClick: () => setOpen('dispute') } : { disabledReason: t('disputeNoExtras') }
      case 'approve':
      case 'message':
      case 'reply':
        return { onClick: () => setOpen(key) }
      case 'downloadInvoice':
        return download(key, files.invoice)
      case 'caseReport':
        return download(key, files.caseReport)
      default:
        return undefined
    }
  }

  const actionSpecs = { ns: 'cases' }
  const actionOverrides = {}
  for (const slot of ['export', 'secondary', 'primary']) {
    const key = slots?.[slot]
    if (!key) continue
    actionSpecs[slot] = specOf(key)
    actionOverrides[slot] = overrideFor(key)
  }

  const close = (o) => !o && setOpen(null)
  const dialogs = (
    <>
      <ReleaseDialog caseId={caseId} open={open === 'release'} onOpenChange={close} />
      <ApproveDialog caseId={caseId} open={open === 'approve'} onOpenChange={close} />
      <DisputeDialog caseId={caseId} open={open === 'dispute'} onOpenChange={close} />
      <MessageDialog caseId={caseId} open={open === 'message'} onOpenChange={close} />
      <ReplyDialog caseId={caseId} open={open === 'reply'} onOpenChange={close} />
      <SendBeneficiaryDialog c={c} open={open === 'send'} onOpenChange={close} />
    </>
  )
  return { actionSpecs, actionOverrides, dialogs }
}
