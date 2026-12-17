'use client'

// Payment-tab files (WAVE5_PAYMENTS_MAP §3.3–3.5, §5 «نزل الملف»; brief §6e: generated client-side, blob download, so
// they work on the static GitHub Pages build too).
// Contract: usePaymentFiles(c) → { invoice, caseReport, discharge, extrasReceipt }: each () => Promise<void> builds a
// one-file PDF in the current locale + direction (src/lib/pdf.js documentPdf), saves it (downloadBlob '<ID>.pdf'),
// logs it (payment-actions logDownload) and shows the «نزل الملف» toast (or «ما قدرنا ننزّل الملف» when it fails).
// Builder A calls these from the Documents card «عرض» rows; the page actions call invoice / caseReport.
// The store is read at click time (getState), so the hook itself subscribes to nothing.
//   invoice       lines (agreed offer + extras with their approval state) · before VAT · VAT 15% · total incl. VAT
//   caseReport    case · provider · payments (deposit / rest / extras / total / still held) · timeline facts
//   discharge     a one-page note: discharged on, provider, treatment
//   extrasReceipt the charity's extras transfer to the Nabdi hold (CH-xxxx-EXT)
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { getState } from '@/lib/store/store'
import { DEMO_TODAY } from '@/lib/clock'
import { formatHijri } from '@/lib/dates'
import { formatTime, pick } from '@/lib/format'
import { formatMoney, netFromGross, vatFromGross } from '@/lib/money'
import { findBeneficiary, findCase, findProvider } from '@/lib/domain/records'
import { caseDispute, invoiceView, paymentView } from '@/lib/domain/payments'
import { logDownload } from '@/lib/domain/payment-actions'
import { documentPdf, downloadBlob } from '@/lib/pdf'
import { notify } from '@/components/nabdi/notify'

// Canvas text gets no bidi controls (isolates / marks): the browser lays the line out on its own.
const clean = (s) => String(s ?? '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')

function makeBuilders(caseId, locale, t) {
  const dir = locale === 'ar' ? 'rtl' : 'ltr'
  const L = (x) => clean(pick(x, locale))
  const money = (h) => clean(formatMoney(h ?? 0, locale, { decimals: 'auto' }))
  const day = (iso) => (iso ? formatHijri(String(iso).slice(0, 10), locale) : '—')
  const dayTime = (iso) => (iso && String(iso).length > 10 ? `${day(iso)} · ${clean(formatTime(iso, locale))}` : day(iso))

  const ctx = () => {
    const s = getState()
    const c = findCase(s, caseId)
    if (!c) throw new Error('noCase')
    const p = findProvider(s, c.providerId)
    const b = findBeneficiary(s, c.beneficiaryId)
    const charity = s.data.charity ?? {}
    const footer = t('files.footer', { charity: L(charity.name), date: day(DEMO_TODAY) })
    return { s, c, p, b, charity, footer }
  }
  const providerRows = (p) =>
    [
      [t('files.providerName'), L(p?.name)],
      p?.district ? [t('files.location'), `${L(p.city)} · ${L(p.district)}`] : p?.city ? [t('files.location'), L(p.city)] : null,
      p?.phone ? [t('files.phone'), p.phone] : null,
    ].filter(Boolean)
  const caseRows = (c, b) => [
    [t('files.caseId'), c.id],
    [t('files.treatment'), L(c.title)],
    b ? [t('files.beneficiary'), L(b.name)] : null,
    t.has(`files.statuses.${c.status}`) ? [t('files.status'), t(`files.statuses.${c.status}`)] : null,
  ].filter(Boolean)

  return {
    invoice() {
      const { s, c, p, footer } = ctx()
      const iv = invoiceView(s, c)
      if (!iv) throw new Error('noInvoice')
      const inv = iv.invoice
      const id = inv.providerRef ?? inv.id
      const extraTag = (l) =>
        l.extra === 'notPreApproved' ? t('files.invoice.extraNotPreApproved') : l.extra === 'approvedWithInvoice' ? t('files.invoice.extraWithInvoice') : t('files.invoice.extraApproved')
      const lines = iv.lines.map((l) => {
        const label = l.offer && l.sub ? `${L(l.sub)} · ${L(l.label)}` : l.extra ? `${L(l.label)} · ${extraTag(l)}` : L(l.label)
        return [label, money(l.amount)]
      })
      return {
        name: `${inv.id}.pdf`,
        doc: {
          dir,
          title: t('files.invoice.title', { id }),
          subtitle: t('files.invoice.subtitle', { provider: L(p?.name), date: day(inv.issuedOn) }),
          sections: [
            {
              heading: t('files.invoice.details'),
              rows: [
                [t('files.invoice.invoiceNo'), id],
                [t('files.invoice.issued'), day(inv.issuedOn)],
                [t('files.caseId'), c.id],
                [t('files.treatment'), L(c.title)],
                [t('files.provider'), L(p?.name)],
                p?.vatNo ? [t('files.vatNo'), p.vatNo] : null,
              ].filter(Boolean),
            },
            { heading: t('files.invoice.lines'), rows: lines },
            {
              heading: t('files.invoice.totals'),
              rows: [
                [t('files.invoice.net'), money(netFromGross(iv.total))],
                [t('files.invoice.vat'), money(vatFromGross(iv.total))],
                { label: t('files.invoice.total'), value: money(iv.total), strong: true },
              ],
            },
          ],
          footer,
        },
      }
    },

    caseReport() {
      const { s, c, p, b, footer } = ctx()
      const view = paymentView(s, c)
      const d = caseDispute(s, c.id)
      const R = (k, v) => t(`files.report.${k}`, v)
      const payments = view
        ? [
            [R('deposit'), `${money(view.deposit.amount)} · ${R(view.deposit.status === 'released' ? 'released' : 'waiting')}`],
            [R('rest'), `${money(view.rest.amount)} · ${R(view.rest.status === 'released' ? 'released' : 'held')}`],
            view.extras ? [R('extras'), `${money(view.extras.amount)} · ${R(view.extras.status === 'released' ? 'released' : view.extras.status === 'arrived' ? 'arrived' : 'due')}`] : null,
            { label: R('total'), value: money(view.total), strong: true },
            [R('stillHeld'), money(view.hold.held)],
          ].filter(Boolean)
        : []
      const dates = c.dates ?? {}
      const timeline = [
        c.chosenOn && [R('chosen'), day(c.chosenOn)],
        c.dateConfirmedAt && [R('dateConfirmed'), day(c.dateConfirmedAt)],
        c.appointment && [R('appointment'), dayTime(c.appointment)],
        view?.deposit.status === 'released' && [R('depositReleased'), day(view.deposit.at ?? dates.depositReleased)],
        (dates.surgery ?? dates.treatmentDone) && [R('surgery'), day(dates.surgery ?? dates.treatmentDone)],
        dates.discharged && [R('discharged'), day(dates.discharged)],
        dates.invoice && [R('invoiceArrived'), day(dates.invoice)],
        d && [R('disputeOpened', { id: d.id }), day(d.openedAt)],
        dates.approved && [R('approved'), day(dates.approved)],
        c.completedOn && [R('completed'), day(c.completedOn)],
      ].filter(Boolean)
      return {
        name: `${c.id}.pdf`,
        doc: {
          dir,
          title: R('title', { id: c.id }),
          subtitle: R('subtitle', { treatment: L(c.title), date: day(DEMO_TODAY) }),
          sections: [
            { heading: t('files.case'), rows: caseRows(c, b) },
            { heading: t('files.provider'), rows: providerRows(p) },
            payments.length ? { heading: R('payments'), rows: payments } : null,
            timeline.length ? { heading: R('timeline'), rows: timeline } : null,
          ].filter(Boolean),
          footer,
        },
      }
    },

    discharge() {
      const { c, p, b, footer } = ctx()
      const dates = c.dates ?? {}
      const on = dates.discharged ?? dates.treatmentDone ?? dates.report ?? DEMO_TODAY
      return {
        name: `${c.id}-discharge.pdf`,
        doc: {
          dir,
          title: t('files.discharge.title', { id: c.id }),
          subtitle: t('files.discharge.subtitle', { provider: L(p?.name), date: day(on) }),
          sections: [
            { heading: t('files.case'), rows: [...caseRows(c, b), [t('files.discharge.dischargedOn'), day(on)], [t('files.provider'), L(p?.name)]] },
            {
              heading: t('files.discharge.note'),
              rows: [{ text: t('files.discharge.body', { gender: b?.sex === 'f' ? 'female' : 'male', name: L(b?.name), provider: L(p?.name), date: day(on), treatment: L(c.title) }) }],
            },
          ],
          footer,
        },
      }
    },

    extrasReceipt() {
      const { s, c, charity, footer } = ctx()
      const tx = s.data.transactions.find((x) => x.caseId === c.id && x.kind === 'extras' && x.direction === 'in')
      if (!tx) throw new Error('noExtras')
      const hold = charity.nabdiHold ?? {}
      const arrived = tx.status === 'received'
      const T = (k, v) => t(`files.receipt.${k}`, v)
      return {
        name: `${tx.id}.pdf`,
        doc: {
          dir,
          title: T('title', { id: tx.id }),
          subtitle: T('subtitle', { charity: L(charity.name), date: day(tx.at) }),
          sections: [
            {
              heading: T('transfer'),
              rows: [
                { label: T('amount'), value: money(tx.amount), strong: true },
                [T('from'), charity.bank?.name ? `${L(charity.name)} · ${L(charity.bank.name)}` : L(charity.name)],
                [T('to'), T('toValue', { bank: L(hold.bankFull ?? hold.bank) })],
                [T('iban'), hold.iban ?? hold.ibanMasked ?? '—'],
                [T('reference'), tx.id],
                [T('status'), arrived ? `${T('arrived')} · ${day(tx.at)}` : T('pending')],
                [t('files.caseId'), c.id],
              ],
            },
          ],
          footer,
        },
      }
    },
  }
}

/** → { invoice, caseReport, discharge, extrasReceipt }: each () => Promise<void> (download + log + toast). */
export function usePaymentFiles(c) {
  const locale = useLocale()
  const t = useTranslations('cases.paymentDialogs')
  const caseId = c?.id ?? null
  return React.useMemo(() => {
    const builders = makeBuilders(caseId, locale, t)
    const run = (kind) => async () => {
      try {
        if (!caseId) throw new Error('noCase')
        const { name, doc } = builders[kind]()
        const blob = await documentPdf(doc)
        downloadBlob(name, blob)
        logDownload(caseId, kind)
        notify.success(t('toasts.downloaded.title'), { description: t('toasts.downloaded.body') })
      } catch {
        notify.error(t('toasts.downloadFailed.title'), { description: t('toasts.downloadFailed.body') })
      }
    }
    return { invoice: run('invoice'), caseReport: run('caseReport'), discharge: run('discharge'), extrasReceipt: run('extrasReceipt') }
  }, [caseId, locale, t])
}
