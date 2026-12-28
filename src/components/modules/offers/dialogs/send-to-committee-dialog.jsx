'use client'

// Send to committee (B 2017:5091 / EN 2019:15717; WAVE4_OFFERS_MAP §4.1). Members = the ACTIVE committee members
// (committeeRule().memberIds; invited / paused ones don't vote) as ChoiceRow checkboxes (all ticked; the sender's own
// row, when on the committee, locked on «… · تصوّتين معهم»); the others can be unticked while at least the rule's
// votes needed stay (unanimous: everyone; else the primary is disabled and the reason shows under the list).
// Deadline = DS DateField (Hijri) default now + the rule's hours, max = the earliest offer validity; one-option Select
// following the rule's decision («الأغلبية · 3 من 4» / «بالإجماع · 4 من 4»). → sendToCommittee → toast → onDone.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { DEMO_TODAY } from '@/lib/clock'
import { addDays } from '@/lib/dates'
import { pick } from '@/lib/format'
import { defaultVotingDeadline, openOffers } from '@/lib/domain/offers'
import { committeeRule, votesNeeded } from '@/lib/domain/team'
import { sendToCommittee } from '@/lib/domain/offer-actions'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { DateField } from '@/components/nabdi/date-field'
import { notify } from '@/components/nabdi/notify'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { ResponsiveDialogBody, ResponsiveDialogDescription, ResponsiveDialogHeader, ResponsiveDialogTitle } from '@/components/nabdi/responsive-dialog'
import { GregorianCaption } from '@/components/portal/compositions/shared/form-group'
import { DialogActions, OfferDialogShell, useFieldSize, useFormatters } from './shared'

function model(s, c) {
  const rule = committeeRule(s)
  const senderId = s.session.userId
  const member = rule.memberIds.includes(senderId)
  // Drawn order: the other members first, the sender (you) last.
  const ordered = [...rule.memberIds.filter((id) => id !== senderId), ...(member ? [senderId] : [])]
  const users = ordered.map((id) => s.data.users.find((u) => u.id === id)).filter(Boolean)
  const offers = openOffers(s, c.id)
  const validity = offers.map((o) => o.validUntil).filter(Boolean).sort()[0] ?? null
  return { users, senderId, decision: rule.decision, majority: rule.majority, hours: rule.hours, offers: offers.length, validity }
}

function SendBody({ c, onOpenChange, onDone }) {
  const t = useTranslations('offers')
  const { locale, day } = useFormatters()
  const size = useFieldSize()
  const m = useStore((s) => model(s, c), (a, b) => JSON.stringify(a) === JSON.stringify(b))
  const [selected, setSelected] = React.useState(() => new Set(m.users.map((u) => u.id)))
  const [deadline, setDeadline] = React.useState(() => {
    const d = defaultVotingDeadline(m.hours)
    return m.validity && d > m.validity ? m.validity : d
  })
  const [note, setNote] = React.useState('')
  const [error, setError] = React.useState(null) // { field: 'date' | 'form', text }
  const dateError = error?.field === 'date' ? error.text : null
  const ids = { legend: React.useId(), few: React.useId(), date: React.useId(), hint: React.useId(), err: React.useId(), method: React.useId(), note: React.useId() }

  const count = m.users.filter((u) => selected.has(u.id) || u.id === m.senderId).length
  const unanimous = m.decision === 'unanimous'
  const enough = count >= Math.max(2, m.majority)
  const needed = votesNeeded(m.decision, count)
  const minDate = addDays(DEMO_TODAY, 1)
  const maxDate = m.validity && m.validity >= minDate ? m.validity : undefined

  const toggle = (id, on) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })

  const submit = () => {
    const memberIds = m.users.map((u) => u.id).filter((id) => selected.has(id) || id === m.senderId)
    const res = sendToCommittee(c.id, { memberIds, closesAt: deadline, note: note.trim() })
    if (!res?.ok) {
      setError(res?.reason === 'badDeadline' ? { field: 'date', text: t('dialogs.send.errBadDeadline') } : { field: 'form', text: t('dialogs.send.errNotDeciding') })
      return
    }
    notify.success(t('toasts.sent.title'), { description: t('toasts.sent.body', { date: day(deadline) }) })
    onOpenChange(false)
    onDone?.({ ok: true, caseId: c.id })
  }

  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('dialogs.send.title', { id: c.id })}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('dialogs.send.desc', { count: m.offers })}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <div role="group" aria-labelledby={ids.legend} aria-describedby={enough ? undefined : ids.few} className="flex flex-col gap-3" data-tour="committee-members">
          <span id={ids.legend} className="type-label-sm text-foreground">
            {t('dialogs.send.members')}
          </span>
          {m.users.map((u) => {
            const you = u.id === m.senderId
            const role = pick(u.committeeTitle ?? u.title, locale)
            return (
              <ChoiceRow
                key={u.id}
                control="checkbox"
                label={you ? t('committee.you', { name: pick(u.name, locale), gender: u.gender ?? 'f' }) : pick(u.name, locale)}
                description={you ? t('dialogs.send.youVoteToo', { role, gender: u.gender ?? 'f' }) : role}
                checked={you || selected.has(u.id)}
                onCheckedChange={(v) => toggle(u.id, v === true)}
                disabled={you}
              />
            )
          })}
          {!enough && (
            <p id={ids.few} className="type-body-sm text-destructive" aria-live="polite">
              {unanimous ? t('dialogs.send.tooFewAll') : t('dialogs.send.tooFew', { majority: m.majority })}
            </p>
          )}
        </div>
        <Field data-invalid={dateError ? true : undefined} data-tour="committee-deadline">
          <FieldLabel htmlFor={ids.date}>{t('dialogs.send.deadline')}</FieldLabel>
          <DateField
            id={ids.date}
            size={size}
            value={deadline}
            onChange={(v) => {
              setDeadline(v)
              setError(null)
            }}
            today={DEMO_TODAY}
            minDate={minDate}
            maxDate={maxDate}
            invalid={Boolean(dateError)}
            aria-describedby={dateError ? `${ids.hint} ${ids.err}` : ids.hint}
          />
          <GregorianCaption id={ids.hint} iso={deadline} localized suffix={m.validity ? t('dialogs.send.deadlineHint') : undefined} />
          {dateError && <FieldError id={ids.err}>{dateError}</FieldError>}
        </Field>
        <Field>
          <FieldLabel htmlFor={ids.method}>{t('dialogs.send.method')}</FieldLabel>
          <ResponsiveSelect
            id={ids.method}
            size={size}
            title={t('dialogs.send.method')}
            value={m.decision}
            options={[{ value: m.decision, label: unanimous ? t('dialogs.send.unanimous', { size: count }) : t('dialogs.send.majority', { majority: needed, size: count }) }]}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={ids.note}>{t('dialogs.send.note')}</FieldLabel>
          <Textarea id={ids.note} data-tour="committee-note" size={size} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
        </Field>
        {error?.field === 'form' && (
          <Alert variant="destructive" live>
            <AlertTitle>{error.text}</AlertTitle>
          </Alert>
        )}
      </ResponsiveDialogBody>
      <DialogActions
        cancelLabel={t('dialogs.cancel')}
        submitLabel={t('dialogs.send.submit')}
        onCancel={() => onOpenChange(false)}
        onSubmit={submit}
        disabled={!enough || !deadline}
        describedBy={enough ? undefined : ids.few}
      />
    </>
  )
}

export function SendToCommitteeDialog({ caseId, open, onOpenChange, onDone }) {
  return (
    <OfferDialogShell caseId={caseId} open={open} onOpenChange={onOpenChange}>
      {(c) => <SendBody c={c} onOpenChange={onOpenChange} onDone={onDone} />}
    </OfferDialogShell>
  )
}
