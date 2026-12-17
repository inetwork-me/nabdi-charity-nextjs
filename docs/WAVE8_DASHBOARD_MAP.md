# WAVE 8 · Dashboard map (Figma file A `mqkEvch7scUonu6o3p8nV1`, page «Dashboard» 4:3)

Read-only map for coding `/` (the Dashboard): the normal dashboard (1440 + 768), the first run after «ادخلوا البوابة» (1440 + 768) and Loading (1440), AR + EN. Made 2026-12-17. Nothing was changed in Figma or in code.
AR copy = live Figma text (read-only plugin dump of every visible TEXT node and instance text, shell summarised). EN copy = the live EN frames. **No overlays and no toasts are drawn on this page** (every Dashboard action goes to another module).

## 0. Sources looked at

- Figma: read-only `use_figma` dumps of page 4:3 (2 sections, 10 frames + 10 captions): full tree + component variants of AR 1440 (28:5616), AR 768 (28:6238), AR First run 1440 / 768 (28:6816 / 28:7225), AR Loading (28:7570); flat text of all 5 EN frames; bound fill / text variables of every tile, bar, chart value and date tile (AR + EN 1440); Progress variant; `get_interaction_context` of the page (**12 reactions**: 10 language switches + 2 loading timeouts).
- Disk: `CODE_CHAT_CHARITY_PORTAL_V1_BUILD.md` §5b, §5c, §5d, §6a, §6b, §6g, §6h, §7; `docs/DESIGN_LOG.md` (Wave 8 Dashboard AR / EN entries, "Dashboard data patch", "Wave 8 choices", flow → roles table); `docs/WAVE1_SEED_MAP.md` §11 + conflicts 11, 18, 19; `docs/WAVE7_REPORTS_MAP.md` (format); `docs/TOURS_PROVIDER_REF.md` (entry points).
- Code: `src/app/[locale]/(app)/page.jsx` (`<ModulePage />` placeholder), `src/components/portal/pages/{module-page.jsx,route-top.jsx,routes.js,states.jsx}`, `src/components/portal/page-top.jsx` (`GreetingRow`, `PageActions`), `src/components/portal/app-shell/{app-shell.jsx,page-crumbs.jsx}` (`HideNavCounts`), `src/lib/domain/{greeting,bills,reports,notifications,cases,offers,counts,beneficiaries,team,settings,payments,money-state,auth,offer-actions,payment-actions,roles}.js`, `src/lib/clock.js`, `src/components/modules/cases/list/list-model.js` (`caseHref`), `src/components/portal/compositions/records/{charts.jsx,charity-permissions.js}`, `src/data/seed/{cases,notifications,charity,providers,offers,money,h}.js`, `messages/{ar,en}/{dashboard,reports,cases,beneficiaries}.json`, `design-sync.json` (`"/"` row present).
- Store figures below come from the real seed + helpers, run in a scratch vitest outside the repo (deleted after): seed (pre-choice) → `chooseOffer('CH-0321','OF-0321-ruya')` (post-choice, which also runs `applyDateConfirmation`) → fresh portal via `enterFreshPortal()`.

## 1. Frame ids (confirmed on page 4:3)

| Screen | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Dashboard (seeded charity, post-choice moment) | 28:5616 (h 1458) | 28:6238 (h 2294) | 29:5405 (h 1430) | 29:6342 (h 2136) |
| First run (just approved, checklist 1 of 4) | 28:6816 (h 1240) | 28:7225 (h 1034) | 29:7075 (h 1240) | 29:7717 (h 982) |
| Loading (1440 only) | 28:7570 | — | 29:8236 | — |

Sections: Dashboard 28:5615 · First run & loading 28:6815. Captions: «Desktop · 1440 — Arabic · RTL · Dashboard», «… › First run (just approved)», «… › Loading».
**10 frames** (5 AR + 5 EN). Ids match brief §5c and the design log. `design-sync.json` maps `/` (4 frames) only → add first run (4) and loading (2) under `/` states.

## 2. Layout + page actions

- **Shell:** sidebar item «الرئيسية» / "Home" active. Normal + Loading 1440 sidebar counts drawn My cases **3** · Pending offers **2** · Notifications **4** (compute: `navCounts`). **First run: no counts** (already `HideNavCounts` when `session.firstRun`). 768 = Rail.
- **Breadcrumb:** «الرئيسية» / "Home" only (5b). No page title block.
- **Greeting row** (the "tabs row" slot, h 66, the only page that keeps it): start side = greeting column (gap 2): title **24 SemiBold foreground** + date line **14 Regular muted**; end side = page actions (gap 8).
  - Title: «مساء الخير، نورة» / "Good evening, Noura" (`dashboard.greeting.evening` ✓; morning before 12:00 ✓ `greetingKey`). First run: «أهلًا نورة، جمعيتكم صارت على نبضي» / "Welcome Noura, your charity is on Nabdi" (`greeting.firstRun` ✓).
  - Date: «الثلاثاء 6 رجب 1448 · 15 ديسمبر 2026» / "Tuesday 6 Rajab 1448 · 15 December 2026" — `dateLine()` returns exactly this in both languages ✓ (Gregorian month name in Arabic, as settled in Wave 1).
  - Actions 1440 (AR left→right = primary rightmost): Outline `user-add` «أضف مستفيد» / "Add a beneficiary" · Primary `add` «انشر حالة» / "Publish a case". `routes.js` already has both (`/beneficiaries/new` ability `editBeneficiaries`, `/cases/new` ability `publishCase`) ✓.
  - 768: round Outline ⋯ (`more`) + round Primary `add` (AR [⋯][+]). `PageActions` already folds the secondary into ⋯ below 1024 ✓.
  - Same row on the first run (same two actions).
- **Body 1440** (content 1120, gap 24): Greeting row → Stats row (4 Stat Cards, gap 16) → Body row 1 = Main 736 «يحتاج قراركم» + Side 360 «المواعيد الجاية» (both **h 499**) → Body row 2 = Main 736 «حالاتكم المفتوحة» + Side 360 «الصرف في 1448» (both **h 531**; spending card has a Spacer 161 so its button sits at the bottom). Main column on the start side (right in AR).
- **Body 768** (656, one column): Greeting → Stats 2 × 2 (row 1 «تستقبل عروض» + «عند اللجنة», row 2 «في التنفيذ» + «محجوز في نبضي», start→end) → Needs your decision → Upcoming appointments → Your open cases → Spending in 1448.
- **First run 1440:** Greeting → one row: Main 736 «ابدؤوا من هنا» + Side 360 «كيف تشتغل نبضي معكم» (both **h 427**, side card Spacer 47 + button at the bottom). **768:** Start here → How Nabdi works. No stats, no other cards.
- **Loading 1440:** breadcrumb only — **no greeting row, no page actions** (route-top already supports `noActions`; the greeting must be hidden too) → 4 × Skeleton Card (268 × 194) → Body row: two cards 360 + 736, each 5 rows of Skeleton Avatar 40 (2 lines) + Skeleton Line. AFTER_DELAY → Dashboard (log: 2 s). `states.jsx` `dashboard` skeleton = Kpis + 2 × (2 blocks) → close, but drawn is one row (360 + 736) of avatar rows.
- **Card anatomy** (shared): card padding 24, title Heading 18 SemiBold, optional description Body 14 muted (gap 2). List rows separated by DS Separator.
  - Stat Card (`Trend=Neutral`): icon tile 36 `primary-soft` + icon `primary` + label; value; caption 12 muted in `Delta`.
  - Todo row (h 104, gap 12): icon tile 40 (`primary-soft`/`primary` or `warning-soft`/`warning-soft-foreground`) · text column (title 16 Medium · body 14 muted · meta 12 muted) · action Outline **sm** at the end.
  - Appointment row (h 80): **Date tile 52 × 56 `primary-soft`** (day 18 SemiBold `primary`, month 12 `primary`) · title 16 Medium · meta 12 muted. No action button.
  - Case row (h 74): icon tile 40 `primary-soft` + `health` · title 16 Medium «‏CH-xxxx · title» (AR starts with RLM) · meta 12 muted · Badge Soft at the end.
  - Checklist row (h 82): icon tile 40 · title + meta · Badge or Button sm at the end.

## 3. Screens (copy AR / EN word for word; values as drawn)

Conventions: Latin digits; amounts LTR (`<bdi>`); whole riyals «65,810 ر.س» / "SAR 65,810". Chart values = thousands with 1 decimal.

### 3.1 Dashboard (28:5616 / 768 28:6238 · EN 29:5405 / 29:6342)

**Stats** (logical order start→end)
| # | Icon | Label AR / EN | Value | Caption AR / EN |
|---|---|---|---|---|
| 1 | receipt-2 | تستقبل عروض / Receiving offers | 1 | ‏CH-0318 · تنفتح 10 رجب / CH-0318 · opens 10 Rajab |
| 2 | security-user | عند اللجنة / With committee | 1 | ‏CH-0322 · يقفل التصويت 8 رجب / CH-0322 · voting closes 8 Rajab |
| 3 | health | في التنفيذ / In treatment | 2 | أقرب موعد 12 رجب / Next appointment 12 Rajab |
| 4 | wallet-money | محجوز في نبضي / Held in Nabdi | 65,810 ر.س / SAR 65,810 | لـ 3 حالات / For 3 cases |

(EN label "With committee"; layer name "With the committee". Stat 1 was patched in place from «عروض بانتظارك 2».)

**Card «يحتاج قراركم» / "Needs your decision"** — head: title + Badge **Warning Soft «4»** (no description).

| # | Tile (icon · fill) | Title AR / EN | Body AR / EN | Meta AR / EN | Action (Outline sm) |
|---|---|---|---|---|---|
| 1 | security-user · primary-soft | اللجنة تنتظر صوتك على CH-0322 / The committee needs your vote on CH-0322 | فهد وسارة صوّتوا. التصويت يقفل 8 رجب. / Fahad and Sarah voted. Voting closes on 8 Rajab. | باقي يومين / 2 days left | صوّت / Vote |
| 2 | receipt-2 · **warning-soft** | فاتورة CH-0309 النهائية تنتظر اعتمادكم / CH-0309’s final invoice needs your approval | 65,150 ر.س ومنها 2,750 إضافات. / SAR 65,150 including SAR 2,750 extras. | وصلت اليوم 8:30 الصبح / Arrived today 8:30 AM | راجع / Review |
| 3 | calendar-2 · primary-soft | مركز الرؤية أكّد موعد CH-0321 / Al-Ruya confirmed the CH-0321 date | اصرفوا العربون 2,670 ر.س قبل 9 رجب. / Release the SAR 2,670 deposit before 9 Rajab. | الموعد 12 رجب 8:00 الصبح / Appointment 12 Rajab, 8:00 AM | اصرف العربون / Release deposit |
| 4 | document-text · **warning-soft** | خطاب التفويض ينتهي 30 رجب / Authorisation letter expires on 30 Rajab | جدّدوه عشان ما يوقف نشر الحالات. / Renew it so publishing doesn’t stop. | باقي 24 يوم / 24 days left | جدّد / Renew |

Note: these bodies are **not** the notification copy (N-0107 «صوّت فهد وسارة، والتصويت يقفل 8 رجب.», N-0106 «65,150 ر.س شامل إضافات 2,750.», generated «عيون الرؤية أكّد موعد CH-0321» / «12 رجب 8:00 الصبح. اصرفوا العربون 2,670 قبل 9 رجب.», N-0099 «جدّدوه من بيانات الجمعية.») → new `dashboard.todo.*` messages with params.

**Card «المواعيد الجاية» / "Upcoming appointments"** — desc «نرسل للمستفيد التذكير والرمز قبل الموعد بيوم.» / "We send the beneficiary a reminder and code a day before."
| Date tile AR / EN | Title AR / EN | Meta AR / EN |
|---|---|---|
| 12 · رجب / 12 · Raj | ‏CH-0321 · عملية الماء الأبيض / CH-0321 · Cataract surgery | مركز الرؤية للعيون · 8:00 الصبح · الاثنين 21 ديسمبر / Al-Ruya Eye Centre · 8:00 AM · Mon 21 December |
| 13 · رجب / 13 · Raj | ‏CH-0312 · زراعة أسنان (4 غرسات) / CH-0312 · Dental implants (4 implants) | مركز ابتسامة نجد · 10:30 الصبح · الثلاثاء 22 ديسمبر / Najd Smile Dental Centre · 10:30 AM · Tue 22 December |

(AR weekday long «الاثنين», EN short "Mon"; Gregorian month in full both.)

**Card «حالاتكم المفتوحة» / "Your open cases"** — head: title + Outline sm «كل الحالات» / "All cases".
| Case title AR / EN | Meta AR / EN | Badge (Soft) AR / EN |
|---|---|---|
| ‏CH-0318 · استبدال مفصل الركبة الكامل / CH-0318 · Total knee replacement | العروض مغلقة لين 10 رجب · 4 عروض وصلت / Offers sealed until 10 Rajab · 4 offers in | Info «تستقبل عروض» / "Receiving offers" |
| ‏CH-0324 · تنظير القولون التشخيصي / CH-0324 · Diagnostic colonoscopy | مسودة · آخر تعديل 5 رجب / Draft · last edited 5 Rajab | Secondary «مسودة» / "Draft" |
| ‏CH-0322 · قسطرة القلب التشخيصية / CH-0322 · Diagnostic cardiac catheterisation | صوّت 2 من 4 · يقفل 8 رجب / 2 of 4 voted · closes 8 Rajab | Warning «عند اللجنة» / "With committee" |
| ‏CH-0321 · عملية الماء الأبيض / CH-0321 · Cataract surgery | مركز الرؤية للعيون · الموعد 12 رجب / Al-Ruya Eye Centre · appointment 12 Rajab | Warning «العربون ينتظر الصرف» / "Deposit to release" |
| ‏CH-0312 · زراعة أسنان (4 غرسات) / CH-0312 · Dental implants (4 implants) | مركز ابتسامة نجد · الموعد 13 رجب / Najd Smile Dental Centre · appointment 13 Rajab | Success «محجوز» / "Booked" |
| ‏CH-0309 · تثبيت فقرات قطنية / CH-0309 · Lumbar spinal fusion | مستشفى رواء التخصصي · الفاتورة وصلت / Rawa Specialist Hospital · invoice in | Warning «الفاتورة النهائية» / "Final invoice" |

All six tiles `health` on `primary-soft` (no per-specialty icon).

**Card «الصرف في 1448» / "Spending in 1448"** — desc «412,650 ر.س على 23 حالة · بالألف ريال» / "SAR 412,650 on 23 cases · in thousands". Mini vertical bars (frame bars, not the DS Chart Card): plot h 140, 4 grid lines (`border`), bars **16 wide** radius top, column gap 4; value above each bar (Caption 12); scale = 120 px per 80 k (72.4 → 109 px ✓ every bar). Axis 1440 h 40 (labels wrap in 41-px columns), 768 h 20. Order chronological, AR reversed (Muharram rightmost).

| Month | Axis AR / EN | Value | Bar | Value text |
|---|---|---|---|---|
| 1 | محرم / Muh | 48.2 | chart-1 | foreground |
| 2 | صفر / Saf | 61.9 | chart-1 | foreground |
| 3 | ربيع 1 / Rab I | 55.3 | chart-1 | foreground |
| 4 | ربيع 2 / Rab II | 72.4 | chart-1 | foreground |
| 5 | جمادى 1 / Jum I | 64.1 | chart-1 | foreground |
| 6 | جمادى 2 / Jum II | 68.4 | chart-1 | foreground |
| 7 | رجب / Raj | 42.4 | **chart-2** (so far) | **muted-foreground** |

No foot text (unlike Reports). Bottom: Outline default `graph` «افتح التقارير» / "Open reports" (pinned to the bottom by a Spacer at 1440; 768 Spacer 1). Axis labels = `reports.months.short.*` ✓ (already in `messages/*/reports.json`).

### 3.2 First run (28:6816 / 768 28:7225 · EN 29:7075 / 29:7717)

Greeting «أهلًا نورة، جمعيتكم صارت على نبضي» / "Welcome Noura, your charity is on Nabdi" + same date line + same 2 actions (768: ⋯ + round primary).

**Card «ابدؤوا من هنا» / "Start here"** — head: title + Badge **Primary Soft «1 من 4»** / "1 of 4"; under the head a DS **Progress `Value=25`** (indicator `primary`, h 8, full card width); then 4 rows:

| # | Tile (icon · fill) | Title AR / EN | Meta AR / EN | End |
|---|---|---|---|---|
| 1 | tick-circle · **success-soft** | اعتمدنا جمعيتكم / Your charity is approved | اليوم · 6 رجب 1448 / Today · 6 Rajab 1448 | Badge **Success Soft «جاهز»** / "Done" |
| 2 | user-add · primary-soft | ادعوا فريقكم / Invite your team | مسؤولي الحالات والمالية وأعضاء اللجنة. / Case managers, finance and committee members. | Outline sm «ادعُ مستخدم» / "Invite a user" |
| 3 | profile-2-user · primary-soft | أضيفوا أول مستفيد / Add your first beneficiary | بياناته تبقى عندكم وما تطلع للمزودين. / Their details stay with you, never shared with providers. | Outline sm «أضف مستفيد» / "Add a beneficiary" |
| 4 | add · primary-soft | انشروا أول حالة / Publish your first case | التقرير الطبي بدون اسم، والمزودون يرسلون عروض مغلقة. / A medical report without the name; providers send sealed offers. | **Primary (Default) sm** «انشر حالة» / "Publish a case" |

**Card «كيف تشتغل نبضي معكم» / "How Nabdi works for you"** (no desc; 3 rows, no end element) + Outline default `book` «اقرأ الدليل» / "Read the guide" at the bottom:
| Icon | Title AR / EN | Body AR / EN |
|---|---|---|
| task | تنشرون الحالة / You publish the case | بتقرير طبي بدون اسم المستفيد. / With a medical report, without the beneficiary’s name. |
| receipt-2 | تجيكم عروض مغلقة / Sealed offers arrive | تنفتح كلها مع بعض بعد الموعد. / They all open together after the deadline. |
| wallet-money | تختارون وتدفعون عبر الحجز / You choose and pay through the hold | نبضي ما تصرف شي بدون موافقتكم. / Nabdi pays nothing without your approval. |

Only `dashboard.title`, `greeting.*`, `actions.*` exist in `messages/*/dashboard.json`; everything above is new copy.

## 4. States

- **Loading** (28:7570 / EN 29:8236, 1440 only): §2. 768 Loading not drawn → same skeleton stacked (stats 2 × 2, cards full width). The page reads only the local store, so Loading is just the pre-hydration frame (`!hydrated`).
- **First run** = the "empty" state of the Dashboard (a new charity, `session.dataset === 'fresh'`), §3.2. There is no other Empty.
- **Empty cards inside a running dashboard** (not drawn): e.g. no upcoming appointments, nothing needs a decision, no open cases, no spend yet. Proposal (UNSURE copy, write in the same tone): keep the card (equal heights) with one muted Body sm line, e.g. «ما فيه مواعيد جاية.» / «ما فيه شي ينتظر قراركم.» / «ما عندكم حالات مفتوحة.»; for spending with 0 → the bars at 0 + the desc «0 ر.س على 0 حالة» (or a DS Empty, icon `graph`). Report the copy to the design chat.
- **Error:** not drawn → shared Error + «جرّبوا مرة ثانية» (brief §6i); in practice the store can't fail.
- **Checklist done (4 of 4)**: not drawn → proposal §8.

## 5. Overlays

None drawn on page 4:3. Every action navigates (§9). The only "dialog-like" effect is the Invite dialog on Team, reached from checklist step 2 (needs a deep link, §10).

## 6. Toasts

None drawn on page 4:3. Toasts come from the target modules (vote, approve, release, renew, invite…).

## 7. Data drawn vs store (demo now Tue 6 Rajab 1448 / 15 Dec 2026 16:30 → evening greeting ✓)

### 7.1 Every drawn number → formula → store pre-choice → post-choice (after `chooseOffer('CH-0321','OF-0321-ruya')`)

| Element | Formula (pure, from the store) | Pre-choice (seed) | Post-choice | Drawn |
|---|---|---|---|---|
| Greeting | `greeting(user, locale, t, { firstRun })` | «مساء الخير، نورة» ✓ | same | ✓ |
| Sidebar counts | `navCounts(state)` | 3 · 2 · 3 | **2 · 1 · 4** | 3 · 2 · 4 (mixed moments, known, brief §6a) |
| Stat «تستقبل عروض» | cases `status === 'receiving'` → count; caption = the one with the earliest `deadline` («تنفتح {deadline}») | 1 · CH-0318 · 10 Rajab (`2026-12-19`) ✓ | same ✓ | 1 · CH-0318 · 10 رجب |
| Stat «عند اللجنة» | cases `status === 'committee'` → count; caption = earliest `committeeView(c).closesAt` («يقفل التصويت {day}») | 1 · CH-0322 · closes `2026-12-17T09:52` = 8 Rajab ✓ | same ✓ | 1 · 8 رجب |
| Stat «في التنفيذ» | **UNSURE** — option A: `casesInTab(cases,'in-progress')` (= `caseStats().inProgress`, the Cases page figure); caption = earliest future `appointment` among them | A: **2** (CH-0309, CH-0312) · next **13 Rajab** | A: **3** (CH-0321, CH-0309, CH-0312) · next **12 Rajab** | **2** · 12 رجب |
| | option B: only `booked` + `invoice` + `dispute` (deposit already released); caption from all in-progress | B: 2 · 13 Rajab | B: 2 · 12 Rajab ✓ (matches drawn) | |
| Stat «محجوز في نبضي» | `holdTotals(state)` → `held` + `cases` (same as `payStats().held`) | 56,910 · 2 cases | **65,810 · 3** ✓ | 65,810 · لـ 3 حالات |
| «يحتاج قراركم» list + badge | open action items, same rules as `notifications.isOpen` (vote: committee case still open + current user is a member who hasn't voted; review: `status === 'invoice'`; release: `awaitingDeposit` + `dateConfirmedAt`; renew: a charity document expiring within 60 days and not under review). `notesForTab(state,'action')` returns exactly these today | **3** (vote CH-0322, review CH-0309, renew authLetter) | **4** (+ release CH-0321) ✓ | 4 |
| Vote body | names of members who voted (≠ me) joined with «و» + «صوّتوا» · `closesAt` day | `committeeView`: **3 of 4 voted** (Fahad, Sarah, Abdulrahman) → «فهد وسارة وعبدالرحمن صوّتوا.» | same | «فهد وسارة صوّتوا» (Conflict 11) |
| Vote meta «باقي يومين» | calendar days today → `closesAt` (17 Dec − 15 Dec = 2) | 2 ✓ | 2 ✓ | يومين |
| Invoice body | invoice `amount` + Σ invoice lines with `extra` (1,800 + 950) | 65,150 · 2,750 ✓ | same ✓ | ✓ |
| Invoice meta «وصلت اليوم 8:30 الصبح» | arrival time: the N-0106 notification `at` (6 Rajab 08:30); the invoice itself says `issuedOn` **2 Rajab** (no time) | via notification ✓ | ✓ | UNSURE source (§11) |
| Release title | provider name + «أكّد موعد {id}» | — (not an item) | seed short «عيون الرؤية» / name «مستشفى عيون الرؤية التخصصي» | «مركز الرؤية» (Conflict 18) |
| Release body / meta | `caseSplit(c).deposit` · `c.depositDueBy` · `c.appointment` | — | 2,670 · `2026-12-18` = 9 Rajab · `2026-12-21T08:00` = 12 Rajab 8:00 ✓ | ✓ |
| Renew | `documentsView(state)` authLetter `expires` 30 Rajab (`2027-01-08`), days 24, status `expiring` | 24 ✓ | 24 ✓ | باقي 24 يوم |
| Appointments | cases with `appointment` ≥ today (in-progress), ascending | **1** (CH-0312 13 Rajab / Tue 22 Dec 10:30) | **2** CH-0321 12 Rajab / Mon 21 Dec 08:00 · CH-0312 ✓ | 2 |
| Open cases | cases not in {completed, cancelled, noOffers, republished}, ordered by stage (receiving → draft → deciding/committee → awaitingDeposit → booked → invoice → dispute) | 6: CH-0318, CH-0324, CH-0322, **CH-0321 (deciding, badge not drawn)**, CH-0312, CH-0309 | 6 as drawn ✓ (order ✓ with that rule) | 6 |
| CH-0318 meta | `deadline` + `sealedOffers().length` | 10 Rajab · 4 ✓ | ✓ | ✓ |
| CH-0324 meta | `updatedOn` | 5 Rajab ✓ | ✓ | ✓ |
| CH-0322 meta | `committeeView` voted / size · closes | **3 من 4** | 3 من 4 | 2 من 4 (Conflict 11) |
| CH-0321 / CH-0312 meta | provider name · `appointment` day | — / 13 Rajab | 12 / 13 Rajab ✓ | ✓ |
| CH-0309 meta | provider name · «الفاتورة وصلت» (status invoice) | ✓ | ✓ | ✓ |
| Spending desc | `spentInYear(state)` (= `reportFor(state, yearRange(1448)).stats.spent/cases`) | 412,650 · 23 ✓ | same ✓ | ✓ |
| Spending bars | `reportFor(state, yearRange(1448)).months[].spent` ÷ 1000 (1 dp); `current` month → chart-2 + muted value | 48.2 · 61.9 · 55.3 · 72.4 · 64.1 · 68.35 → 68.4 · 42.4 (Rajab `partial/current`) ✓ | same ✓ | ✓ |
| Spending year | current Hijri year from `DEMO_TODAY` (`toHijri`) | 1448 | 1448 | «الصرف في 1448» |

Choosing Al-Ruya also adds 2 notifications (chosen, read; dateConfirmed, unread) → unread 3 → 4.

### 7.2 Further demo steps (what moves)

| Step | Dashboard change |
|---|---|
| Noura votes on CH-0322 | vote item leaves (4 → 3); CH-0322 meta «4 من 4»; majority → case status changes per Wave 4 (leaves «عند اللجنة» when decided) |
| Approve CH-0309 invoice | review item leaves; CH-0309 leaves open cases (completed); held −43,680 (final) → 22,130 for 2; spend +46,430 (final 43,680 + extrasRelease 2,750) → 459,080 on **23** cases (CH-0309 already had its deposit payout in 1448); Rajab bar 88.8 (`VerticalBars` max → 100) |
| Release CH-0321 deposit | release item leaves; CH-0321 badge → «محجوز»; held −2,670 → 63,140; spend +2,670 → 415,320 on 24; Rajab 45.1 |
| Renew authorisation letter (Settings) | renew item leaves (`review` set) |

### 7.3 First run (fresh dataset, `enterFreshPortal()`)

Store after «ادخلوا البوابة»: `session.firstRun = true`, `dataset = 'fresh'`, charity `status 'approved'`, `accreditedOn = 2026-12-15` (today), users 1 (Noura, admin, committee off), beneficiaries / cases / offers / transactions / invoices / notifications = 0; navCounts 0 · 0 · 0.

| Checklist item | Done when (pure helper, proposal `firstRunChecklist(state)`) | Fresh | Target |
|---|---|---|---|
| 1 اعتمدنا جمعيتكم | `charity.status === 'approved'` → always done; meta «اليوم · {accreditedOn Hijri}» («اليوم ·» only when `accreditedOn === today`, else the date) | ✓ done | — (no action) |
| 2 ادعوا فريقكم | `users.length > 1` (any other user, invited or active) | ✗ | `/team` + open Invite dialog |
| 3 أضيفوا أول مستفيد | `beneficiaries.length > 0` | ✗ | `/beneficiaries/new` |
| 4 انشروا أول حالة | any case with `status !== 'draft'` (`publishedAt` set) — a draft does not count | ✗ | `/cases/new` |

Badge «{done} من 4» / "{done} of 4"; Progress value = done / 4 × 100 (25 ✓). Seeded charity (sign in) has users 8, 46 beneficiaries, published cases → 4 of 4 (never shows first run; `signIn()` sets `firstRun = false` ✓).

### 7.4 What is new vs existing helpers

Existing and correct as-is: `greeting`/`dateLine`, `navCounts`, `holdTotals`, `spentInYear`, `reportFor` + `yearRange` (months), `committeeView`, `sealedOffers`, `caseSplit`, `documentsView`, `notesForTab('action')`/`isOpen`/`actionState`, `caseHref`. New pure helper proposed: `src/lib/domain/dashboard.js` → `dashboardView(state, user)` = `{ stats, todos, appointments, openCases, spend }` + `firstRunChecklist(state)`, each row carrying its `href`. Do **not** reuse `actionItems()` for «يحتاج قراركم»: it includes the CH-0309 **extras transfer** (2,750 awaiting transfer) and no vote / renew; the drawn list is the notification "action" set.

## 8. Rules + roles

- Greeting by demo hour (`greetingKey`); first name from `user.name`.
- **Gold never** (rule 7): bars chart-1 / chart-2; tiles primary-soft / warning-soft / success-soft only.
- **Equal heights:** row 1 = 499, row 2 = 531, first run = 427; side cards pin their button to the bottom (rule 8).
- **Privacy:** no beneficiary names anywhere on the Dashboard (case ids + procedure only) ✓ — keep it so.
- **Todo order** (drawn): vote → invoice review → deposit release → document renew. Proposal: fixed kind order, then by due date inside a kind.
- **First run lasts** while `dataset === 'fresh'` and the checklist is under 4 of 4 (proposal). At 4 of 4 → the normal dashboard (and `firstRun = false`, counts shown). A completed row = row 1's look (success tile + `tick-circle` + Badge «جاهز»), meta = when it was done (UNSURE, not drawn). The drawn Primary on step 4 stays the Primary (the main goal); steps 2–3 Outline.
- Roles (flow → roles; `charity-permissions.js`):

| Element | Ability | Admin | Case mgr | Finance | Viewer | Committee add-on |
|---|---|---|---|---|---|---|
| «انشر حالة» (page + step 4) | `publishCase` | ✓ | ✓ | ✗ disabled + tooltip | ✗ | — |
| «أضف مستفيد» (page + step 3) | `editBeneficiaries` | ✓ | ✓ | ✗ | ✗ | — |
| «ادعُ مستخدم» (step 2) | `manageTeam` | ✓ | ✗ | ✗ | ✗ | — |
| «صوّت» | `vote` + member of the case's committee (`actionState.allowed`) | Noura ✓ | — | — | — | ✓ |
| «راجع» | `approveInvoices` | ✓ | ✗ | ✓ | ✗ | — |
| «اصرف العربون» | `releasePayments` | ✓ | ✗ | ✓ | ✗ | — |
| «جدّد» | `editCharity` | ✓ | ✗ | ✗ | ✗ | — |
| Held stat → Payments | `seePayments` | ✓ | ✗ | ✓ | ✓ | — |
| Spending card / «افتح التقارير» | `reports` | ✓ | ✗ | ✓ | ✓ | — |

  Proposal for «يحتاج قراركم»: list only items the user can act on (`actionState(...).allowed`) — the title is "your decision"; badge = that count. Alternative (as Notifications): show all with disabled buttons + tooltip. UNSURE → ask. Stats / rows the role can't open: keep visible, not linked (Held for case manager; Spending card button disabled with the role tooltip, as other role-only actions).
- Tours (brief §6h, built by the tours builder this wave): entry points on this page:
  - First-run checklist rows 2 / 3 / 4 → start the do-it tours **flow 20 `manageTeam`**, **flow 3 `addBeneficiary`**, **flow 4 `publishCase`** (the button both navigates and starts the tour; anchors on the target pages already exist: `greeting-secondary` / `greeting-primary` on this page, team / beneficiaries / publish anchors on theirs).
  - «اقرأ الدليل» → `/help` (Help › guided tours card) or the quick tour `firstDay` (UNSURE; proposal `/help`).
  - Steps need `data-tour` anchors on this page: `greeting-secondary`, `greeting-primary`, `greeting-more` (exist via `PageActions tour="greeting"`), plus new `dash-stat-<key>`, `dash-todo-<kind>`, `dash-open-cases`, `dash-spend`, `dash-checklist-<step>`.

## 9. Flow (prototype links) + every link code must wire

Figma: **12 reactions** only — Language Switch on all 10 frames (AR ⇄ EN twins), Loading AFTER_DELAY → Dashboard (AR 28:7570 → 28:5616, EN 29:8236 → 29:5405). **Everything else is not wired** (other pages / files) → code, per brief §5d:

| Element | Target (exact) |
|---|---|
| Stat «تستقبل عروض» | `/offers?tab=waiting` (its «تنفتح قريب» group lists CH-0318) — alt. `/cases/CH-0318` when exactly one (UNSURE) |
| Stat «عند اللجنة» | `/offers?tab=committee` |
| Stat «في التنفيذ» | `/cases?tab=in-progress` |
| Stat «محجوز في نبضي» | `/payments?tab=held` |
| Todo «صوّت» (and row) | `/cases/CH-0322/committee` (`actionHref` vote) |
| Todo «راجع» | `/cases/CH-0309?tab=payment` (invoice approval lives there; alt. `/payments/invoices/INV-RW-1448-0912`) |
| Todo «اصرف العربون» | `/cases/CH-0321?tab=payment` |
| Todo «جدّد» | `/settings/documents` (ideally opening the Renew doc dialog — needs a param, §10) |
| Appointment CH-0321 / CH-0312 | `/cases/CH-0321?tab=payment` · `/cases/CH-0312?tab=payment` |
| Open case rows | `caseHref(c)`: CH-0318 → `/cases/CH-0318` (Summary) · CH-0324 → `/cases/new?id=CH-0324` (draft wizard) · CH-0322 → `/cases/CH-0322?tab=offers` · CH-0321 / CH-0312 / CH-0309 → `?tab=payment` (pre-choice CH-0321 deciding → `?tab=offers`) |
| «كل الحالات» | `/cases` (Active) |
| Spending mini chart (whole card) + «افتح التقارير» | `/reports?period=1448` (= `/reports`, the default tab) |
| Page «أضف مستفيد» / «انشر حالة» | `/beneficiaries/new` · `/cases/new` (routes.js ✓) |
| Checklist «ادعُ مستخدم» | `/team` + Invite dialog open (+ tour 20) |
| Checklist «أضف مستفيد» | `/beneficiaries/new` (+ tour 3) |
| Checklist «انشر حالة» | `/cases/new` (+ tour 4) |
| «اقرأ الدليل» | `/help` |
| Auth Approved «ادخلوا البوابة» | `enterFreshPortal()` → `/` first run (Wave 2 code ✓) |
| Sign in | `/` normal dashboard (seed) ✓ |
| Loading | after hydration → the dashboard |
| 768 frames | same targets; ⋯ menu = «أضف مستفيد» |

## 10. Gaps vs DS / code

1. `/` is still `<ModulePage />` (placeholder body) → new `src/components/modules/dashboard/` + `src/lib/domain/dashboard.js` (pure `dashboardView`, `firstRunChecklist`) + unit tests pre/post choice and fresh.
2. **GreetingRow type:** code uses `type-title` (18) + `type-caption` (12), `min-h-13`; Figma Charity greeting = **24 SemiBold** + **14 Regular**, row h 66 (the comment cites Provider frames). Use `type-h3` (1.5rem · 600) for the title and `type-body` (14) muted for the date (check `type-body` = 14 in globals.css) as a Dashboard prop on `GreetingRow`.
3. **Loading:** route-top keeps the greeting on Loading; Figma drops greeting + actions. `skeleton: 'dashboard'` = Kpis + 2 × 2 blocks ≠ drawn (4 cards + 1 row 360/736 of avatar rows).
4. **Mini bar chart:** `VerticalBars` is fixed h 218, bar 32, axis h 28, Recharts → the card needs `barSize={16}`, a compact height (~140 plot + axis), value labels on the bars and chart-2/muted for the current month (supported). Equal height with the open-cases card (531) via spacer.
5. **Date tile** (52 × 56 primary-soft, day + month) — no DS component or portal composition for it (grep found none) → list it for the design chat or compose it from tokens inside a DS card row (rule 1: report first).
6. **Todo / case / checklist rows:** icon tile 40 + 3-line text + end slot — reuse the Notifications row composition (Wave 7) if it matches; tones `primary-soft`, `warning-soft`, `success-soft`.
7. **Badge map** for open cases is Dashboard-specific (not `caseBadge`): receiving Info «تستقبل عروض»; draft Secondary «مسودة»; committee **Warning** «عند اللجنة» (Cases uses Primary); awaitingDeposit **Warning** «العربون ينتظر الصرف» (Cases: Info «بانتظار تأكيد الموعد»); booked **Success** «محجوز» (Cases: Info «محجوز · دُفع العربون»); invoice Warning «الفاتورة النهائية» (= `beneficiaries.caseState.invoice`). Not drawn: deciding (proposal Warning «عروض تنتظركم» + meta «{n} عروض وصلت · انفتحت {day}»), dispute (Destructive «فيه اعتراض»), awaitingDeposit without a date (Info «ينتظر تأكيد الموعد»).
8. **Deep links missing:** Team has no `?invite=1` (Invite dialog opens only from the page action) and Settings has no param to open Renew doc → add `?dialog=invite` / `?renew=authLetter` (team / settings owners), or the checklist only navigates.
9. **Messages:** `dashboard.json` lacks stats, todo kinds (with plural / name-list params), appointments, open-case metas + badges, spending, first-run checklist, how-it-works, empty lines (§4). Arabic plurals: «لـ 3 حالات», «باقي يومين» (dual), «باقي 24 يوم», «4 عروض».
10. **Tours:** no charity tours engine yet (`src/components/portal/tours` absent here) — the tours builder adds it; this page only needs anchors + `useTourStart(key)` on the checklist buttons.
11. Below 768 not designed: stats 1 column, cards stacked (DS rules only).
12. `design-sync.json`: add first run (28:6816 / 28:7225 / 29:7075 / 29:7717) and loading (28:7570 / 29:8236).

## 11. Oddities / AR–EN differences / UNSURE

- **«في التنفيذ 2» + «أقرب موعد 12 رجب»** can't both come from one set: the in-progress tab post-choice is 3 (incl. CH-0321) and its earliest appointment is 12 Rajab; without CH-0321 it's 2 but the earliest is 13 Rajab. Options A (3, ties to Cases «في التنفيذ») or B (2 = deposit released; caption from all). Recommendation A + report to the design chat.
- **Conflict 11:** vote todo «فهد وسارة صوّتوا» and CH-0322 «صوّت 2 من 4» vs seed 3 votes (Fahad, Sarah, Abdulrahman) → computed «فهد وسارة وعبدالرحمن صوّتوا» / «صوّت 3 من 4». Same open point as Notifications / Team.
- **Conflict 18:** Al-Ruya «مركز الرؤية للعيون» / "Al-Ruya Eye Centre" (appointment + open case) and «مركز الرؤية» (todo title) vs seed name «مستشفى عيون الرؤية التخصصي» / short «عيون الرؤية». Najd AR = seed `short` «مركز ابتسامة نجد», EN = seed `name` "Najd Smile Dental Centre"; Rawa = seed `name`. No single seed field reproduces all rows → proposal: `name` everywhere (EN matches for Najd/Rawa), accept the Al-Ruya / Najd-AR difference until the name is settled.
- **Conflict 19 / titles:** Dashboard CH-0322 «قسطرة القلب التشخيصية» vs seed «قسطرة قلبية تشخيصية» (EN same); CH-0321 «عملية الماء الأبيض» / "Cataract surgery" vs seed «عملية الماء الأبيض (العين اليمنى)» / "Cataract surgery (right eye)". Proposal: seed `title` (one name per case across pages) — or a seed `shortTitle` for CH-0321 if the design chat wants the short form.
- **Invoice arrival:** «وصلت اليوم 8:30 الصبح» = N-0106 time (6 Rajab), but INV-RW-1448-0912 `issuedOn` and `dates.invoice` = **2 Rajab**. One of them is off; computing from the invoice gives «وصلت 2 رجب».
- **Todo copy ≠ notification copy** for the same events (see §3.1); EN bodies mostly equal except the release text.
- **EN stat label** "With committee" vs AR «عند اللجنة» and layer "With the committee"; EN 1440 h 1430 vs AR 1458 (text wrap only).
- AR appointment meta uses the long weekday «الاثنين», EN the short "Mon"; AR deposit meta «الموعد 12 رجب 8:00 الصبح» vs EN "Appointment 12 Rajab, 8:00 AM" (comma only in EN).
- The first-run sidebar still shows «جمعية وصل الصحية» (the registration sample) — fine, it comes from the registration details.
- **Fresh charity inherits the seed documents:** `enterFreshPortal` clones the seed charity documents, so a just-approved charity has the authorisation letter "expiring in 24 days" → as soon as it leaves the first run the renew todo shows (and Settings › Documents warns). Probably wrong for a charity that uploaded its documents today → reset `expires` in the fresh dataset (Wave 2 owner).
- Checklist step 4 is a Primary while steps 2–3 (still undone) are Outline — the "next step" isn't highlighted; kept as drawn.
- «اقرأ الدليل» has no drawn target (Help page vs a tour).
- Spending card on the Dashboard has no foot and no "so far" text, but the Rajab bar is the lighter chart-2 (same rule as Reports).
- Pre-choice (seed before the demo) shows: 1 · 1 · 2 (next 13 Rajab) · 56,910 / 2; 3 todos; 1 appointment; CH-0321 as «عروض تنتظركم» — none drawn; Playwright compares after the scripted choose step only (brief §6a).
