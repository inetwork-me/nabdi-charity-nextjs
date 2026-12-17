// Invoice / receipt detail view model (WAVE6_PAYMENTS_BILLS_MAP §3.5). Pure: everything is read from the store through
// the bills domain (findDocument, invoiceBreakdown, invoiceTrail, invoiceReceipts); copy comes from `payments` messages.
// Shared by the page (invoice-page.jsx) and the PDF builders (files/receipts.js).
import { formatGregorian, formatHijri } from '@/lib/dates'
import { formatTime, pick } from '@/lib/format'
import { formatMoney } from '@/lib/money'
import { findBeneficiary, findCase, findProvider, findUser } from '@/lib/domain/records'
import { findDocument, invoiceTrail } from '@/lib/domain/bills'

const day = (iso) => String(iso ?? '').slice(0, 10)
export const hijri = (iso, locale, year = true) => (iso ? formatHijri(day(iso), locale, { year }) : '')
export const greg = (iso, locale) => (iso ? formatGregorian(day(iso), locale, { month: 'long' }) : '')
export const time = (iso, locale) => (iso && String(iso).includes('T') ? formatTime(iso, locale) : '')
/** Lists, trail, receipts: whole riyals when round («16,540 ر.س»). */
export const money = (h, locale) => formatMoney(h ?? 0, locale, { decimals: 'auto' })
/** Invoice lines and totals: always 2 decimals («6,800.00 ر.س»). */
export const money2 = (h, locale) => formatMoney(h ?? 0, locale, { decimals: true })

/** 'hospital' when the provider's Arabic name starts with «مستشفى», else 'provider' (deposit step, no-items note). */
export const providerKind = (p) => (pick(p?.name, 'ar').startsWith('مستشفى') ? 'hospital' : 'provider')

/** Days from the surgery to the discharge (null when either is missing). */
export function dischargeDays(c) {
  const s = c?.dates?.surgery
  const d = c?.dates?.discharged
  if (!s || !d) return null
  return Math.round((Date.parse(day(d)) - Date.parse(day(s))) / 86400000)
}

/** The case's own paid invoice (a receipt page shows the case trail with its approval). */
const caseInvoice = (s, c) => (c?.invoiceId ? (s.data.invoices.find((i) => i.id === c.invoiceId) ?? null) : null)

/**
 * Everything the page and the PDFs need for one id, or null. kind 'invoice' | 'receipt'.
 * tx = the payout behind a receipt. trailDoc = the document the payment trail is read from.
 */
export function docContext(s, id) {
  const doc = findDocument(s, id)
  if (!doc) return null
  const c = findCase(s, doc.caseId)
  const provider = findProvider(s, doc.providerId)
  const beneficiary = c ? findBeneficiary(s, c.beneficiaryId) : null
  const isReceipt = doc.kind === 'receipt'
  const tx = isReceipt ? (s.data.transactions.find((t) => t.id === doc.txId) ?? null) : null
  const inv = isReceipt ? caseInvoice(s, c) : doc
  const trailDoc = isReceipt ? (inv?.status === 'paid' ? inv : { ...doc, kind: 'receipt', status: 'receipt' }) : doc
  return {
    doc,
    kind: isReceipt ? 'receipt' : 'invoice',
    c,
    provider,
    beneficiary,
    tx,
    approver: tx?.approvedBy ? findUser(s, tx.approvedBy) : null,
    charity: s.data.charity ?? {},
    trail: invoiceTrail(s, trailDoc),
  }
}

/**
 * Trail steps → [{ key, title, desc, state: 'done' }]. t = useTranslations('payments') (or a matching function).
 * AR keeps the year on the first step as drawn; the others drop it.
 */
export function trailSteps(s, ctx, locale, t) {
  const kind = providerKind(ctx.provider)
  const gender = ctx.beneficiary?.sex === 'f' ? 'f' : 'm'
  return ctx.trail.map((step, i) => {
    const date = hijri(step.at, locale, i === 0)
    let title = t(`trail.${step.key}`)
    let desc = date
    if (step.key === 'held' || step.key === 'rest' || step.key === 'deposit') desc = t('trail.dateAmount', { date, amount: money(step.amount, locale) })
    if (step.key === 'deposit') title = t('trail.deposit', { kind })
    if (step.key === 'treatment' && dischargeDays(ctx.c) === 1) desc = t('trail.dateNote', { date, note: t('trail.dischargedNextDay', { gender }) })
    if (step.key === 'approved') {
      const u = step.by ? findUser(s, step.by) : null
      if (u) desc = t('trail.dateNote', { date, note: pick(u.name, locale) })
    }
    return { key: step.key, title, desc, state: 'done' }
  })
}

/** The receipt kind key: deposit · final · extrasRelease. */
export const receiptKind = (doc) => (['deposit', 'final', 'extrasRelease'].includes(doc?.receiptKind) ? doc.receiptKind : 'deposit')
