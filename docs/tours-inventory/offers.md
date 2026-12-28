# Offers: every flow and its tour (V1.1)

Roles from `roles.js` / the permission matrix: viewOffers = everyone (admin, caseManager, finance, viewer, committee);
sendToCommittee + chooseProvider = admin, caseManager; vote = committee members only (the `?as=committee` view is a case
manager with the add-on; `?as=admin` has no committee seat). Flows: readOffers = all; compareOffers = admin, caseManager,
committee, finance; sendToCommittee / chooseProvider = admin, caseManager; vote = committee.
Demo data: CH-0321 deciding (3 offers), CH-0322 with the committee (3 of 4 voted, Noura's vote left), CH-0318 opening
soon (4 sealed offers), CH-0309 / CH-0312 chosen.

| Flow | Page / where | Roles | Tour | Notes |
|---|---|---|---|---|
| Offer figures (4 stat cards) | /offers (every tab) | all | offers-tabs | |
| Waiting tab: deciding case card (prices, earliest, opened, mini rows) | /offers «بانتظار قراركم» | all | offers-tabs | |
| Waiting: open a deciding case (card link) | /offers | all | read-offers (core) | |
| Waiting: «قارن العروض» | deciding card | all | compare-offers (core) | |
| Waiting: «أرسل للجنة» | deciding card | admin, caseManager (others: disabled + tooltip) | send-to-committee (core: from Compare) | same dialog |
| Waiting: «ما ناسبنا أي عرض» → reopen with a new deadline | deciding card | admin, caseManager | none-suit-reopen | |
| Opening soon card (opens, time left, budget) | /offers «تنفتح قريب» | all | offers-tabs, opening-soon | |
| Opening soon: «شوف الحالة» → sealed Offers tab | soon card | all | opening-soon | |
| «عند اللجنة» tab | /offers?tab=committee | all | offers-tabs | |
| Committee card: «صوّتي الحين» | committee card | committee (others: disabled) | vote (core) | |
| Committee card: «شوف التصويت» / card link | committee card | all | committee-page | |
| «تم الاختيار» tab | /offers?tab=chosen | all | offers-tabs | |
| Chosen card: «تابع التنفيذ» → Payment tab | chosen card | all | offers-tabs | |
| Search, filters, sorting, export | /offers | — | none | the page has none (tabs only, Figma B 2004:3) |
| Empty states (no offers / empty tab) | /offers | all | none | demo-only state (`?state=empty`, or after every case moved on) |
| Sealed Offers tab (banner, lock cards, «ليش العروض مغلقة؟») | /cases/[id]?tab=offers (receiving) | all | read-offers (core), opening-soon | |
| Opened Offers tab: strip, Nabdi summary, offer cards | /cases/[id]?tab=offers (deciding) | all | read-offers (core) | |
| Offer card «التفاصيل» | case Offers tab | all | read-offers (core) | |
| Offer card «اختر العرض» | case Offers tab | admin, caseManager | choose-provider (core) | |
| Page top «قارن العروض» | case Offers tab (deciding) | all | none | same as compare-offers (core) from /offers |
| Page top «أرسل للجنة» | case Offers tab (deciding) | admin, caseManager | none | same dialog as send-to-committee (core) / send-from-offer |
| Page top «ما ناسبنا أي عرض» | case Offers tab (deciding; ⋯ below 1024) | admin, caseManager | none | same dialog as none-suit-reopen / none-suit-cancel |
| Committee case Offers tab: locked «اختر العرض» + «شوف تصويت اللجنة» | /cases/[id]?tab=offers (committee) | all | committee-case-offers | |
| Committee case Offers tab: «قارن العروض» | page top | all | none | same Compare page as compare-offers (core) |
| Compare: Nabdi summary + table | /cases/[id]/compare | all | compare-offers (core) | |
| Compare: «اختر هالعرض» under a column | compare table | admin, caseManager | choose-from-compare | |
| Compare: «أرسل للجنة» | page top (⋯ below 1024) | admin, caseManager | send-to-committee (core) | |
| Compare: «ما ناسبنا أي عرض» → cancel the case | page top (⋯ below 1024) | admin, caseManager | none-suit-cancel | |
| Offer page: items, note, included, provider, dates and payment, privacy | /cases/[id]/offers/[offerId] | all | offer-page | |
| Offer page: «قارن العروض» | page top (⋯ below 1024) | all | offer-page | |
| Offer page: «اختر هالعرض» (Choose dialog, reveal notice) | page top | admin, caseManager (others: disabled + reason) | choose-from-offer | |
| Offer page: «أرسل للجنة» with a note to the committee | page top (⋯ below 1024) | admin, caseManager | send-from-offer | |
| Send dialog: untick members, voting deadline, «طريقة القرار» | Send to committee dialog | admin, caseManager | send-to-committee (core), send-from-offer | the decision method is a one-option Select (follows the charity rule) |
| Committee page: banner, offers + votes, Nabdi summary, votes card | /cases/[id]/committee | all | committee-page | |
| Committee page: «صوّتي» (vote for an offer) | page top | committee members | vote (core) | |
| Vote «ما يناسبنا أي عرض» + comment → no majority | Vote dialog | committee | vote-none-suit | |
| Last vote completes the majority → «اختر عرض …» (approved) | committee page top | committee view (case manager + add-on) | choose-approved | choose-provider (core) takes this path only when no direct case is left |
| No majority → admin chooses on any committee card | committee page cards | admin | none | needs a no-majority vote first, which only a committee member can cast; `?as=admin` has no committee seat, so one view can't do both |
| Vote button disabled (voted already / not a member) | committee page top | everyone else | committee-page | the `action` step points at it |
| Voting deadline / reminders | committee page | — | none | the deadline is set in the Send dialog (send-to-committee, send-from-offer); there is no reminder action on these pages |
| Message the provider | — | — | none | on the Payment tab (money group), not on the offers pages |
| Not found (sealed offer id, never-sent committee) | offers pages | all | none | guard pages, nothing to do |

Before: 5 tours (core: read-offers, compare-offers, send-to-committee, vote, choose-provider). After: 17 (12 new:
offers-tabs, opening-soon, none-suit-reopen, none-suit-cancel, choose-from-compare, choose-from-offer, offer-page,
send-from-offer, committee-page, vote-none-suit, choose-approved, committee-case-offers).
