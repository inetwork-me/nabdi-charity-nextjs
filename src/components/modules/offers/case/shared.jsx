'use client'

// Shared bits of the opened-offers views (WAVE4_OFFERS_MAP §3.2–3.4): the case Offers tab, Compare and Offer detail.
//   useOfferFormat  — money / Hijri / «لين …» / extras-cap / visits / stay wording, all from messages.
//   useChooseReason — why «اختر العرض» is blocked: role first (brief §6h tooltip), then canChooseOffer's reason.
//   useOfferDialogs — Send to committee · Choose · None suit us dialogs (builder C contract) + where to go after.
//   beneficiaryGender — «المستفيدة» / «المستفيد» from the beneficiary's sex (her name never shows on these pages).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { formatMoney } from '@/lib/money'
import { formatHijri } from '@/lib/dates'
import { pick } from '@/lib/format'
import { canChooseOffer, offerMoney } from '@/lib/domain/offers'
import { EXTRAS_CAP_PCT } from '@/lib/domain/money'
import { findBeneficiary } from '@/lib/domain/records'
import { useCurrentUser } from '@/lib/domain/session'
import { allowed } from '@/components/portal/pages/tab-access'
import { OFFER_ACTIONS } from '@/components/portal/pages/routes'
import { ChooseOfferDialog, NoneSuitDialog, SendToCommitteeDialog } from '@/components/modules/offers/dialogs/offer-dialogs'

/** Cases whose offers are opened and still waiting for a decision (the views of this folder). */
export const OPENED_STATUSES = ['deciding', 'committee']
export const isOpenedCase = (c) => Boolean(c) && OPENED_STATUSES.includes(c.status)

/** 'female' | 'male' for ICU selects (unknown → male wording «المستفيد»). */
export function beneficiaryGender(state, c) {
  const sex = c?.medical?.sex ?? findBeneficiary(state, c?.beneficiaryId)?.sex
  return sex === 'f' ? 'female' : 'male'
}

export function useOfferFormat() {
  const locale = useLocale()
  const t = useTranslations('offers')
  const tc = useTranslations('cases')
  const money = React.useCallback((h) => (h == null ? tc('dash') : formatMoney(h, locale, { decimals: 'auto' })), [locale, tc])
  const date = React.useCallback((iso, year = true) => (iso ? formatHijri(String(iso).slice(0, 10), locale, { year }) : tc('dash')), [locale, tc])
  return React.useMemo(
    () => ({
      locale,
      dash: tc('dash'),
      money,
      date,
      pick: (x) => pick(x, locale),
      until: (iso) => (iso ? t('case.until', { date: date(iso) }) : tc('dash')),
      cap: (c, o, policyPct) => t('case.capValue', { pct: `\u2066${EXTRAS_CAP_PCT}%\u2069`, amount: money(offerMoney(c, o, policyPct).cap) }),
      visits: (n) => (n == null ? tc('dash') : t('visits', { n })),
      stay: (s) => (s ? t(`stayLabel.${s}`) : tc('dash')),
    }),
    [locale, t, tc, money, date],
  )
}

/** (offer) → tooltip text when choosing is blocked, else undefined. */
export function useChooseReason(state, c) {
  const t = useTranslations()
  const user = useCurrentUser()
  const roleOk = allowed(user, OFFER_ACTIONS.choose)
  return React.useCallback(
    (o) => {
      if (!roleOk) return t('common.errors.forbidden')
      const r = canChooseOffer(state, c, o)
      return r.ok ? undefined : t(`offers.chooseBlocked.${r.reason}`)
    },
    [roleOk, state, c, t],
  )
}

/**
 * Dialog state + the three dialogs. After onDone (store write + toast are the dialog's): chosen → /offers?tab=chosen,
 * sent → /offers?tab=committee (Figma, map §5); none suit us → stay (the case tab), or `afterNoneSuit` (Compare /
 * Offer detail go back to the case's Offers tab, the offers are closed). `leaving` = a navigation is on its way (the
 * page shows its skeleton instead of a Not found flash once the offers are no longer open).
 */
export function useOfferDialogs(caseId, { afterNoneSuit } = {}) {
  const router = useRouter()
  const [open, setOpen] = React.useState(null) // 'send' | 'choose' | 'noneSuit'
  const [offerId, setOfferId] = React.useState(null) // kept while the dialog closes
  const [leaving, setLeaving] = React.useState(false)
  const close = (o) => !o && setOpen(null)
  const go = (href) => {
    setLeaving(true)
    setOpen(null)
    router.push(href)
  }

  const openSend = () => setOpen('send')
  const openNoneSuit = () => setOpen('noneSuit')
  const openChoose = (id) => {
    setOfferId(id)
    setOpen('choose')
  }

  const dialogs = caseId ? (
    <>
      <SendToCommitteeDialog caseId={caseId} open={open === 'send'} onOpenChange={close} onDone={() => go('/offers?tab=committee')} />
      <ChooseOfferDialog caseId={caseId} offerId={offerId} open={open === 'choose' && Boolean(offerId)} onOpenChange={close} onDone={() => go('/offers?tab=chosen')} />
      <NoneSuitDialog
        caseId={caseId}
        open={open === 'noneSuit'}
        onOpenChange={close}
        onDone={(result) => {
          setOpen(null)
          if (afterNoneSuit) {
            setLeaving(true)
            afterNoneSuit(result)
          }
        }}
      />
    </>
  ) : null

  return { openSend, openNoneSuit, openChoose, dialogs, leaving }
}
