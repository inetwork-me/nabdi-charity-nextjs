# Wave 8 · cross-page links audit (read-only)

Date 2026-12-17 · HEAD `7a4a49f` · static build `out/` (built 13:19, same as HEAD) served by `serve:pages` on 3501.

Sources: brief §5b, §5c, §5d ("Wire the links Figma couldn't"), §6i, §8 Wave 8; `docs/DESIGN_LOG.md` "Not wired" lines (Waves 2–8); `docs/WAVE2…WAVE7_*_MAP.md` §7/§8 Flow sections; the code.

How it was checked:
- I read the code: `routes.js`, the shell, the header, the user menu, every module, and the `design-sync.json` frames.
- A throwaway Playwright crawl ran on the static build, in AR at 1440 and 768, over 48 URLs. These covered every tab of every module and the seeded detail pages CH-0318/0321/0322/0312/0309/0270, B-0128, INV-RW-1448-0874, U-02 and all 5 settings sections.
  - On each page it clicked every visible, enabled button in `main` from a fresh load and recorded the result (nav, overlay, toast, download, DOM change or no effect).
  - It then opened every `href` found (~120 unique) and checked that none lands on the Not found view.
- A second probe covered the header search, the user menu, the bell, the crumbs, the rail and the overlay, the 768 tabs, the row menus and the notification actions.
- The scripts were deleted afterwards.

Result headline:
- All 120 crawled hrefs resolve.
- No «هالجزء يجهز قريب» (coming soon) toast came from any page action.
- Every list has its 768 tabs.

The gaps are:
1. **The Dashboard body isn't built.** Every Dashboard link is missing.
2. **Three row ⋯ menus never open:** Payments, Invoices and Team users.
3. **Header search finds no records** and uses the wrong copy.
4. **The user menu's «ملفي الشخصي» opens `/team`** instead of the user's own page.
5. **`design-sync.json` is missing about 35 frames.**

Status key: **OK** (file:line) · **MISSING** · **WRONG** (wrong target) · **DEAD** (button with no effect).

---

## 1. Shell (brief §5d, Shell 8:54…8:3623)

| # | Source → element | Expected target | Status | Fix in |
|---|---|---|---|---|
| 1.1 | Sidebar 10 items (1440) | `/` `/cases` `/offers` `/beneficiaries` `/payments` `/reports` `/team` `/notifications` `/settings` `/help` | OK `portal/nav-config.js:7-35` (crawl + tests) | — |
| 1.2 | Rail (768) 10 items + brand → overlay sidebar with the same 10 links; a link closes it | same | OK `app-shell.jsx:55-62, 87-111` (probe: rail + overlay hrefs all present) | — |
| 1.3 | Header bell | `/notifications` | OK `nabdi/dashboard-header.jsx:143` | — |
| 1.4 | Header search «دوّر على حالة أو مستفيد» → results | case → `/cases/[id]`, beneficiary → `/beneficiaries/[id]` | **MISSING.** The CommandDialog lists only the 10 nav pages (`dashboard-header.jsx:174-188`). «CH-0318» and «نورة» both give «ما لقينا شي يطابق بحثك». | `nabdi/dashboard-header.jsx` (add a `searchSource` / `resultsSlot` prop) + `portal/portal-header.jsx` (feed cases + beneficiaries + users from the store) |
| 1.5 | Search dialog copy | Charity copy (search cases or beneficiaries) | **WRONG.** The title and description are the Provider/Medical strings «دوّر على مريض، حجز أو فاتورة، أو روح لأي صفحة» (`dashboard-header.jsx:29-31`). Only the input placeholder is overridden. | `dashboard-header.jsx` T table → take copy from `messages/*/shell.json` |
| 1.6 | Search at 768 | reachable | **MISSING / unreachable on touch.** The input is `max-lg:hidden` (`dashboard-header.jsx:126`), so the only way in is ⌘K / Ctrl+K, and a tablet has no keyboard. Check the Shell Tablet frame 8:2870. If search is drawn there, add an icon button that opens the dialog. | `dashboard-header.jsx` |
| 1.7 | User menu label | name (AR: name · role) | OK `portal/user-menu.jsx:49` | — |
| 1.8 | «ملفي الشخصي» | the signed-in user's page `/team/users/U-01` | **WRONG** → `/team` (`user-menu.jsx:25` `TARGETS.profile`) | `user-menu.jsx` (use `useCurrentUser().id`) |
| 1.9 | «بيانات الجمعية» | `/settings` → info | OK `user-menu.jsx:25` (lands on `/settings/info`) | — |
| 1.10 | «المساعدة» | `/help` | OK `user-menu.jsx:25` | — |
| 1.11 | «English» / «العربية» | same page + query, other locale | OK `user-menu.jsx:36-39` (probe: `/ar/cases/?tab=drafts` → `/en/cases/?tab=drafts`) | — |
| 1.12 | «سجّلي خروجك» (destructive) | `/sign-in` | OK `boot/shell-root.jsx:56-59` | — |
| 1.13 | Sidebar user card + rail avatar → the same User menu | menu | OK `portal-sidebar.jsx:129-144` | — |

## 2. Auth (A 4:2, brief §5d first bullet)

| # | Source → element | Expected | Status | Fix in |
|---|---|---|---|---|
| 2.1 | Sign in «ادخلوا» | Dashboard (seeded) | OK `auth/sign-in/sign-in-form.jsx:54` (probe: logout → sign in → `/`) | — |
| 2.2 | Approved «ادخلوا البوابة» | Dashboard **first run** | Route OK `auth/status/registration-status.jsx:114-116` (`enterFreshPortal`, greeting switches, counts hidden `module-page.jsx:90`). **The first-run body is MISSING** (see 3.9). | Dashboard (Wave 8) |
| 2.3 | «نسيت كلمة المرور؟» / «سجّلوا» / «عندكم حساب؟» / forgot «رجوع» / Returned → step 2 | forgot / register / sign-in | OK `sign-in-form.jsx:114,125` · `register/details-step.jsx:226` · `forgot/forgot-flow.jsx:105,282` · `registration-status.jsx:154,184` | — |

## 3. Dashboard (A 4:3, design log "Wave 8 choices", brief §5d second bullet)

`/` renders `ModulePage` → `PagePlaceholder` («هالجزء يجهز قريب.»: `app/[locale]/(app)/page.jsx`, `pages/module-page.jsx:44-60`). Only the greeting row and its two actions exist. Build `src/components/modules/dashboard/*` and point `page.jsx` at it.

| # | Source → element | Expected target | Status |
|---|---|---|---|
| 3.1 | Greeting «أضف مستفيد» / «انشر حالة» | `/beneficiaries/new` · `/cases/new` | OK `routes.js:126-133` |
| 3.2 | Stat «تستقبل عروض 1 · CH-0318 · تنفتح 10 رجب» | `/cases/CH-0318?tab=offers` (or `/cases?tab=active`) | **MISSING** |
| 3.3 | Stat «عند اللجنة 1» | `/offers?tab=committee` (or `/cases/CH-0322/committee`) | **MISSING** |
| 3.4 | Stat «في التنفيذ 2» | `/cases?tab=in-progress` | **MISSING** |
| 3.5 | Stat «باقي محجوز 65,810» | `/payments?tab=held` (WAVE6_PAYMENTS_BILLS_MAP §256) | **MISSING** |
| 3.6 | «يحتاج قراركم» (4 rows): vote CH-0322 · approve CH-0309 invoice · release CH-0321 deposit · renew authorisation letter | `/cases/CH-0322/committee` · `/cases/CH-0309?tab=payment` · `/cases/CH-0321?tab=payment` · `/settings/documents`. Reuse `actionHref()` `lib/domain/notifications.js:64-70` | **MISSING** |
| 3.7 | Upcoming appointments CH-0321 (12 Rajab) · CH-0312 (13 Rajab) | `/cases/[id]?tab=payment` | **MISSING** |
| 3.8 | Open cases rows CH-0318 / 0324 (draft) / 0322 / 0321 / 0312 / 0309 + «كل الحالات» | `caseHref()` `cases/list/list-model.js:20-24` (draft → `/cases/new?id=`) · `/cases` | **MISSING** |
| 3.9 | First run «ابدؤوا من هنا» checklist: invite team · add beneficiary · publish first case | `/team` (+ open Invite) · `/beneficiaries/new` · `/cases/new` | **MISSING** |
| 3.10 | Spending-in-1448 mini chart / «افتح التقارير» | `/reports` | **MISSING** (WAVE7_REPORTS_MAP §256) |
| 3.11 | Dashboard Loading 28:7570 | skeleton → data | Skeleton exists (`MODULES.dashboard.skeleton`). There's no body to load into. |

## 4. Cases (B 2004:2)

| # | Source → element | Expected | Status | Fix in |
|---|---|---|---|---|
| 4.1 | List tabs Active / In progress / Completed / Drafts (1440 + 768) | `?tab=` | OK `routes.js:42-47` (crawl: 4 tabs at 768) | — |
| 4.2 | Rows CH-0321 (deciding) → Offers tab; CH-0322 (committee) → Offers tab; in-progress → Payment tab; completed → Summary; drafts → Publish | as listed | OK `cases/list/list-model.js:20-24`, `cases-list.jsx:212`, `case-list-cards.jsx:35`. Optional: CH-0322 could open `/cases/CH-0322/committee`, which the Offers list card already does. | — |
| 4.3 | Row ⋯ (1440 table + 768 cards): view · edit · extend · copy · cancel | menu | OK `case-row-menu.jsx:44-47` (probe: opens with 5 items at both sizes) | — |
| 4.4 | Case detail tabs Summary · Offers · Payment & execution · Documents & log, across all states | `?tab=` | OK `routes.js:48-53, 140-149` (all 4 tabs on CH-0318 at 1440 and 768). Payment top `case-detail-page.jsx:44`; offers top `:42` | — |
| 4.5 | Detail «عدّل الحالة» / «مدّد الموعد» / «ألغِ الحالة» (+ 768 ⋯ / round primary) | Publish `?id=` / dialogs | OK `case-detail-page.jsx:74-77` | — |
| 4.6 | Empty «انشر حالة» | `/cases/new` | OK `routes.js:20`, `states.jsx:60-65` | — |
| 4.7 | Publish done → detail; draft → Drafts | `/cases/[id]` | OK `publish/publish-page.jsx:223` | — |
| 4.8 | Case detail beneficiary → profile (WAVE6_BENEFICIARIES_MAP §283, marked UNSURE) | `/beneficiaries/[id]` | **MISSING.** No link from cases to a beneficiary profile. Only the invoice page links one. | `cases/detail/summary-tab.jsx` (the beneficiary row of the case card) |

## 5. Pending offers (B 2004:3)

| # | Source → element | Expected | Status |
|---|---|---|---|
| 5.1 | Tabs Waiting / With committee / Chosen (1440 + 768; Figma draws only Waiting at 768) | `?tab=` | OK `routes.js:54-58` (all 3 at 768) |
| 5.2 | Card CH-0321 → case offers · «قارن العروض» → compare | `/cases/CH-0321?tab=offers` · `/compare` | OK `offers/list/offer-group-cards.jsx:113,135` |
| 5.3 | CH-0318 «شوف الحالة» (sealed) | `/cases/CH-0318?tab=offers` | OK `offer-group-cards.jsx:146-162` |
| 5.4 | Committee card → vote / view voting | `/cases/[id]/committee` | OK `offer-group-cards.jsx:175-191` |
| 5.5 | Chosen «تابع التنفيذ» | `/cases/[id]?tab=payment` | OK `offer-group-cards.jsx:218-236` |
| 5.6 | Empty «روح لحالاتي» | `/cases` | OK `routes.js:24` |
| 5.7 | Case offers: Al-Ruya / Baseera / Al-Nahar «التفاصيل» → each one's own detail page | `/cases/CH-0321/offers/[offerId]` | OK `offers/case/opened-offers.jsx:83` |
| 5.8 | Case offers Summary / Payment / Documents tabs (cross-page in Figma) | `?tab=` | OK (shared `CASE_TABS`) |
| 5.9 | Crumb «عروض بانتظار القرار» on case offers / compare / detail / committee | `/offers` | OK (`crumbModule="offers"` `case-detail-page.jsx:42`; probe) |
| 5.10 | None suit us → case offers; committee choose → Chosen; send → With committee | as listed | OK `compare-page.jsx:104`, `offer-detail-page.jsx:164`, `committee-page.jsx:213`, `offers-list.jsx:159` |

## 6. Payment & execution (B 2004:4)

| # | Source → element | Expected | Status |
|---|---|---|---|
| 6.1 | Entry from Cases in-progress rows · Offers «تابع التنفيذ» · held «افتح الحالة» · notifications «راجعها» / «اصرف العربون» · beneficiary current case | `/cases/[id]?tab=payment` | OK (4.2, 5.5, 7.1, 9.1, 8.4) |
| 6.2 | Release / approve / dispute / message / reply / case report (+ 768 ⋯ DropdownMenu) | dialogs, download | OK `cases/payment/payment-top.jsx:103-123`. The crawl found no dead buttons on CH-0321/0312/0309 at either size. |
| 6.3 | Document «عرض» (discharge report, invoice) | open/download the file | OK `cases/payment/tab/side-cards.jsx:125` (`onView`) |

## 7. Payments & bills (C 2004:3)

| # | Source → element | Expected | Status | Fix in |
|---|---|---|---|---|
| 7.1 | Held «افتح الحالة» | `/cases/[id]?tab=payment` | OK `payments/list/held-tab.jsx:59` | — |
| 7.2 | Payments table row → Payment detail dialog | dialog | OK `payments-tab.jsx:188` (cards `:77`) | — |
| 7.3 | **Payments row ⋯** «افتح الحالة» · «نزّل الإيصال» | menu | **DEAD** at 1440 (all 8 rows). The menu never opens. | `payments/list/payments-tab.jsx:52-56` |
| 7.4 | Invoice / receipt rows → detail | `/payments/invoices/[id]` | OK `invoices-tab.jsx:71` | — |
| 7.5 | **Invoices row ⋯** «افتح» · «نزّل» · «افتح الحالة» | menu | **DEAD** at 1440 and 768 (all 7 rows) | `payments/list/invoices-tab.jsx:48-52` |
| 7.6 | Invoice page: case id → case · «تابع الحالة» → Payment tab · beneficiary → profile · crumb → Invoices tab | as listed | OK `invoice/invoice-page.jsx:113,221,145`; `routes.js:198` | — |
| 7.7 | 768 tabs Held / Invoices / Statements (Figma: Payments only) | `?tab=` | OK (4 tabs at 768) | — |
| 7.8 | 768 payment cards have no ⋯ (the button isn't rendered) | "open case" reachable | Minor: at 768 the case is only reachable through the detail dialog. Check the dialog has «افتح الحالة»; if not, add the ⋯ to `TxCards`. | `payments-tab.jsx:63-80` |

**Root cause of 7.3, 7.5 and 9.3:** the `trigger` given to `ResponsiveMenu` is `<SimpleTooltip><Button/></SimpleTooltip>`. `DropdownMenuTrigger asChild` / `DrawerTrigger asChild` hand the click handler and ref to `SimpleTooltip`, a Radix Tooltip *Root* that renders no DOM node and drops them, so the menu never opens. Cases and Beneficiaries work because they wrap it in a `Trigger({label, ...props})` component that spreads `props` onto the `Button` (`cases/list/case-row-menu.jsx:16-24`). Use the same pattern in all three files, or put the tooltip inside the trigger.

## 8. Beneficiaries (C 2004:2)

| # | Source → element | Expected | Status |
|---|---|---|---|
| 8.1 | Tabs All / Active / Archived (768: Figma All only) | `?tab=` | OK (3 at 768) |
| 8.2 | Every row, archived ones included → profile | `/beneficiaries/[id]` | OK `beneficiaries-list.jsx:91,138` |
| 8.3 | Row ⋯ open · edit · send · archive/restore | menu | OK `beneficiaries/list/row-menu.jsx:45-46` (opens at both sizes) |
| 8.4 | Profile «حالته الحالية» → case | `/cases/CH-0312?tab=payment` | OK `profile/details-tab.jsx:143` |
| 8.5 | Profile Cases tab rows → case | `caseHref` | OK `profile/cases-tab.jsx:67` |
| 8.6 | Document «شوف» · «أضف مستند» | view / dialog | OK (`documents-tab.jsx:43,200`; no dead buttons in the crawl) |
| 8.7 | Edit crumb → profile · edit at 768 · archive → Archived tab | as listed | OK `routes.js:180`, `profile-page.jsx:85` |
| 8.8 | Empty «أضف مستفيد» | `/beneficiaries/new` | OK `routes.js:29` |

## 9. Team & roles, Settings, Notifications, Help, Reports (C 2004:5, 2004:4)

| # | Source → element | Expected | Status | Fix in |
|---|---|---|---|---|
| 9.1 | Notification actions «صوّت» / «راجعها» / «اصرف العربون» / «جدّد» | `/cases/[id]/committee` · `?tab=payment` · `?tab=payment` · `/settings/documents` | OK `lib/domain/notifications.js:64-70`, `notifications/note-row.jsx:59`. Probe: vote → `/cases/CH-0322/committee/`, review → `/cases/CH-0309/?tab=payment`, renew → `/settings/documents/`. «اصرف العربون» was verified in code only: no open release note in the seed. | — |
| 9.2 | Notification rows → their item; «تحتاج إجراء» tab; prefs link | item / `?tab=action` / `/settings/notifications` | OK `note-row.jsx:78`, `routes.js:81-85`, `notifications-page.jsx:80` | — |
| 9.3 | **Team users row ⋯** open · change role · pause / restore / resend / cancel | menu | **DEAD** at 1440 and 768 (all 8 users) | `team/row-menu.jsx:57-61` |
| 9.4 | Every user row (not only Amal) → user detail | `/team/users/[id]` | OK `team/users-tab.jsx:84,122` | — |
| 9.5 | Committee decision rows → case; member rows → user | `/cases/[id]/committee` or `?tab=summary` · `/team/users/[id]` | OK `team/committee-tab.jsx:75,134` | — |
| 9.6 | User detail crumb «الفريق والصلاحيات» | `/team` | OK (probe) | — |
| 9.7 | Settings section nav (1440 links / 768 Select) | `/settings/[section]` | OK `settings/settings-page.jsx:43`, `portal/section-nav.jsx:41-49` | — |
| 9.8 | Policy «اللجنة» link | `/team?tab=committee` | OK `settings/policy-section.jsx:83` | — |
| 9.9 | Settings «إلغاء» | revert the form | OK, disabled until the form is dirty (`settings/shared.jsx:50`; probe: a toggle enables it). Disabled with no tooltip, which is acceptable for Cancel. | — |
| 9.10 | Help topic cards · article rows · «تواصلوا معنا» | filter / dialog | OK `help/help-page.jsx:41,59,166` | — |
| 9.11 | Reports 1447 tab at 768 · custom period · export | `?period=` / dialogs | OK `reports/reports-page.jsx:42-49,102` | — |

## 10. Dead or doubtful buttons (crawl, AR 1440 + 768)

- **DEAD:** 3 row-menu triggers × every row (7.3, 7.5, 9.3): 23 buttons at 1440 and 15 at 768.
- No «هالجزء يجهز قريب» toast from any page action. The `useResolveAction` fallback (`pages/route-top.jsx:39`) and the `ModuleEmpty` fallback (`states.jsx:67`) are unused today, but they would silently turn any new href-less action into a "coming soon" toast. Make that a dev warning in Wave 8.
- Dashboard body: the placeholder text «هالجزء يجهز قريب.» (section 3).
- «مسح الفلاتر» shows and is enabled with no filter set on Cases, Beneficiaries, Payments, Invoices and Team. It does nothing there. Minor: hide or disable it when no filter is active (`nabdi/filter-bar.jsx`).
- No `href="#"` and no empty `onClick` anywhere in `src` (grep).
- Disabled controls: «احفظ المستفيد» until the form is valid, Settings «إلغاء» until dirty, the anonymisation switch locked on (it has its own description), and pager «السابق» on page 1. All are expected.
- False positives in the crawl are not listed: the active tab, switches and radios (state change only), and «صفحة 1».

## 11. 768 reachability

- All 768 list tabs exist (cases 4, offers 3, beneficiaries 3, payments 4, team 3, notifications 3, reports 3, case detail 4, profile 3).
- The Settings Select is present.
- Rail and overlay links are complete.
- Unreachable at 768:
  - header search (1.6);
  - the Invoices and Team ⋯ menus (dead);
  - the ⋯ on Payments cards (not rendered).

## 12. `design-sync.json` frames

Every key maps to an existing route. No entry points to a dead route.

Frames named in the brief §5c / DESIGN_LOG that have **no entry**:

| File | Frames (AR; EN twins in DESIGN_LOG line) |
|---|---|
| A · Shell 0:1 | Expanded 8:54 · Collapsed 8:2202 · Rail tooltip 8:2610 · Tablet 8:2870 · Tablet sidebar open 8:3131 · User menu 8:3623 (EN 11:2014 · 11:2865 · 11:3469 · 11:3934 · 11:4375 · 11:5261; log l.86-87) |
| A · Auth states | Sign in loading 20:8188 · Documents empty 20:8385 · Sign in error 20:8697 · Upload failed 20:8909 (EN 24:11698 · 24:11929 · 24:12248 · 24:12482; l.90, 97). Returned 20:9191 is mapped. |
| A · Auth overlays + toasts | Upload 21:9198 · Saved-for-later alert 21:9351 · Terms 21:9451 · toasts 21:9577…21:9675 (EN 24:12976 · 24:13041 · 24:13065 · 24:13098…24:13184; l.91, 97) |
| A · Dashboard | First run 28:6816 / 768 28:7225 (EN 29:7075 / 29:7717) · Loading 28:7570 (EN 29:8236) (l.224, 231) |
| B · Cases states | Loading 2009:10108 · Empty 2009:10527 · Error 2009:10887 · Publish 1 errors 2009:11219 (EN 2013:21402 · 22046 · 22643 · 23232; l.110, 119) |
| B · Cases overlays + toasts | Extend 2011:7072 · Cancel 2011:7217 · Personal data found 2011:7299 · Add document 2011:7407 · toasts 2011:7565…2012:7515 (EN 2013:23927 · 23986 · 24014 · 24058 · 24120…24238; l.111, 120) |

Total: 35 AR frames (+ their EN twins) to add. Everything else in §5c is mapped: Offers, Payment & execution, Beneficiaries, Payments & bills, Reports, Team/Settings/Notifications/Help + overlays.

Minor:
- Several routes appear twice under generic and seeded keys (`/cases/[id]?tab=summary` and `/cases/CH-0318?tab=summary`, `/cases/new` and `/cases/new?step=1`, `/beneficiaries?tab=all` and `/beneficiaries (all)`, `/payments?tab=payments` and `/payments (payments)`, `/team?tab=users` and `/team (users)`). Keep one style.
- `/team/users/[id]` has `ar768: null`, which is correct: there's no 768 frame.

## 13. Fix list for the builder (priority order)

1. **Dashboard** (section 3, 11 link groups): new `src/components/modules/dashboard/` + `app/[locale]/(app)/page.jsx`. Reuse `caseHref`, `actionHref`, `navCounts`, `heldTotals`. Add the first-run checklist.
2. **Row ⋯ triggers** (7.3, 7.5, 9.3): `payments/list/payments-tab.jsx:52-56`, `payments/list/invoices-tab.jsx:48-52`, `team/row-menu.jsx:57-61` → use a props-forwarding `Trigger` like `case-row-menu.jsx:16-24`.
3. **Header search** (1.4–1.6): record results (cases by id/title, beneficiaries by B-number/name, maybe users) → their pages; Charity copy; a 768 entry point.
4. **User menu «ملفي الشخصي»** → `/team/users/<current user id>` (`portal/user-menu.jsx:25`).
5. **design-sync.json**: add the 35 frames from section 12.
6. Optional: case summary beneficiary → profile (4.8); ⋯ on Payments 768 cards (7.8); hide «مسح الفلاتر» when no filter is set; make the coming-soon fallback warn in dev.

Counts (link items checked in sections 1–9):
- **OK 56** (2.2 counted as OK for the route; its first-run body is under 3.9)
- **MISSING 12** (Dashboard 9, search 2 incl. 768, case → beneficiary 1). The 35 design-sync frames are counted separately.
- **WRONG 2** (profile target, search copy)
- **DEAD 3** (row-menu triggers, affecting 38 buttons)
- **Minor 1** (7.8)
