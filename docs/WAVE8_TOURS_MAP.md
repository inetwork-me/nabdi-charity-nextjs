# Wave 8 · Guided tours map (brief §6h)

A read-only planning map for the tours part of coding Wave 8. Nothing in `src` was changed while writing it.
Sources: brief `CODE_CHAT_CHARITY_PORTAL_V1_BUILD.md` §6h and §8 Wave 8; DESIGN_LOG «Flow → roles»; `src/lib/domain/roles.js`
`FLOWS`; Provider Portal `provider-portal-web` at bed17b4 (`docs/TOURS.md`, already mirrored here as
`docs/TOURS_PROVIDER_REF.md`, `src/components/portal/tours/*`, `src/lib/domain/tours.js`); charity repo at 7a4a49f.

Line numbers are for the charity repo at 7a4a49f. Wave 8 also builds the Dashboard, so the Dashboard anchors are marked
**new**: they go on components that don't exist yet.

---

## 1. Engine port plan

### 1.1 What the Provider engine does (and must keep doing)

- **Do-it tours.** A ring goes on the next real control and the rest of the page is dimmed. A card says what to do, and the
  tour **waits** («ننتظرك تسويها…») until the user acts. The tour never presses anything itself. `advanceOn` is one of
  `click` · `input` · `route` (+ `path`) · `open` (+ `selector`) · `gone` · `manual` (TOURS_PROVIDER_REF §advanceOn).
- **Route changes.** Each step can have a `route`. If the user is somewhere else, the runner pushes that route, once per
  step (`useRouter` from `@/i18n/navigation`, so the locale and basePath are added for it). A step without a route
  happens wherever the last click left the user. `route` steps finish when `matchRoute(pathname, search, path)` matches.
  `?k=v` pairs must be present too. This matters here, because every charity tab is a `?tab=` query (brief §5c).
- **Dialogs.** `open` waits for a selector to appear. `gone` finishes when the pressed confirm button disappears (the
  dialog closed after a save that worked). If the user presses Cancel or Esc instead, the tour goes back to the step
  that opened the dialog. A failed save keeps the button, so the step keeps waiting.
  - The card is a Radix `DismissableLayer.Branch`: pressing it never closes the dialog underneath.
  - While an overlay that doesn't hold the target is open (a menu, a dialog, the vaul Bottom Sheet below 768), the card
    shrinks to a pill «خطوة 3 من 7 · ننتظرك تسويها…». The selectors are `LAYERS`/`DIALOGS` in tour-host.jsx:298/316
    (`[role=dialog]`, `[role=alertdialog]`, `[data-vaul-drawer]`, `[data-radix-popper-content-wrapper]`). The charity
    `ResponsiveDialog` / `ResponsiveMenu` render exactly these: Radix Dialog ≥ 768 and vaul Drawer below.
- **768 and the ⋯ menu.** Below 1024, page actions fold into the round primary plus ⋯ (`page-top.jsx:187-188`). In
  `logic.js` `MORE_STANDINS`, `page-secondary` and `page-export` fall back to `page-more`. A `data-tour-fallback~="<id>"`
  element can also stand in for a target.
  - Clicking ⋯ finishes the step. The menu row the user then picks opens the dialog, and the next step's target is
    inside that dialog.
  - The compare page at 768 is `moreOnly` (routes.js:178): it has no primary, so ⋯ is the only control.
- **Missing anchors.** The runner waits `waitFor` (6000 ms by default) for the target to mount.
  - Still missing, or no row for a token: the step is **explained**, with its `missing` copy or «ما فيه شي هنا الحين…»,
    and «التالي» carries on.
  - `optional` steps are skipped instead.
  - A click target that is disabled (`:disabled`, `[aria-disabled="true"]`; tour-host.jsx:288) is explained, or skipped
    when `optional`. All the charity role-blocked wrappers are `aria-disabled` spans with the reason as a tooltip, so a
    role-disabled control gets explained, not waited on forever.
- **Reset and progress.**
  - The run (step, explained steps) lives in `sessionStorage` (`pp.tour.run`). It survives page changes and reloads.
  - The saved progress is `{ pending, step, routes, startedAt, runId, done, dismissed }` per user.
  - The `?as=` switch changes the user, so a run saved for another user is dropped.
  - «إنهاء الجولة» and Esc (with no overlay open) end the run.
  - The done card has «إغلاق» · «عيد الجولة» (Outline) · «كل الجولات» (Primary → Help).
- **DS only.** The card is a Popover surface (`bg-popover border shadow-lg rounded-xl`), 340 wide at ≥ 768 and docked
  top or bottom below 768. It holds an `IconTile`, a `Progress`, role `Badge`s (Secondary) and `Button`s, using
  `primaryRightmost` (`@/lib/reading-order`, already in the charity repo).

### 1.2 Files to copy from the Provider repo (`D:\INetwork\Nabdi\Provider Portal\provider-portal-web`)

| Provider file | Lines | What it does | Its dependencies | Charity adaptation |
|---|---|---|---|---|
| `src/components/portal/tours/logic.js` | 333 | Pure functions: advancing, `matchRoute`/`matchPage`, `targetSelectors` (+ ⋯ stand-ins), `isFilled`, `clickCompletes`, `tourForPage`, `restoreRun`, `placeCard`/`dockSide`/`pillSpot`, `tourProblems` (registry checks) | `FLOW_BY_KEY` from `@/lib/domain/roles` (exists here) | (a) `tourProblems`: `needs` = an **ability key** (§1.4), not `'full'`/flow. (b) **Tokens in targets** (§1.5): a `target` may hold `:token` and is filled from the run's token values. (c) `runFromServer` → `runFromStore`. Everything else as is. |
| `src/components/portal/tours/tour-host.jsx` | 915 | `TourProvider` (context `useTours`, `useTourText`, `useRoleBadges`), `TourGate` (asleep runs), `TourRunner` (ring, dim, card, waiting, explained notes, done card) | `postAction`, `useModuleAction('help')` (provider server actions); `ROLES`/`ROLE_LABELS`; `TOURS`/`tourRoles`; `IconTile`, `Badge`, `Button`, `Progress`; `DismissableLayer` from `radix-ui/internal` (exported by radix-ui ^1.8.4 here); `usePathname`/`useRouter` from `@/i18n/navigation` (exists here) | (a) Replace `save()`/`post()` with the local `tour-actions.js` calls (§1.3). No fetch and no `useModuleAction`. (b) `RUN_KEY = 'nc.tour.run'`. (c) `value.userId` = **`tourUserKey(state)`** (§1.3), so each `?as=` view keeps its own run. (d) `ROLE_LABELS` here holds `{ ar, en }` objects: `pick(label, locale)`. (e) Mount point: see §1.6. (f) Copy runner strings from the `tours.ui` namespace. |
| `src/components/portal/tours/tours-sheet.jsx` | 88 | `TourRow` (icon, title, minutes, step count, role badges, «خلصتها», «ابدأ»/«كمّل»/«عيدها») + `ToursSheet` («كل الجولات (N)», grouped by module) | `Sheet*`, `Badge`, `Button`, `Separator`, `Icon`, `IconTile` (all exist here) | Module groups = `TOUR_MODULES` (§1.4). Rows come from `tourCard(state, user)` (client), not the server. |
| `src/components/portal/tours/use-tour-start.js` | 28 | `useTourStart()` → `{ start, pending }` (resume if the same tour is running) | `useModuleAction`, `useRouter` | Drop the fallback branch: the provider is always mounted. `pending` is always false. |
| `src/components/portal/tours/entry-points.jsx` | 26 | `useQuickTourItem()`: the account menu's «جولة سريعة» (the tour for the current page, else the fallback) | `useTranslations('shell.user')`, `usePathname` | `shell.user.quickTour` already exists here (messages/ar/shell.json:19). Fallback = `suggestedFor(user)[0]` (charity has no firstDay). Add the item in `src/components/portal/user-menu.jsx:43` (after `help`); `user-menu-quickTour` is generated by :61. |
| `src/lib/domain/tours.js` | 163 | Registry: `TOURS` from `tour-flows/*`, `TOUR_BY_KEY`, tokens, `tourAccess`, `toursFor`, `stepsFor`, `tourRoles`, `SUGGESTED`, `suggestedFor`, `tourProgress` | `FLOW_BY_KEY`, `ROLES`, `access` (provider roles.js) | Rewrite the access part on top of charity `roles.js` (§1.4); new `TOUR_TOKENS` + `tourTokens(state, user)` (§1.5); `tourProgress(state, key)` reads `state.tours[userKey]`. |
| `src/lib/domain/tour-flows/*.js` | – | One file per module | – | Charity files: `account.js` (1, 2, 24, 25) · `beneficiaries.js` (3) · `cases.js` (4, 5) · `offers.js` (6–10) · `money.js` (11–18) · `reports.js` (19) · `admin.js` (20–23). |
| `tests/unit/tours-logic.test.js` | – | Every tour is well formed, AR + EN copy, no «تم», every `data-tour` id exists in `src` | – | Expect 25 tours, ids 1–25, keys = `FLOWS`. Generated ids: `tab-*` from routes.js tab sets, `nav-*` from nav-config, `field-*` from `FieldBlock` names, `dialog-confirm`/`dialog-cancel`. |
| `tests/e2e/tour-helpers.mjs` + `tours-<key>.spec.mjs` | – | Walk a tour with the real controls | Provider: `POST /api/dev/reset` | Use `?reset=1` + `?as=<role>` in the first URL (StoreBoot, `store-boot.jsx`). Static build: `NEXT_PUBLIC_BASE_PATH=/nabdi-charity-nextjs`. |

Not copied: the provider `src/lib/server/help.js` (`tourPlan`, `activeTourFor`, `startTour`, …) and the
`api/actions/help/tour-*` routes. The charity repo has no server: their logic moves to the client (§1.3).

### 1.3 Store adaptation (`src/lib/store/store.js`, `write()`, `useStore`)

- **Where progress lives:** a new top-level `state.tours = { [userKey]: { pending, step, routes, tokens, startedAt,
  runId, done: { [key]: at }, dismissed: { [key]: at } } }`. It is **outside `state.data`**, on purpose:
  `enterFreshPortal()` (`src/lib/domain/auth.js:220`) and `attemptSignIn()` (auth.js:114) replace `s.data` wholesale.
  Progress kept in `data.users[].prefs` would be wiped by the register tour and by every sign-in after it.
- `userKey = tourUserKey(state) = \`${state.session.userId}:${state.session.asRole ?? 'me'}\``. `?as=` keeps the real user
  id (`currentUser`, `src/lib/domain/session.js:6`), so a plain userId key would let a finance view and an admin view share
  one run.
- **Seed shape:** `seedState()` (store.js:20) gets `tours: {}`. `load()` treats a missing `tours` as `{}`, so there is no
  SCHEMA bump. If a bump is preferred, use 12, but that drops the user's demo changes.
- **`reset()` keeps `tours`** (store.js:88). `?reset=1` is how a tour recovers when the data has moved on (§2.0), so it
  must not forget which tours are done. Change it to `state = { ...seedState(), tours: getState().tours ?? {} }`. Only the
  active `pending` run is cleared.
- **New `src/lib/domain/tour-actions.js`** (browser only, all through `write()`, logged with `logEvent`):
  - `startTour(key)` → checks `tourAccess(currentUser(state), key)` (refuses with `{ ok:false, reason:'role' }`), plans
    the steps with `stepsFor(tour, user)`, and resolves tokens with `tourTokens(state, user)`.
  - It stores `{ pending: key, step: 0, routes, tokens, startedAt: DEMO_NOW, runId }` and returns
    `{ tour, steps, href, missing, startedAt, runId }`, the same shape the provider runner expects from `help/tour-start`.
  - `stepTour(key, i)`, `endTour(key, outcome)` (`done` → `done[key] = DEMO_NOW`; `closed` → `dismissed[key]`).
  - `activeTour(state)` = the saved run for the current userKey (the provider's `activeTourFor`). The runner reads it with
    `useStore(activeTour)`.
- `useStore` selectors: `useStore((s) => tourCard(s, currentUser(s)), shallowEqual)` for Help, and
  `useStore(availableTourKeys)` for the provider value. Keep them cheap. The store caches per document (`use-store.js`).

### 1.4 Roles: who sees a tour, role labels, partial steps

Charity roles are one base role plus an optional committee add-on (`rolesOf`, roles.js:13). Abilities come from
`can(user, ability)` (roles.js:35). `FLOWS[n].roles` is the listing (`flowForUser`, roles.js:79).

- `tourAccess(user, tour)` → `'full' | <scope> | 'none'`:
  - not listed by `flowForUser` → `'none'`;
  - listed, but the user only reads (viewer on 6 and 18) → `'read'`. The tour is **still listed**, because the table says
    «all (viewer read)» / «viewer read». The user gets only the steps without `needs`.
  - flow 17 for a case manager → `'nonMoney'`;
  - flow 24 for non-admins → `'own'`;
  - everyone else → `'full'`.
- **Flow 1 `public`:** `flowForUser` lists it for nobody. Proposal (decision D1): list it for **admin** in Help, with the
  badge «قبل التسجيل» / "Before sign-up", and also start it from a small Outline «جولة: سجّلوا جمعيتكم» link on
  `/sign-in` (optional; not drawn).
- **Step `needs`:** in the charity version it is **an ability key** checked with `can(user, ability)`, e.g.
  `needs: 'chooseProvider'`. A step the user can't do is left out of their plan, so step numbers count only their steps.
  Keep `needs: 'full'` as an alias for "the tour's main ability" (`TOUR_ABILITY[key]`, table in §2).
- **Role badges** (`tourRoles(key)`) come from the FLOWS roles in table order. The label is
  `pick(ROLE_LABELS[role], locale)`, with a scope suffix:
  - viewer on 6 and 18: «مطّلع · قراءة» / "Viewer · read";
  - caseManager on 17: «مسؤول الحالات · غير مالي»;
  - flow 24: «الكل · الخاص فيه» + «مدير الجمعية · للجمعية كلها»;
  - `all` → one badge «الكل» / "Everyone".
- `TOUR_MODULES` (Sheet order): `account` · `beneficiaries` · `cases` · `offers` · `money` · `reports` · `team` ·
  `settings` · `help`.
- `SUGGESTED` (Help card, 4 per role; topped up in registry order):

| Role (`?as=`) | Suggested |
|---|---|
| admin (default U-01 Noura, + committee) | publishCase · chooseProvider · payFinal · manageTeam |
| caseManager | addBeneficiary · publishCase · compareOffers · sendToBeneficiary |
| finance | payDeposit · payFinal · dispute · payments |
| viewer | readOffers · followExecution · payments · reports |
| committee (`?as=committee` = caseManager + add-on) | vote · compareOffers · readOffers · followExecution |

### 1.5 Route and target tokens (charity seed)

`tourTokens(state, user)` runs at `startTour`, in the store, and returns `{ token: id | null }`. Steps use
`route: '/cases/:decidingCase?tab=offers'`.

New in the charity port: **targets may hold tokens too**, e.g. `target: '[data-row=":decidingCase"]'`. Tours here are
about specific cases, not "the first row", so the generic row attribute `data-row` (§3) plus a token is the reliable way
to point at the right one.

| Token | Rule (first match, store order) | Seed value |
|---|---|---|
| `:sealedCase` | status `receiving` with sealed offers | CH-0318 |
| `:editableCase` | `canEdit(c)` and status `receiving` | CH-0318 |
| `:decidingCase` | status `deciding` | CH-0321 |
| `:chooseCase` | `deciding` and `canChooseOffer` without committee (budget under threshold), else committee status `approved` | CH-0321 |
| `:votingCase` | status `committee`, the user in `committee.memberIds`, no vote by the user yet | CH-0322 (Noura's vote is the one left; offers.js seed:92) |
| `:committeeCase` | status `committee` | CH-0322 |
| `:depositCase` | status `awaitingDeposit` | **none at seed**. Appears after CH-0321 is chosen (`chooseOffer`, offer-actions.js:126) |
| `:bookedCase` | status `booked` | CH-0312 |
| `:execCase` | first of `booked`, `awaitingDeposit`, `invoice`, `dispute` | CH-0312 |
| `:invoiceCase` | status `invoice` | CH-0309 |
| `:extrasCase` | status `invoice` and the invoice has extras (`invoiceView(...).extras.length`) | CH-0309 |
| `:disputeCase` | status `dispute` | none at seed |
| `:sendBeneficiary` | first active beneficiary with nothing blocking the send (`sendBlockKey` null), preferring the beneficiary of `:bookedCase` | B-0128 |
| `:invoice` | newest invoice | from money.js |
| `:teamUser` | first active user who isn't the signed-in user, has no committee add-on and isn't the last admin | U-02 Amal |

A step whose token is null gets `route: null` / `noRow`, and is explained at once with its `missing` copy.

### 1.6 Mount point, next-intl, basePath, page top

- **Mount `TourProvider` above both route groups.** Flows 1 and 2 run on the `(auth)` pages (`/register`, `/sign-in`,
  `/forgot-password`). Those sit outside `ShellRoot` (`src/app/[locale]/(app)/layout.jsx`).
  - Add a client `TourRoot` (it reads the store for `userKey` and the available keys) inside `src/app/[locale]/layout.jsx`,
    right after `<StoreBoot />`.
  - It must survive the sign-out redirect (`ShellRoot` `router.replace('/sign-in')`, shell-root.jsx:58). It does, because
    the locale layout doesn't unmount.
- **next-intl:** add `'tours'` to `NAMESPACES` and `PARTS.tours = ['cases', 'money', 'admin']` in `src/i18n/request.js:9/15`.
  Files:
  - `messages/{ar,en}/tours.json`: the `ui` strings (copied from the provider `tours.ui`: `stepOf`, `waiting`, `looking`,
    `explainNote`, `end`, `back`, `next`, `finish`, `doneTitle`, `again`, `allTours`, `close`, `nothingHere`,
    `explainedDone`, `keysHint`, `scope.*`) and `card.*` (Help card title «جولات تعريفية», «كل الجولات ({n})», «ابدأ»,
    «كمّل», «عيدها», «خلصتها», «{n} دقايق»), plus tours 1, 2, 24, 25;
  - `tours/cases.json` (3–10), `tours/money.json` (11–18), `tours/admin.json` (19–23).
  - Copy keys: `tours.<key>.title|done|steps.<step>.title|text|missing`.
- **basePath `/nabdi-charity-nextjs`** (next.config `NEXT_PUBLIC_BASE_PATH`):
  - Use `@/i18n/navigation` `usePathname`/`useRouter`/`Link` only. They strip and add the locale and basePath, so tour
    routes are written without them (`/cases/CH-0321?tab=offers`).
  - Never compare against `window.location.pathname` without stripping `BASE_PATH` (`src/lib/demo.js:6`).
  - `matchRoute` reads `useSearchParams()` inside a Suspense boundary (static export rule), like route-top.jsx does.
- **RouteTop / page top** (`src/components/portal/pages/route-top.jsx`, `src/components/portal/page-top.jsx`) already
  emits:
  - `tab-<value>` (page-top.jsx:218);
  - `page-export|secondary|primary` (:176-178), plus `page-more` and the compact `page-primary` (:187-188);
  - `greeting-*` on the Dashboard (:243);
  - the blocked tooltip wrapper keeps the id (`Blocked`, :40).

  Tab ids repeat across pages (`tab-committee` on /offers and /team, `tab-payments`, `tab-documents`). That's fine,
  because only the visible one is used. Tab clicks route by `?tab=`, so prefer `advanceOn: 'route'` with
  `path: '/offers?tab=committee'`.
- **Entry points** (brief §6h):
  1. **Help › «جولات تعريفية» card.** New, in the Help side column under the support card. The file is
     `src/components/modules/help/help-page.jsx`, side column near :127-140. It shows 4 `TourRow`s + «كل الجولات (N)»
     → `ToursSheet`. Change the header comment at help-page.jsx:9.
  2. **«جولة سريعة» in Help.** Add a page-top **secondary** action on `/help` in routes.js:260:
     `secondary: { label: 'actions.quickTour', icon: 'video' }`, with an `onClick` override in help-page.jsx:166.
     It starts the first suggested tour not done yet (D2). At < 1024 it folds into ⋯ beside the round «تواصلوا معنا».
  3. **Dashboard first-run checklist** (new, Figma A First run 28:6816 / 768 28:7225, "checklist 1 of 4"). Proposed rows,
     to confirm against the frame:
     1. Charity registered ✓.
     2. «أضيفوا أول مستفيد» → tour `addBeneficiary`.
     3. «انشروا أول حالة» → `publishCase`.
     4. «أضيفوا فريقكم ولجنتكم» → `manageTeam`.

     These copy the Approved screen's next steps (auth.status.approved.steps.*). Each row has a link-style «وريني كيف»
     that calls `useTourStart().start(key)`. A finished tour does **not** tick the row: the row ticks from data (a
     beneficiary, a case or a second user exists).
  4. Also the account-menu «جولة سريعة» (entry-points.jsx; key already in shell.json).

---

## 2. The 25 tours

### 2.0 Conventions and seed state

- Step types: **info** = `manual` («اضغطوا «التالي»»); **do** = `click` / `input` / `route`; **dialog** = `open` or
  `gone` (on `dialog-confirm`).
- **Start state.**
  - "Any" means the tour runs on whatever the demo state is.
  - "Seed" means it needs a seed-like state. When its token is null the first step is explained with `missing` copy.
    That copy names the tour that produces the state, or says «رجّعوا البيانات التجريبية». A DS Outline button in the
    explained note calls `reset()` (store) then restarts the tour (decision D4; keeps progress per §1.3).
- **Writing tours say so** in step 1 («الجولة تسوي … على البيانات التجريبية»).
- Arabic copy is plural address, as in the portal («اضغطوا»), with exact button labels in «». No formal «تم», no
  «يرجى». IDs and numbers are plain digits.
- `ability` = the check for "can do" (`needs: 'full'` alias) and for the disabled-control explanation.
- **Order dependencies** in the seed (exclusive writes):
  - 8 (send CH-0321 to committee) and 10 (choose for CH-0321): either order works, because 10 falls back to the approved
    CH-0322 after 9.
  - 10 must come before 11 (deposit) and 12-on-CH-0321.
  - 16 (approve CH-0309) and 17 (dispute CH-0309) exclude each other: whichever runs second hits `missing` and offers a
    reset.
  - 14 and 15 don't write, so they never block 16 or 17.

### T1 · `register` · «سجّلوا جمعيتكم» / "Register your charity"
- Roles: public (listed for admin, badge «قبل التسجيل»; D1). Module `account`. Ability: none (public pages).
- Start: `/register?step=1`. State: any. **Warning:** «ادخلوا البوابة» runs `enterFreshPortal()` and swaps the demo
  for an empty charity. Signing in again (attemptSignIn reseeds) or `?reset=1` brings the demo back. Progress survives
  (§1.3).
- Pages: `/register`, `/register/status`.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | intro | /register?step=1 | `register-form` | info | الجولة هذي تسجّل جمعية تجريبية من البداية. في آخرها تدخلون بوابة فاضية، وترجعون للبيانات التجريبية أول ما تسجّلون دخولكم. اضغطوا «التالي». | This tour registers a practice charity from scratch. At the end you enter an empty portal; sign in again to get the demo data back. Press "Next". |
| 2 | details | – | `register-continue` | do: `route` path `/register?step=2` | عبّوا بيانات الجمعية وبياناتكم، وبعدين اضغطوا «كمّل». | Fill in the charity's details and yours, then press "Continue". |
| 3 | upload | – | `register-doc-upload` | do: `click` | ارفعوا المستندات الأربعة: الترخيص، شهادة الضريبة، خطاب التفويض، والهوية. ابدؤوا بـ«ارفع» على أول مستند. | Upload the four documents: licence, VAT certificate, authorisation letter and ID. Start with "Upload" on the first one. |
| 4 | file | – | `dialog-confirm` | dialog: `gone` | اختاروا ملف PDF أو صورة أقل من 10 ميقا، واضغطوا «ارفع». كرّروها لين تصير 4 من 4. | Pick a PDF or photo under 10 MB and press "Upload". Repeat until it says 4 of 4. |
| 5 | docsDone | – | `register-continue` | do: `route` path `/register?step=3` | لما تكتمل 4 من 4 يشتغل «كمّل». اضغطوه. | "Continue" works once you have 4 of 4. Press it. |
| 6 | submit | – | `register-submit` | do: `route` path `/register/status` | راجعوا البيانات، وأكّدوا الإقرار، واضغطوا «أرسل الطلب للاعتماد». | Check the details, tick the declaration and press "Submit for approval". |
| 7 | review | /register/status | `register-status` | info | الطلب يمشي خطوة خطوة بروحه، وبعد ثواني ينعتمد. اضغطوا «التالي». | The request moves through its steps on its own and is approved in a few seconds. Press "Next". |
| 8 | enter | – | `register-enter` | do: `route` path `/` | اعتمدنا جمعيتكم! اضغطوا «ادخلوا البوابة». | Your charity is approved. Press "Enter the portal". |
| 9 | checklist | / | `firstrun-checklist` | info | هذي قائمة أول خطواتكم. كل سطر فيه جولة توريكم كيف. اضغطوا «إنهاء». | This is your first-steps list. Each row has a tour that shows you how. Press "Finish". |

- done: «سجّلتوا جمعية ووصلتوا البوابة. عشان ترجعون للبيانات التجريبية سجّلوا دخولكم من جديد.» / "You registered a charity and reached the portal. Sign in again to get the demo data back."
- Note: the 4 uploads are one loop. Step 4 goes back to step 3 until `docsDone(reg) === 4`. Implement it as a step
  `repeatUntil` check, or as `advanceOn: 'route'` on step 5 with steps 3–4 `optional`.

### T2 · `signIn` · «سجّلوا دخولكم ورجّعوا كلمة المرور» / "Sign in and reset your password"
- Roles: all. Module `account`. Start: `/forgot-password`. State: any. It doesn't sign the user out: the auth pages open
  while signed in, and `attemptSignIn` keeps seed data when `dataset === 'seed'`. **Side effect:** sign-in clears the
  `?as=` view (auth.js:114 keeps userId U-01; `signOut` clears asRole).

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | identifier | /forgot-password | `forgot-identifier` | do: `input` | نسيتوا كلمة المرور؟ اكتبوا الإيميل أو رقم الجوال، واضغطوا «أرسل الرمز». | Forgot your password? Type your email or mobile and press "Send code". |
| 2 | send | – | `forgot-send` | do: `click` | اضغطوا «أرسل الرمز». | Press "Send code". |
| 3 | code | – | `forgot-code` | do: `input` match `^\d{6}$` | دخّلوا أي 6 أرقام (هذي تجربة) واضغطوا «تحقّق». | Enter any 6 digits (it's a demo) and press "Verify". |
| 4 | password | – | `forgot-password-new` | do: `input` | اختاروا كلمة مرور جديدة تمشي على الشروط الثلاثة، وأكّدوها. | Choose a new password that meets the three rules, then confirm it. |
| 5 | save | – | `forgot-save` | do: `route` path `/sign-in` | اضغطوا «احفظ كلمة المرور». | Press "Save password". |
| 6 | signIn | /sign-in | `signin-submit` | do: `route` path `/` | الحين سجّلوا دخولكم. في التجربة أي بيانات تمشي. | Now sign in. Any details work in the demo. |

- missing (step 6): none. done: «غيّرتوا كلمة المرور ودخلتوا البوابة.» / "You reset your password and signed in."

### T3 · `addBeneficiary` · «أضيفوا مستفيد» / "Add a beneficiary"
- Roles: admin, caseManager. Ability `editBeneficiaries`. Module `beneficiaries`. Start `/beneficiaries`. State: any.
  Writes a new B-xxxx.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | open | /beneficiaries | `page-primary` | do: `route` path `/beneficiaries/new` | الجولة تضيف مستفيد على البيانات التجريبية. اضغطوا «أضف مستفيد». | This tour adds a beneficiary to the demo data. Press "Add beneficiary". |
| 2 | name | – | `field-fullName` | do: `input` | اكتبوا اسم المستفيد الكامل. | Type the beneficiary's full name. |
| 3 | id | – | `field-nationalId` | do: `input` match `^\d{10}$` | رقم الهوية أو الإقامة: 10 أرقام. | National ID or Iqama: 10 digits. |
| 4 | mobile | – | `field-mobile` | do: `input` | جوال المستفيد. منه يوصله الموعد وكود الحضور. | The beneficiary's mobile. The appointment and attendance code go to it. |
| 5 | rest | – | `beneficiary-groups` | info | كمّلوا العنوان والوضع الاجتماعي. اللي ما تعرفونه خلّوه فاضي. اضغطوا «التالي». | Fill in the address and social details; leave what you don't know. Press "Next". |
| 6 | consent | – | `beneficiary-consent` | do: `input` | أكّدوا موافقة المستفيد على مشاركة بياناته. | Confirm the beneficiary agreed to share their data. |
| 7 | save | – | `beneficiary-save` | do: `route` path `/beneficiaries/` (prefix) | اضغطوا «احفظ المستفيد». | Press "Save beneficiary". |

- done: «أضفتوا مستفيد، وتقدرون تنشرون له حالة.» / "You added a beneficiary; you can publish a case for them."

### T4 · `publishCase` · «انشروا حالة» / "Publish a case"
- Roles: admin, caseManager. Ability `publishCase`. Module `cases`. Start `/cases`. State: any; needs ≥ 1 active
  beneficiary (missing → «أضيفوا مستفيد أول» → T3). Writes CH-0325+.
- Step 2 of the wizard needs real files: `caseReportErrors` requires files (cases.js:212). The user picks any file, and
  the personal-data dialog may appear (`personal-data-dialog.jsx`).

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | open | /cases | `page-primary` | do: `route` path `/cases/new` | الجولة تنشر حالة على البيانات التجريبية. اضغطوا «انشر حالة». | This tour publishes a case on the demo data. Press "Publish a case". |
| 2 | beneficiary | – | `field-beneficiaryId` | do: `input` | اختاروا المستفيد. اسمه ما يوصل المزودين. | Pick the beneficiary. Providers never see the name. |
| 3 | what | – | `field-specialty` | do: `input` | اختاروا التخصص والمدينة، واكتبوا الإجراء المطلوب. | Choose the specialty and city, and type the procedure. |
| 4 | budget | – | `field-budget` | do: `input` | حدّدوا الميزانية والموعد النهائي للعروض. | Set the budget and the offers deadline. |
| 5 | next1 | – | `wizard-primary` | do: `route` path `/cases/new?step=2` | اضغطوا «كمّل». | Press "Continue". |
| 6 | files | – | `case-dropzone` | do: `input` (file chosen) | ارفعوا التقرير الطبي. إذا لقينا فيه بيانات شخصية نخفيها قبل ما يوصل المزودين. | Upload the medical report. If we find personal details we hide them before providers see it. |
| 7 | medical | – | `field-diagnosis` | do: `input` | اكتبوا التشخيص باختصار. | Write a short diagnosis. |
| 8 | next2 | – | `wizard-primary` | do: `route` path `/cases/new?step=3` | اضغطوا «كمّل». | Press "Continue". |
| 9 | hold | – | `case-hold` | info | «احجزوا المبلغ في نبضي» يحفظ فلوس الحالة لين ينتهي العلاج. اضغطوا «التالي». | "Hold the amount in Nabdi" keeps the money safe until treatment ends. Press "Next". |
| 10 | consent | – | `case-consent` | do: `input` | أكّدوا الإقرار. | Tick the declaration. |
| 11 | publish | – | `wizard-primary` | do: `route` path `/cases/` (prefix, not `/cases/new`) | اضغطوا «انشر الحالة». | Press "Publish case". |
| 12 | sealed | – | `tab-summary` | info | الحالة وصلت المزودين، والعروض توصلكم مقفلة لين الموعد النهائي. اضغطوا «إنهاء». | The case went to providers; offers stay sealed until the deadline. Press "Finish". |

- done: «نشرتوا حالة، والعروض بتوصلكم مقفلة لين الموعد النهائي.» / "You published a case; offers stay sealed until the deadline."

### T5 · `editCase` · «عدّلوا الحالة ومدّدوا موعدها» / "Edit, extend or cancel a case"
- Roles: admin, caseManager. Ability `publishCase`. Module `cases`. Start `/cases/:editableCase`. State: seed-like
  (CH-0318 receiving). Missing → «ما فيه حالة تستقبل عروض الحين…».
- Writes: edit (saved) and extend (new deadline). **Cancel is shown, not done** (it would remove CH-0318's sealed offers
  for every later tour).

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | edit | /cases/:editableCase | `page-primary` | do: `route` path `/cases/new` | الجولة تعدّل حالة وتمدّد موعدها. اضغطوا «عدّل الحالة». | This tour edits a case and extends its deadline. Press "Edit case". |
| 2 | change | – | `field-description` | do: `input` | غيّروا أي شي في الوصف. | Change anything in the description. |
| 3 | save | – | `wizard-primary` | do: `route` path `/cases/:editableCase` | روحوا للخطوة الثالثة واضغطوا «احفظ التعديلات». | Go to step 3 and press "Save changes". |
| 4 | extend | /cases/:editableCase | `page-secondary` | do: `click` (⋯ at < 1024) | اضغطوا «مدّد الموعد». | Press "Extend deadline". |
| 5 | date | – | `extend-date` | do: `input` | اختاروا موعد جديد. | Pick a new date. |
| 6 | confirm | – | `dialog-confirm` | dialog: `gone` | اضغطوا «مدّد الموعد». | Press "Extend deadline". |
| 7 | cancel | – | `page-export` | do: `click` (⋯ at < 1024) | وإذا احتجتوا تلغون، هنا «ألغِ الحالة». اضغطوه نشوف وش يصير. | To cancel, use "Cancel case". Press it to see what happens. |
| 8 | keep | – | `dialog-cancel` | do: `click` | الإلغاء ما ترجعون عنه، والعروض تنحذف. هالمرة اضغطوا «لا، خلّها». | Cancelling can't be undone and the offers are deleted. This time press "No, keep it". |

- done: «عدّلتوا الحالة ومدّدتوا موعدها، وعرفتوا وين الإلغاء.» / "You edited the case, extended its deadline, and know where cancel is."

### T6 · `readOffers` · «اقروا العروض» / "Read the offers"
- Roles: all (viewer read). Ability `viewOffers`. Module `offers`. Start `/cases/:sealedCase?tab=offers`. State: any. The
  sealed half needs `:sealedCase` (optional steps); the opened half needs `:decidingCase` or `:committeeCase`. Read-only.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | sealed | /cases/:sealedCase?tab=offers | `countdown-banner` | info (optional) | العروض توصل مقفلة. ما أحد يشوف السعر لين الموعد النهائي، عشان المنافسة تكون عادلة. اضغطوا «التالي». | Offers arrive sealed. No one sees a price before the deadline, so the competition is fair. Press "Next". |
| 2 | cards | – | `sealed-offers` | info (optional) | كل بطاقة عرض مقفل، وفيها بس وقت وصوله. اضغطوا «التالي». | Each card is a sealed offer showing only when it arrived. Press "Next". |
| 3 | list | /offers | `[data-row=":decidingCase"]` | do: `click` | بعد الموعد تنفتح كلها مع بعض. اضغطوا على الحالة. | After the deadline they all open together. Press the case. |
| 4 | summary | – | `nabdi-summary` | info | ملخص نبضي المحايد يقارن العروض بدون ما يرشّح أحد. اضغطوا «التالي». | Nabdi's neutral summary compares offers without recommending one. Press "Next". |
| 5 | details | – | `offer-details` | do: `route` path `/cases/:decidingCase/offers/` | اضغطوا «التفاصيل» على أول عرض. | Press "Details" on the first offer. |
| 6 | offer | – | `offer-detail` | info | هنا كل شي في العرض: السعر شامل الضريبة، المواعيد، والإضافات. اضغطوا «إنهاء». | Everything in the offer: price incl. VAT, dates and extras. Press "Finish". |

- missing (3): «ما فيه عروض مفتوحة الحين. تنفتح بعد الموعد النهائي.» done: «عرفتوا كيف توصل العروض مقفلة وكيف تنقرى بعد ما تنفتح.»

### T7 · `compareOffers` · «قارنوا العروض» / "Compare offers"
- Roles: admin, caseManager, committee, finance. Ability `viewOffers`. Module `offers`. Start `/offers`. State: any
  (`:decidingCase` else `:committeeCase`). Read-only.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | compare | /offers | `offers-compare` | do: `route` path `/cases/:decidingCase/compare` | اضغطوا «قارن العروض» على الحالة. | Press "Compare offers" on the case. |
| 2 | summary | – | `nabdi-summary` | info | ملخص نبضي يذكر الفروق بس، والقرار لكم. اضغطوا «التالي». | Nabdi's summary lists the differences only; the decision is yours. Press "Next". |
| 3 | table | – | `compare-table` | info | كل عمود عرض. انتبهوا للسعر، أقرب موعد، التنويم، وسقف الإضافات 5%. اضغطوا «التالي». | One column per offer. Watch the price, earliest date, stay and the 5% extras cap. Press "Next". |
| 4 | actions | – | `page-secondary` | info (`needs: 'sendToCommittee'`, optional) | من هنا ترسلونها للجنة أو تقولون ما ناسبنا أي عرض. اضغطوا «إنهاء». | From here you can send it to the committee or say none suit you. Press "Finish". |

- done: «قارنتوا العروض جنب بعض مع ملخص نبضي.»

### T8 · `sendToCommittee` · «أرسلوا العروض للجنة» / "Send offers to the committee"
- Roles: admin, caseManager. Ability `sendToCommittee`. Module `offers`. Start `/cases/:decidingCase/compare`. State:
  seed (CH-0321 deciding). Writes `committee` status. Missing → «ما فيه حالة تنتظر قراركم…» + reset (D4).

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | open | /cases/:decidingCase/compare | `page-secondary` | do: `click` (⋯ at < 1024) | الجولة ترسل عروض الحالة للجنة على البيانات التجريبية. اضغطوا «أرسل للجنة». | This tour sends the case's offers to the committee on the demo data. Press "Send to committee". |
| 2 | members | – | `committee-members` | do: `input` | الأعضاء النشطين محددين كلهم. شيلوا اللي ما تبونه يصوّت. | All active members are ticked. Untick anyone who shouldn't vote. |
| 3 | deadline | – | `committee-deadline` | do: `input` | آخر موعد للتصويت. الافتراضي 48 ساعة. | The voting deadline; 48 hours by default. |
| 4 | send | – | `dialog-confirm` | dialog: `gone` | اضغطوا «أرسل للجنة». | Press "Send to committee". |
| 5 | tab | /offers?tab=committee | `[data-row=":decidingCase"]` | info | الحالة صارت «عند اللجنة» لين يكتمل التصويت. اضغطوا «إنهاء». | The case is now "With committee" until the vote is done. Press "Finish". |

- Note: the step 5 token was resolved at start (CH-0321), so it still points at the right card.

### T9 · `vote` · «صوّتوا على العروض» / "Vote on offers"
- Roles: committee (admin only if a member). Ability `vote`. Module `offers`. Start `/offers?tab=committee`. State: seed
  (CH-0322, U-01 hasn't voted). Run as the default user (U-01) or `?as=committee`; `?as=admin` drops the add-on
  (roles.js:88), so «صوّتي» is disabled and explained. Writes a vote. With the seed votes (2 Wateen, 1 Sama), a Wateen
  vote completes 3 of 4 → approved.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | card | /offers?tab=committee | `[data-row=":votingCase"]` | do: `route` path `/cases/:votingCase/committee` | الجولة تسجّل صوتكم على البيانات التجريبية. اضغطوا على الحالة اللي تنتظر صوتكم. | This tour records your vote on the demo data. Press the case waiting for your vote. |
| 2 | votes | – | `committee-votes` | info | هنا مين صوّت ولمين، وكم باقي. اضغطوا «التالي». | Who voted, for which offer, and how many are left. Press "Next". |
| 3 | vote | – | `page-primary` | do: `click` | اضغطوا «صوّتي». | Press "Cast your vote". |
| 4 | pick | – | `vote-options` | do: `input` | اختاروا العرض اللي تشوفونه أنسب، وتقدرون تكتبون سبب. | Pick the offer you think fits best; you can add a reason. |
| 5 | send | – | `dialog-confirm` | dialog: `gone` | اضغطوا «أرسل صوتي». | Press "Submit vote". |
| 6 | result | – | `committee-banner` | info | إذا اكتملت الأغلبية ينعتمد العرض ويقدر مسؤول الحالات يختاره. اضغطوا «إنهاء». | Once the majority is reached the offer is approved and can be chosen. Press "Finish". |

- missing (1): «ما فيه تصويت ينتظركم الحين.»

### T10 · `chooseProvider` · «اختاروا المزود» / "Choose a provider"
- Roles: admin, caseManager (after committee approval when required). Ability `chooseProvider`. Module `offers`. Start
  `/cases/:chooseCase?tab=offers`. State: seed (CH-0321 under threshold) or a committee-approved case (after T9).
- Writes: chosen → `awaitingDeposit` + hold funded + date confirmed (offer-actions.js:126-170). Two variants by token
  status, so the steps carry `optional`:

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | offers | /cases/:chooseCase?tab=offers | `offer-choose` | do: `click` | الجولة تختار مزود على البيانات التجريبية. اضغطوا «اختر هالعرض» على العرض اللي يناسبكم. | This tour chooses a provider on the demo data. Press "Choose this offer" on the one that suits you. |
| 1b | approved | /cases/:chooseCase/committee | `page-primary` | do: `click` (optional; when the case is committee-approved) | اللجنة اعتمدت العرض. اضغطوا «اختر عرض …». | The committee approved an offer. Press "Choose …'s offer". |
| 2 | reveal | – | `choose-reveal` | info | انتبهوا: بيانات المستفيد تنكشف لهالمزود بس، والعروض الثانية تنقفل. اضغطوا «التالي». | Note: the beneficiary's details are shown to this provider only, and the other offers close. Press "Next". |
| 3 | choose | – | `dialog-confirm` | dialog: `gone` | اضغطوا «اختر العرض». | Press "Choose offer". |
| 4 | payment | /cases/:chooseCase?tab=payment | `payment-stage` | info | المزود أكد الموعد، والخطوة الجاية تحرير العربون. اضغطوا «إنهاء». | The provider confirmed the date; next is releasing the deposit. Press "Finish". |

- At 768, the choose button is on every `OfferCard`. Tag only the first live one (`opened-offers.jsx:74`, `i === 0`).

### T11 · `payDeposit` · «حرّروا العربون» / "Release the deposit"
- Roles: admin, finance. Ability `releasePayments`. Module `money`. Start `/cases/:depositCase?tab=payment`.
- State: **needs a chosen case**. There is none at seed. Missing → «ما فيه حالة تنتظر العربون الحين. لازم أحد يختار
  عرض أول، شوفوا جولة «اختاروا المزود».» A finance user can't produce it, so D4 offers either reset + T10 as admin, or
  a "prepare" (D5).
- Writes: release (status `booked`). `?sim=releaseFail` shows the failure state (not used in the tour).

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | stage | /cases/:depositCase?tab=payment | `payment-stage` | info | المزود أكد الموعد. العربون يحجز الموعد، والباقي يظل محجوز في نبضي. اضغطوا «التالي». | The provider confirmed the date. The deposit secures it; the rest stays held in Nabdi. Press "Next". |
| 2 | release | – | `page-primary` | do: `click` | الجولة تحرّر العربون على البيانات التجريبية. اضغطوا «حرّر العربون». | This tour releases the deposit on the demo data. Press "Release deposit". |
| 3 | confirm | – | `dialog-confirm` | dialog: `gone` | راجعوا المبلغ واضغطوا «حرّر العربون». | Check the amount and press "Release deposit". |
| 4 | paid | – | `payments-card` | info | العربون انصرف للمزود، والحالة صارت محجوزة. اضغطوا «إنهاء». | The deposit went to the provider and the case is booked. Press "Finish". |

### T12 · `sendToBeneficiary` · «أرسلوا الموعد وكود الحضور للمستفيد» / "Send the appointment and code"
- Roles: admin, caseManager. Ability `sendToBeneficiary`. Module `money`. Start `/cases/:bookedCase?tab=payment`. State:
  any (CH-0312 booked; a confirmed `awaitingDeposit` case also works). Writes a logged, mocked send.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | card | /cases/:bookedCase?tab=payment | `payment-beneficiary` | info | هذا كود الحضور. المستفيد يعطيه المزود يوم الموعد. اضغطوا «التالي». | This is the attendance code; the beneficiary gives it to the provider on the day. Press "Next". |
| 2 | open | – | `page-secondary` | do: `click` (⋯ at < 1024) | اضغطوا «أرسل للمستفيد». | Press "Send to beneficiary". |
| 3 | what | – | `send-item` | do: `input` | اختاروا وش ترسلون: الموعد وكود الحضور، أو الموعد بس. | Choose what to send: appointment and code, or the appointment only. |
| 4 | channels | – | `send-channels` | do: `input` | اختاروا القنوات: رسالة، واتساب، إيميل، أو ورقة مطبوعة. ما نرسل عن طريق التطبيق بروحه. | Choose channels: SMS, WhatsApp, email or printed. Never the app alone. |
| 5 | send | – | `dialog-confirm` | dialog: `gone` | اضغطوا «أرسل». | Press "Send". |

- Note: `send-to-beneficiary.jsx:155` is not `DialogActions`, so it needs its own `dialog-confirm`.

### T13 · `followExecution` · «تابعوا التنفيذ» / "Follow the execution"
- Roles: all. Ability `followExecution`. Module `money`. Start `/cases?tab=in-progress`. State: any (`:execCase`).
  Read-only.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | list | /cases?tab=in-progress | `[data-row=":execCase"]` | do: `route` path `/cases/:execCase` | هنا الحالات اللي في التنفيذ. اضغطوا على الحالة. | Cases in progress are here. Press the case. |
| 2 | tab | – | `tab-payment` | do: `route` path `/cases/:execCase?tab=payment` | افتحوا «الدفع والتنفيذ». | Open "Payment & execution". |
| 3 | stage | – | `payment-stage` | info | المرحلة الحالية ووش المطلوب منكم. اضغطوا «التالي». | The current stage and what's needed from you. Press "Next". |
| 4 | timeline | – | `payment-timeline` | info | خطة العلاج: المزود يحدّثها بعد كل زيارة. اضغطوا «التالي». | The treatment plan; the provider updates it after each visit. Press "Next". |
| 5 | money | – | `payments-card` | info | كل ريال: وش انحجز ووش انصرف ومتى. اضغطوا «إنهاء». | Every riyal: what's held, what's paid and when. Press "Finish". |

### T14 · `approveExtra` · «راجعوا الإضافات» / "Review the extras"
- Roles: admin, finance. Ability `approveInvoices`. Module `money`. Start `/cases/:extrasCase?tab=payment`. State: seed
  (CH-0309).
- **Doesn't write.** The UI approves extras together with the invoice (`approveInvoice`, payment-actions.js:258).
  `approveExtra` (:220) has no button (decision D6). The tour opens the dialog and backs out.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | lines | /cases/:extrasCase?tab=payment | `invoice-lines` | info | الفاتورة النهائية: العرض المتفق عليه وتحته الإضافات. اضغطوا «التالي». | The final invoice: the agreed offer, then the extras. Press "Next". |
| 2 | unapproved | – | `invoice-lines` | info | الإضافة اللي عليها «ما انطلبت موافقتكم» ما استأذنكم فيها المزود قبل. اضغطوا «التالي». | An extra marked "Not pre-approved" was added without asking you. Press "Next". |
| 3 | cap | – | `extras-cap` | info | الإضافات لازم ما تتعدى 5% من العرض، والعدّاد يوريكم كم استهلكتوا. اضغطوا «التالي». | Extras can't exceed 5% of the offer; the meter shows how much is used. Press "Next". |
| 4 | open | – | `page-primary` | do: `click` | الموافقة على الإضافات تصير مع اعتماد الفاتورة. اضغطوا «اعتمد الفاتورة» نشوف. | Extras are approved with the invoice. Press "Approve invoice" to see. |
| 5 | transfer | – | `approve-transfer` | info | هذا مبلغ الإضافات اللي تحوّلونه لحساب نبضي، مع رقم المرجع. اضغطوا «التالي». | The extras you transfer to Nabdi's account, with the reference. Press "Next". |
| 6 | back | – | `dialog-cancel` | do: `click` | لا تعتمدونها الحين. اضغطوا «إلغاء»، والاعتماد في جولة «ادفعوا الدفعة الأخيرة». | Don't approve yet. Press "Cancel"; approving is in the "Pay the final payment" tour. |

- missing: «ما فيه فاتورة فيها إضافات الحين…» + reset.

### T15 · `reviewReport` · «راجعوا تقرير بعد العلاج» / "Review the post-treatment report"
- Roles: admin, caseManager. Ability `reviewReport`. Module `money`. Start `/cases/:invoiceCase?tab=payment`. State: any
  case with a report (`invoice`, `dispute` or `completed`), preferring `invoice`.
- Doesn't write. The confirm is the approve tick, which belongs to finance and admin (T16). A case manager can't approve
  (`approveInvoices` = admin, finance), so the tour ends on an info step.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | docs | /cases/:invoiceCase?tab=payment | `payment-documents` | info | بعد العلاج يرفع المزود تقرير الخروج والفاتورة. اضغطوا «التالي». | After treatment the provider uploads the discharge report and the invoice. Press "Next". |
| 2 | view | – | `doc-view` | do: `click` | اضغطوا «اعرض» على تقرير الخروج. | Press "View" on the discharge report. |
| 3 | check | – | `payment-timeline` | info | تأكدوا إن العلاج اللي في التقرير هو اللي في العرض، وإن المستفيد حضر. اضغطوا «التالي». | Check the report matches the offer and the beneficiary attended. Press "Next". |
| 4 | confirm | – | `page-primary` | info (`needs: 'approveInvoices'`) | إذا كل شي سليم، التأكيد يصير في «اعتمد الفاتورة» بعلامة «تأكدنا إن العلاج انتهى». اضغطوا «إنهاء». | If all is well, confirm it in "Approve invoice" by ticking "We confirm treatment is done". Press "Finish". |
| 4b | tell | – | `page-secondary` | info (case manager) | إذا فيه شي ما يركب، افتحوا اعتراض أو كلّموا المالية. اضغطوا «إنهاء». | If something doesn't add up, open a dispute or tell finance. Press "Finish". |

### T16 · `payFinal` · «ادفعوا الدفعة الأخيرة» / "Pay the final payment"
- Roles: admin, finance. Ability `approveInvoices`. Module `money`. Start `/cases/:invoiceCase?tab=payment`. State: seed
  (CH-0309).
- Fallback when no invoice is left: `:bookedCase` with `&sim=treatment` in the route (`use-payment-sim.js`). That makes
  a no-extras invoice for CH-0312 (decision D7). Writes `completed`.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | invoice | /cases/:invoiceCase?tab=payment | `invoice-lines` | info | الجولة تعتمد الفاتورة وتصرف الباقي على البيانات التجريبية. هذي الفاتورة النهائية. اضغطوا «التالي». | This tour approves the invoice and pays the rest on the demo data. This is the final invoice. Press "Next". |
| 2 | approve | – | `page-primary` | do: `click` | اضغطوا «اعتمد الفاتورة». | Press "Approve invoice". |
| 3 | kv | – | `approve-kv` | info | نحرر الباقي من المحجوز، وتحوّلون الإضافات، ويوصل المستشفى المبلغ كامل. اضغطوا «التالي». | We release the rest from the hold, you transfer the extras, and the hospital gets the full amount. Press "Next". |
| 4 | tick | – | `approve-confirm` | do: `input` | أكّدوا «تأكدنا إن العلاج انتهى والإضافات صحيحة». | Tick "We confirm treatment is done and the extras are correct". |
| 5 | send | – | `dialog-confirm` | dialog: `gone` | اضغطوا «اعتمد الفاتورة». | Press "Approve invoice". |
| 6 | done | – | `payment-stage` | info | الحالة اكتملت والمستشفى استلم. اضغطوا «إنهاء». | The case is complete and the hospital is paid. Press "Finish". |

### T17 · `dispute` · «افتحوا اعتراض وتابعوه» / "Open and follow a dispute"
- Roles: admin, finance, caseManager (non-money only). Ability `openDispute` (ctx `nonMoney`). Module `money`. Start
  `/cases/:extrasCase?tab=payment`.
- State: seed (CH-0309 with extras). If `:disputeCase` exists instead, steps 1–5 are `optional` and the tour starts at
  «أضف رد».
- A case manager meets «افتح اعتراض» disabled: extras are money, so the step is explained.
- Writes the dispute + a reply.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | open | /cases/:extrasCase?tab=payment | `page-secondary` | do: `click` (⋯ at < 1024) | الجولة تفتح اعتراض على البيانات التجريبية. اضغطوا «افتح اعتراض». | This tour opens a dispute on the demo data. Press "Open a dispute". |
| 2 | items | – | `dispute-items` | do: `input` | اختاروا البند اللي تعترضون عليه. | Tick the item you dispute. |
| 3 | reason | – | `dispute-reason` | do: `input` | اختاروا السبب واكتبوا ملاحظة قصيرة. | Pick a reason and add a short note. |
| 4 | send | – | `dialog-confirm` | dialog: `gone` | اضغطوا «افتح الاعتراض». بس المبلغ المعترض عليه يظل محجوز. | Press "Open dispute". Only the disputed amount stays held. |
| 5 | card | – | `dispute-card` | info | الاعتراض وصل نبضي والمستشفى، وهنا حالته. اضغطوا «التالي». | The dispute reached Nabdi and the hospital; its status is here. Press "Next". |
| 6 | reply | /cases/:disputeCase?tab=payment | `page-primary` | do: `click` | لما يرد المستشفى تقدرون تردون. اضغطوا «أضف رد». | When the hospital replies you can answer. Press "Add a reply". |
| 7 | text | – | `reply-text` | do: `input` | اكتبوا ردكم. | Write your reply. |
| 8 | sendReply | – | `dialog-confirm` | dialog: `gone` | اضغطوا «أرسل الرد». | Press "Send reply". |

- Note: step 6 uses a second token resolved **after** step 4. Resolve `:disputeCase` lazily, at step time, or reuse
  `:extrasCase` (same id).

### T18 · `payments` · «المدفوعات والفواتير» / "Payments, held amounts and invoices"
- Roles: admin, finance (viewer read). Ability `seePayments`; export needs `exportPayments`. Module `money`. Start
  `/payments`. State: any. Writes a logged, mocked export (admin/finance only).

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | stats | /payments | `pay-stats` | info | ملخص فلوسكم: المصروف، المحجوز، والجاي. اضغطوا «التالي». | Your money at a glance: paid, held and due. Press "Next". |
| 2 | row | – | `[data-row]` (first) | do: `click` | اضغطوا على أي دفعة تشوفون تفاصيلها. | Press any payment to see its details. |
| 3 | close | – | `dialog-cancel` | do: `click` | اضغطوا «إغلاق». | Press "Close". |
| 4 | held | – | `tab-held` | do: `route` path `/payments?tab=held` | افتحوا «المبالغ المحجوزة»: فلوس كل حالة في نبضي لين ينتهي العلاج. | Open "Held amounts": each case's money in Nabdi until treatment ends. |
| 5 | invoices | – | `tab-invoices` | do: `route` path `/payments?tab=invoices` | افتحوا «الفواتير والإيصالات». | Open "Invoices and receipts". |
| 6 | invoice | – | `[data-row]` (first) | do: `route` path `/payments/invoices/` | اضغطوا على أول فاتورة. | Press the first invoice. |
| 7 | export | /payments | `page-primary` | do: `click` (`needs: 'exportPayments'`) | تبون كشف؟ اضغطوا «صدّر كشف». | Need a statement? Press "Export statement". |
| 8 | format | – | `dialog-confirm` | dialog: `gone` (`needs: 'exportPayments'`) | اختاروا الفترة والصيغة، واضغطوا «صدّر». | Choose the period and format, then press "Export". |

### T19 · `reports` · «التقارير» / "Reports"
- Roles: admin, finance, viewer. Ability `reports`. Module `reports`. Start `/reports`. State: any. Writes a logged,
  mocked export.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | year | /reports | `tab-current` (alias of the clock's current-year tab) | info | التقرير على السنة الهجرية. «1447» للسنة اللي قبل. اضغطوا «التالي». | Reports follow the Hijri year; "1447" is last year. Press "Next". |
| 2 | charts | – | `report-charts` | info | الصرف حسب الشهر، وكيف اخترتوا المزود، والتخصصات. اضغطوا «التالي». | Spending by month, how you chose providers, and specialties. Press "Next". |
| 3 | custom | – | `tab-custom` | do: `click` | تبون فترة ثانية؟ اضغطوا «فترة مخصصة». | Another period? Press "Custom period". |
| 4 | range | – | `dialog-confirm` | dialog: `gone` | اختاروا من وإلى، واضغطوا «اعرض التقرير». | Pick from and to, then press "Show report". |
| 5 | export | – | `page-primary` | do: `click` | اضغطوا «صدّر التقرير». | Press "Export report". |
| 6 | file | – | `dialog-confirm` | dialog: `gone` | اختاروا التقرير والصيغة، واضغطوا «صدّر». | Pick the report and format, then press "Export". |

### T20 · `manageTeam` · «ادعوا مستخدم وغيّروا الأدوار» / "Invite, change roles, pause"
- Roles: admin. Ability `manageTeam`. Module `team`. Start `/team`. State: any (`:teamUser` = U-02 Amal).
- Writes: invite (new invited user); Amal's role saved unchanged or with the add-on; pause **then restore**, so the team
  ends as it started.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | invite | /team | `page-primary` | do: `click` | الجولة تدعو مستخدم على البيانات التجريبية. اضغطوا «ادعُ مستخدم». | This tour invites a user on the demo data. Press "Invite a user". |
| 2 | who | – | `field-invite-name` | do: `input` | اكتبوا الاسم والإيميل. | Type the name and email. |
| 3 | role | – | `field-invite-role` | do: `input` | اختاروا الدور، وإذا يصوّت على الحالات الكبيرة فعّلوا «عضو اللجنة». | Pick the role; tick "Committee member" if they vote on large cases. |
| 4 | send | – | `dialog-confirm` | dialog: `gone` | اضغطوا «أرسل الدعوة». | Press "Send invite". |
| 5 | user | – | `[data-row=":teamUser"]` | do: `route` path `/team/users/:teamUser` | الحين نغيّر دور أحد. اضغطوا على اسمه. | Now change someone's role. Press their name. |
| 6 | changeRole | – | `page-primary` | do: `click` | اضغطوا «غيّر الدور». | Press "Change role". |
| 7 | pickRole | – | `role-options` | do: `input` | اختاروا الدور. الصلاحيات تتغيّر من أول دخول له. | Pick the role; permissions change from their next sign-in. |
| 8 | save | – | `dialog-confirm` | dialog: `gone` | اضغطوا «احفظ الدور». | Press "Save role". |
| 9 | pause | – | `page-secondary` | do: `click` (⋯ at < 1024) | إذا أحد ترك الجمعية أوقفوا حسابه. اضغطوا «أوقف الحساب». | If someone leaves, pause their account. Press "Pause account". |
| 10 | confirm | – | `dialog-confirm` | dialog: `gone` | اضغطوا «أوقف الحساب». | Press "Pause account". |
| 11 | restore | – | `page-secondary` | do: `click` | ورجّعوه: اضغطوا «رجّع الحساب». | Now bring them back: press "Restore account". |

### T21 · `committeeRule` · «قاعدة اللجنة» / "The committee rule"
- Roles: admin. Ability `committeeRule`. Module `team`. Start `/team?tab=committee`. State: any. Writes the rule (it
  applies to cases sent after the change; cases already sent keep theirs).

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | rule | /team?tab=committee | `committee-rule` | info | الحالات فوق هالمبلغ تروح للجنة قبل الاختيار. اضغطوا «التالي». | Cases above this amount go to the committee before choosing. Press "Next". |
| 2 | edit | – | `committee-rule-edit` | do: `click` | اضغطوا «عدّل القاعدة». | Press "Edit rule". |
| 3 | threshold | – | `rule-threshold` | do: `input` | المبلغ اللي فوقه تحتاج الحالة اللجنة. | The amount above which a case needs the committee. |
| 4 | how | – | `rule-decision` | do: `input` | كيف ينحسم القرار، وكم ساعة للتصويت، ومين يقرر إذا ما اكتمل. | How the decision is made, hours to vote, and who decides if it's incomplete. |
| 5 | save | – | `dialog-confirm` | dialog: `gone` | اضغطوا «احفظ القاعدة». القاعدة الجديدة تمشي على الحالات الجاية بس. | Press "Save rule". It applies to new cases only. |

### T22 · `charityProfile` · «بيانات الجمعية وتجديد المستندات» / "Charity profile and documents"
- Roles: admin. Ability `editCharity` (info-section.jsx:87). Module `settings`. Start
  `/settings/info`. State: any. Writes info + a renewed document.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | info | /settings/info | `field-phone` | do: `input` | الجولة تعدّل بيانات الجمعية على البيانات التجريبية. غيّروا أي حقل، مثل الجوال. | This tour edits the charity's details on the demo data. Change any field, like the phone. |
| 2 | save | – | `settings-save` | do: `click` | اضغطوا «احفظ التغييرات». | Press "Save changes". |
| 3 | docs | – | `settings-nav` | do: `route` path `/settings/documents` | افتحوا «المستندات والاعتماد». | Open "Documents & accreditation". |
| 4 | renew | – | `doc-renew` | do: `click` | خطاب التفويض قرّب ينتهي. اضغطوا «جدّد». | The authorisation letter is about to expire. Press "Renew". |
| 5 | upload | – | `renew-expires` | do: `input` | ارفعوا الملف واختاروا تاريخ الانتهاء الجديد. | Upload the file and pick the new expiry date. |
| 6 | send | – | `dialog-confirm` | dialog: `gone` | اضغطوا «ارفع المستند». | Press "Upload document". |

- Field name check: use the real `FieldBlock` name in `info-section.jsx` for the phone/email field.
- `settings-nav` at < 1024 is a Select (`section-nav.jsx:45`). The `route` advance covers both.

### T23 · `bankPolicy` · «الحساب البنكي وسياسة الحالات» / "Bank account and case policy"
- Roles: admin (finance read). Abilities `editCharity` (bank, bank-section.jsx:264) · `casePolicy` (policy, policy-section.jsx:33). Module `settings`. Start `/settings/bank`. State:
  any. Writes a bank change (OTP) + policy.
- Finance sees the page but gets only the info steps: `needs: 'casePolicy'` on the writing steps, and the blocked
  «غيّر الحساب» wrapper is explained.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | bank | /settings/bank | `bank-account` | info | حساب الجمعية اللي يصرف منه، وحساب نبضي للحجز. اضغطوا «التالي». | The charity's paying account, and Nabdi's hold account. Press "Next". |
| 2 | change | – | `bank-change` | do: `click` (`needs: 'editCharity'`) | اضغطوا «غيّر الحساب». | Press "Change account". |
| 3 | iban | – | `field-iban` | do: `input` match `^SA` | اختاروا البنك واكتبوا الآيبان، وارفعوا إثبات الحساب. | Choose the bank, type the IBAN and upload proof of account. |
| 4 | code | – | `bank-send-code` | do: `click` | اضغطوا «أرسل الرمز». يوصل جوال مدير الجمعية. | Press "Send code"; it goes to the admin's mobile. |
| 5 | otp | – | `bank-otp` | do: `input` match `^\d{6}$` | دخّلوا الرمز (في التجربة أي 6 أرقام). | Enter the code (any 6 digits in the demo). |
| 6 | confirm | – | `dialog-confirm` | dialog: `gone` | اضغطوا «أكّد التغيير». | Press "Confirm change". |
| 7 | policy | – | `settings-nav` | do: `route` path `/settings/policy` | افتحوا «سياسة الحالات». | Open "Case policy". |
| 8 | deposit | – | `field-deposit` | do: `input` (`needs: 'casePolicy'`) | نسبة العربون الافتراضية لكل حالة جديدة. | The default deposit for each new case. |
| 9 | save | – | `settings-save` | do: `click` (`needs: 'casePolicy'`) | اضغطوا «احفظ التغييرات». | Press "Save changes". |

### T24 · `notificationPrefs` · «إعدادات الإشعارات» / "Notification preferences"
- Roles: all (own) · admin (charity-wide). Abilities `ownNotificationPrefs` / `charityNotificationPrefs`. Module
  `settings`. Start `/settings/notifications`. State: any. Writes the user's prefs.

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | matrix | /settings/notifications | `prefs-matrix` | info | لكل حدث تختارون: داخل البوابة، إيميل، أو رسالة. اضغطوا «التالي». | For each event choose: in the portal, email or SMS. Press "Next". |
| 2 | toggle | – | `prefs-toggle` | do: `click` | غيّروا أي مفتاح. | Switch any toggle. |
| 3 | quiet | – | `field-quiet` | do: `input` | أوقات الهدوء: ما نرسل رسايل جوال فيها. | Quiet hours: no SMS during them. |
| 4 | save | – | `settings-save` | do: `click` | اضغطوا «احفظ التغييرات». | Press "Save changes". |
| 5 | wide | – | `prefs-scope` | info (`needs: 'charityNotificationPrefs'`, optional) | كمدير، تشوفون إن كل واحد يضبط إشعاراته بنفسه. اضغطوا «إنهاء». | As admin you can see everyone sets their own. Press "Finish". |

- Note: the section header says «Everyone saves their own» (notifications-section.jsx:6). The charity-wide part is a
  read note, so `prefs-scope` = that note.

### T25 · `help` · «المساعدة وتواصلوا معنا» / "Help and contact support"
- Roles: all. Ability `help`. Module `help`. Start `/help`. State: any. Writes a support ticket SUP-48-11xx (mocked).

| # | key | route | target | type | AR | EN |
|---|---|---|---|---|---|---|
| 1 | search | /help | `help-search` | do: `input` | اكتبوا سؤالكم بكلمتين، مثل «العربون». | Type your question in a word or two, like "deposit". |
| 2 | article | – | `help-article` | do: `open` selector `[role=dialog]` | اضغطوا على أول مقالة. | Press the first article. |
| 3 | close | – | `dialog-cancel` | do: `click` | إذا أفادتكم اضغطوا «أفادني»، وإلا «إغلاق». | Press "Helpful" if it helped, otherwise "Close". |
| 4 | topics | – | `help-topics` | info | أو تصفّحوا المواضيع. اضغطوا «التالي». | Or browse the topics. Press "Next". |
| 5 | contact | – | `page-primary` | do: `click` | ما لقيتوا جواب؟ اضغطوا «تواصلوا معنا». | No answer? Press "Contact us". |
| 6 | message | – | `contact-message` | do: `input` | اختاروا الموضوع والحالة إذا فيه، واكتبوا رسالتكم. | Pick the topic and case if any, and write your message. |
| 7 | send | – | `dialog-confirm` | dialog: `gone` | اضغطوا «أرسل». يوصلكم رقم تذكرة. | Press "Send"; you'll get a ticket number. |
| 8 | tours | – | `help-tours` | info | وهنا كل الجولات. ارجعوا لها أي وقت. اضغطوا «إنهاء». | All the tours live here; come back any time. Press "Finish". |

- Note: `article-dialog.jsx:56` (Outline close) and :59 («أفادني») are not `DialogActions`. Tag :56 as `dialog-cancel`.

---

## 3. `data-tour` anchors

### 3.1 Already in the code (grep `data-tour`)

| id | file:line | element |
|---|---|---|
| `nav`, `nav-<module>` | `portal/portal-sidebar.jsx:115`, `:53`; `portal/portal-rail.jsx:72`, `:85` | nav / items |
| `charity` | `portal-sidebar.jsx:99`, `portal-rail.jsx:59` | charity block |
| `user-menu` | `portal/portal-header.jsx:34`, `portal-rail.jsx:102`, `portal-sidebar.jsx:136` | avatar / user card |
| `user-menu-<key>` | `portal/user-menu.jsx:61` | menu rows (adds `user-menu-quickTour` once the item exists) |
| `notifications-bell` | `nabdi/dashboard-header.jsx:143` | bell link |
| `tab-<value>` | `portal/page-top.jsx:218` | every TabsTrigger (all routes.js tab sets + Reports) |
| `page-export` / `page-secondary` / `page-primary` | `page-top.jsx:176-178` (+ `Blocked` :40 keeps it) | page actions |
| `page-more`, compact `page-primary` | `page-top.jsx:187-188` | ⋯ trigger and round primary < 1024 |
| `greeting-*` | `page-top.jsx:243` | Dashboard greeting actions |

### 3.2 To add: shared (one edit covers many tours)

| id | file:line | element |
|---|---|---|
| `dialog-confirm` / `dialog-cancel` | `modules/offers/dialogs/shared.jsx:49` / `:46` | `DialogActions` primary / Outline. It covers choose, none-suit, send-to-committee, vote, release, approve, dispute, message, reply (via `cases/payment/dialogs/shared.jsx:11`) and contact (`help/contact-dialog.jsx:111`). |
| `dialog-confirm` | `modules/cases/dialogs/case-dialogs.jsx:121` (extend), `:166` (cancel confirm); `team/dialogs.jsx:208`, `:262`, `:359` + the pause AlertDialog action after :429; `settings/bank-section.jsx:108` (send code), `:186` (confirm); `settings/documents-section.jsx:130`; `settings/info-section.jsx:73`; `reports/period-dialogs.jsx:153`, `:189`; `payments/list/export-dialog.jsx:122`; `portal/compositions/records/send-to-beneficiary.jsx:155`; `portal/auth/register/upload-dialog.jsx:106`; `beneficiaries/dialogs.jsx:93`; `cases/dialogs/add-document-dialog.jsx:92`; `beneficiaries/profile/documents-tab.jsx:139` | each dialog's primary |
| `dialog-cancel` | `case-dialogs.jsx` AlertDialogCancel «لا، خلّها» (:163-173 footer); `payments/list/payment-detail-dialog.jsx:135`; `help/article-dialog.jsx:56` | Outline / cancel |
| `field-<name>` | `modules/cases/publish/form-bits.jsx:34`; `modules/beneficiaries/form/beneficiary-form.jsx:87`; `modules/settings/shared.jsx:19` (its `<Field>`); `modules/team/dialogs.jsx:65` (as `field-${id}`) | `<Field>` wrapper of each FieldBlock (DS `Field` spreads props, ui/field.jsx:14/24). Covers every form field named in §2. |
| `data-row="<id>"` (attribute, not data-tour) | `nabdi/data-table.jsx:128` (TableRow) and `:163` (mobile `<li>`), `data-row={keyOf(r)}`; `modules/cases/list/case-list-cards.jsx:31` (`<li>`, `r.id`); `modules/offers/list/offer-group-cards.jsx:110` (`DecidingCard` → `OfferGroupCard data-row={g.c.id}`; spreads props, `offer-group-card.jsx:45`), same on `CommitteeCard` (:183-191) and `ChosenCard` (:225); `team/committee-tab.jsx:88`/`:134` links | rows and cards targeted by token |
| `wizard-primary` / `wizard-draft` | `modules/cases/publish/form-bits.jsx:157` / `:144` | `WizardActions` GuardedButton (spreads props, :103) |
| blocked wrappers keep the id | `cases/publish/form-bits.jsx:102-120` (`GuardedButton`), `team/shared.jsx:87-98` and `beneficiaries/shared.jsx:106` (`MaybeBlocked`), `portal/compositions/cases/offer-card.jsx:49` (`ReasonButton`) | When `reason` is set, move `data-tour` from `props` to the `aria-disabled` span (as `page-top.jsx:40` does), so the engine sees a disabled target and explains it. |
| `ChoiceRow` pass-through | `nabdi/choice-row.jsx:14` root div (:39) | Add `...props` (or a `data-tour` prop) to the root div. Attributes only; note it in `docs/DS_CHANGES.md`. |
| `page-more-<key>` (optional) | `portal/page-top.jsx:140` (MoreMenu rows → `ResponsiveMenu` items) | ⋯ rows below 1024, if a step should point at the row after ⋯ opens. |

### 3.3 To add: per tour

| id | file:line | element | tours |
|---|---|---|---|
| `register-form` | `portal/auth/register/details-step.jsx:131` | `<form>` | 1 |
| `register-continue` | `details-step.jsx:221`; `documents-step.jsx:145` | «كمّل» | 1 |
| `register-doc-upload` | `documents-step.jsx:51` (REG_DOCS map; first row without a file) | the row's upload button | 1 |
| `register-submit` | `review-step.jsx:133` | «أرسل الطلب للاعتماد» | 1 |
| `register-status` / `register-enter` | `portal/auth/status/registration-status.jsx` steps card / `:139` | status card / «ادخلوا البوابة» | 1 |
| `firstrun-checklist` | **new** Dashboard first-run card (Figma A 28:6816) | checklist card | 1 |
| `forgot-identifier`, `forgot-send` | `portal/auth/forgot/forgot-flow.jsx:83`, `:99` | Input / submit | 2 |
| `forgot-code` | `forgot-flow.jsx` OTP field inside the form at :145 | OtpField | 2 |
| `forgot-password-new`, `forgot-save` | `forgot-flow.jsx:211`, `:241` | PasswordInput / save | 2 |
| `signin-submit` | `portal/auth/sign-in/sign-in-form.jsx:117` | «سجّل الدخول» | 2 |
| `beneficiary-groups` | `beneficiaries/form/beneficiary-form.jsx:270` (address GroupCard) | GroupCard (needs `...props` in `form-group.jsx:51`) | 3 |
| `beneficiary-consent` | `beneficiary-form.jsx:343` | ChoiceRow | 3 |
| `beneficiary-save` | `beneficiary-form.jsx:361` | MaybeBlocked save | 3 |
| `case-dropzone` | `cases/publish/step-report.jsx:147` | Dropzone (wrap: drops unknown props?) | 4 |
| `case-hold` | `cases/publish/step-payment.jsx:118` (ChoiceRow switch) | hold switch row | 4 |
| `case-consent` | `step-payment.jsx:197` | consent ChoiceRow | 4 |
| `extend-date` | `cases/dialogs/case-dialogs.jsx:85` | DateField (wrapper div) | 5 |
| `countdown-banner` | `cases/detail/offers-tab.jsx:41` | CountdownBanner (check it spreads props) | 6 |
| `sealed-offers` | `offers-tab.jsx:48` | SealedOfferGrid | 6 |
| `nabdi-summary` | `offers/case/opened-offers.jsx:67`, `offers/case/compare-page.jsx:73`, `offers/committee/committee-page.jsx:64` | NabdiSummary | 6, 7 |
| `offer-details` / `offer-choose` | `portal/compositions/cases/offer-card.jsx:109` / `:123` (ReasonButton); only the first card: `opened-offers.jsx:74` passes `tour` when `i === 0` | OfferCard buttons | 6, 10 |
| `offer-detail` | `offers/case/offer-detail-page.jsx` main card after :186 | offer body | 6 |
| `offers-compare` | `offers/list/offer-group-cards.jsx:135` | «قارن العروض» Action (only in DecidingCard) | 7 |
| `compare-table` | `offers/case/compare-page.jsx:74` | CompareTable | 7 |
| `committee-members` / `committee-deadline` | `offers/dialogs/send-to-committee-dialog.jsx:98` (fieldset around the ChoiceRows) / `:117` | members list / DateField | 8 |
| `committee-votes` / `committee-banner` | `offers/committee/committee-page.jsx` votes card / banner (~:120) | CommitteeVotes / status banner | 9 |
| `vote-options` | `offers/dialogs/vote-dialog.jsx:82` | RadioGroup | 9 |
| `choose-reveal` | `offers/dialogs/choose-offer-dialog.jsx:87` | warning Alert | 10 |
| `payment-stage` | `cases/payment/payment-tab.jsx:352` (`Stage` → each `StageCard` :59–:125) | StageCard (`stage-card.jsx:89` needs `...props`) | 10, 11, 13, 16 |
| `payments-card` | `payment-tab.jsx:198` | PaymentsCard | 11, 13 |
| `payment-beneficiary` | `cases/payment/tab/side-cards.jsx:105` (TabCard spreads props) | beneficiary card | 12 |
| `send-item` / `send-channels` | `portal/compositions/records/send-to-beneficiary.jsx:101` / `:120` (channel group) | Select / channels | 12 |
| `payment-timeline` | `payment-tab.jsx:354` and `:382` (TimelineCard) | progress / plan timeline | 13, 15 |
| `invoice-lines` / `extras-cap` | `payment-tab.jsx:223` / `portal/compositions/money/invoice-lines.jsx:30` | InvoiceLines / ExtrasCap | 14, 16 |
| `approve-transfer` / `approve-kv` / `approve-confirm` | `cases/payment/dialogs/approve-dialog.jsx` transfer box and kv `<dl>` (~:80-97) / `:100` | approve dialog parts | 14, 16 |
| `payment-documents` / `doc-view` | `payment-tab.jsx:297` → `tab/side-cards.jsx:111` / `:125` (first row) | DocumentsCard / «اعرض» | 15 |
| `dispute-items` / `dispute-reason` | `cases/payment/dialogs/dispute-dialog.jsx:75` (fieldset) / `:91` | dispute fields | 17 |
| `dispute-card` | `payment-tab.jsx:409` | DisputeCard | 17 |
| `reply-text` | `cases/payment/dialogs/reply-dialog.jsx:55` | Textarea | 17 |
| `pay-stats` | `payments/list/pay-stats.jsx` root | stats row | 18 |
| `report-charts` | `reports/report-body.jsx` (charts grid before :177) | charts block | 19 |
| `role-options` | `team/dialogs.jsx:250` | RadioGroup | 20 |
| `committee-rule` / `committee-rule-edit` | `team/committee-tab.jsx:43` (GroupCard) / `:45` (MaybeBlocked) | rule card / «عدّل القاعدة» | 21 |
| `rule-threshold` / `rule-decision` | `team/dialogs.jsx:321` / `:305` (first select) | CurrencyInput / Select | 21 |
| `settings-nav` | `portal/section-nav.jsx:25` | section nav (both widths) | 22, 23 |
| `settings-save` | `settings/shared.jsx:53` (MaybeBlocked in SaveRow) | «احفظ التغييرات» | 22–24 |
| `doc-renew` | `settings/documents-section.jsx:198` (first row needing renewal) | «جدّد» | 22 |
| `renew-expires` | `documents-section.jsx:108` | DateField | 22 |
| `bank-account` / `bank-change` | `settings/bank-section.jsx` account card / `:282` | card / «غيّر الحساب» | 23 |
| `bank-send-code` / `bank-otp` | `bank-section.jsx:108` (also `dialog-confirm`; use `data-tour-fallback`) / `:147` | send code / OtpField | 23 |
| `prefs-matrix` / `prefs-toggle` / `prefs-scope` | `settings/notifications-section.jsx` table / `:57` (first Switch only) / the read note | prefs | 24 |
| `help-search` / `help-topics` / `help-article` | `help/help-page.jsx` SearchInput / topics grid / `:57` (first ArticleRow) | help body | 25 |
| `contact-message` | `help/contact-dialog.jsx:93` | Textarea | 25 |
| `help-tours` | **new** tours card in `help-page.jsx` side column | tours card | 25 |
| `help-quick-tour` | `page-secondary` on /help (routes.js:260) | «جولة سريعة» | entry |

Rules (from the provider guide):

- Attributes only: never change a class, an element or the layout.
- A component that drops unknown props gets `...props` on its root, or a wrapper with a box (never `display: contents`).
- Desktop table + mobile list carry the same id; only the visible one is used.
- `tests/unit/tours-logic.test.js` checks every id against `src`.

---

## 4. Risks and how the engine handles them

| Risk | Where | Handling |
|---|---|---|
| **Flows that cross dialogs** | 5, 8–12, 14, 16, 17, 20–23, 25 | `click` opens it, the next step targets inside it (`DialogActions` → `dialog-confirm`), and `gone` finishes on a real save. Cancel or Esc → back to the opening step. The card is a `DismissableLayer.Branch`, so using it never closes the dialog. Below 768 the dialog is a vaul Drawer (`[data-vaul-drawer]` is in `LAYERS`). A focus-trapped modal is mirrored to an `aria-live` line. |
| **768 ⋯ menus hide the anchor** | 5 (extend, cancel), 7/8 (compare `moreOnly`), 12, 17, 20 (secondary), 25 (help quick tour) | `MORE_STANDINS`: `page-secondary`/`page-export` → `page-more`. The click on ⋯ completes the step, and the next target appears when the chosen row opens its dialog. While the menu is open the card is the pill. Add `page-more-<key>` row ids if precise pointing is wanted (§3.2). Offer cards at 768 put «اختر» on every card: only the first carries the id. |
| **Role-disabled controls** | 7 (send), 9 (`?as=admin` loses the add-on), 15 (case manager can't approve), 17 (case manager, money dispute), 18 (viewer export), 23 (finance) | Plan-time: `needs: <ability>` drops the steps the role can't do (§1.4). Run-time: a target whose wrapper is `aria-disabled` is explained («ما عندك صلاحية…» shows in the tooltip; the step uses its `missing` copy) and «التالي» carries on. This only works once the blocked wrappers keep `data-tour` (§3.2). |
| **State moved on** (a seed case already chosen, voted, approved or disputed) | 8, 9, 10, 11, 14, 16, 17 | Tokens are resolved at start from the live store (§1.5). Null → explained at once with `missing` copy naming the tour that produces the state, plus a DS Outline «رجّعوا البيانات التجريبية» that calls `reset()` (D4; `tours` progress survives). 10 falls back to a committee-approved case; 16 can fall back to `?sim=treatment` (D7). 11 depends on 10: see D5. |
| **Sealed / committee timing** | 6, 9 | The demo clock is fixed (`DEMO_NOW` / `DEMO_TODAY` = 6 Rajab 1448). CH-0318 stays sealed (deadline 10 Rajab) and CH-0322 stays open (closes 8 Rajab), whatever the real date. `openDueOffers()` runs on every shell load (shell-root.jsx:46). It never opens CH-0318 under the fixed clock, but a tour must not assume `:sealedCase` exists after a future clock change: the sealed steps are `optional`. |
| **Committee majority side effect** | 9 → 10 | Noura's vote can complete 3 of 4 and approve Wateen. T10 then picks CH-0322 through `:chooseCase` (committee page primary «اختر عرض …»). |
| **Data swap by register** | 1 | `enterFreshPortal()` replaces `s.data`. Progress lives in `state.tours` (§1.3); the done copy explains how to get the demo back. Mount above `(auth)` (§1.6). |
| **Sign-in clears `?as=`** | 2 | The run's `userKey` changes after sign-in (`asRole` null). The runner must finish T2 on the done card **before** dropping a run for another userKey: compare by userId for T2, or end on step 6's `route` before the switch. |
| **File pickers** | 1, 4, 22, 23 | The OS dialog is invisible to the engine. Use `input`/`gone` on the dialog confirm or the Dropzone's change, never `click` on the picker. The personal-data dialog (T4) is a layer that doesn't hold the target, so the card goes to pill mode until it's answered. |
| **Wizard steps by URL** | 1, 4 | `?step=n` is replaced by the wizard (`publish-page.jsx:174/179`). Use `route` with `path: '/cases/new?step=2'`. A failed validation keeps the URL, so the step keeps waiting and the field errors show. |
| **Generic ids collide** | `tab-committee`, `tab-payments`, `dialog-confirm` | The engine takes the first visible match. Only one dialog is open at a time. Tabs share ids across pages but only one page shows. |
| **Static export + basePath** | all | Routes are written without locale and basePath. Navigation goes through `@/i18n/navigation`. Run an e2e smoke on `npm run build:pages` with the basePath (TOURS_PROVIDER_REF §Static build). |

---

## 5. Decisions for the user (proposed defaults)

| # | Question | Proposal |
|---|---|---|
| D1 | Flow 1 is "public": who sees its tour? | Admin in Help (badge «قبل التسجيل») + optional Outline link on `/sign-in`. |
| D2 | «جولة سريعة» in Help starts which tour? | The role's first suggested tour not done yet (§1.4). The account-menu item uses the tour for the current page. |
| D3 | Dashboard checklist rows | Registered ✓ · first beneficiary · first case · team. Each «وريني كيف» starts its tour; ticks come from data. Confirm against Figma A 28:6816. |
| D4 | Recover when the seed state has moved on | An Outline «رجّعوا البيانات التجريبية» in the explained note → `reset()`, which keeps tour progress, then restart. |
| D5 | T11 for finance when nothing awaits a deposit | Default: explain + point to T10 (needs admin or case manager). Option: a "prepare" button that runs `chooseOffer` for CH-0321 as the seed admin. |
| D6 | Per-line extra approval (`approveExtra`) has no UI | Keep it merged with invoice approval (T14 explains, T16 writes). Or add an undrawn «وافقوا» on «ما انطلبت موافقتكم» lines (a design gap). |
| D7 | T16 when no invoice is left | Fall back to `?sim=treatment` on a booked case (no extras). Otherwise explain + reset. |
