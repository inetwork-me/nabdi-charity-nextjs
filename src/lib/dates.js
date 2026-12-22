/**
 * Dates: stored as ISO (Gregorian) "YYYY-MM-DD" strings. Displayed Hijri (Umm al-Qura) first,
 * Gregorian second. Latin digits in both languages. Pure functions (safe on server and client).
 */
const DAY = 86400000
const CAL = 'islamic-umalqura'

/** Demo "today" (Charity Portal Figma, brief §6a): Tuesday 6 Rajab 1448 = 15 Dec 2026. One setting so screenshots match. */
export const DEMO_TODAY = '2026-12-15'
/** Supply's fixture day, kept for the copied DS showcase (28 Jumada II 1448 = 8 Dec 2026). */
export const FIXTURE_TODAY = '2026-12-08'

/** ISO "YYYY-MM-DD" → Date at 12:00 UTC (no time-zone drift). */
export function parseISO(iso) {
  if (iso instanceof Date) return new Date(Date.UTC(iso.getUTCFullYear(), iso.getUTCMonth(), iso.getUTCDate(), 12))
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12))
}
export function toISO(date) {
  const d = parseISO(date)
  return d.toISOString().slice(0, 10)
}
export function addDays(iso, n) {
  return toISO(new Date(parseISO(iso).getTime() + n * DAY))
}

const fmtCache = new Map()
function fmt(locale, opts) {
  const key = locale + JSON.stringify(opts)
  if (!fmtCache.has(key)) fmtCache.set(key, new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...opts }))
  return fmtCache.get(key)
}

/** Gregorian ISO → { year, month (1-12), day } in Umm al-Qura. */
export function toHijri(iso) {
  const parts = fmt(`en-u-ca-${CAL}-nu-latn`, { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(parseISO(iso))
  const get = (t) => Number(parts.find((p) => p.type === t).value)
  return { year: get('year'), month: get('month'), day: get('day') }
}

/** Umm al-Qura { year, month, day } → Gregorian ISO. */
export function fromHijri(year, month, day) {
  // Estimate from the epoch (1 Muharram 1 AH ≈ 622-07-19), then walk to the exact day.
  const est = Date.UTC(622, 6, 19, 12) + Math.round(((year - 1) * 354.36707 + (month - 1) * 29.530588 + (day - 1)) * DAY)
  let t = est
  for (let i = 0; i < 60; i++) {
    const h = toHijri(new Date(t))
    if (h.year === year && h.month === month && h.day === day) return toISO(new Date(t))
    // A strictly increasing ordinal (month ≤ 12, day ≤ 30): no false zero across a year end (29 Dhu al-Hijjah 1447).
    const diff = (year - h.year) * 390 + (month - h.month) * 30 + (day - h.day)
    t += Math.sign(diff) * Math.max(1, Math.abs(diff) > 2 ? Math.floor(Math.abs(diff) * 0.9) : 1) * DAY
  }
  throw new Error(`fromHijri: no date for ${year}-${month}-${day}`)
}

/** Number of days in a Hijri month (29 or 30). */
export function hijriMonthLength(year, month) {
  const first = fromHijri(year, month, 1)
  return toHijri(addDays(first, 29)).month === month ? 30 : 29
}

export function hijriMonthName(month, locale = 'ar', style = 'long') {
  const iso = fromHijri(1448, month, 15)
  const name = fmt(`${locale}-u-ca-${CAL}-nu-latn`, { month: style }).format(parseISO(iso))
  // Figma spells the last two months 'Dhu al-Qadah' / 'Dhu al-Hijjah' (ICU: 'Dhuʻl-…').
  // and the third / fourth 'Rabi I' / 'Rabi II' (ICU: 'Rabiʻ I').
  return locale === 'en' ? name.replace(/^Dhuʻl-Qiʻdah$/, 'Dhu al-Qadah').replace(/^Dhuʻl-Hijjah$/, 'Dhu al-Hijjah').replace(/^Rabiʻ /, 'Rabi ') : name
}
export function gregorianMonthName(month, locale = 'ar', style = 'long') {
  return fmt(`${locale}-u-nu-latn`, { month: style }).format(new Date(Date.UTC(2026, month - 1, 15, 12)))
}
export function weekdayName(iso, locale = 'ar', style = 'short') {
  return fmt(`${locale}-u-nu-latn`, { weekday: style }).format(parseISO(iso))
}

/** "28 جمادى الآخرة 1448" / "28 Jumada II 1448". opts: { year: true, weekday: false, month: 'long'|'short' } */
export function formatHijri(iso, locale = 'ar', { year = true, weekday = false, month = 'long' } = {}) {
  const h = toHijri(iso)
  const out = [`${h.day} ${hijriMonthName(h.month, locale, month)}${year ? ` ${h.year}` : ''}`]
  if (weekday) out.unshift(weekdayName(iso, locale))
  return out.join(' ')
}
/** "8 ديسمبر 2026" / "8 Dec 2026". */
export function formatGregorian(iso, locale = 'ar', { year = true, month = locale === 'ar' ? 'long' : 'short' } = {}) {
  const d = parseISO(iso)
  return `${d.getUTCDate()} ${gregorianMonthName(d.getUTCMonth() + 1, locale, month)}${year ? ` ${d.getUTCFullYear()}` : ''}`
}
/** Numeric Hijri "28/06/1448" (dd/mm/yyyy, Latin digits) — the Date Field display. */
export function formatHijriNumeric(iso) {
  const h = toHijri(iso)
  return `${String(h.day).padStart(2, '0')}/${String(h.month).padStart(2, '0')}/${h.year}`
}
export function formatGregorianNumeric(iso) {
  const d = parseISO(iso)
  return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`
}
/** Readout line: "Wed 29 Jumada II 1448 AH · 9 Dec 2026" / Arabic equivalent with هـ. */
export function formatReadout(iso, locale = 'ar') {
  const suffix = locale === 'ar' ? 'هـ' : 'AH'
  return `${formatHijri(iso, locale, { weekday: true })}${locale === 'ar' ? '' : ' '}${suffix} · ${formatGregorian(iso, locale)}`
}

/**
 * Weeks for a month grid, week starting Sunday. calendar: 'hijri' | 'gregorian'.
 * Returns { weeks: [[{ iso, day, altDay, outside }]], title: {year, month} }.
 */
export function monthGrid(calendar, year, month) {
  let firstISO, len
  if (calendar === 'hijri') { firstISO = fromHijri(year, month, 1); len = hijriMonthLength(year, month) }
  else {
    firstISO = toISO(new Date(Date.UTC(year, month - 1, 1, 12)))
    len = new Date(Date.UTC(year, month, 0)).getUTCDate()
  }
  const start = addDays(firstISO, -parseISO(firstISO).getUTCDay())
  const cells = []
  const total = Math.ceil((parseISO(firstISO).getUTCDay() + len) / 7) * 7
  for (let i = 0; i < total; i++) {
    const iso = addDays(start, i)
    const h = toHijri(iso)
    const g = parseISO(iso)
    const main = calendar === 'hijri' ? h : { year: g.getUTCFullYear(), month: g.getUTCMonth() + 1, day: g.getUTCDate() }
    const alt = calendar === 'hijri' ? g.getUTCDate() : h.day
    cells.push({ iso, day: main.day, altDay: alt, outside: main.month !== month })
  }
  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return { weeks, year, month }
}

/* ── Year → month → day picker (DS Calendar View = Years | Months | Days, 2026-12-22) ── */

/** First / last ISO day of a year in the calendar. */
export function yearBounds(calendar, year) {
  if (calendar === 'hijri') return { first: fromHijri(year, 1, 1), last: addDays(fromHijri(year + 1, 1, 1), -1) }
  return { first: `${String(year).padStart(4, '0')}-01-01`, last: `${String(year).padStart(4, '0')}-12-31` }
}
/** First / last ISO day of a month in the calendar. */
export function monthBounds(calendar, year, month) {
  if (calendar === 'hijri') return { first: fromHijri(year, month, 1), last: addDays(fromHijri(year, month, 1), hijriMonthLength(year, month) - 1) }
  const first = toISO(new Date(Date.UTC(year, month - 1, 1, 12)))
  return { first, last: toISO(new Date(Date.UTC(year, month, 0, 12))) }
}
/** The year (in that calendar) holding an ISO day. */
export function yearOf(calendar, iso) {
  return calendar === 'hijri' ? toHijri(iso).year : parseISO(iso).getUTCFullYear()
}
/** 12-year block: starts 2 years before the anchor year (Figma: 1448 → 1446–1457). */
export function yearBlockStart(year) {
  return year - 2
}
/** Is any day of [first, last] allowed by min / max (ISO, optional)? */
export function spanAllowed({ first, last }, minDate, maxDate) {
  return !(minDate && last < minDate) && !(maxDate && first > maxDate)
}
const LRI = '\u2066'
const PDI = '\u2069'
/** Alt line of a year cell: Hijri year → Gregorian span «2027 – 2028»; Gregorian year → «1449 – 1450هـ» / "1449 – 1450 AH". */
export function yearAltLine(calendar, year, locale = 'ar') {
  const { first, last } = yearBounds(calendar, year)
  if (calendar === 'hijri') {
    const a = parseISO(first).getUTCFullYear()
    const b = parseISO(last).getUTCFullYear()
    return isolateSpan(a === b ? `${a}` : `${a} – ${b}`, locale)
  }
  const a = toHijri(first).year
  const b = toHijri(last).year
  const span = a === b ? `${a}` : `${a} – ${b}`
  // With «هـ» the span keeps the Arabic order (Figma 148:3458 «هـ1448 – 1447»); pure numbers are isolated LTR.
  return locale === 'ar' ? `${span}هـ` : `${span} AH`
}
/** Number / Latin spans read left to right inside Arabic (Figma «2024 – 2025», «Jan – Feb»): isolate them LTR. */
export function isolateSpan(s, locale = 'ar') {
  return locale === 'ar' ? `${LRI}${s}${PDI}` : s
}
/** Alt line of a month cell: Hijri month → Gregorian months it covers, Latin even in Arabic («Jan – Feb», «Sep»);
 *  Gregorian month → the Hijri month on the 1st («رمضان» / "Ramadan"). */
export function monthAltLine(calendar, year, month, locale = 'ar') {
  const { first, last } = monthBounds(calendar, year, month)
  if (calendar === 'hijri') {
    const a = gregorianMonthName(parseISO(first).getUTCMonth() + 1, 'en', 'short')
    const b = gregorianMonthName(parseISO(last).getUTCMonth() + 1, 'en', 'short')
    const s = a === b ? a : `${a} – ${b}`
    return locale === 'ar' ? `${LRI}${s}${PDI}` : s
  }
  return hijriMonthName(toHijri(first).month, locale)
}
