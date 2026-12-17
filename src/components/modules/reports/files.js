'use client'

// Report files (WAVE7_REPORTS_MAP §5.1, §8, §10 gap 9). Generated client-side from the store at click time
// (getState) and saved as a blob, so they work on the static Pages build. Contents are not drawn: each ready-made
// report is a plain PDF (documentPdf) or Excel (CSV, UTF-8 BOM) with the sections below. File numbers only — never a
// beneficiary name.
//   spending            summary (spent, extras, cases) · payouts recorded in the portal · archived months
//   casesBeneficiaries  summary (cases, beneficiaries) · the store's cases by case id + B-number · archived count
//   providers           every provider of the period: cases · amount (no on-time column: no data anywhere)
//   committee           committee cases (donut) · the store's committee decisions · archived count
// Contract: useReportFiles() → { download(key, format, range) (ready-made rows: «بدأ التنزيل» Info toast),
//   exportReport({ report, from, to, format, copy }) (Export dialog: «جهّزنا التقرير» Success toast) }, each → { ok }.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { getState } from '@/lib/store/store'
import { DEMO_TODAY } from '@/lib/clock'
import { formatGregorian, formatHijri, toHijri } from '@/lib/dates'
import { pick } from '@/lib/format'
import { formatMoney, toRiyals } from '@/lib/money'
import { csvDocument } from '@/lib/csv'
import { documentPdf, downloadBlob } from '@/lib/pdf'
import { caseRows, committeeRows, providerRows, reportFor, spendingRows, wholeYearOf } from '@/lib/domain/reports'
import { logReportExport } from '@/lib/domain/report-actions'
import { firstName } from '@/lib/domain/beneficiaries'
import { notify } from '@/components/nabdi/notify'

// Canvas text gets no bidi controls (isolates / marks): the browser lays the line out on its own.
const clean = (s) => String(s ?? '').replace(/[‎‏‪-‮⁦-⁩]/g, '')
const day10 = (iso) => String(iso ?? '').slice(0, 10)

/** «1 محرم إلى 6 رجب 1448» parts: the start drops its year when both ends share it (Hijri / Gregorian each). */
export function rangeParts(from, to, locale) {
  const sameH = toHijri(from).year === toHijri(to).year
  const sameG = from.slice(0, 4) === to.slice(0, 4)
  const g = (iso, year) => formatGregorian(iso, locale, { year, month: 'long' })
  return {
    from: formatHijri(from, locale, { year: !sameH }),
    to: formatHijri(to, locale),
    gFrom: g(from, !sameG),
    gTo: g(to, true),
  }
}

/** Pure builders: (state, key, { from, to }, format) → { name, pdf } | { name, csv }. t = useTranslations('reports'). */
export function reportBuilders(locale, t) {
  const L = (x) => clean(pick(x, locale))
  const money = (h) => clean(formatMoney(h ?? 0, locale, { decimals: 'auto' }))
  const hijri = (iso) => (iso ? clean(formatHijri(day10(iso), locale)) : '')
  const greg = (iso) => (iso ? clean(formatGregorian(day10(iso), locale)) : '')
  const F = (k, v) => clean(t(`file.${k}`, v))
  const C = (k) => clean(t(`file.csv.${k}`))
  const kind = (k) => (['deposit', 'final', 'extrasRelease'].includes(k) ? F(`kinds.${k}`) : F('kinds.payout'))
  const spec = (k) => (k ? clean(t.has(`specialties.${k}`) ? t(`specialties.${k}`) : k) : '')
  const short = (p) => L(p?.short ?? p?.name)
  const casesText = (n) => clean(t('path.cases', { count: n }))
  const monthName = (m) => clean(t(`months.long.${m.month}`))

  const head = (state, key, report) => {
    const charity = state.data.charity ?? {}
    const r = rangeParts(report.from, report.to, locale)
    return {
      dir: locale === 'ar' ? 'rtl' : 'ltr',
      title: clean(t('file.title', { report: t(`ready.items.${key}.title`), range: t('file.range', { from: r.from, to: r.to }) })),
      subtitle: F('subtitle', { charity: L(charity.name), date: hijri(DEMO_TODAY) }),
      footer: F('footer', { charity: L(charity.name), date: hijri(DEMO_TODAY) }),
      period: [
        [F('period'), F('range', { from: r.from, to: r.to })],
        [F('gregorian'), F('range', { from: r.gFrom, to: r.gTo })],
      ],
    }
  }
  const none = [{ text: F('none') }]
  const stats = (report) => report.stats ?? { cases: 0, beneficiaries: 0, spent: 0, extras: 0, saved: 0 }

  const sections = {
    spending(state, report) {
      const d = spendingRows(state, report)
      const s = stats(report)
      return {
        summary: [{ label: F('spent'), value: money(s.spent), strong: true }, [F('extras'), money(s.extras)], [F('cases'), String(s.cases)]],
        body: [
          { heading: F('payouts'), rows: d.payouts.length ? d.payouts.map((p) => [`${hijri(p.at)} · ${p.id} · ${kind(p.kind)} · ${p.caseId} · ${short(p.provider)}`, money(p.amount)]) : none },
          { heading: F('archive'), rows: d.archived.length ? d.archived.map((m) => [F('archiveMonth', { month: monthName(m), year: String(m.year) }), money(m.archived)]) : none },
        ],
        csv: [
          [C('date'), C('gregorian'), C('reference'), C('type'), C('case'), C('provider'), C('amount')],
          ...d.payouts.map((p) => [hijri(p.at), greg(p.at), p.id, kind(p.kind), p.caseId, L(p.provider?.name), toRiyals(p.amount)]),
          ...(d.archived.length ? [[], [F('archive')], [C('month'), C('amount')], ...d.archived.map((m) => [F('archiveMonth', { month: monthName(m), year: String(m.year) }), toRiyals(m.archived)])] : []),
        ],
      }
    },
    casesBeneficiaries(state, report) {
      const d = caseRows(state, report)
      const s = stats(report)
      const status = (r) => (r.completedOn ? F('completedOn', { date: hijri(r.completedOn) }) : F('inTreatment'))
      return {
        summary: [[F('cases'), String(s.cases)], [F('beneficiaries'), String(s.beneficiaries)], { text: F('privacy') }],
        body: [
          {
            heading: F('casesList'),
            rows: [
              ...(d.rows.length ? d.rows.map((r) => [`${r.caseId} · ${r.beneficiaryId ?? ''} · ${spec(r.specialty)} · ${short(r.provider)}`, `${F(`via.${r.via}`)} · ${money(r.paid)} · ${status(r)}`]) : none),
              ...(d.archivedCases ? [{ text: F('archiveCases', { count: d.archivedCases }) }] : []),
            ],
          },
        ],
        csv: [
          [C('case'), C('beneficiary'), C('specialty'), C('provider'), C('via'), C('paid'), C('completed')],
          ...d.rows.map((r) => [r.caseId, r.beneficiaryId ?? '', spec(r.specialty), L(r.provider?.name), F(`via.${r.via}`), toRiyals(r.paid), r.completedOn ? hijri(r.completedOn) : F('inTreatment')]),
          ...(d.archivedCases ? [[], [F('archiveCases', { count: d.archivedCases })]] : []),
        ],
      }
    },
    providers(state, report) {
      const list = providerRows(report)
      return {
        summary: [{ label: F('spent'), value: money(stats(report).spent), strong: true }, [F('cases'), String(stats(report).cases)]],
        body: [{ heading: F('providersList'), rows: list.length ? list.map((p) => [L(p.provider?.name ?? p.id), F('providerValue', { cases: casesText(p.cases), amount: money(p.amount) })]) : none }],
        csv: [[C('provider'), C('cases'), C('amount')], ...list.map((p) => [L(p.provider?.name ?? p.id), p.cases, toRiyals(p.amount)])],
      }
    },
    committee(state, report) {
      const d = committeeRows(state, report)
      const votes = (r) => (r.votes != null && r.of ? F('votes', { votes: r.votes, of: r.of }) : '')
      return {
        summary: [[F('committeeCases'), String(report.path?.committee ?? 0)]],
        body: [
          {
            heading: F('decisions'),
            rows: [
              ...(d.rows.length ? d.rows.map((r) => [`${hijri(r.on)} · ${r.caseId}`, [F(`results.${r.result}`), votes(r)].filter(Boolean).join(' · ')]) : none),
              ...(d.archived ? [{ text: F('archiveDecisions', { count: d.archived }) }] : []),
            ],
          },
        ],
        csv: [
          [C('date'), C('gregorian'), C('case'), C('decision'), C('votes')],
          ...d.rows.map((r) => [hijri(r.on), greg(r.on), r.caseId, F(`results.${r.result}`), votes(r)]),
          ...(d.archived ? [[], [F('archiveDecisions', { count: d.archived })]] : []),
        ],
      }
    },
  }

  return function build(state, key, range, format = 'pdf') {
    const report = reportFor(state, range)
    const s = sections[key](state, report)
    const base = `nabdi-report-${key}-${report.from}-${report.to}`
    if (format === 'excel') return { name: `${base}.csv`, csv: csvDocument(s.csv) }
    const h = head(state, key, report)
    return {
      name: `${base}.pdf`,
      pdf: { dir: h.dir, title: h.title, subtitle: h.subtitle, footer: h.footer, sections: [{ heading: F('summary'), rows: [...h.period, ...s.summary] }, ...s.body] },
    }
  }
}

export function useReportFiles() {
  const locale = useLocale()
  const t = useTranslations('reports')
  const tc = useTranslations('common')
  return React.useMemo(() => {
    const build = reportBuilders(locale, t)
    const failed = (body = t('toasts.failed.body')) => notify.error(t('toasts.failed.title'), { description: body })
    const save = async (file) => {
      if (file.csv != null) downloadBlob(file.name, new Blob([file.csv], { type: 'text/csv;charset=utf-8' }))
      else downloadBlob(file.name, await documentPdf(file.pdf))
    }
    const run = async (opts, toast) => {
      const res = logReportExport(opts)
      if (!res?.ok) {
        if (res?.reason === 'role') failed(tc('errors.forbidden'))
        return res
      }
      try {
        await save(build(getState(), opts.report, { from: opts.from, to: opts.to }, opts.format))
        toast(res)
        return { ok: true }
      } catch {
        failed()
        return { ok: false, reason: 'file' }
      }
    }
    return {
      /** A ready-made row's PDF / Excel for the period on screen. */
      download(report, format, { from, to }) {
        return run({ report, from, to, format, copy: false, source: 'ready' }, () => notify.info(t('toasts.download.title'), { description: t('toasts.download.body') }))
      },
      /** The Export dialog. */
      exportReport({ report, from, to, format, copy }) {
        return run({ report, from, to, format, copy, source: 'dialog' }, (res) => {
          const s = getState()
          const user = res.copyTo ? s.data.users.find((u) => u.id === res.copyTo) : null
          const name = user ? firstName(pick(user.name, locale)) : null
          const year = wholeYearOf(from, to)
          const r = rangeParts(from, to, locale)
          const vars = { report: t(`toastNames.${report}`), year: year ? String(year) : '', from: r.from, to: r.to, name }
          const key = `${year ? 'year' : 'range'}${name ? 'Copy' : ''}`
          notify.success(t('toasts.exported.title'), { description: t(`toasts.exported.${key}`, vars) })
        })
      },
    }
  }, [locale, t, tc])
}
