// My cases list (WAVE3_CASES_MAP §3.1): per-tab columns, row link rules and the client-side export file.
// Pure helpers over the domain (src/lib/domain/cases.js); no React here.
import { caseRow } from '@/lib/domain/cases'
import { pick } from '@/lib/format'
import { formatHijri } from '@/lib/dates'
import { toRiyals } from '@/lib/money'
import { csvDocument } from '@/lib/csv'

/** Column header keys (messages cases.list.columns.*) per tab: who · date · amount. */
export const TAB_COLUMNS = {
  active: { who: 'beneficiary', date: 'deadline', amount: 'budget' },
  'in-progress': { who: 'provider', date: 'treatment', amount: 'offerTotal' },
  completed: { who: 'provider', date: 'completedOn', amount: 'paid' },
  drafts: { who: 'beneficiary', date: 'updated', amount: 'budget' },
}

const PAYMENT_STATUSES = ['awaitingDeposit', 'booked', 'invoice', 'dispute', 'completed']

/** Where a row opens (brief): sealed / closed → Summary; offers to decide → Offers; money stage → Payment; draft → wizard. */
export function caseHref(c) {
  if (c.status === 'draft') return `/cases/new?id=${encodeURIComponent(c.id)}`
  if (c.status === 'deciding' || c.status === 'committee') return `/cases/${c.id}?tab=offers`
  if (PAYMENT_STATUSES.includes(c.status)) return `/cases/${c.id}?tab=payment`
  return `/cases/${c.id}`
}

/**
 * A case → the display row for the tab. t = translator for 'cases'.
 * meta = [specialty, city | beneficiary | cancel reason] (the id goes first, rendered as an LTR isolate).
 */
export function toListRow(state, c, tab, locale, t) {
  const r = caseRow(state, c, tab)
  const third =
    r.meta === 'beneficiary'
      ? pick(r.beneficiary?.name, locale)
      : r.meta === 'reason'
        ? pick(c.cancelReason, locale)
        : c.city
          ? t(`cities.${c.city}`)
          : ''
  return {
    id: c.id,
    case: c,
    title: pick(c.title, locale),
    shortTitle: pick(c.shortTitle ?? c.title, locale),
    specialty: c.specialty ? t(`specialties.${c.specialty}`) : '',
    metaRest: [c.specialty ? t(`specialties.${c.specialty}`) : '', third].filter(Boolean),
    who: pick(r.whoRecord?.name, locale),
    date: r.date ? formatHijri(r.date, locale) : null,
    amount: r.amount,
    badge: r.badge,
    href: caseHref(c),
  }
}

/** The listed rows → CSV text (UTF-8 BOM, opens in Excel). t = translator for 'cases'. */
export function listCsv(rows, tab, t) {
  const cols = TAB_COLUMNS[tab] ?? TAB_COLUMNS.active
  const head = [
    t('list.columns.caseId'),
    t('list.columns.case'),
    t('list.columns.specialty'),
    t(`list.columns.${cols.who}`),
    t(`list.columns.${cols.date}`),
    t('list.columns.status'),
    t(`list.columns.${cols.amount}`),
  ]
  const body = rows.map((r) => [
    r.id,
    r.title,
    r.specialty,
    r.who,
    r.date ?? '',
    t(`status.${r.badge.key}`, { count: r.badge.count ?? 0 }),
    r.amount == null ? '' : toRiyals(r.amount),
  ])
  return csvDocument([head, ...body])
}

/** Browser download of a text file (static export: no server route). */
export function downloadText(text, filename, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
