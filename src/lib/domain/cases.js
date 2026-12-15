// Case status → My cases tab (brief §5c ?tab=active|in-progress|completed|drafts).
export const CASE_TAB = {
  receiving: 'active',
  deciding: 'active',
  committee: 'active',
  awaitingDeposit: 'in-progress',
  booked: 'in-progress',
  invoice: 'in-progress',
  dispute: 'in-progress',
  completed: 'completed',
  draft: 'drafts',
  cancelled: 'drafts',
  noOffers: 'drafts',
}

export const caseTab = (c) => CASE_TAB[c.status] ?? null
export const casesInTab = (cases, tab) => cases.filter((c) => caseTab(c) === tab)

/** Cases whose offers wait for the charity's decision (Pending offers): opened offers or with the committee. */
export const NEEDS_DECISION = ['deciding', 'committee']
export const needsDecision = (c) => NEEDS_DECISION.includes(c.status)
