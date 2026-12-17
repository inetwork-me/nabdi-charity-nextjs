// Payment tab view model (WAVE5_PAYMENTS_MAP §3). Pure helpers over the store + the paymentView / invoiceView money
// model: every amount, date and name is read here, never copied from Figma. `t` = useTranslations('cases.paymentTab').
//   progressSteps  «سير الحالة»: a case driven through the demo flow (it has a `chosen` log event) follows brief §6d
//                  (chosen → details shared → date confirmed → deposit → attended (code) → treatment done → report →
//                  invoice → completed); a seeded case without that log reads its dates as drawn (B 2021:2347).
//   planSteps      «خطة العلاج» from c.treatmentPlan (B 2021:1437) + the final invoice step.
//   disputeSteps   «خطوات الاعتراض» from the dispute and its thread (B 2021:2940).
import { formatGregorian, formatHijri } from '@/lib/dates'
import { formatTime, pick } from '@/lib/format'
import { formatMoney } from '@/lib/money'
import { findBeneficiary, findProvider, findUser } from '@/lib/domain/records'
import { DISPUTE_REPLY_DAYS } from '@/lib/domain/payments'

const day = (iso) => String(iso).slice(0, 10)
/** «12 رجب 1448» / "12 Rajab 1448"; year: false → «12 رجب». '' for no date. */
export const hijri = (iso, locale, year = true) => (iso ? formatHijri(day(iso), locale, { year }) : '')
export const greg = (iso, locale) => (iso ? formatGregorian(day(iso), locale) : '')
export const time = (iso, locale) => (iso && String(iso).includes('T') ? formatTime(iso, locale) : '')
export const money = (h, locale) => formatMoney(h, locale, { decimals: 'auto' })
export const firstName = (name, locale) => pick(name, locale).split(' ')[0] ?? ''

/** «مح» / "MH" from «د. منصور الحربي» / "Dr Mansour Al-Harbi" (title and the Arabic / Latin article dropped). */
export function initialsOf(name) {
  const words = String(name ?? '')
    .replace(/^(د\.|Dr\.?)\s*/u, '')
    .split(/\s+/)
    .filter(Boolean)
  if (!words.length) return ''
  const letter = (w) => w.replace(/^(ال|Al-|al-)/u, '').charAt(0)
  return (letter(words[0]) + (words.length > 1 ? letter(words[words.length - 1]) : '')).toUpperCase()
}

/** People and names the tab needs. */
export function caseParties(state, c, locale) {
  const p = c.providerId ? findProvider(state, c.providerId) : null
  const b = findBeneficiary(state, c.beneficiaryId)
  return {
    provider: p,
    beneficiary: b,
    // AR full name in sentences («أكد مستشفى عيون الرؤية التخصصي…»); EN the short name ("Al-Ruya confirmed…"), as drawn.
    providerName: p ? pick(locale === 'ar' ? p.name : (p.short ?? p.name), locale) : '',
    providerFull: p ? pick(p.name, locale) : '',
    providerShort: p ? pick(p.short ?? p.name, locale) : '',
    bGender: b?.sex === 'f' ? 'f' : 'm',
    bFirst: b ? firstName(b.name, locale) : '',
  }
}

/** The procedure noun: «العملية» / "Surgery" (per specialty: dental «الزراعة», physio «الجلسة»). */
export const procedureNoun = (t, c) => (['dental', 'physio', 'audio'].includes(c.specialty) ? t(`procedure.${c.specialty}`) : t('procedure.default'))
/** Lower-case the EN noun mid-sentence ("the surgery"); Arabic is unchanged. */
export const midNoun = (noun, locale) => (locale === 'en' ? noun.charAt(0).toLowerCase() + noun.slice(1) : noun)

const userBits = (state, id, locale) => {
  const u = id ? findUser(state, id) : null
  return u ? { name: pick(u.name, locale), first: firstName(u.name, locale), gender: u.gender === 'm' ? 'm' : 'f', initials: pick(u.initials, locale) } : null
}
export const userOf = userBits

const logOf = (c, type) => (c.log ?? []).filter((e) => e.type === type)
const lastLog = (c, type) => logOf(c, type).at(-1) ?? null

/** Channels line «SMS وواتساب» / "SMS and WhatsApp" (app never listed: never app-only). */
export function channelsLine(t, channels = []) {
  const names = ['sms', 'whatsapp', 'email'].filter((k) => channels.includes(k)).map((k) => t(`alerts.channels.${k}`))
  if (names.length <= 1) return names[0] ?? ''
  const and = t('alerts.and')
  const glue = and === 'و' ? ' و' : ` ${and} `
  return `${names.slice(0, -1).join('، ')}${glue}${names.at(-1)}`
}

const S = (key, title, desc, state) => ({ key, title, desc: desc || undefined, state })

/* ---------------- Case progress ---------------- */

/** Demo-flow timeline from c.log (brief §6d). */
function logProgress(state, c, view, t, locale) {
  const { providerShort, bGender } = caseParties(state, c, locale)
  const noun = procedureNoun(t, c)
  const steps = []
  const chosen = lastLog(c, 'chosen')
  const by = userBits(state, chosen?.by ?? c.chosenBy, locale)
  steps.push(S('chosen', t('progress.chosen', { provider: providerShort }), t('progress.chosenBy', { date: hijri(chosen?.at ?? c.chosenOn, locale), name: by?.name ?? '' }), 'done'))

  const confirmed = Boolean(c.dateConfirmedAt)
  const shared = lastLog(c, 'beneficiaryShared')
  if (shared || confirmed) steps.push(S('shared', t('progress.shared', { gender: bGender }), t('progress.sharedSub', { date: hijri(shared?.at ?? c.dateConfirmedAt, locale, false) }), 'done'))
  if (confirmed) {
    steps.push(
      S(
        'confirmed',
        t('progress.confirmed'),
        t('progress.confirmedSub', { date: hijri(c.dateConfirmedAt, locale, false), what: midNoun(noun, locale), appt: hijri(c.appointment, locale), time: time(c.appointment, locale) }),
        'done',
      ),
    )
  } else {
    steps.push(S('confirmed', t('progress.waitConfirm'), t('progress.waitConfirmSub'), 'current'))
  }

  // Deposit
  if (view.deposit.status === 'released') {
    const rel = lastLog(c, 'depositReleased')
    const who = userBits(state, rel?.by ?? view.deposit.by, locale)
    steps.push(S('deposit', t('progress.depositReleased'), [hijri(view.deposit.at, locale), who?.name].filter(Boolean).join(' · '), 'done'))
  } else if (confirmed) {
    steps.push(S('deposit', t('progress.releaseNow'), c.depositDueBy ? t('progress.releaseNowSub', { date: hijri(c.depositDueBy, locale, false) }) : '', 'current'))
  } else {
    steps.push(S('deposit', t('progress.releaseNow'), t('progress.releaseLaterSub'), 'future'))
  }

  // Attended (code) → treatment done → report
  const attended = lastLog(c, 'attended')
  if (attended) {
    const code = attended.code ?? c.attendanceCode
    steps.push(S('attended', code ? t('progress.attended', { gender: bGender, code }) : t('progress.attendedPlain', { gender: bGender }), hijri(attended.at, locale), 'done'))
  } else if (c.appointment) {
    const when = c.status === 'booked' ? t('dateTime', { date: hijri(c.appointment, locale), time: time(c.appointment, locale) }) : hijri(c.appointment, locale)
    const desc = c.status === 'booked' && c.attendanceCode ? t('progress.codeSub', { date: when, code: c.attendanceCode }) : when
    steps.push(S('attended', noun, desc, c.status === 'booked' ? 'current' : 'future'))
  } else {
    steps.push(S('attended', noun, '', 'future'))
  }
  const done = lastLog(c, 'treatmentDone')
  if (done) steps.push(S('treatmentDone', t('progress.treatmentDone'), hijri(done.at, locale), 'done'))
  const report = lastLog(c, 'reportPosted')
  if (report) steps.push(S('report', t('progress.reportPosted'), hijri(report.at, locale), 'done'))
  for (const e of logOf(c, 'extraApproved')) steps.push(S(`extra-${e.at}`, t('progress.extraApproved', { item: t('payments.extras') }), t('progress.extraApprovedSub', { date: hijri(e.at, locale, false), amount: money(e.amount, locale) }), 'done'))

  // Final invoice → completed
  steps.push(finalStep(state, c, view, t, locale, noun))
  return steps
}

function finalStep(state, c, view, t, locale, noun) {
  const inv = c.invoiceId ? state.data.invoices.find((i) => i.id === c.invoiceId) : null
  if (c.status === 'completed') {
    const at = c.dates?.approved ?? lastLog(c, 'invoiceApproved')?.at ?? view.rest.at ?? c.completedOn
    return S('final', t('progress.approvedDone'), hijri(at, locale), 'done')
  }
  if (c.status === 'invoice' || c.status === 'dispute') {
    return S('final', t('progress.approveNow'), t('progress.arrived', { date: hijri(c.dates?.invoice ?? inv?.issuedOn, locale) }), 'current')
  }
  return S('final', t('progress.finalTodo'), t('progress.afterWhat', { what: midNoun(noun, locale) }), 'future')
}

/** Seeded case (no `chosen` log): its dates as drawn (CH-0309 B 2021:2347, CH-0295 and older completed cases). */
function seededProgress(state, c, view, iv, t, locale) {
  const { providerShort, bGender, bFirst } = caseParties(state, c, locale)
  const noun = procedureNoun(t, c)
  const steps = []
  if (c.chosenOn) {
    const cd = c.committeeDecision
    const desc =
      cd?.result === 'approved' && cd.votes
        ? t('progress.chosenCommittee', { date: hijri(c.chosenOn, locale, false), votes: String(cd.votes), of: String(cd.of ?? cd.votes) })
        : hijri(c.chosenOn, locale)
    steps.push(S('chosen', t('progress.chosen', { provider: providerShort }), desc, 'done'))
  }
  const depAt = c.dates?.depositReleased ?? view.deposit.at ?? c.dates?.deposit
  if (view.deposit.status === 'released' || c.dates?.deposit || c.status === 'completed') {
    steps.push(S('deposit', t('progress.confirmedAndDeposit'), hijri(depAt, locale), 'done'))
  }
  if (c.dates?.surgery) steps.push(S('surgery', t('progress.surgeryDone', { what: noun }), hijri(c.dates.surgery, locale), 'done'))
  for (const l of iv?.extras ?? []) {
    if (l.extra !== 'approved' || !l.approvedOn) continue
    steps.push(
      S(`extra-${l.index}`, t('progress.extraApproved', { item: midNoun(pick(l.label, locale), locale) }), t('progress.extraApprovedSub', { date: hijri(l.approvedOn, locale, false), amount: money(l.amount, locale) }), 'done'),
    )
  }
  if (c.dates?.discharged) steps.push(S('discharged', t('progress.discharged', { gender: bGender, name: bFirst }), hijri(c.dates.discharged, locale), 'done'))
  steps.push(finalStep(state, c, view, t, locale, noun))
  return steps
}

export function progressSteps(state, c, view, iv, t, locale) {
  return lastLog(c, 'chosen') ? logProgress(state, c, view, t, locale) : seededProgress(state, c, view, iv, t, locale)
}

/* ---------------- Treatment plan ---------------- */

const PLAN_STATE = { done: 'done', now: 'current', todo: 'future' }

export function planSteps(c, t, locale) {
  const steps = (c.treatmentPlan ?? []).map((p, i) => {
    let desc = ''
    if (p.note) desc = pick(p.note, locale)
    else if (p.state === 'done') desc = t('plan.done', { date: hijri(p.on ?? p.at, locale) })
    else if (p.at) desc = t('dateTime', { date: hijri(p.at, locale), time: time(p.at, locale) })
    else desc = hijri(p.on, locale)
    return S(`plan-${i}`, pick(p.title, locale), desc, PLAN_STATE[p.state] ?? 'future')
  })
  steps.push(S('final', t('plan.finalTitle'), t('plan.finalSub'), 'future'))
  return steps
}

/* ---------------- Dispute ---------------- */

export function disputeSteps(d, t, locale) {
  const at = (iso) => t('dateTime', { date: hijri(iso, locale, false), time: time(iso, locale) })
  const reply = (d.thread ?? []).find((m) => m.from === 'provider')
  const decided = d.status !== 'review'
  return [
    S('opened', t('dispute.steps.opened'), at(d.openedAt), 'done'),
    reply ? S('replied', t('dispute.steps.replied'), at(reply.at), 'done') : S('replied', t('dispute.steps.replied'), t('dispute.steps.waitingReply'), 'current'),
    S('review', t('dispute.steps.review'), t('dispute.steps.reviewSub', { days: String(DISPUTE_REPLY_DAYS) }), decided ? 'done' : reply ? 'current' : 'future'),
    S('decision', t('dispute.steps.decision'), t('dispute.steps.decisionSub'), decided ? 'done' : 'future'),
  ]
}
