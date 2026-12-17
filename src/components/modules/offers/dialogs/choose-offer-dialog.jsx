'use client'

// Choose an offer (one template: B 2017:5384 · 5496 · 5607 · 5718 / EN 2019:15890…; WAVE4_OFFERS_MAP §4.3).
// Title «تختارون عرض {provider}؟» (full name), desc «{total} · أقرب موعد {date}»; two kv rows (deposit «العربون 30%» ·
// rest «محجوز في نبضي لين العلاج», or «تدفعونه للمزود بعد العلاج» when the case has no hold); Warning Alert reveal
// notice gendered by the beneficiary (her/his details go to THIS provider only; the other offers close).
// canChooseOffer says no → the reason (offers.chooseBlocked.*) replaces the notice and the primary is disabled.
// → chooseOffer → «اخترتوا العرض» toast → onDone({ ok, caseId, offerId }).
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { pick } from '@/lib/format'
import { canChooseOffer, offerMoney, openOffers, providerOf } from '@/lib/domain/offers'
import { chooseOffer } from '@/lib/domain/offer-actions'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ResponsiveDialogBody, ResponsiveDialogDescription, ResponsiveDialogHeader, ResponsiveDialogTitle } from '@/components/nabdi/responsive-dialog'
import { notify } from '@/components/nabdi/notify'
import { DialogActions, OfferDialogShell, useFormatters, useFrozen } from './shared'

function model(s, c, offerId) {
  const o = s.data.offers.find((x) => x.id === offerId && x.caseId === c.id) ?? null
  if (!o) return null
  const p = providerOf(s, o)
  const b = s.data.beneficiaries.find((x) => x.id === c.beneficiaryId)
  const check = canChooseOffer(s, c, o)
  const money = offerMoney(c, o, s.data.charity.policy?.depositPct)
  return {
    name: p?.name ?? null,
    total: o.total,
    earliest: o.earliest,
    ...money,
    hold: c.hold !== false,
    sex: b?.sex === 'm' ? 'm' : 'f',
    others: Math.max(0, openOffers(s, c.id).filter((x) => x.id !== o.id).length),
    check,
  }
}

function Kv({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <dt className="type-body-sm text-muted-foreground">{label}</dt>
      <dd className="text-end type-label-sm text-foreground">{value}</dd>
    </div>
  )
}

function ChooseBody({ c, offerId, onOpenChange, onDone }) {
  const t = useTranslations('offers')
  const { locale, money, day } = useFormatters()
  const live = useStore((s) => model(s, c, offerId), (a, b) => JSON.stringify(a) === JSON.stringify(b))
  const [m, freeze] = useFrozen(live)
  const [error, setError] = React.useState(null)
  const reasonId = React.useId()
  if (!m) return null
  const blocked = !m.check.ok ? t(`chooseBlocked.${m.check.reason}`) : null

  const submit = () => {
    freeze()
    const res = chooseOffer(c.id, offerId)
    if (!res?.ok) {
      setError(t(`chooseBlocked.${res?.reason ?? 'notDeciding'}`))
      return
    }
    notify.success(t('toasts.chosen.title'), { description: t('toasts.chosen.body') })
    onOpenChange(false)
    onDone?.({ ok: true, caseId: c.id, offerId })
  }

  const notice = error ?? blocked
  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('dialogs.choose.title', { provider: pick(m.name, locale) })}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('dialogs.choose.desc', { total: money(m.total), date: day(m.earliest) })}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <dl className="flex flex-col divide-y divide-border">
          <Kv label={t('dialogs.choose.deposit', { pct: m.pct })} value={t('dialogs.choose.depositValue', { amount: money(m.deposit) })} />
          <Kv label={t('dialogs.choose.rest')} value={t(m.hold ? 'dialogs.choose.restHeld' : 'dialogs.choose.restNoHold', { amount: money(m.rest) })} />
        </dl>
        {notice ? (
          <Alert variant={error ? 'destructive' : 'info'} id={reasonId} live={Boolean(error)}>
            <AlertTitle>{notice}</AlertTitle>
          </Alert>
        ) : (
          <Alert variant="warning" data-tour="choose-reveal">
            <AlertTitle>{t('dialogs.choose.reveal', { sex: m.sex })}</AlertTitle>
            <AlertDescription>{t('dialogs.choose.revealBody', { others: m.others })}</AlertDescription>
          </Alert>
        )}
      </ResponsiveDialogBody>
      <DialogActions
        cancelLabel={t('dialogs.cancel')}
        submitLabel={t('dialogs.choose.submit')}
        onCancel={() => onOpenChange(false)}
        onSubmit={submit}
        disabled={Boolean(notice)}
        describedBy={notice ? reasonId : undefined}
      />
    </>
  )
}

export function ChooseOfferDialog({ caseId, offerId, open, onOpenChange, onDone }) {
  return (
    <OfferDialogShell caseId={caseId} open={open} onOpenChange={onOpenChange}>
      {(c) => <ChooseBody c={c} offerId={offerId} onOpenChange={onOpenChange} onDone={onDone} />}
    </OfferDialogShell>
  )
}
