'use client'

// Beneficiary dialogs (WAVE6_BENEFICIARIES_MAP §4), used by the profile page top and the list row ⋯ menu:
//   <ArchiveBeneficiaryDialog id open onOpenChange onDone? /> — Alert Dialog 440 (C 2009:7852). Title + body (second
//      sentence only with an open case) + a reason Select (not drawn: the Archived tab shows a reason, map §9.10;
//      options = the seed reasons + «سبب ثاني»). Outline «لا، خلّه» · Destructive «أرشف الملف» (disabled until a
//      reason is picked) → archiveBeneficiary → Info toast «انأرشف ملف محمد» → onDone (the caller goes to Archived).
//   <SendBeneficiaryFromProfile id open onOpenChange /> — the shared SendToBeneficiary block (C 2009:7724) about the
//      beneficiary's CURRENT case (appointment / code items from send-items.js). Never app-only. A printed copy is a
//      generated PDF download. → sendToBeneficiaryDirect → toast «انرسلت الرسالة لمحمد» — «وصلته على SMS وواتساب.»
//   useRestoreBeneficiary() → (id) => restore + Info toast «رجع ملف محمد».
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { getState } from '@/lib/store/store'
import { DEMO_TODAY } from '@/lib/clock'
import { formatHijri } from '@/lib/dates'
import { pick } from '@/lib/format'
import { findBeneficiary, findProvider } from '@/lib/domain/records'
import { ARCHIVE_REASONS, currentCase, firstName, genderOf } from '@/lib/domain/beneficiaries'
import { archiveBeneficiary, restoreBeneficiary, sendToBeneficiaryDirect } from '@/lib/domain/beneficiary-actions'
import { documentPdf, downloadBlob } from '@/lib/pdf'
import { Field, FieldLabel } from '@/components/ui/field'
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
import { notify } from '@/components/nabdi/notify'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { SendToBeneficiary } from '@/components/portal/compositions/records/send-to-beneficiary'
import { beneficiaryContacts } from '@/components/modules/cases/payment/dialogs/send-dialog'
import { buildSendItems } from '@/components/modules/cases/payment/dialogs/send-items'

const LTR = (s) => `⁦${s}⁩`

function useRefusalText() {
  const t = useTranslations('beneficiaries.refusal')
  return (reason) => (reason && t.has(reason) ? t(reason) : t('generic'))
}

/* ---------------- archive ---------------- */

function ArchiveBody({ b, openCase, onOpenChange, onDone }) {
  const t = useTranslations('beneficiaries')
  const locale = useLocale()
  const refusal = useRefusalText()
  const [reason, setReason] = React.useState(undefined)
  const reasonId = React.useId()
  const name = pick(b.name, locale)
  const gender = genderOf(b)

  const confirm = () => {
    const res = archiveBeneficiary(b.id, { reason })
    if (!res?.ok) {
      notify.error(t('toasts.actionFailed'), { description: refusal(res?.reason) })
      return
    }
    notify.info(t('toasts.archived.title', { name: firstName(name) }), { description: t('toasts.archived.body') })
    onOpenChange(false)
    onDone?.()
  }

  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>{t('archiveDialog.title', { name })}</AlertDialogTitle>
        <AlertDialogDescription>
          {t('archiveDialog.body', { gender })}
          {openCase ? ` ${t('archiveDialog.bodyCase', { gender, id: LTR(openCase.id) })}` : null}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <Field data-tour="ben-archive-reason">
        <FieldLabel htmlFor={reasonId}>{t('archiveDialog.reason')}</FieldLabel>
        <ResponsiveSelect
          id={reasonId}
          title={t('archiveDialog.reason')}
          value={reason}
          onValueChange={setReason}
          placeholder={t('archiveDialog.reasonPlaceholder')}
          options={ARCHIVE_REASONS.map((r) => ({ value: r, label: t(`archiveReasons.${r}`, { gender }) }))}
        />
      </Field>
      <AlertDialogFooter>
        <AlertDialogCancel data-tour="dialog-cancel">{t('archiveDialog.keep')}</AlertDialogCancel>
        <AlertDialogAction
          data-tour="dialog-confirm"
          disabled={!reason}
          onClick={(e) => {
            e.preventDefault()
            confirm()
          }}
        >
          {t('archiveDialog.confirm')}
        </AlertDialogAction>
      </AlertDialogFooter>
    </>
  )
}

export function ArchiveBeneficiaryDialog({ id, open, onOpenChange, onDone }) {
  const b = useStore((s) => findBeneficiary(s, id))
  const openCase = useStore((s) => (b ? currentCase(s, b) : null))
  return (
    <AlertDialog open={Boolean(open && b)} onOpenChange={onOpenChange}>
      <AlertDialogContent tone="destructive" className="max-w-[min(440px,calc(100%-2rem))]">
        {b && open ? <ArchiveBody b={b} openCase={openCase} onOpenChange={onOpenChange} onDone={onDone} /> : null}
      </AlertDialogContent>
    </AlertDialog>
  )
}

/* ---------------- restore ---------------- */

export function useRestoreBeneficiary() {
  const t = useTranslations('beneficiaries')
  const locale = useLocale()
  const refusal = useRefusalText()
  return React.useCallback(
    (id) => {
      const b = findBeneficiary(getState(), id)
      const res = restoreBeneficiary(id)
      if (!res?.ok) {
        notify.error(t('toasts.actionFailed'), { description: refusal(res?.reason) })
        return false
      }
      notify.info(t('toasts.restored.title', { name: firstName(pick(b?.name, locale)) }), { description: t('toasts.restored.body', { gender: genderOf(b) }) })
      return true
    },
    [t, locale, refusal],
  )
}

/* ---------------- send ---------------- */

function sendModel(s, id) {
  const b = findBeneficiary(s, id)
  if (!b) return null
  const c = currentCase(s, b)
  return { b, c, provider: c?.providerId ? (findProvider(s, c.providerId)?.name ?? null) : null, charity: s.data.charity?.name ?? null }
}
const sameModel = (a, b) => a?.b === b?.b && a?.c === b?.c && a?.provider === b?.provider && a?.charity === b?.charity

/**
 * Why «أرسل له» is blocked (a messages key in 'beneficiaries'), or null when there is something to send: a current
 * case with a confirmed appointment (the block sends the appointment / attendance code).
 */
export function sendBlockKey(s, b) {
  const c = b ? currentCase(s, b) : null
  if (!c) return 'sendNoCase'
  return c.appointment ? null : 'sendNoAppointment'
}

export function SendBeneficiaryFromProfile({ id, open, onOpenChange }) {
  const t = useTranslations('beneficiaries')
  const tp = useTranslations('cases.paymentDialogs')
  const tf = useTranslations('beneficiaries.profile.send.print')
  const locale = useLocale()
  const refusal = useRefusalText()
  const m = useStore((s) => sendModel(s, id), sameModel)
  const contacts = React.useMemo(() => beneficiaryContacts(m?.b, locale), [m?.b, locale])
  const items = React.useMemo(
    () => (m?.c ? buildSendItems({ c: m.c, b: m.b, provider: m.provider, charity: m.charity, locale, t: tp }) : []),
    [m, locale, tp],
  )
  if (!m || !contacts || !items.length) return null

  const printCopy = async (item) => {
    try {
      const clean = (s) => String(s ?? '').replace(/[‎‏‪-‮⁦-⁩]/g, '')
      const blob = await documentPdf({
        dir: locale === 'ar' ? 'rtl' : 'ltr',
        title: tf('title', { name: pick(m.b.name, locale) }),
        subtitle: tf('subtitle', { charity: pick(m.charity, locale), date: formatHijri(DEMO_TODAY, locale) }),
        sections: [
          { heading: tf('case'), rows: [[m.c.id, pick(m.c.title, locale)]] },
          { heading: tf('message'), rows: [{ text: clean(item?.message) }] },
        ],
      })
      downloadBlob(`${m.b.id}-${m.c.id}.pdf`, blob)
    } catch {
      notify.error(t('toasts.fileFailed'))
    }
  }

  const onSend = ({ item, channels }) => {
    const res = sendToBeneficiaryDirect(m.b.id, { item: item?.value, channels })
    if (!res?.ok) {
      notify.error(t('toasts.sendFailed'), { description: refusal(res?.reason) })
      return
    }
    const gender = genderOf(m.b)
    const electronic = channels.filter((k) => k !== 'print').map((k) => t(`channelNames.${k}`))
    const list = new Intl.ListFormat(locale, { type: 'conjunction' }).format(electronic)
    const print = channels.includes('print')
    if (print) printCopy(item)
    const body = !electronic.length ? t('toasts.sent.printOnly') : print ? t('toasts.sent.bodyPrint', { gender, channels: list }) : t('toasts.sent.body', { gender, channels: list })
    notify.success(t('toasts.sent.title', { name: firstName(pick(m.b.name, locale)) }), { description: body })
  }

  return (
    <SendToBeneficiary
      key={`${m.b.id}-${m.c?.id}-${m.c?.status}`}
      beneficiary={contacts}
      items={items}
      defaultItem={items[0].value}
      onSend={onSend}
      open={Boolean(open)}
      onOpenChange={onOpenChange}
    />
  )
}
