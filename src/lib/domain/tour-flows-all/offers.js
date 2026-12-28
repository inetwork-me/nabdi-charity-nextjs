// Every-flow tours (V1.1): offers, ids 400–499. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-offers.json. Inventory: docs/tours-inventory/offers.md. Walker: tests/walker/samples/offers.mjs.
//
// The core offers tours stay as they are: read-offers (6), compare-offers (7), send-to-committee (8), vote (9),
// choose-provider (10). These cover the rest of /offers, the case Offers tab, Compare, the offer page and the committee
// page. On the demo data: CH-0321 = the deciding case (3 offers, none needs the committee), CH-0322 = with the
// committee (3 of 4 voted, Noura's vote left: the ?as=committee view), CH-0318 = opening soon (4 sealed offers).
import { canChooseOffer, openOffers, pendingGroups } from '../offers'

const S = (key, advanceOn, rest = {}) => ({ key, advanceOn, ...rest })

const firstOf = (state, status) => state.data.cases?.find((c) => c.status === status) ?? null
/** The first open offer of a case the user can choose (else its first open offer). */
const offerOf = (state, c) => {
  if (!c) return null
  const list = openOffers(state, c.id)
  return (list.find((o) => canChooseOffer(state, c, o).ok) ?? list[0])?.id ?? null
}
const openCase = (state) => firstOf(state, 'deciding') ?? firstOf(state, 'committee')

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {
  offersDecidingCase: (state) => firstOf(state, 'deciding')?.id ?? null,
  offersDecidingOffer: (state) => offerOf(state, firstOf(state, 'deciding')),
  offersOpenCase: (state) => openCase(state)?.id ?? null,
  offersOpenOffer: (state) => offerOf(state, openCase(state)),
  offersCommitteeCase: (state) => firstOf(state, 'committee')?.id ?? null,
  // The first card of each list (the walker and a user press the first one).
  offersSoonCase: (state) => pendingGroups(state, 'waiting').soon[0]?.c.id ?? null,
  offersChosenCase: (state) => pendingGroups(state, 'chosen')[0]?.c.id ?? null,
}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {
  offersHasSoon: (state) => pendingGroups(state, 'waiting').soon.length > 0,
}

export const TOURS = [
  {
    id: 400,
    key: 'offers-tabs',
    flow: 'readOffers',
    module: 'offers',
    ability: 'viewOffers',
    seed: true,
    pages: ['/offers'],
    // Walks the Pending offers page: the 4 figures, the Waiting tab (deciding + opening soon), With committee, Chosen,
    // then «تابع التنفيذ» on the first chosen case opens its Payment tab. Read-only for everyone (a page walk).
    steps: [
      S('stats', 'manual', { route: '/offers', target: 'offers-stats' }),
      S('waiting', 'manual', { target: '[data-row=":offersDecidingCase"]' }),
      S('soon', 'manual', { target: '[data-row=":offersSoonCase"]', when: 'offersHasSoon' }),
      S('committee', 'route', { target: 'tab-committee', path: '/offers?tab=committee' }),
      S('committeeCard', 'manual', { target: '[data-row=":offersCommitteeCase"]' }),
      S('chosen', 'route', { target: 'tab-chosen', path: '/offers?tab=chosen' }),
      S('follow', 'route', { target: 'offers-follow', path: '/cases/:offersChosenCase?tab=payment' }),
      S('payment', 'manual', { target: 'payment-stage' }),
    ],
  },
  {
    id: 401,
    key: 'opening-soon',
    flow: 'readOffers',
    module: 'offers',
    ability: 'viewOffers',
    seed: true,
    pages: ['/offers'],
    // «تنفتح قريب» on the Waiting tab → «شوف الحالة» → the case's sealed Offers tab (arrival times only).
    steps: [
      S('card', 'manual', { route: '/offers', target: '[data-row=":offersSoonCase"]' }),
      S('open', 'route', { target: 'offers-view-case', path: '/cases/:offersSoonCase?tab=offers' }),
      S('banner', 'manual', { target: 'countdown-banner' }),
      S('sealed', 'manual', { target: 'sealed-offers' }),
    ],
  },
  {
    id: 402,
    key: 'none-suit-reopen',
    flow: 'chooseProvider',
    module: 'offers',
    ability: 'chooseProvider',
    seed: true,
    pages: ['/offers'],
    // «ما ناسبنا أي عرض» on the deciding card → reopen with a new deadline. A real change (the offers close).
    steps: [
      S('open', 'click', { route: '/offers', target: 'offers-none-suit', needs: 'full' }),
      S('deadline', 'manual', { target: 'none-deadline', needs: 'full' }),
      S('reason', 'input', { target: 'none-reason', optional: true, needs: 'full' }),
      S('confirm', 'gone', { target: 'dialog-confirm', needs: 'full' }),
      S('reopened', 'manual', { route: '/cases/:offersDecidingCase', target: 'tab-summary', needs: 'full' }),
    ],
  },
  {
    id: 403,
    key: 'none-suit-cancel',
    flow: 'chooseProvider',
    module: 'offers',
    ability: 'chooseProvider',
    seed: true,
    pages: ['/cases/:id/compare'],
    // From Compare (page ⋯ below 1024): «ما ناسبنا أي عرض» → «ألغِ الحالة». A real change (the case is cancelled).
    steps: [
      S('open', 'click', { route: '/cases/:offersDecidingCase/compare', target: 'page-export', needs: 'full' }),
      S('cancel', 'click', { target: '[data-tour="none-cancel"] [role=radio]', needs: 'full' }),
      S('reason', 'input', { target: 'none-reason', optional: true, needs: 'full' }),
      S('confirm', 'gone', { target: 'dialog-confirm', needs: 'full' }),
      S('cancelled', 'manual', { route: '/cases/:offersDecidingCase', target: 'tab-summary', needs: 'full' }),
    ],
  },
  {
    id: 404,
    key: 'choose-from-compare',
    flow: 'chooseProvider',
    module: 'offers',
    ability: 'chooseProvider',
    seed: true,
    pages: ['/cases/:id/compare'],
    // «اختر هالعرض» under a column of the compare table. A real change (the provider is chosen).
    steps: [
      S('table', 'manual', { route: '/cases/:offersDecidingCase/compare', target: 'compare-table' }),
      S('choose', 'click', { target: 'compare-choose', needs: 'full' }),
      S('reveal', 'manual', { target: 'choose-reveal', needs: 'full' }),
      S('confirm', 'gone', { target: 'dialog-confirm', needs: 'full' }),
      S('chosen', 'manual', { route: '/offers?tab=chosen', target: '[data-row=":offersDecidingCase"]', needs: 'full' }),
    ],
  },
  {
    id: 405,
    key: 'choose-from-offer',
    flow: 'chooseProvider',
    module: 'offers',
    ability: 'chooseProvider',
    seed: true,
    pages: ['/cases/:id/offers/:offerId'],
    // The offer's own page: page-top «اختر هالعرض». A real change (the provider is chosen).
    steps: [
      S('items', 'manual', { route: '/cases/:offersDecidingCase/offers/:offersDecidingOffer', target: 'offer-items' }),
      S('choose', 'click', { target: 'page-primary', needs: 'full' }),
      S('reveal', 'manual', { target: 'choose-reveal', needs: 'full' }),
      S('confirm', 'gone', { target: 'dialog-confirm', needs: 'full' }),
      S('chosen', 'manual', { route: '/offers?tab=chosen', target: '[data-row=":offersDecidingCase"]', needs: 'full' }),
    ],
  },
  {
    id: 406,
    key: 'offer-page',
    flow: 'readOffers',
    module: 'offers',
    ability: 'viewOffers',
    seed: true,
    pages: ['/cases/:id/offers/:offerId'],
    // Every card of an offer's page (items incl. VAT, provider note, included / not, provider, dates and payment,
    // privacy), then «قارن العروض» (page ⋯ below 1024) opens Compare. Read-only for everyone (a page walk).
    steps: [
      S('items', 'manual', { route: '/cases/:offersOpenCase/offers/:offersOpenOffer', target: 'offer-items' }),
      S('note', 'manual', { target: 'offer-note', optional: true }),
      S('included', 'manual', { target: 'offer-included', optional: true }),
      S('provider', 'manual', { target: 'offer-provider' }),
      S('dates', 'manual', { target: 'offer-dates' }),
      S('privacy', 'manual', { target: 'offer-privacy' }),
      S('compare', 'route', { target: 'page-export', path: '/cases/:offersOpenCase/compare' }),
    ],
  },
  {
    id: 407,
    key: 'send-from-offer',
    flow: 'sendToCommittee',
    module: 'offers',
    ability: 'sendToCommittee',
    seed: true,
    pages: ['/cases/:id/offers/:offerId'],
    // «أرسل للجنة» from an offer's page (page ⋯ below 1024), with a note to the members. A real change.
    steps: [
      S('open', 'click', { route: '/cases/:offersDecidingCase/offers/:offersDecidingOffer', target: 'page-secondary', needs: 'full' }),
      S('members', 'manual', { target: 'committee-members', needs: 'full' }),
      S('note', 'input', { target: 'committee-note', needs: 'full' }),
      S('send', 'gone', { target: 'dialog-confirm', needs: 'full' }),
      S('tab', 'manual', { route: '/offers?tab=committee', target: '[data-row=":offersDecidingCase"]', needs: 'full' }),
    ],
  },
  {
    id: 408,
    key: 'committee-page',
    flow: 'readOffers',
    module: 'offers',
    ability: 'viewOffers',
    seed: true,
    pages: ['/cases/:id/committee'],
    // With committee → the case card → the committee page: banner (deadline, votes so far), the offers with their vote
    // counts, the Nabdi summary, who voted what (with comments) and the vote button. Read-only (a page walk).
    steps: [
      S('card', 'route', {
        route: '/offers?tab=committee',
        target: '[data-row=":offersCommitteeCase"]',
        path: '/cases/:offersCommitteeCase/committee',
      }),
      S('banner', 'manual', { target: 'committee-banner' }),
      S('offers', 'manual', { target: 'committee-offers' }),
      S('summary', 'manual', { target: 'nabdi-summary', optional: true }),
      S('votes', 'manual', { target: 'committee-votes' }),
      S('action', 'manual', { target: 'page-primary', optional: true }),
    ],
  },
  {
    id: 409,
    key: 'vote-none-suit',
    flow: 'vote',
    module: 'offers',
    ability: 'vote',
    seed: true,
    pages: ['/cases/:id/committee'],
    // A committee vote for «ما يناسبنا أي عرض» with a comment. On the demo data it is the last vote: no offer reaches
    // the majority and the banner says the decision goes back to the charity. A real change.
    steps: [
      S('open', 'click', { route: '/cases/:votingCase/committee', target: 'page-primary', needs: 'full' }),
      S('none', 'click', { target: '[data-tour="vote-none"] [role=radio]', needs: 'full' }),
      S('comment', 'input', { target: 'vote-comment', needs: 'full' }),
      S('send', 'gone', { target: 'dialog-confirm', needs: 'full' }),
      S('result', 'manual', { target: 'committee-banner' }),
    ],
  },
  {
    id: 410,
    key: 'choose-approved',
    flow: 'vote',
    module: 'offers',
    ability: 'vote',
    seed: true,
    pages: ['/cases/:id/committee'],
    // The last vote completes the majority, then the approved offer is chosen from the committee page
    // («اختر عرض …»). A committee member who may also choose (case manager / admin with the add-on). Real changes.
    steps: [
      S('open', 'click', { route: '/cases/:votingCase/committee', target: 'page-primary', needs: 'full' }),
      S('pick', 'input', { target: 'vote-options', needs: 'full' }),
      S('send', 'gone', { target: 'dialog-confirm', needs: 'full' }),
      S('approved', 'manual', { target: 'committee-banner' }),
      S('choose', 'click', { target: 'page-primary', needs: 'chooseProvider' }),
      S('reveal', 'manual', { target: 'choose-reveal', needs: 'chooseProvider' }),
      S('confirm', 'gone', { target: 'dialog-confirm', needs: 'chooseProvider' }),
      S('chosen', 'manual', { route: '/offers?tab=chosen', target: '[data-row=":votingCase"]', needs: 'chooseProvider' }),
    ],
  },
  {
    id: 411,
    key: 'committee-case-offers',
    flow: 'readOffers',
    module: 'offers',
    ability: 'viewOffers',
    seed: true,
    pages: ['/cases/:id'],
    // The Offers tab of a case that is with the committee: «اختر العرض» stays locked while voting, and the page-top
    // «شوف تصويت اللجنة» opens the committee page. Read-only for everyone.
    steps: [
      S('strip', 'manual', { route: '/cases/:offersCommitteeCase?tab=offers', target: '[data-slot="case-strip"]' }),
      S('locked', 'manual', { target: 'offer-choose' }),
      S('committee', 'route', { target: 'page-primary', path: '/cases/:offersCommitteeCase/committee' }),
      S('votes', 'manual', { target: 'committee-votes' }),
    ],
  },
]
