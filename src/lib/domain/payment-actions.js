// Payment & execution actions (Wave 5, brief §6b/§6d/§6f; docs/WAVE5_PAYMENTS_MAP.md §6–§7). Browser only: each one
// writes the store through write() and refuses a case in the wrong state or a user without the role (the UI guards
// too). Provider-side steps the charity can't do are simulated here, at the demo clock:
//   applyDateConfirmation (the provider confirms the date right after the choice) · simulateTreatment (attended →
//   treatment done → report → final invoice; dev-only `?sim=treatment`)
// Charity actions: releaseDeposit · approveExtra · approveInvoice · openDispute · replyDispute · messageProvider ·
// sendToBeneficiary · logDownload.
import { getState, write, logEvent } from '@/lib/store/store'
import { DEMO_NOW, DEMO_TODAY } from '@/lib/clock'
import { formatHijri } from '@/lib/dates'
import { arTo, formatClock, formatTime } from '@/lib/format'
import { formatAmount, formatMoney } from '@/lib/money'
import { userCan } from './offers'
import {
  ARRIVE_BEFORE_MIN,
  DISPUTE_REASONS,
  MESSAGE_SUBJECTS,
  canApproveExtra,
  canApproveInvoice,
  canMessageProvider,
  canOpenDispute,
  canReleaseDeposit,
  canReplyDispute,
  caseSplit,
  confirmedAppointment,
  depositDueBy,
  invoiceView,
  nextDisputeId,
  nextReleaseId,
  paymentView,
} from './payments'

const findCase = (s, id) => s.data.cases.find((c) => c.id === id) ?? null
const findProvider = (s, id) => s.data.providers.find((p) => p.id === id) ?? null
const findBeneficiary = (s, id) => s.data.beneficiaries.find((b) => b.id === id) ?? null
const pushLog = (c, e) => void (c.log = [...(c.log ?? []), { at: DEMO_NOW, ...e }])
const bi = (text) => (text && typeof text === 'object' ? text : { ar: String(text ?? ''), en: String(text ?? '') })
const money = (h, l) => formatMoney(h, l, { decimals: 'auto' })
const day = (iso, l) => formatHijri(String(iso).slice(0, 10), l, { year: false })

/**
 * Add a notification (newest first). Wave 7: pass `kind` (notifications.js NOTE_KINDS) and the item it is about
 * (caseId / invoiceId / userId / docKey): the Notifications page derives the link and the live action state from them.
 */
export function addNotification(s, n) {
  const max = Math.max(0, ...s.data.notifications.map((x) => Number(/^N-(\d+)$/.exec(x.id)?.[1] ?? 0)))
  s.data.notifications.unshift({ id: `N-${String(max + 1).padStart(4, '0')}`, at: DEMO_NOW, read: false, ...n })
}

/** Mock a send to the beneficiary on their own channels (never app-only): it's logged, not sent. */
function noticeBeneficiary(s, c, what) {
  const b = findBeneficiary(s, c.beneficiaryId)
  const channels = (b?.channels ?? ['sms', 'whatsapp']).filter((k) => k !== 'app')
  logEvent(s, { type: 'beneficiaryNotified', caseId: c.id, beneficiaryId: c.beneficiaryId, what, channels })
  return channels
}

/**
 * The provider confirms the date (simulated at the demo clock, right after the choice): appointment = the offer's
 * earliest day at the provider's slot time, deposit due 3 days before, arrive 2 h early. The beneficiary is told by
 * SMS + WhatsApp; the charity gets a «… أكّد موعد CH-…» notification with Release deposit. Mutates the draft `s`.
 */
export function applyDateConfirmation(s, c) {
  if (!c || c.status !== 'awaitingDeposit' || c.dateConfirmedAt) return false
  const o = s.data.offers.find((x) => x.id === c.offerId)
  const p = findProvider(s, c.providerId)
  const appointment = confirmedAppointment(o, p)
  const due = depositDueBy(appointment)
  Object.assign(c, { appointment, dateConfirmedAt: DEMO_NOW, depositDueBy: due, arriveBefore: ARRIVE_BEFORE_MIN })
  pushLog(c, { type: 'beneficiaryShared', providerId: c.providerId })
  pushLog(c, { type: 'dateConfirmed', appointment })
  const channels = noticeBeneficiary(s, c, 'appointment')
  c.beneficiaryNotified = { what: 'appointment', channels, at: DEMO_NOW }
  const { deposit } = caseSplit(s, c)
  const short = p?.short ?? { ar: '', en: '' }
  // Drawn wording (C 2016:5871 row 3): «12 رجب 8:00 الصبح. اصرفوا العربون 2,670 قبل 9 رجب.» (no «ر.س» on the deposit).
  addNotification(s, {
    kind: 'dateConfirmed',
    icon: 'calendar-tick',
    tone: 'primary',
    title: { ar: `${short.ar} أكّد موعد ${c.id}`, en: `${short.en} confirmed the ${c.id} date` },
    body: {
      ar: `${day(appointment, 'ar')} ${formatClock(appointment, 'ar')}. اصرفوا العربون ${formatAmount(deposit, { decimals: 'auto' })} قبل ${day(due, 'ar')}.`,
      en: `${day(appointment, 'en')}, ${formatTime(appointment, 'en')}. Release the ${money(deposit, 'en')} deposit by ${day(due, 'en')}.`,
    },
    action: 'release',
    href: `/cases/${c.id}?tab=payment`,
    caseId: c.id,
  })
  return true
}

/** Confirm the date of a chosen case that has none yet (older stored documents). → { ok } | { ok: false, reason } */
export function confirmDate(caseId) {
  let out = { ok: false, reason: 'notAwaiting' }
  const c0 = findCase(getState(), caseId)
  if (!c0 || c0.status !== 'awaitingDeposit' || c0.dateConfirmedAt) return out
  write((s) => {
    out = applyDateConfirmation(s, findCase(s, caseId)) ? { ok: true } : out
  })
  return out
}

/** Confirm every chosen case still waiting for its date (called once after hydrate, like openDueOffers). */
export function confirmDueDates() {
  const due = (s) => s.data.cases.filter((c) => c.status === 'awaitingDeposit' && !c.dateConfirmedAt && c.offerId)
  if (!due(getState()).length) return []
  const ids = []
  write((s) => {
    for (const c of due(s)) if (applyDateConfirmation(s, c)) ids.push(c.id)
  })
  return ids
}

/** No hold (c.hold === false): the charity funds each payout through Nabdi as it is made, so nothing sits held. */
function fundDirect(s, c, amount) {
  if (c.hold !== false || amount <= 0) return
  const max = Math.max(2212, ...s.data.transactions.map((t) => Number(/^TR-48-(\d+)$/.exec(t.id)?.[1] ?? 0)))
  s.data.transactions.unshift({ id: `TR-48-${max + 1}`, kind: 'directFunding', caseId: c.id, providerId: c.providerId, direction: 'in', amount, status: 'received', at: DEMO_NOW })
}

/** A 4-digit attendance code for the case (stable per case id). */
const attendanceCodeFor = (id) => String(1000 + ((Number(String(id).replace(/\D/g, '')) * 7919) % 9000))

/**
 * Release the 30% deposit to the provider (flow 11). opts.fail simulates the bank not answering (state «ما قدرنا
 * نحرر العربون», dev `?sim=releaseFail`): nothing is written, nothing deducted.
 * → { ok, amount, id } | { ok: false, reason: 'notAwaiting' | 'notConfirmed' | 'role' | 'bank' }
 */
export function releaseDeposit(caseId, { fail = false } = {}) {
  const pre = canReleaseDeposit(getState(), findCase(getState(), caseId))
  if (!pre.ok) return pre
  if (fail) return { ok: false, reason: 'bank' }
  let out
  write((s) => {
    const c = findCase(s, caseId)
    const check = canReleaseDeposit(s, c)
    if (!check.ok) return void (out = check)
    const { deposit } = caseSplit(s, c)
    const id = nextReleaseId(s)
    fundDirect(s, c, deposit)
    s.data.transactions.unshift({ id, kind: 'deposit', caseId, providerId: c.providerId, direction: 'out', amount: deposit, status: 'paid', at: DEMO_NOW, approvedBy: s.session.userId })
    Object.assign(c, { status: 'booked', attendanceCode: c.attendanceCode ?? attendanceCodeFor(c.id), updatedOn: DEMO_TODAY })
    c.dates = { ...(c.dates ?? {}), depositReleased: DEMO_TODAY }
    pushLog(c, { type: 'depositReleased', by: s.session.userId, amount: deposit, txId: id })
    logEvent(s, { type: 'depositReleased', caseId, amount: deposit })
    paidNotice(s, c, { title: { ar: `انصرف عربون ${caseId}`, en: `${caseId} deposit paid` }, amount: deposit })
    out = { ok: true, amount: deposit, id }
  })
  return out
}

/** «انصرف …» notice for a payout the user just made (read: their own action), as seed N-0101. */
function paidNotice(s, c, { title, amount, invoiceId }) {
  const p = findProvider(s, c.providerId)
  addNotification(s, {
    kind: 'payment',
    icon: 'money',
    tone: 'success',
    read: true,
    title,
    body: { ar: `${money(amount, 'ar')} ${arTo(p?.short?.ar ?? '')}.`, en: `${money(amount, 'en')} to ${p?.name?.en ?? ''}.` },
    caseId: c.id,
    ...(invoiceId ? { invoiceId } : {}),
  })
}

const nextInvoiceId = (s, providerId) => {
  const code = String(providerId ?? 'P-XX').replace(/^P-/, '').slice(0, 2).toUpperCase()
  const max = Math.max(0, ...s.data.invoices.map((i) => Number(/^INV-[A-Z]{2}-1448-(\d+)$/.exec(i.id)?.[1] ?? 0)))
  return `INV-${code}-1448-${String(max + 1).padStart(4, '0')}`
}

/**
 * Provider side, simulated (dev `?sim=treatment`, no UI): the beneficiary attends with the code, the treatment is done,
 * the post-treatment report and the final invoice (= the agreed offer, no extras) arrive → status `invoice`.
 * → { ok, invoiceId } | { ok: false, reason: 'notBooked' }
 */
export function simulateTreatment(caseId) {
  let out = { ok: false, reason: 'notBooked' }
  if (findCase(getState(), caseId)?.status !== 'booked') return out
  write((s) => {
    const c = findCase(s, caseId)
    if (c?.status !== 'booked') return
    const id = nextInvoiceId(s, c.providerId)
    s.data.invoices.unshift({
      id,
      kind: 'taxInvoice',
      caseId,
      providerId: c.providerId,
      issuedOn: DEMO_TODAY,
      amount: c.total,
      status: 'awaitingApproval',
      lines: [{ label: c.title, sub: { ar: 'العرض المتفق عليه', en: 'Agreed offer' }, offer: true, amount: c.total }],
    })
    Object.assign(c, { status: 'invoice', invoiceId: id, updatedOn: DEMO_TODAY })
    c.dates = { ...(c.dates ?? {}), attended: DEMO_TODAY, treatmentDone: DEMO_TODAY, report: DEMO_TODAY, invoice: DEMO_TODAY }
    pushLog(c, { type: 'attended', code: c.attendanceCode ?? null })
    pushLog(c, { type: 'treatmentDone' })
    pushLog(c, { type: 'reportPosted' })
    pushLog(c, { type: 'invoiceArrived', invoiceId: id, amount: c.total })
    const p = findProvider(s, c.providerId)
    addNotification(s, {
      kind: 'invoice',
      icon: 'receipt-2',
      tone: 'warning',
      title: { ar: `فاتورة ${c.id} النهائية تنتظر اعتمادكم`, en: `${c.id}’s final invoice needs your approval` },
      body: { ar: `${money(c.total, 'ar')} من ${p?.short?.ar ?? ''}.`, en: `${money(c.total, 'en')} from ${p?.short?.en ?? ''}.` },
      action: 'review',
      href: `/cases/${c.id}?tab=payment`,
      caseId: c.id,
      invoiceId: id,
    })
    out = { ok: true, invoiceId: id }
  })
  return out
}

/** Approve one extra before the invoice is approved (flow 14), within the 5% cap. → { ok } | { ok: false, reason } */
export function approveExtra(caseId, lineIndex) {
  let out
  write((s) => {
    const c = findCase(s, caseId)
    const check = canApproveExtra(s, c, lineIndex)
    if (!check.ok) return void (out = check)
    const line = s.data.invoices.find((i) => i.id === c.invoiceId).lines[lineIndex]
    Object.assign(line, { extra: 'approved', approvedBy: s.session.userId, approvedOn: DEMO_TODAY })
    pushLog(c, { type: 'extraApproved', by: s.session.userId, amount: line.amount })
    out = { ok: true }
  })
  return out
}

/**
 * The charity's extras transfer arrives in the Nabdi hold (demo: at once). Its amount is the invoice's extras
 * (CH-xxxx-EXT is created, or corrected, from the extra lines). Mutates the draft.
 */
function receiveExtras(s, c) {
  const used = invoiceView(s, c)?.used ?? 0
  let ext = s.data.transactions.find((t) => t.caseId === c.id && t.kind === 'extras' && t.direction === 'in')
  if (!ext && used > 0) {
    ext = { id: `${c.id}-EXT`, kind: 'extras', caseId: c.id, providerId: c.providerId, direction: 'in', amount: used, status: 'awaitingTransfer', at: DEMO_NOW }
    s.data.transactions.unshift(ext)
  }
  if (ext && ext.status !== 'received' && ext.amount !== used) ext.amount = used
  if (!ext || ext.status === 'received') return ext ?? null
  Object.assign(ext, { status: 'received', at: DEMO_NOW })
  pushLog(c, { type: 'extrasArrived', amount: ext.amount, txId: ext.id })
  return ext
}

/**
 * Approve the final invoice (flows 14 + 16): every extra on it is approved with it, the rest (70%) is released from
 * the hold, the charity's extras transfer arrives and goes on to the provider → `completed`.
 * opts.confirmed = the dialog's «تأكدنا إن العلاج انتهى والإضافات صحيحة» tick (required).
 * → { ok, released, extras } | { ok: false, reason: 'noInvoice' | 'role' | 'notConfirmed' }
 */
export function approveInvoice(caseId, { confirmed = false } = {}) {
  let out
  write((s) => {
    const c = findCase(s, caseId)
    const check = canApproveInvoice(s, c)
    if (!check.ok) return void (out = check)
    if (!confirmed) return void (out = { ok: false, reason: 'notConfirmed' })
    const view = paymentView(s, c)
    const inv = s.data.invoices.find((i) => i.id === c.invoiceId)
    for (const l of inv.lines ?? []) if (l.extra && l.extra !== 'approved') Object.assign(l, { extra: 'approvedWithInvoice', approvedBy: s.session.userId, approvedOn: DEMO_TODAY })
    Object.assign(inv, { status: 'paid', approvedBy: s.session.userId, approvedOn: DEMO_TODAY })
    const me = s.session.userId
    if (view.approve.fromHold > 0) {
      fundDirect(s, c, view.approve.fromHold)
      s.data.transactions.unshift({ id: nextReleaseId(s), kind: 'final', caseId, providerId: c.providerId, direction: 'out', amount: view.approve.fromHold, status: 'paid', at: DEMO_NOW, approvedBy: me })
    }
    const ext = receiveExtras(s, c)
    if (ext) s.data.transactions.unshift({ id: nextReleaseId(s), kind: 'extrasRelease', caseId, providerId: c.providerId, direction: 'out', amount: ext.amount, status: 'paid', at: DEMO_NOW, approvedBy: me })
    Object.assign(c, { status: 'completed', completedOn: DEMO_TODAY, updatedOn: DEMO_TODAY })
    c.dates = { ...(c.dates ?? {}), approved: DEMO_TODAY }
    pushLog(c, { type: 'invoiceApproved', by: me, invoiceId: inv.id, amount: inv.amount })
    pushLog(c, { type: 'completed' })
    logEvent(s, { type: 'invoiceApproved', caseId, released: view.approve.fromHold, extras: ext?.amount ?? 0 })
    paidNotice(s, c, { title: { ar: `انصرفت الدفعة النهائية لـ ${caseId}`, en: `${caseId} final payment paid` }, amount: view.approve.fromHold + (ext?.amount ?? 0), invoiceId: inv.id })
    out = { ok: true, released: view.approve.fromHold, extras: ext?.amount ?? 0 }
  })
  return out
}

/**
 * Open a dispute on extras of the final invoice (flow 17). Only the disputed amount stays held; the rest of what is
 * due (rest + extras, the charity's extras transfer arriving first) is released to the provider at once.
 * input: { items: [lineIndex], reason: DISPUTE_REASONS key, note }
 * → { ok, id, held, released } | { ok: false, reason: 'noInvoice' | 'noExtras' | 'role' | 'noItems' | 'noReason' }
 */
export function openDispute(caseId, { items = [], reason, note = '' } = {}) {
  let out
  write((s) => {
    const c = findCase(s, caseId)
    const check = canOpenDispute(s, c)
    if (!check.ok) return void (out = check)
    const iv = invoiceView(s, c)
    const picked = [...new Set(items)].map((i) => iv.lines[i]).filter((l) => l?.extra)
    if (!picked.length) return void (out = { ok: false, reason: 'noItems' })
    if (!DISPUTE_REASONS.includes(reason)) return void (out = { ok: false, reason: 'noReason' })
    const me = s.session.userId
    const amount = picked.reduce((a, l) => a + l.amount, 0)
    const id = nextDisputeId(s)
    receiveExtras(s, c)
    const view = paymentView(s, c)
    const released = view.split.rest + (view.extras?.amount ?? 0) - amount
    if (released > 0) fundDirect(s, c, released - (view.extras?.amount ?? 0))
    if (released > 0) s.data.transactions.unshift({ id: nextReleaseId(s), kind: 'final', caseId, providerId: c.providerId, direction: 'out', amount: released, status: 'paid', at: DEMO_NOW, approvedBy: me, partial: true })
    // The provider's reply and Nabdi's acknowledgement are simulated when the seed carries them (B 2021:2940).
    const replies = picked.find((l) => l.disputeReply)
    const thread = String(note ?? '').trim() ? [{ from: 'charity', userId: me, text: bi(note.trim()), at: DEMO_NOW }] : []
    if (replies) {
      thread.push({ from: 'provider', providerId: c.providerId, text: replies.disputeReply, at: DEMO_NOW })
      thread.push({ from: 'nabdi', text: s.data.nabdi?.disputes?.ack ?? null, at: DEMO_NOW })
    }
    s.data.disputes = [
      ...(s.data.disputes ?? []),
      { id, caseId, invoiceId: iv.invoice.id, items: picked.map((l) => ({ index: l.index, label: l.label, short: l.short ?? null, amount: l.amount })), amount, reason, note: bi(note), openedBy: me, openedAt: DEMO_NOW, status: 'review', thread },
    ]
    Object.assign(c, { status: 'dispute', disputeId: id, updatedOn: DEMO_TODAY })
    pushLog(c, { type: 'disputeOpened', by: me, disputeId: id, amount })
    logEvent(s, { type: 'disputeOpened', caseId, disputeId: id, amount })
    addNotification(s, {
      kind: 'dispute',
      icon: 'danger',
      tone: 'warning',
      read: true, // the user's own action
      title: { ar: `فتحتوا نزاع على فاتورة ${caseId}`, en: `You opened a dispute on ${caseId}’s invoice` },
      body: { ar: `${money(amount, 'ar')} تبقى محجوزة لين ينحل النزاع.`, en: `${money(amount, 'en')} stays held until it’s settled.` },
      caseId,
      invoiceId: iv.invoice.id,
    })
    out = { ok: true, id, held: amount, released }
  })
  return out
}

/** Add the charity's reply to an open dispute. → { ok } | { ok: false, reason: 'noDispute' | 'role' | 'empty' } */
export function replyDispute(caseId, text) {
  let out
  write((s) => {
    const c = findCase(s, caseId)
    const check = canReplyDispute(s, c)
    if (!check.ok) return void (out = check)
    if (!String(text ?? '').trim()) return void (out = { ok: false, reason: 'empty' })
    const d = s.data.disputes.find((x) => x.caseId === caseId && x.status === 'review')
    d.thread = [...d.thread, { from: 'charity', userId: s.session.userId, text: bi(text.trim()), at: DEMO_NOW }]
    pushLog(c, { type: 'disputeReplied', by: s.session.userId, disputeId: d.id })
    out = { ok: true, id: d.id }
  })
  return out
}

/** Message the provider (portal + email; mocked). → { ok } | { ok: false, reason: 'noProvider' | 'role' | 'empty' | 'badSubject' } */
export function messageProvider(caseId, { subject, text } = {}) {
  let out
  write((s) => {
    const c = findCase(s, caseId)
    const check = canMessageProvider(s, c)
    if (!check.ok) return void (out = check)
    if (!MESSAGE_SUBJECTS.includes(subject)) return void (out = { ok: false, reason: 'badSubject' })
    if (!String(text ?? '').trim()) return void (out = { ok: false, reason: 'empty' })
    pushLog(c, { type: 'messageSent', by: s.session.userId, subject })
    logEvent(s, { type: 'providerMessage', caseId, providerId: c.providerId, subject, text: text.trim() })
    out = { ok: true }
  })
  return out
}

/**
 * Send an appointment / attendance code / document to the beneficiary (brief §6f): never app-only, so at least one
 * of SMS · WhatsApp · Email · Printed is needed. Mocked: logged in the store. → { ok } | { ok: false, reason }
 */
export function sendToBeneficiary(caseId, { item, channels = [] } = {}) {
  let out
  write((s) => {
    const c = findCase(s, caseId)
    if (!c) return void (out = { ok: false, reason: 'noCase' })
    if (!userCan(s, 'sendToBeneficiary')) return void (out = { ok: false, reason: 'role' })
    if (!channels.some((k) => k !== 'app')) return void (out = { ok: false, reason: 'appOnly' })
    pushLog(c, { type: 'sentToBeneficiary', by: s.session.userId, item, channels })
    logEvent(s, { type: 'beneficiarySend', caseId, beneficiaryId: c.beneficiaryId, item, channels })
    out = { ok: true }
  })
  return out
}

/** A generated file was downloaded (invoice / case report / document). Logged only. */
export function logDownload(caseId, file) {
  write((s) => void logEvent(s, { type: 'download', caseId, file }))
  return { ok: true }
}
