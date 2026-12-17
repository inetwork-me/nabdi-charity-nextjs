'use client'

// Page-top actions of the case page's OPENED Offers tab (WAVE4_OFFERS_MAP §2): they replace Cancel / Extend / Edit.
//   deciding:  Primary «قارن العروض» (→ Compare) · Outline «أرسل للجنة» (Send dialog) · Outline «ما ناسبنا أي عرض»
//              (None suit us dialog). Below 1024: round primary + ⋯ (None suit us · Send to committee).
//   committee (CH-0322, not drawn): Primary «شوف تصويت اللجنة» (→ /cases/[id]/committee) · Outline «قارن العروض».
// Role-only actions stay visible and disabled with the role tooltip (route-top, via the specs' ability).
import { OFFER_ACTIONS } from '@/components/portal/pages/routes'
import { isOpenedCase, useOfferDialogs } from './shared'

const COMMITTEE_LINK = { label: 'case.actions.committee', icon: 'profile-2-user', href: '/cases/:id/committee', ability: 'viewOffers' }

/** → { actionSpecs, actionOverrides, dialogs } for <RouteTop> on the Offers tab, or null (offers not opened). */
export function useCaseOffersTop(c) {
  const { openSend, openNoneSuit, dialogs } = useOfferDialogs(isOpenedCase(c) ? c.id : null)
  if (!isOpenedCase(c)) return null
  if (c.status === 'committee') {
    return { actionSpecs: { ns: 'offers', primary: COMMITTEE_LINK, secondary: OFFER_ACTIONS.compare }, actionOverrides: undefined, dialogs }
  }
  return {
    actionSpecs: { ns: 'offers', primary: OFFER_ACTIONS.compare, secondary: OFFER_ACTIONS.sendToCommittee, export: OFFER_ACTIONS.noneSuit },
    actionOverrides: { secondary: { onClick: openSend, wideOnly: true }, export: { onClick: openNoneSuit } },
    dialogs,
  }
}
