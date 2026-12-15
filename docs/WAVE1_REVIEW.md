# Wave 1 (Foundation): read-only review

Reviewer: fresh read-only agent, 2026-12-15. Scope: commits `d472ca5` and `72c984c` (`757514f..HEAD`, 101 files).
Method:
- Read brief §3, §5b–5d, §6a/6b/6h, §7, §8, and the DESIGN_LOG flow → roles table.
- Read the store, domain, seed, routes, boot and page code.
- Ran `npx vitest run` (34/34 pass) and `npm run lint` (clean).
- Clicked through the static build at `localhost:3501/nabdi-charity-nextjs/` with Playwright (AR/EN, 1440/768/390). The probe scripts stayed outside the repo.
- Compared page tops and states against Figma A/B/C frames with read-only screenshots: Dashboard 28:5616 / 28:6238; Compare 2016:2413 / 2016:2951; Offer 2015:3202; Committee 2016:4359; Waiting 2014:57; CH-0318 768 2009:9254; Invoice 2012:4275; Notifications 2016:5871 and Empty 2016:6703; Team Users 2016:139; Beneficiary B-0128 2007:2056 / 2007:3503; Settings 2016:3516 / 2016:5499; Reports 2024:602; Cases Empty 2009:10527 and Error 2009:10887; Beneficiaries Empty 2008:4452.
- No repo file was changed apart from this doc.

## Findings

### M1 · 768 breadcrumbs fold the middle crumbs; Figma draws the full trail (medium)
`src/components/nabdi/dashboard-header.jsx:91-117`. Below 1024, any trail with 3+ items folds to `first › … › last` (Provider Portal rule, "WAVE1_MAP §2").
The Charity 768 frames draw every crumb:
- CH-0318 768 (B 2009:9254): «الرئيسية › حالاتي › CH-0318»
- B-0128 768 (C 2007:3503): «الرئيسية › المستفيدون › محمد العنزي»
- Compare 768 (B 2016:2951): «الرئيسية › عروض بانتظار القرار › CH-0321 › قارن العروض»
- Settings 768 (C 2016:5499): «الرئيسية › بيانات الجمعية › معلومات الجمعية»

**Scenario:** open `/ar/cases/CH-0318/` at 768. The code shows «الرئيسية › … › CH-0318» and Figma shows «الرئيسية › حالاتي › CH-0318». The same happens on every detail page at 768, AR and EN.
**Fix:** for this portal, don't fold at 768 (or mark crumbs `keep: true`), and check that the 4-crumb compare trail still fits.

### M2 · Compare at 768: the actions should fold into ⋯ (medium)
`src/components/portal/pages/routes.js:129-134`. Compare has no primary, only `export` (None suit us) and `secondary` (Send to committee).
- At 768 the code shows two labelled Outline buttons, «أرسل للجنة» and «ما ناسبنا أي عرض».
- Figma B 2016:2951 draws only the ⋯ "More" button on the tabs row.

**Scenario:** open `/ar/cases/CH-0321/compare/` at 768 and the top row doesn't match the frame. The cause is the TabsRow compact logic: it only folds when there is a primary.

### M3 · Committee vote model doesn't match the seed (latent bug for Wave 4) (medium)
- `src/lib/domain/money.js:42-48`: `committeeOutcome(votes)` counts `vote: 'approve' | 'reject'`.
- `src/data/seed/offers.js:268-272`: the seeded CH-0322 votes are per offer (`{ userId, offerId }`, no `vote` field). The rule drawn is "3 of 4 for one offer" (Noura's vote for Wateen makes 3).

**Scenario:** `committeeOutcome(votes.filter(v => v.caseId === 'CH-0322'))` returns `'open'` before and after Noura votes. The approved state («اعتمدت اللجنة عرض …») can never be reached with the shipped helper.
The unit test (`tests/unit/seed.test.js:90`) only tests the approve/reject shape, so it passes. Fix it before Wave 4: count votes per `offerId` and approve when one offer reaches the majority.

### M4 · Seed has 13 beneficiaries; the brief seeds 46 (medium, scope call)
`src/data/seed/beneficiaries.js:1-3` says the other 33 "arrive with Wave 6". Brief §6a lists "46 beneficiaries" as part of the seed, and counts must be computed. Until then, any computed «الكل 46» stat or tab count shows 13.
This isn't a bug yet, because no page renders the count in Wave 1. Ask the user whether deferring is OK, or add the 33 fictional rows now, since the store schema and `SCHEMA` versioning already exist (a seed shape change needs a `SCHEMA` bump).

### L1 · Tablet overlay needs Escape twice (low)
`src/components/portal/app-shell/app-shell.jsx:85-101`. When the Sheet opens, focus lands on the sidebar's collapse button, which is a Tooltip trigger, so its tooltip opens.
- The first Escape only closes the tooltip.
- The second Escape closes the Sheet.

Verified at 768: `esc1 → still open`, `esc2 → closed`. Fix: focus the Sheet content or the first nav link on open (`onOpenAutoFocus`), or don't open the tooltip on programmatic focus.

### L2 · `?as=` with an unknown value is stored; the shell keeps the real title (low)
- `src/components/portal/boot/store-boot.jsx:95-99` stores any value. `?as=superuser` leaves `session.asRole: 'superuser'` in localStorage. `roleOverride()` ignores it (`src/lib/domain/roles.js:81-86`), so it has no effect, but it stays in the document until `?as=` or `?as=me` clears it. Validate it against `BASE_ROLES` + `'committee'`.
- `src/lib/domain/session.js:165-169` merges only `role`/`committee`. With `?as=viewer` the sidebar and rail still say «نورة القحطاني · مديرة الجمعية», which makes it easy to forget the override is on, because it persists across reloads with no UI.

Suggestion: drop `title` when an override is active, so the role label shows.

### L3 · Role tooltip is generic (low)
`src/components/portal/pages/route-top.jsx:126-135` and `states.jsx:52`. Disabled role-only actions show «ما عندك صلاحية لهالإجراء.».
- The comment in `roles.js:5` and `useCan()` (`rolesFor`) were written for a tooltip that names who can do it («يسويها: …»), but nothing renders it.
- Brief §6h only asks for "disabled, with a tooltip", so this passes, but the intent and the code disagree.

### L4 · Case detail actions show for every status (low, expected for Wave 3)
`routes.js:115-125`: Cancel / Extend / Edit appear on completed (CH-0295), cancelled (CH-0290) and draft cases too. Fine for a placeholder, but Wave 3 needs to make them depend on status.

### L5 · `global-not-found.jsx` hand-builds a button (low, rule §7.1)
`src/app/global-not-found.jsx:71-74` is a raw `<a>` with copied Button classes (`h-9 … bg-primary …`) instead of `Button asChild`. It's understandable, since there's no i18n Link or router in the 404 root, but `<Button asChild><a …></Button>` works without the router, keeps the DS variant, and avoids drift.

### L6 · The Reports Empty copy hard-codes the join date (low)
`messages/*/reports.json` `empty.body` says «… في 14 شوال 1446». It's word for word from Figma, but brief §6a/6e means it's data (`charity.accreditedOn`). If the seed or first-run charity changes, the copy goes stale. Consider an ICU arg filled from the store.

### L7 · Matrix vs flow table: viewer and compare (low, design question)
- Figma matrix (C 2016:1613, `charity-permissions.js:54`) gives the viewer ✓ on «يشوف العروض ويقارنها».
- DESIGN_LOG flow 7 (compare + neutral summary) lists admin, case manager, committee and finance, but not the viewer.
- The code follows the matrix for abilities and the table for tours, so a viewer can compare but has no compare tour.

Raise it with the design chat.

### L8 · DESIGN_LOG prose vs Figma on Majed (info)
DESIGN_LOG line 269 says "Majed finance". Figma Users 2016:139 draws Majed «مسؤول حالات» and Khalid «مسؤول مالي». The seed follows Figma (correct). Note it for the log.

### L9 · The demo log has one timestamp (low)
`src/lib/store/store.js:101-104`: `logEvent` stamps every event with the fixed `DEMO_NOW`. Ordering survives (unshift), but any "sent 2 min ago" or sort-by-time UI in later waves will show identical times. Consider `DEMO_NOW` + elapsed real time since boot.

### Privacy (low risk in Wave 1)
- No provider-facing surface exists. Sealed CH-0318 offers carry `providerId: null, total: null`. Offer notes say «المستفيدة», not a name, and committee comments don't name the beneficiary.
- Beneficiary names appear only in charity crumbs (`labels.js`).
- Watch-out for Wave 4/5: `crumbLabels` and any "send"/"choose" summary must not pass `beneficiary.name/mobile/nationalId` into offer or provider objects before `chosen`.
- B-0128 `nationalId: '1087421437'` is a realistic-looking 10-digit ID. Confirm it is the Figma placeholder; brief §6a requires fictional IDs.

### Not verified / speculative
- A brief NotFound flash on the `_` placeholder before `RestorePath` (setTimeout 0) replaces the URL is possible in theory (`module-page.jsx:77-79` + `restore-path.jsx:15`). Playwright didn't catch it at normal speed, so it isn't listed as a finding.

## Wave 1 "done when" (§8): status
| Item | Result |
|---|---|
| Tests pass | Yes: 34/34 unit, lint clean (e2e spec present; not run here, probes covered the same paths) |
| Every sidebar item routes in the static build | Yes: AR/EN, 1440 (sidebar), 1440 collapsed (rail), 768 (overlay) |
| AR/EN keeps the page | Yes: incl. `?tab=`, `?period=`, detail ids, settings section, compare, and a browser-created fallback id |
| A reload keeps changes | Yes: sidebar collapse persisted; localStorage writes survive |
| `?reset=1` reseeds | Yes: and is stripped from the URL; with signed-out state it signs back in (seed = signed in), which is fine |

## Looks right
- Store: one write path; `useSyncExternalStore` with a seed server snapshot, so there were no hydration warnings or console errors on any probed route. Selector caching per document plus `shallowEqual`/JSON equality avoided render loops. Cross-tab `storage` sync works. `SCHEMA` mismatch or corrupt JSON reseeds.
- `?as=` is stripped from the URL, `?as=me` / empty clears it, and viewer disables «انشر حالة» (tooltip present).
- Signed out → any portal URL client-redirects to `/sign-in/`. The pre-hydration HTML doesn't show the user's name. «سجّلي خروجك» goes to Sign in, and the sign-in placeholder returns to the seeded portal.
- 404 id fallback:
  - `/ar/cases/CH-0999/?tab=offers` (created in localStorage) restores the URL with its query and renders with crumb CH-0999.
  - The same works for EN, beneficiary `/edit`, and `/compare`.
  - Unknown ids (`CH-8888`, `_`) show the in-shell Not found view.
  - `/ar/foo/` and `/en/foo/bar/` show the 404 in the right language.
  - The base path is kept.
- Page tops at 1440 AR/EN match Figma on the routes sampled: crumbs, tab labels and order, action labels, icons and order. Arabic primary is rightmost, English primary last, and secondaries are Outline (no ghost text buttons). The Dashboard greeting and date line («الثلاثاء 6 رجب 1448 · 15 ديسمبر 2026») and its 768 icon + ⋯ match. Case detail at 768 (pencil + ⋯) matches.
- Empty / Error copy for Cases, Beneficiaries and Notifications is word for word with Figma (2009:10527, 2009:10887, 2008:4452, 2016:6703). The Error layout is Alert + Outline «جرّبوا مرة ثانية».
- Nav labels and counts are computed (3 / 2 / 3). Notifications 3 vs Figma 4 is the documented pre-choice difference. Rail icon buttons all have aria-labels with counts, and rail/header targets are 44×44 at 768. At 390 there are no targets under 44 px and no horizontal overflow.
- No `ml-/mr-/pl-/pr-/left-/right-/text-left|right`, no native inputs, no raw hex, no gold in the Wave 1 diff.
- Money: halalas everywhere.
  - deposit 30% → 2,670 / 6,230; cap 5% → 3,120, 4.4%; dispute holds only its amount.
  - Committee is strictly above 50,000.
  - CH-0295 invoice lines 14,382.61 + VAT = 16,540.
  - Held pre-choice is 56,910 of 81,300; it becomes 65,810 after adding the 8,900 hold.
  - Completed cases net to 0.
- Seed vs Figma: the charity (licence 4410 / 12 Ramadan 1449, VAT, accredited 14 Shawwal 1446) and the 8 users with roles, committee add-ons (4 members), paused Reem and invited Khalid match Team 2016:139. Case states match brief §6a (CH-0321 deciding with 3 opened offers, CH-0318 sealed until 10 Rajab with 4, CH-0322 committee before Noura's vote, CH-0309 invoice, CH-0312 booked 13 Rajab, CH-0324 draft, CH-0290 cancelled, CH-0283 no offers). The CH-0321 item lines add up to their totals.
- Hijri: `fromHijri` throws on impossible dates (30 Ramadan 1448), and the seed uses 29 Ramadan with a note.
- Roles: the matrix is copied cell for cell, `member` / `nonMoney` cells are handled, the committee-only U-05 can vote, and the 25 FLOWS match the DESIGN_LOG table.
