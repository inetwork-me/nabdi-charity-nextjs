// «وش ترسل؟» items + message previews of the Send-to-beneficiary block (C 2009:7724), shared by the case Payment tab
// (send-dialog.jsx) and the beneficiary profile (modules/beneficiaries). Pure: no React, no store.
//   awaitingDeposit (date confirmed) → «الموعد» · booked (with a code) → «الموعد وكود الحضور» (default) + «الموعد بس».
// The weekday is computed (13 Rajab 1448 = Tuesday; Figma's «الأحد» is wrong, WAVE1 Conflict 7).
import { pick, formatTime } from '@/lib/format'
import { formatHijri, weekdayName } from '@/lib/dates'

/**
 * c = the case (appointment, attendanceCode, status, title), b = its beneficiary, provider / charity = bilingual names.
 * t = translator for 'cases.paymentDialogs'. → [{ value, label, message }] ([] without an appointment).
 */
export function buildSendItems({ c, b, provider, charity, locale, t }) {
  const iso = c?.appointment ?? null
  if (!iso || !b) return []
  const vars = {
    name: pick(b.name, locale).split(' ')[0],
    treatment: pick(c.title, locale),
    date: `${weekdayName(iso.slice(0, 10), locale, 'long')} ${formatHijri(iso.slice(0, 10), locale, { year: false })}`,
    time: formatTime(iso, locale),
    provider: pick(provider, locale),
    charity: pick(charity, locale),
    gender: b.sex === 'f' ? 'female' : 'male',
  }
  const appointment = (label) => ({ value: 'appointment', label, message: t('send.messageAppointment', vars) })
  if (c.status === 'booked' && c.attendanceCode) {
    return [
      { value: 'appointmentCode', label: t('send.itemAppointmentCode'), message: t('send.messageAppointmentCode', { ...vars, code: `⁦${c.attendanceCode}⁩` }) },
      appointment(t('send.itemAppointmentOnly')),
    ]
  }
  return [appointment(t('send.itemAppointment'))]
}
