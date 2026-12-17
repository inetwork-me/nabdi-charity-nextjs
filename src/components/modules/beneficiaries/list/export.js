// The list export (map §9.15): «صدّر» downloads the rows as listed (current tab + filters) as a CSV that opens in
// Excel (UTF-8 BOM). Personal data is masked (national ID «1•••••••437», mobile «05•• ••• 237»); the social
// assessment, notes and documents never go in. Pure: the caller passes the text helpers and translators.
import { csvDocument } from '@/lib/csv'
import { downloadBlob } from '@/lib/pdf'
import { beneficiaryStatus, maskNationalId } from '@/lib/domain/beneficiaries'
import { maskMobile } from '@/components/portal/compositions/records/send-to-beneficiary'

const clean = (s) => String(s ?? '').replace(/[‎‏‪-‮⁦-⁩]/g, '')

/** rows = beneficiary records; x = useBenText(); tl = translator 'beneficiaries.list'; ts = 'beneficiaries.status'. */
export function beneficiariesCsv(state, rows, tab, x, tl, ts) {
  const archivedTab = tab === 'archived'
  const head = [
    tl('columns.id'),
    tl('columns.name'),
    tl('columns.age'),
    tl('columns.sex'),
    tl('columns.city'),
    tl('columns.district'),
    tl('columns.nationalId'),
    tl('columns.mobile'),
    tl('columns.cases'),
    tl('columns.status'),
    archivedTab ? tl('columns.reason') : tl('columns.updated'),
    ...(archivedTab ? [tl('columns.archivedOn')] : []),
  ]
  const body = rows.map((b) => {
    const cell = x.cell(state, b)
    return [
      b.id,
      x.name(b),
      x.age(b) ?? '',
      x.sex(b) ?? '',
      x.locale && b.city ? (b.city[x.locale] ?? '') : '',
      x.locale && b.district ? (b.district[x.locale] ?? '') : '',
      clean(maskNationalId(b.nationalId)),
      clean(b.mobile ? maskMobile(b.mobile) : (b.mobileMasked ?? '')),
      clean(cell.id ? `${cell.id} · ${cell.text}` : cell.text),
      ts(beneficiaryStatus(state, b)),
      archivedTab ? clean(x.reason(b)) : x.date(b.updatedOn),
      ...(archivedTab ? [x.date(b.archived?.on)] : []),
    ]
  })
  return csvDocument([head, ...body])
}

export function downloadCsv(text, filename) {
  downloadBlob(filename, new Blob([text], { type: 'text/csv;charset=utf-8' }))
}
