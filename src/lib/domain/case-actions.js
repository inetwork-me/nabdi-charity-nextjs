// Case actions (Wave 3, brief §6c; docs/WAVE3_CASES_MAP.md). Browser only: every action writes the store.
//   publish (3-step form) → new CH-#### receiving, sent to the network's providers for the specialty, sealed until the
//   deadline · save draft (any step) · edit a receiving case / resume a draft · extend the deadline (≤ 14 days after
//   the current one) · cancel (sealed offers are deleted unopened) · add a document (shared = anonymised, or internal).
// The anonymisation check is a demo: a PDF report holds personal data (name, ID, mobile → «لقينا بيانات شخصية»), a photo
// is clean. «اخفها وكمّل» marks the file anonymised. The original stays with the charity.
import { write, logEvent } from '@/lib/store/store'
import { DEMO_NOW, DEMO_TODAY } from '@/lib/clock'
import { canCancel, committeeRequired, extendLimit } from './cases'

const clone = (v) => JSON.parse(JSON.stringify(v))
const nowIso = () => DEMO_NOW

/** Approved providers Nabdi sends a case to: the network count for the specialty in that city (seed data.network). */
export function providersFor(state, specialty, city) {
  const n = state.data.network
  return n?.[city]?.[specialty] ?? 0
}

/** Next case number: one more than the highest CH-#### in the store. */
export function nextCaseId(state) {
  const max = Math.max(0, ...state.data.cases.map((c) => Number(String(c.id).replace(/\D/g, '')) || 0))
  return `CH-${String(max + 1).padStart(4, '0')}`
}

/* ---------------- anonymisation check (demo) ---------------- */

export const DOC_MAX_BYTES = 10 * 1024 * 1024
let fileSeq = 0

/** A picked file → a case file record + the check result. Findings: [{ key, page, line }]. */
export function scanFile(file) {
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
  const isImage = String(file.type).startsWith('image/') || /\.(jpe?g|png|heic|webp)$/i.test(file.name)
  if (!isPdf && !isImage) return { ok: false, reason: 'type' }
  if (file.size > DOC_MAX_BYTES) return { ok: false, reason: 'size' }
  fileSeq += 1
  const record = {
    id: `F-${Date.now().toString(36)}-${fileSeq}`,
    name: file.name,
    kind: isPdf ? 'pdf' : 'image',
    pages: isPdf ? Math.max(1, Math.round(file.size / 600000)) : undefined,
    size: file.size,
    shared: true,
    anonymised: !isPdf,
  }
  const findings = isPdf
    ? [
        { key: 'name', page: 1, line: 3 },
        { key: 'nationalId', page: 1, line: 4 },
        { key: 'mobile', page: 2, line: 18 },
      ]
    : []
  return { ok: true, record, findings }
}

/** «اخفها وكمّل»: the providers' copy has the findings covered. */
export const anonymise = (record) => ({ ...record, anonymised: true })

/* ---------------- publish / draft / edit ---------------- */

function formToCase(state, form, base = {}) {
  const b = state.data.beneficiaries.find((x) => x.id === form.beneficiaryId)
  const text = (v) => (v ? { ar: v, en: v } : null) // typed text is stored as typed, in both languages
  const keep = (v, old) => (old && typeof old === 'object' && (old.ar === v || old.en === v) ? old : text(v))
  return {
    ...base,
    // The list title follows the procedure only when the procedure text was changed (caseToForm fills it from procedure).
    title: keep(form.procedure, base.procedure ?? base.title) === (base.procedure ?? base.title) ? (base.title ?? text(form.procedure)) : text(form.procedure),
    procedure: keep(form.procedure, base.procedure ?? base.title),
    specialty: form.specialty || null,
    city: form.city || null,
    beneficiaryId: form.beneficiaryId || null,
    priority: form.priority,
    description: keep(form.description, base.description),
    deadline: form.deadline,
    budget: form.budget ?? null,
    medical: {
      age: Number(form.age) || b?.age || null,
      sex: form.sex || b?.sex || null,
      diagnosis: keep(form.diagnosis, base.medical?.diagnosis),
      chronic: keep(form.chronic, base.medical?.chronic),
    },
    files: [...(form.files ?? []), ...(base.files ?? []).filter((f) => !f.shared)],
    hold: Boolean(form.hold),
    depositPct: form.depositPct,
    paymentMethod: form.paymentMethod,
    committeeRequested: Boolean(form.committee) || committeeRequired(form.budget, state.data.charity?.committee?.threshold),
  }
}

/**
 * Publish. `id` = the draft or receiving case being edited (null → a new case). Returns the case id.
 * A new case is sent to the network's providers for its specialty (data.network), offers arrive sealed.
 */
export function publishCase(form, { id = null } = {}) {
  let out
  write((s) => {
    const existing = id ? s.data.cases.find((c) => c.id === id) : null
    // Only a draft (publish it) or a receiving case (edit it) can come through here.
    if (existing && !['draft', 'receiving'].includes(existing.status)) return void (out = null)
    const editing = existing && existing.status === 'receiving'
    const caseId = existing?.id ?? nextCaseId(s)
    const sent = providersFor(s, form.specialty, form.city)
    const base = existing ? clone(existing) : { id: caseId }
    const c = formToCase(s, form, base)
    if (editing) {
      // Providers were already sent the case and its deadline: those stay; the deadline moves only through Extend.
      Object.assign(c, { deadline: existing.deadline, specialty: existing.specialty, city: existing.city })
      c.log = [...(existing.log ?? []), { type: 'edited', at: nowIso(), by: s.session.userId }]
    } else {
      Object.assign(c, {
        status: 'receiving',
        publishedAt: nowIso(),
        publishedBy: s.session.userId,
        filesCheckedAt: nowIso(),
        sentAt: nowIso(),
        sentToProviders: sent,
        updatedOn: DEMO_TODAY,
      })
      c.log = [
        ...(existing?.log ?? []),
        { type: 'filesChecked', at: nowIso() },
        { type: 'published', at: nowIso(), by: s.session.userId },
        { type: 'sent', at: nowIso(), count: sent },
      ]
    }
    if (existing) s.data.cases[s.data.cases.indexOf(existing)] = c
    else s.data.cases.unshift(c)
    logEvent(s, { type: editing ? 'caseEdited' : 'casePublished', caseId })
    out = caseId
  })
  return out
}

/** Save as draft (any step). Returns the draft's id (a new CH-#### the first time). */
export function saveCaseDraft(form, { id = null } = {}) {
  let out
  write((s) => {
    const existing = id ? s.data.cases.find((c) => c.id === id && c.status === 'draft') : null
    const caseId = existing?.id ?? nextCaseId(s)
    const c = formToCase(s, form, existing ? clone(existing) : { id: caseId })
    c.status = 'draft'
    c.updatedOn = DEMO_TODAY
    if (existing) s.data.cases[s.data.cases.indexOf(existing)] = c
    else s.data.cases.unshift(c)
    logEvent(s, { type: 'caseDraftSaved', caseId })
    out = caseId
  })
  return out
}

/* ---------------- extend / cancel / documents ---------------- */

/** Extend the offers deadline. → { ok } | { ok: false, reason: 'notReceiving' | 'notLater' | 'tooFar' } */
export function extendDeadline(id, date, reason) {
  let out
  write((s) => {
    const c = s.data.cases.find((x) => x.id === id)
    if (!c || c.status !== 'receiving') return void (out = { ok: false, reason: 'notReceiving' })
    if (!date || date <= c.deadline) return void (out = { ok: false, reason: 'notLater' })
    if (date > extendLimit(c)) return void (out = { ok: false, reason: 'tooFar' })
    c.log = [...(c.log ?? []), { type: 'extended', at: nowIso(), from: c.deadline, to: date, reason }]
    c.deadline = date
    c.updatedOn = DEMO_TODAY
    logEvent(s, { type: 'caseExtended', caseId: id, to: date })
    out = { ok: true }
  })
  return out
}

/** Cancel: sealed offers are deleted unopened, providers are told; the case moves to Drafts & cancelled. */
export function cancelCase(id) {
  let out = false
  write((s) => {
    const c = s.data.cases.find((x) => x.id === id)
    if (!c || !canCancel(c)) return
    const deleted = s.data.offers.filter((o) => o.caseId === id && o.status === 'sealed').length
    s.data.offers = s.data.offers.filter((o) => !(o.caseId === id && o.status === 'sealed'))
    c.log = [...(c.log ?? []), { type: 'cancelled', at: nowIso(), by: s.session.userId, deleted }]
    c.status = 'cancelled'
    c.cancelledOn = DEMO_TODAY
    c.updatedOn = DEMO_TODAY
    logEvent(s, { type: 'caseCancelled', caseId: id })
    out = true
  })
  return out
}

/**
 * Add a document: shared (anonymised before it reaches providers) or internal (charity only).
 * A shared file with personal data needs «اخفها وكمّل» first: without `anonymised: true` it comes back as
 * { ok: false, reason: 'personalData', record, findings } and nothing is saved.
 */
export function addCaseDocument(id, file, { shared, anonymised = false }) {
  const scan = scanFile(file)
  if (!scan.ok) return scan
  if (shared && scan.findings.length && !anonymised) return { ok: false, reason: 'personalData', record: scan.record, findings: scan.findings }
  write((s) => {
    const c = s.data.cases.find((x) => x.id === id)
    if (!c) return
    const record = { ...scan.record, shared, anonymised: shared }
    c.files = [...(c.files ?? []), record]
    c.log = [...(c.log ?? []), { type: 'docAdded', at: nowIso(), by: s.session.userId, name: file.name, shared }]
    logEvent(s, { type: 'caseDocAdded', caseId: id })
  })
  return { ok: true }
}
