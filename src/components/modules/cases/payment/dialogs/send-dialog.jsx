'use client'

// Send to beneficiary from the Payment tab (not drawn on B 2004:4; brief §6f, WAVE5_PAYMENTS_MAP §9.7). Opens the
// shared SendToBeneficiary block (C 2009:7724) with the case beneficiary's contacts (masked) and what can go out now:
//   awaitingDeposit (date confirmed) → «الموعد» · booked → «الموعد وكود الحضور» (default) + «الموعد بس».
// Never app-only (the block enforces it, the action refuses it too). → sendToBeneficiary → toast.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { pick, formatTime } from '@/lib/format'
import { formatHijri, weekdayName } from '@/lib/dates'
import { findBeneficiary, findProvider } from '@/lib/domain/records'
import { sendToBeneficiary } from '@/lib/domain/payment-actions'
import { notify } from '@/components/nabdi/notify'
import { SendToBeneficiary } from '@/components/portal/compositions/records/send-to-beneficiary'
import { useRefusal } from './shared'

/**
 * Seed beneficiary → the block's contact shape. A number stored only masked («05•• ••• 412») keeps its visible digits
 * (the block masks it again the same way); WhatsApp follows the mobile unless the beneficiary's channels leave it out.
 */
export function beneficiaryContacts(b, locale) {
  if (!b) return null
  const mobile = b.mobile ?? (b.mobileMasked ? b.mobileMasked.replace(/•/g, '0').replace(/[^\d]/g, '') : null)
  const channels = Array.isArray(b.channels) ? b.channels : null
  return {
    name: pick(b.name, locale),
    mobile,
    whatsapp: channels && !channels.includes('whatsapp') ? false : undefined,
    email: b.email ?? null,
    hasApp: Boolean(b.hasAppAccount ?? b.hasApp ?? channels?.includes('app')),
    preferred: b.prefers?.[0] ?? channels?.[0] ?? null,
    gender: b.sex === 'f' ? 'female' : 'male',
  }
}

function model(s, c) {
  if (!c) return null
  const b = findBeneficiary(s, c.beneficiaryId)
  const p = findProvider(s, c.providerId)
  return { b, provider: p?.name ?? null, charity: s.data.charity?.name ?? null }
}

export function SendBeneficiaryDialog({ c, open, onOpenChange }) {
  const t = useTranslations('cases.paymentDialogs')
  const locale = useLocale()
  const refusal = useRefusal()
  const m = useStore((s) => model(s, c), (a, b) => a?.b === b?.b && a?.provider === b?.provider && a?.charity === b?.charity)
  const beneficiary = React.useMemo(() => beneficiaryContacts(m?.b, locale), [m?.b, locale])

  const iso = c?.appointment ?? null
  const code = c?.attendanceCode ?? null
  const status = c?.status
  const title = c?.title
  const items = React.useMemo(() => {
    if (!iso || !m) return []
    const vars = {
      name: pick(m.b?.name, locale).split(' ')[0],
      treatment: pick(title, locale),
      date: `${weekdayName(iso.slice(0, 10), locale, 'long')} ${formatHijri(iso.slice(0, 10), locale, { year: false })}`,
      time: formatTime(iso, locale),
      provider: pick(m.provider, locale),
      charity: pick(m.charity, locale),
      gender: m.b?.sex === 'f' ? 'female' : 'male',
    }
    const appointment = (label) => ({ value: 'appointment', label, message: t('send.messageAppointment', vars) })
    if (status === 'booked' && code) {
      return [
        { value: 'appointmentCode', label: t('send.itemAppointmentCode'), message: t('send.messageAppointmentCode', { ...vars, code: `\u2066${code}\u2069` }) },
        appointment(t('send.itemAppointmentOnly')),
      ]
    }
    return [appointment(t('send.itemAppointment'))]
  }, [iso, code, status, title, m, locale, t])

  if (!c || !beneficiary || !items.length) return null

  const onSend = ({ item, channels }) => {
    const res = sendToBeneficiary(c.id, { item: item?.value, channels })
    if (!res?.ok) {
      notify.error(t('toasts.sendFailed'), { description: refusal(res?.reason) })
      return
    }
    notify.success(t('toasts.sentToBeneficiary.title', { name: beneficiary.name }), { description: t('toasts.sentToBeneficiary.body') })
  }

  return (
    <SendToBeneficiary
      key={`${c.id}-${c.status}`}
      beneficiary={beneficiary}
      items={items}
      defaultItem={items[0].value}
      onSend={onSend}
      open={Boolean(open)}
      onOpenChange={onOpenChange}
    />
  )
}
