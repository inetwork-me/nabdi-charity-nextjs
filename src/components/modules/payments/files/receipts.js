'use client'

// Payments & bills files (WAVE6_PAYMENTS_BILLS_MAP §3.5, §6, §8; brief §6e: generated client-side, blob download, so
// they work on the static GitHub Pages build too). Text-only A4 via documentPdf (no logos, rule 11).
// Contract (shared with the payments list's Payment detail dialog):
//   useReceiptDownload()  → async (docId) => { ok }   the Nabdi receipt PDF (RC-…, seeded or derived from a payout)
//   useInvoiceDownload()  → async (docId) => { ok }   the invoice PDF, or the receipt PDF when docId is a receipt
//   useDocPrint()         → async (docId) => { ok }   opens the same PDF in a new tab (print copy) + Info toast
// Each one reads the store at click time (getState), logs the file (bill-actions logBillFile) and shows the toast
// «نزل الملف» (or «ما قدرنا ننزّل الملف» when it fails).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { getState } from '@/lib/store/store'
import { DEMO_TODAY } from '@/lib/clock'
import { pick } from '@/lib/format'
import { invoiceBreakdown } from '@/lib/domain/bills'
import { canSeeBills, logBillFile } from '@/lib/domain/bill-actions'
import { documentPdf, downloadBlob } from '@/lib/pdf'
import { notify } from '@/components/nabdi/notify'
import { docContext, greg, hijri, money2, providerKind, receiptKind, time } from '../invoice/model'

// Canvas text gets no bidi controls (isolates / marks): the browser lays the line out on its own.
const clean = (s) => String(s ?? '').replace(/[‎‏‪-‮⁦-⁩]/g, '')

const EXTRA_TAG = { approved: 'extraApproved', approvedWithInvoice: 'extraWithInvoice', notPreApproved: 'extraNotPreApproved' }

/** { name, doc } of the receipt PDF (documentPdf input). Throws when the id is no receipt. */
export function receiptPdf(s, id, locale, t) {
  const ctx = docContext(s, id)
  if (!ctx || ctx.kind !== 'receipt') throw new Error('noReceipt')
  const { doc, c, provider, tx, approver, charity } = ctx
  const L = (x) => clean(pick(x, locale))
  const F = (k, v) => clean(t(`files.${k}`, v))
  const at = tx?.at ?? doc.issuedOn
  const when = time(at, locale) ? F('dateTime', { date: hijri(at, locale), time: time(at, locale) }) : hijri(at, locale)
  const kind = t(`receipt.kinds.${receiptKind(doc)}`)
  return {
    name: `${doc.id}.pdf`,
    doc: {
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      title: F('receiptTitle', { id: doc.id }),
      subtitle: F('subtitle', { name: kind, date: hijri(doc.issuedOn, locale) }),
      sections: [
        {
          heading: t('receipt.details'),
          rows: [
            [t('receipt.rows.number'), doc.id],
            [t('receipt.rows.kind'), kind],
            [t('receipt.rows.issued'), clean(when)],
            [t('receipt.rows.gregorian'), greg(doc.issuedOn, locale)],
            [t('receipt.rows.from'), clean(t('receipt.fromValue', { case: doc.caseId }))],
            [t('receipt.rows.to'), provider?.ibanMasked ? `${L(provider.name)} · ${provider.ibanMasked}` : L(provider?.name)],
            tx ? [t('receipt.rows.ref'), tx.id] : null,
            approver ? [t('receipt.rows.approvedBy'), L(approver.name)] : null,
            c ? [t('receipt.rows.case'), `${c.id} · ${L(c.title)}`] : null,
            [F('charity'), L(charity.name)],
            { label: t('receipt.rows.amount'), value: clean(money2(doc.amount, locale)), strong: true },
          ].filter(Boolean),
        },
      ],
      footer: F('footer', { charity: L(charity.name), date: hijri(DEMO_TODAY, locale) }),
    },
  }
}

/** { name, doc } of the provider's tax invoice PDF. */
export function invoicePdf(s, id, locale, t) {
  const ctx = docContext(s, id)
  if (!ctx || ctx.kind !== 'invoice') throw new Error('noInvoice')
  const { doc, c, provider, beneficiary, charity } = ctx
  const L = (x) => clean(pick(x, locale))
  const F = (k, v) => clean(t(`files.${k}`, v))
  const m = (h) => clean(money2(h, locale))
  const b = invoiceBreakdown(doc)
  const lines = b.lines.map((l) => {
    const label = l.offer ? `${t('invoice.items.agreedOffer')} · ${L(l.label)}` : l.extra ? `${L(l.label)} · ${F(EXTRA_TAG[l.extra] ?? 'extraApproved')}` : L(l.label)
    return [label, m(l.amount)]
  })
  return {
    name: `${doc.id}.pdf`,
    doc: {
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      title: F('invoiceTitle', { id: doc.id }),
      subtitle: F('subtitle', { name: L(provider?.name), date: hijri(doc.issuedOn, locale) }),
      sections: [
        {
          heading: F('provider'),
          rows: [
            [F('providerName'), L(provider?.name)],
            provider?.vatNo ? [F('vatNo'), provider.vatNo] : null,
            provider?.city ? [F('city'), L(provider.city)] : null,
          ].filter(Boolean),
        },
        {
          heading: t('invoice.details'),
          rows: [
            [t('invoice.rows.number'), doc.id],
            [t('invoice.rows.type'), t('invoice.typeValue')],
            [t('invoice.rows.issued'), hijri(doc.issuedOn, locale)],
            [t('invoice.rows.gregorian'), greg(doc.issuedOn, locale)],
            [t('invoice.rows.to'), charity.vatNo ? `${L(charity.name)} · ${charity.vatNo}` : L(charity.name)],
            c ? [t('invoice.rows.case'), `${c.id} · ${L(c.title)}`] : null,
            beneficiary ? [t('invoice.rows.beneficiary'), `${L(beneficiary.name)} · ${beneficiary.id}`] : null,
            [t('invoice.rows.status'), clean(t(`invoice.status.${doc.status === 'paid' ? 'paid' : 'awaitingApproval'}`))],
          ].filter(Boolean),
        },
        { heading: t('invoice.items.title'), rows: lines.length ? lines : [{ text: t('invoice.items.noLines', { kind: providerKind(provider) }) }] },
        {
          heading: F('totals'),
          rows: [
            [t('invoice.items.subtotal'), m(b.subtotal)],
            [t('invoice.items.vat'), m(b.vat)],
            { label: t('invoice.items.total'), value: m(b.total), strong: true },
          ],
        },
      ],
      footer: F('footer', { charity: L(charity.name), date: hijri(DEMO_TODAY, locale) }),
    },
  }
}

/** The PDF of any bills document: a receipt → receiptPdf, an invoice → invoicePdf. */
export function billPdf(s, id, locale, t) {
  const ctx = docContext(s, id)
  if (!ctx) throw new Error('noDoc')
  return ctx.kind === 'receipt' ? receiptPdf(s, id, locale, t) : invoicePdf(s, id, locale, t)
}

function useBillFiles() {
  const locale = useLocale()
  const t = useTranslations('payments')
  const tc = useTranslations('common')
  return React.useMemo(() => {
    const failed = () => notify.error(t('toasts.downloadFailed.title'), { description: t('toasts.downloadFailed.body') })
    // seePayments (logBillFile refuses 'role'): checked before any file is built or a tab opened.
    const refused = () => {
      notify.error(t('toasts.downloadFailed.title'), { description: tc('errors.forbidden') })
      return { ok: false, reason: 'role' }
    }
    const download = (build) => async (id) => {
      if (!canSeeBills(getState())) return refused()
      try {
        const { name, doc } = build(getState(), id, locale, t)
        if (!logBillFile({ kind: 'download', id })?.ok) return refused()
        downloadBlob(name, await documentPdf(doc))
        notify.success(t('toasts.downloaded.title'), { description: t('toasts.downloaded.body') })
        return { ok: true }
      } catch {
        failed()
        return { ok: false }
      }
    }
    const print = async (id) => {
      if (!canSeeBills(getState())) return refused()
      // Open the tab inside the click (popup blockers), then point it at the PDF once it is drawn.
      const win = typeof window !== 'undefined' ? window.open('', '_blank') : null
      try {
        const s = getState()
        const ctx = docContext(s, id)
        const { doc } = billPdf(s, id, locale, t)
        if (!logBillFile({ kind: 'print', id })?.ok) {
          win?.close()
          return refused()
        }
        const url = URL.createObjectURL(await documentPdf(doc))
        if (win) win.location.href = url
        else window.open(url, '_blank')
        // Not revoked on a timer (2026-12-28): Back / reload in the PDF tab after a minute showed «File not found». The
        // browser frees it when this portal tab closes or reloads.
        // body: doc = receipt | invoice; kind = hospital | provider (the PDF prints the provider's name + VAT no., no logo).
        notify.info(t('toasts.print.title', { kind: ctx.kind }), { description: t('toasts.print.body', { doc: ctx.kind, kind: providerKind(ctx.provider) }) })
        return { ok: true }
      } catch {
        win?.close()
        failed()
        return { ok: false }
      }
    }
    return { receipt: download(receiptPdf), any: download(billPdf), print }
  }, [locale, t, tc])
}

/** → async (docId) => { ok }: the Nabdi receipt PDF (download + log + «نزل الملف»). */
export function useReceiptDownload() {
  return useBillFiles().receipt
}

/** → async (docId) => { ok }: the invoice PDF (a receipt id gives the receipt PDF). */
export function useInvoiceDownload() {
  return useBillFiles().any
}

/** → async (docId) => { ok }: the print copy (same PDF, opened in a new tab) + the Info «print» toast. */
export function useDocPrint() {
  return useBillFiles().print
}
