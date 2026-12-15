// Dashboard greeting row (A 28:5616): «مساء الخير، نورة» + «الثلاثاء 6 رجب 1448 · 15 ديسمبر 2026» (weekday first,
// Hijri first, Gregorian month in full). Demo clock: DEMO_NOW.
import { pick } from '@/lib/format'
import { formatGregorian, formatHijri, weekdayName } from '@/lib/dates'
import { greetingKey, today } from '@/lib/clock'

export function dateLine(iso, locale) {
  return `${weekdayName(iso, locale, 'long')} ${formatHijri(iso, locale)} · ${formatGregorian(iso, locale, { month: 'long' })}`
}

export function greeting(user, locale, t, { firstRun = false } = {}) {
  const name = user ? pick(user.name, locale).split(' ')[0] : ''
  return {
    title: t(`dashboard.greeting.${firstRun ? 'firstRun' : greetingKey()}`, { name }),
    caption: dateLine(today(), locale),
  }
}
