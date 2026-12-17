'use client'

// CONTRACT (Wave 4): the offer dialogs, used by the Pending offers list, the case Offers tab, Compare, Offer detail
// and the Committee page. Callers rely only on these props (WAVE4_OFFERS_MAP §4, §5):
//   <SendToCommitteeDialog caseId open onOpenChange onDone? />   B 2017:5091 → sendToCommittee → «أرسلتوا العروض للجنة» toast
//   <VoteDialog caseId open onOpenChange onDone? />              B 2017:5258 → castVote → «انحسب صوتك» toast
//   <ChooseOfferDialog caseId offerId open onOpenChange onDone? /> B 2017:5384… → chooseOffer → «اخترتوا العرض» toast
//   <NoneSuitDialog caseId open onOpenChange onDone? />          B 2017:5829 → noneSuit → «انفتحت من جديد» toast
// onDone(result) runs after the store write + toast; the CALLER navigates (Figma: sent → /offers?tab=committee,
// chosen → /offers?tab=chosen, voted → stays on the committee page, reopened → stays).
// Builder C implements these; until then they are placeholders with the same props.
import * as React from 'react'

function Placeholder() {
  return null
}

export function SendToCommitteeDialog(props) {
  return <Placeholder {...props} />
}
export function VoteDialog(props) {
  return <Placeholder {...props} />
}
export function ChooseOfferDialog(props) {
  return <Placeholder {...props} />
}
export function NoneSuitDialog(props) {
  return <Placeholder {...props} />
}
