// Reports actions (Wave 7, WAVE7_REPORTS_MAP §5, §8). Browser only, mocked: files are generated client-side and
// nothing is sent anywhere; each export is logged in the store (write()). Ability `reports` (flow 19) = admin ·
// finance · viewer — the viewer may export here (unlike Payments).
import { write, logEvent } from '@/lib/store/store'
import { userCan } from './offers'
import { financeRecipients } from './bills'
import { REPORT_KEYS } from './reports'

/** Can the signed-in user see Reports and export them? */
export const canSeeReports = (s) => userCan(s, 'reports')

/** Who gets the «أرسل نسخة لإيميل المسؤولة المالية» copy: the first active finance user (null = none). */
export const reportCopyRecipient = (s) => financeRecipients(s).find((u) => u.role === 'finance') ?? null

/**
 * An export (Export dialog) or a ready-made download: { report, from, to, format, copy, source }. Logged only.
 * → { ok, copyTo: userId | null } | { ok: false, reason: 'role' | 'report' | 'range' }
 */
export function logReportExport({ report, from, to, format = 'pdf', copy = false, source = 'dialog' } = {}) {
  let out
  write((s) => {
    if (!canSeeReports(s)) return void (out = { ok: false, reason: 'role' })
    if (!REPORT_KEYS.includes(report)) return void (out = { ok: false, reason: 'report' })
    if (!from || !to || from > to) return void (out = { ok: false, reason: 'range' })
    const copyTo = copy ? (reportCopyRecipient(s)?.id ?? null) : null
    logEvent(s, { type: 'reportExport', report, from, to, format, copyTo, source, by: s.session.userId })
    out = { ok: true, copyTo }
  })
  return out
}
