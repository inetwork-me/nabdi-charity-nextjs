// Seed helpers: Hijri dates as drawn in Figma → ISO (Umm al-Qura), SAR → halalas, bilingual text.
import { fromHijri } from '@/lib/dates'

/** Hijri 1448 by month number: h(7, 6) = 6 Rajab 1448 = '2026-12-15'. Other years: h(m, d, y). */
export const h = (month, day, year = 1448) => fromHijri(year, month, day)
/** Hijri date + local time (Riyadh, +03:00): ht(7, 6, '09:10'). */
export const ht = (month, day, time, year = 1448) => `${h(month, day, year)}T${time}:00+03:00`
export const RAJAB = 7
export const JUM2 = 6
export const JUM1 = 5
/** SAR (2 decimals) → halalas. */
export const sar = (n) => Math.round(n * 100)
/** Bilingual text. */
export const tx = (ar, en) => ({ ar, en })
