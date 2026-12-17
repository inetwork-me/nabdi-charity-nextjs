// Payments & bills actions (Wave 6, brief §6e; WAVE6_PAYMENTS_BILLS_MAP §6/§8). Browser only, mocked: nothing is
// sent anywhere, each action is logged in the store (write()) and the UI shows the toast. Role checks match routes.js.
import { write, logEvent } from '@/lib/store/store'
import { userCan } from './offers'
import { financeRecipients, findDocument } from './bills'

/**
 * Email an invoice to the finance officer(s) («أرسلها للمالية»). → { ok, to: [userId] } | { ok: false, reason }
 * reason: 'noDoc' · 'role' · 'noFinance'.
 */
export function sendToFinance(invoiceId) {
  let out
  write((s) => {
    if (!findDocument(s, invoiceId)) return void (out = { ok: false, reason: 'noDoc' })
    if (!userCan(s, 'sendToFinance')) return void (out = { ok: false, reason: 'role' })
    const to = financeRecipients(s).filter((u) => u.role === 'finance').map((u) => u.id)
    if (!to.length) return void (out = { ok: false, reason: 'noFinance' })
    logEvent(s, { type: 'invoiceSentToFinance', invoiceId, to, by: s.session.userId })
    out = { ok: true, to }
  })
  return out
}

/** A bills file was generated and downloaded (invoice / receipt / monthly statement / print copy). Logged only. */
export function logBillFile(file) {
  write((s) => void logEvent(s, { type: 'billFile', file, by: s.session.userId }))
  return { ok: true }
}

/** A custom statement export ({ from, to, include, format }). → { ok } | { ok: false, reason: 'role' | 'empty' | 'range' } */
export function logStatementExport({ from, to, include = [], format = 'pdf' } = {}) {
  let out
  write((s) => {
    if (!userCan(s, 'exportPayments')) return void (out = { ok: false, reason: 'role' })
    if (!include.length) return void (out = { ok: false, reason: 'empty' })
    if (!from || !to || from > to) return void (out = { ok: false, reason: 'range' })
    logEvent(s, { type: 'statementExport', from, to, include, format, by: s.session.userId })
    out = { ok: true }
  })
  return out
}
