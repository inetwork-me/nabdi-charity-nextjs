'use client'

// Statement files (map §3.4, §5.2; brief §6e): generated client-side and saved as a blob, so they work on the static
// Pages build. Read from the store at click time (getState); contents from statementData / monthlyStatements (bills.js).
//   PDF  (documentPdf) summary · payments · held amounts per case · invoices & receipts (each only when included)
//   Excel (csvDocument, UTF-8 BOM) one row per transaction, then the held and the documents blocks when included
// Contract: useStatementFiles() → { monthly(statement), exportRange({ from, to, include, format }) }, each → { ok }.
//   monthly   = a month row's «نزّل» (PDF): logBillFile + «نزل الملف»
//   exportRange = the Export dialog: logStatementExport (role / range checks) + «جهّزنا الكشف» with the range
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { getState } from '@/lib/store/store'
import { DEMO_TODAY } from '@/lib/clock'
import { formatGregorian, formatHijri, hijriMonthName, toHijri } from '@/lib/dates'
import { pick } from '@/lib/format'
import { formatMoney, toRiyals } from '@/lib/money'
import { csvDocument } from '@/lib/csv'
import { documentPdf, downloadBlob } from '@/lib/pdf'
import { STATEMENT_INCLUDES, statementData, statementTotals } from '@/lib/domain/bills'
import { canSeeBills, logBillFile, logStatementExport } from '@/lib/domain/bill-actions'
import { notify } from '@/components/nabdi/notify'

// Canvas text gets no bidi controls (isolates / marks): the browser lays the line out on its own.
const clean = (s) => String(s ?? '').replace(/[‎‏‪-‮⁦-⁩]/g, '')
const day10 = (iso) => String(iso ?? '').slice(0, 10)

/** «1 جمادى الآخرة لين 6 رجب 1448» parts: the start drops its year when both ends share it. */
export function rangeDays(from, to, locale) {
  const same = toHijri(from).year === toHijri(to).year
  return { from: formatHijri(from, locale, { year: !same }), to: formatHijri(to, locale) }
}

/** Pure builders: (state, …) → { name, pdf: documentPdf input } | { name, csv }. t = 'payments', tx = 'portal.money'. */
export function statementBuilders(locale, t, tm) {
  const L = (x) => clean(pick(x, locale))
  const money = (h) => clean(formatMoney(h ?? 0, locale, { decimals: 'auto' }))
  const hijri = (iso) => (iso ? formatHijri(day10(iso), locale) : '')
  const greg = (iso) => (iso ? formatGregorian(day10(iso), locale) : '')
  const txTitle = (r) => clean(t(`list.titles.${r.kind}`, { id: r.caseId }))
  const docTitle = (d) => {
    const key = d.kind === 'receipt' ? (['deposit', 'final', 'extrasRelease'].includes(d.receiptKind) ? d.receiptKind : 'receipt') : 'taxInvoice'
    return clean(t(`docs.titles.${key}`, { id: d.caseId }))
  }
  const short = (p) => L(p?.short ?? p?.name)

  const pdfDoc = (state, data, { title, count, out }) => {
    const charity = state.data.charity ?? {}
    const r = rangeDays(data.from, data.to, locale)
    const summary = [
      [t('file.period'), clean(t('file.range', r))],
      [t('file.gregorian'), clean(t('file.range', { from: greg(data.from), to: greg(data.to) }))],
      data.include.includes('payments') ? [t('file.transactions'), String(count)] : null,
      data.include.includes('payments') ? [t('file.in'), money(data.totals.in)] : null,
      data.include.includes('payments') ? [t('file.out'), money(out)] : null,
      data.include.includes('held') ? { label: t('file.heldNow'), value: money(data.totals.held), strong: true } : null,
    ].filter(Boolean)
    if (data.include.includes('payments') && count > data.payments.length) summary.push({ text: t('file.archiveNote') })
    const none = [{ text: t('file.none') }]
    const sections = [{ heading: t('file.summary'), rows: summary }]
    if (data.include.includes('payments')) {
      sections.push({
        heading: t('file.payments'),
        rows: data.payments.length
          ? data.payments.map((p) => [`${hijri(p.at)} · ${p.id} · ${txTitle(p)} · ${short(p.provider)}`, `${clean(tm(`status.${p.status}`))} · ${money(p.amount)}`])
          : none,
      })
    }
    if (data.include.includes('held')) {
      sections.push({
        heading: t('file.held'),
        rows: data.held.length
          ? data.held.map((h) => [`${h.case.id} · ${L(h.case.title)} · ${short(h.provider)}`, clean(t('file.heldValue', { held: money(h.held), full: money(h.full) }))])
          : none,
      })
    }
    if (data.include.includes('invoices')) {
      sections.push({
        heading: t('file.invoices'),
        rows: data.invoices.length
          ? data.invoices.map((d) => [`${hijri(d.issuedOn)} · ${d.id} · ${docTitle(d)}`, `${clean(tm(`status.${d.status}`))} · ${money(d.amount)}`])
          : none,
      })
    }
    return {
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      title: clean(title),
      subtitle: clean(t('file.subtitle', { charity: L(charity.name), date: hijri(DEMO_TODAY) })),
      sections,
      footer: clean(t('file.footer', { charity: L(charity.name), date: hijri(DEMO_TODAY) })),
    }
  }

  const csv = (data) => {
    const C = (k) => t(`file.csv.${k}`)
    const rows = []
    if (data.include.includes('payments')) {
      rows.push([C('date'), C('gregorian'), C('reference'), C('type'), C('case'), C('provider'), C('direction'), C('status'), C('amount')])
      for (const p of data.payments) {
        rows.push([hijri(p.at), greg(p.at), p.id, clean(t(`kinds.${p.kind}`)), p.caseId, L(p.provider?.name), clean(tm(`direction.${p.direction}`)), clean(tm(`status.${p.status}`)), toRiyals(p.amount)])
      }
    }
    if (data.include.includes('held')) {
      if (rows.length) rows.push([])
      rows.push([t('file.held')])
      rows.push([C('case'), C('provider'), C('full'), C('paid'), C('held')])
      for (const h of data.held) rows.push([`${h.case.id} · ${L(h.case.title)}`, L(h.provider?.name), toRiyals(h.full), toRiyals(h.paid), toRiyals(h.held)])
    }
    if (data.include.includes('invoices')) {
      if (rows.length) rows.push([])
      rows.push([t('file.invoices')])
      rows.push([C('date'), C('gregorian'), C('reference'), C('type'), C('case'), C('provider'), C('status'), C('amount')])
      for (const d of data.invoices) rows.push([hijri(d.issuedOn), greg(d.issuedOn), d.id, docTitle(d), d.caseId, L(d.provider?.name), clean(tm(`status.${d.status}`)), toRiyals(d.amount)])
    }
    return csvDocument(rows)
  }

  return {
    /** A month row of the Statements tab (PDF). stmt = a monthlyStatements() item. */
    monthly(state, stmt) {
      const data = statementData(state, { from: stmt.from, to: stmt.to, include: STATEMENT_INCLUDES })
      const month = hijriMonthName(stmt.month, locale)
      return {
        name: `nabdi-statement-${stmt.year}-${String(stmt.month).padStart(2, '0')}.pdf`,
        pdf: pdfDoc(state, data, { title: t('file.monthTitle', { month, year: stmt.year }), count: stmt.transactions, out: stmt.spent }),
      }
    },
    /** The Export dialog's range: PDF or Excel (CSV). */
    range(state, { from, to, include, format }) {
      const data = statementData(state, { from, to, include })
      const totals = statementTotals(state, { from, to })
      const base = `nabdi-statement-${from}-${to}`
      if (format === 'excel') return { name: `${base}.csv`, csv: csv(data) }
      const r = rangeDays(from, to, locale)
      return {
        name: `${base}.pdf`,
        pdf: pdfDoc(state, data, { title: t('file.title', { range: t('file.range', r) }), count: totals.count, out: totals.out }),
      }
    },
  }
}

export function useStatementFiles() {
  const locale = useLocale()
  const t = useTranslations('payments')
  const tm = useTranslations('portal.money')
  const tc = useTranslations('common')
  return React.useMemo(() => {
    const b = statementBuilders(locale, t, tm)
    const failed = () => notify.error(t('toasts.failed.title'), { description: t('toasts.failed.body') })
    const save = async (file) => {
      if (file.csv != null) downloadBlob(file.name, new Blob([file.csv], { type: 'text/csv;charset=utf-8' }))
      else downloadBlob(file.name, await documentPdf(file.pdf))
    }
    return {
      async monthly(stmt) {
        // seePayments: logBillFile refuses 'role' → no file, the role reason in the toast.
        if (!canSeeBills(getState())) {
          notify.error(t('toasts.failed.title'), { description: tc('errors.forbidden') })
          return { ok: false, reason: 'role' }
        }
        try {
          const file = b.monthly(getState(), stmt)
          if (!logBillFile({ kind: 'statement', year: stmt.year, month: stmt.month, name: file.name })?.ok) {
            notify.error(t('toasts.failed.title'), { description: tc('errors.forbidden') })
            return { ok: false, reason: 'role' }
          }
          await save(file)
          notify.success(t('toasts.downloaded.title'), { description: t('toasts.downloaded.body') })
          return { ok: true }
        } catch {
          failed()
          return { ok: false }
        }
      },
      async exportRange(opts) {
        const res = logStatementExport(opts)
        if (!res?.ok) return res
        try {
          await save(b.range(getState(), opts))
          notify.success(t('toasts.exported.title'), { description: t('toasts.exported.body', rangeDays(opts.from, opts.to, locale)) })
          return { ok: true }
        } catch {
          failed()
          return { ok: false, reason: 'file' }
        }
      },
    }
  }, [locale, t, tm, tc])
}
