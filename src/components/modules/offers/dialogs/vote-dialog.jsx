'use client'

// Vote (B 2017:5258 / EN 2019:15827; WAVE4_OFFERS_MAP §4.2). RadioGroup of the open offers «{provider} · {total}» —
// «أقرب موعد {date} · {stay}» + «ما يناسبنا أي عرض»; comment Textarea. Nothing is preselected (Figma draws Wateen
// selected): the primary stays disabled until a choice is made. The desc says «صوتك يكمّل الأغلبية» only when one offer
// is one vote short of the majority (and your vote isn't on it already); otherwise a neutral line.
// → castVote → «انحسب صوتك» toast (approved / still open / no majority body) → onDone({ ok, outcome, tally, voted, size }).
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { pick } from '@/lib/format'
import { committeeView, openOffers, providerOf } from '@/lib/domain/offers'
import { castVote } from '@/lib/domain/offer-actions'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Field, FieldLabel } from '@/components/ui/field'
import { RadioGroup } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { notify } from '@/components/nabdi/notify'
import { ResponsiveDialogBody, ResponsiveDialogDescription, ResponsiveDialogHeader, ResponsiveDialogTitle } from '@/components/nabdi/responsive-dialog'
import { DialogActions, OfferDialogShell, useFieldSize, useFormatters, useFrozen } from './shared'

const NONE = '__none'

function model(s, c) {
  const view = committeeView(s, c)
  const me = s.session.userId
  const mine = s.data.votes.find((v) => v.caseId === c.id && v.userId === me) ?? null
  const offers = openOffers(s, c.id).map((o) => {
    const p = providerOf(s, o)
    return { id: o.id, total: o.total, earliest: o.earliest, stay: o.stay ?? 'none', name: p?.name ?? null, short: p?.short ?? p?.name ?? null }
  })
  const completes = offers.some((o) => (view.tally[o.id] ?? 0) === view.majority - 1 && mine?.offerId !== o.id)
  return { offers, voted: view.voted, size: view.size, majority: view.majority, completes, tally: view.tally }
}

function VoteBody({ c, onOpenChange, onDone }) {
  const t = useTranslations('offers')
  const { locale, money, day } = useFormatters()
  const size = useFieldSize()
  const live = useStore((s) => model(s, c), (a, b) => JSON.stringify(a) === JSON.stringify(b))
  const [m, freeze] = useFrozen(live)
  const [choice, setChoice] = React.useState('')
  const [comment, setComment] = React.useState('')
  const [error, setError] = React.useState(null)
  const legendId = React.useId()
  const commentId = React.useId()

  const submit = () => {
    freeze()
    const res = castVote(c.id, choice === NONE ? null : choice, comment.trim())
    if (!res?.ok) {
      setError(res?.reason === 'notMember' ? t('dialogs.vote.errNotMember') : t('dialogs.vote.errClosed'))
      return
    }
    let body
    if (res.outcome?.status === 'approved') {
      const o = m.offers.find((x) => x.id === res.outcome.offerId)
      body = t('toasts.voted.approved', { n: res.tally?.[res.outcome.offerId] ?? 0, size: res.size, provider: pick(o?.short, locale) })
    } else if (res.outcome?.status === 'noMajority') body = t('toasts.voted.noMajority')
    else body = t('toasts.voted.open', { voted: res.voted, size: res.size })
    notify.success(t('toasts.voted.title'), { description: body })
    onOpenChange(false)
    onDone?.(res)
  }

  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('dialogs.vote.title', { id: c.id })}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>
          {m.completes
            ? t('dialogs.vote.descCompletes', { voted: m.voted, size: m.size })
            : t('dialogs.vote.descNeutral', { voted: m.voted, size: m.size, majority: m.majority })}
        </ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <div className="flex flex-col gap-3">
          <span id={legendId} className="sr-only">
            {t('dialogs.vote.legend')}
          </span>
          <RadioGroup
            data-tour="vote-options"
            value={choice}
            onValueChange={(v) => {
              setChoice(v)
              setError(null)
            }}
            aria-labelledby={legendId}
            className="gap-3"
          >
            {m.offers.map((o) => (
              <ChoiceRow
                key={o.id}
                control="radio"
                value={o.id}
                label={t('dialogs.vote.option', { provider: pick(o.name, locale), total: money(o.total) })}
                description={t('dialogs.vote.optionMeta', { date: day(o.earliest), stay: t('dialogs.vote.stay', { stay: o.stay }) })}
              />
            ))}
            <ChoiceRow control="radio" value={NONE} data-tour="vote-none" label={t('dialogs.vote.none')} description={t('dialogs.vote.noneMeta')} />
          </RadioGroup>
        </div>
        <Field>
          <FieldLabel htmlFor={commentId}>{t('dialogs.vote.comment')}</FieldLabel>
          <Textarea id={commentId} data-tour="vote-comment" size={size} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} />
        </Field>
        {error && (
          <Alert variant="destructive" live>
            <AlertTitle>{error}</AlertTitle>
          </Alert>
        )}
      </ResponsiveDialogBody>
      <DialogActions
        cancelLabel={t('dialogs.cancel')}
        submitLabel={t('dialogs.vote.submit')}
        onCancel={() => onOpenChange(false)}
        onSubmit={submit}
        disabled={!choice || Boolean(error)}
      />
    </>
  )
}

export function VoteDialog({ caseId, open, onOpenChange, onDone }) {
  return (
    <OfferDialogShell caseId={caseId} open={open} onOpenChange={onOpenChange}>
      {(c) => <VoteBody c={c} onOpenChange={onOpenChange} onDone={onDone} />}
    </OfferDialogShell>
  )
}
