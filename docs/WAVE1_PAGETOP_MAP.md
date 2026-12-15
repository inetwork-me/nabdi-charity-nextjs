# Wave 1 · Page-top map (breadcrumb · tabs · page actions · states)

Read-only map of the Figma frames, made on 2026-12-15. Nothing was changed in Figma.

**Sources**
- Every frame listed below was checked with `get_screenshot` (AR 1440, AR 768 and EN 1440, plus EN 768 where a twin exists).
- Arabic strings come from two places:
  - the Figma text, via `get_design_context` (empty and error states, sample tabs, buttons, header);
  - the builder kits in `D:\INetwork\Nabdi\Charity Portal\scripts\*-kit.js`. These hold the exact `[AR, EN]` pairs that were written into the frames.
- EN strings were read from the EN frames. Where an EN frame differs from the kit, **the frame wins**. Those cases are listed in "Conflicts / oddities" at the end.

**Files:** A = `mqkEvch7scUonu6o3p8nV1` · B = `umwUYjxSMQg7m6QYwufJoZ` · C = `ILMw6edxq16ccii1aKF5tt`.

---

## 0. Shared rules (from `portal-lib.pageTop` + `mod-top`, confirmed on the frames)

### Breadcrumb
- The breadcrumb is the DS Breadcrumb inside the Portal Header, on the logical start side:
  - AR: on the right, reading right→left;
  - EN: on the left.
- Every crumb except the last is a link (Body sm, muted).
- The last crumb is the page (Label sm, foreground, `aria-current`).
- The separator is the `arrow-left-2` chevron. It flips in LTR.
- The first crumb is always «الرئيسية» / "Home".

### Tabs row (`Tabs row`)
- Tabs are DS **Tabs, Style=Segmented**. They sit on the start side: AR right, EN left.
- Tab 1 is on the start side: AR rightmost, EN leftmost.
- Exactly one tab is `Active`: white pill with the label in primary.
- No count badges are drawn on any tab, anywhere.

### Page actions (`Page actions`), end side, 8 px gap
- **Visual left→right order is the same in AR and EN:** `[Export-type (Outline sm 32)] [Secondary (Outline 36)] [Primary (Default 36)]`. The primary is always rightmost.
- In AR the group sits at the far left. In EN it sits at the far right.
- In DOM/logical order for RTL, the AR order is primary first. This matches §5b: "AR primary rightmost, EN primary last".
- Buttons carry their icon as "Icon start": the left side in EN, the right side in AR.
- The "Export"-type slot (`exp` in the kits) is always **Outline, size sm (32 h)**. The secondary is **Outline, default (36)**. The primary is **Default (purple), 36**.

### Layout variations
- A page without tabs gets an actions-only row on the end side.
- A tabs-only row puts the tabs on the start side.

### At 768
- **Search is hidden in the header.**
- The page actions collapse to round icon buttons, in visual order left→right `[⋯ More actions (Icon Button, Outline, Round, icon more)] [Primary (Icon Button, Default, Round, the primary's icon)]`. This is the same in AR and EN.
- `⋯` appears only when the page has a secondary or an export-type action.
- Tabs stay segmented, on the start side.
- The breadcrumb is still shown at 768. It is **not** replaced by an app-bar title.

---

## 1. Auth (file A, page 4:2): no shell, no breadcrumb

The brand panel title is «بوابة الجمعيات الخيرية» / "Charity Portal".

Page titles were read from screenshots. **UNSURE on diacritics**: confirm with `get_design_context` when building.

| Screen | AR 1440 / 768 | EN 1440 / 768 | AR title | EN title |
|---|---|---|---|---|
| Sign in | 16:4240 / 16:4879 | 23:7897 / 23:8132 | أهلًا فيكم | Welcome back |
| Register · Charity details | 16:5086 / 16:5725 | 23:8334 / 23:8695 | سجّلوا جمعيتكم | Register your charity |
| Register · Documents | 17:4972 / 17:5435 (4 of 4: 17:5737 / 17:6017) | 23:9038 / 23:9363 | سجّلوا جمعيتكم | Register your charity |
| Register · Review | 17:6280 / 17:6798 | 24:9220 / 24:9549 | سجّلوا جمعيتكم | Register your charity |
| Under review | 18:7409 / 18:8052 | 24:9851 / 24:10042 | طلبكم تحت المراجعة | Your request is under review |
| Approved | 18:7732 / 18:8230 | 24:10217 / 24:10407 | اعتمدنا جمعيتكم، حيّاكم في نبضي | Approved. Welcome to Nabdi |
| Forgot password | 19:6971 / 19:7953 | 24:10585 / 24:11170 | نسيتوا كلمة المرور؟ | Forgot your password? |
| Verify code | 19:7294 / 19:8123 | 24:10771 / 24:11334 | دخّلوا رمز التحقق | Enter the code |
| New password | 19:7626 / 19:8312 | 24:10972 / 24:11513 | اختاروا كلمة مرور جديدة | Choose a new password |

- The register steps are «بيانات الجمعية · المستندات · المراجعة والإرسال» / "Charity details · Documents · Review".

---

## 2. Dashboard `/` (file A, page 4:3)

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Dashboard | 28:5616 | 28:6238 | 29:5405 | 29:6342 |
| First run | 28:6816 | 28:7225 | 29:7075 | 29:7717 |
| Loading | 28:7570 | — | 29:8236 | — |

### Breadcrumb
- «الرئيسية» / "Home" only, a single crumb that is the current page.
- In the kit the builder passed `[Home, Home]` and then hid the first link and its separator. In code it is one crumb.

### Greeting row
The greeting row replaces the tabs. It is a Heading 3 title and a Body sm muted date line, on the start side.

| | AR | EN |
|---|---|---|
| Title | مساء الخير، نورة | Good evening, Noura |
| First-run title | أهلًا نورة، جمعيتكم صارت على نبضي | Welcome Noura, your charity is on Nabdi |
| Date line (both) | الثلاثاء 6 رجب 1448 · 15 ديسمبر 2026 | Tuesday 6 Rajab 1448 · 15 December 2026 |

The date line format is `weekday D HijriMonth YYYY · D GregorianMonth YYYY`:
- the weekday comes first;
- the Gregorian month is written out in full (not «15 Dec»);
- the Hijri part comes first.

### Actions
Visual left→right: `أضف مستفيد` (Outline, icon `user-add`) · `انشر حالة` (Primary, icon `add`).

| AR | EN | Variant | Icon |
|---|---|---|---|
| أضف مستفيد | Add a beneficiary | Outline (secondary) | user-add |
| انشر حالة | Publish a case | Primary | add |

- The EN label is «Add a beneficiary» here, but «Add beneficiary» in the Beneficiaries module.
- **768:** `⋯` (Outline round) and round primary `add`. The greeting stays.
- **First run:** same actions, same 768 treatment. Sidebar counts are hidden (log).
- **Loading:** the breadcrumb is «الرئيسية». There is **no greeting row and no actions**, only skeletons: 4 stat-card skeletons (block + 2 lines), then cards below.

---

## 3. Cases: `/cases?tab=…`, `/cases/new`, `/cases/[id]` (file B, page 2004:2)

### 3a. `/cases?tab=active|in-progress|completed|drafts`

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Active | 2008:3172 | 2009:1112 | 2013:7386 | 2013:11230 |
| In progress | 2009:1814 | 2009:2459 | 2013:8652 | 2013:12059 |
| Completed | 2009:3003 | 2009:4274 | 2013:9465 | 2013:12662 |
| Drafts & cancelled | 2009:3648 | 2009:4882 | 2013:10364 | 2013:13325 |

| Item | AR | EN |
|---|---|---|
| Breadcrumb | الرئيسية › حالاتي | Home › My cases |
| Tabs (start→end) | نشطة · في التنفيذ · مكتملة · مسودات وملغاة | Active · In progress · Completed · Drafts & cancelled |
| `?tab=` | active · in-progress · completed · drafts | same |
| Action 1 (Outline sm, `export`) | صدّر | Export |
| Action 2 (Primary, `add`) | انشر حالة | Publish a case |
| 768 | ⋯ + round primary `add` | same |

- Visual left→right at 1440 is `[صدّر][انشر حالة]` / `[Export][Publish a case]`.
- Tab badges: none.

### 3b. `/cases/new` (3 steps)

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Step 1 | 2009:5458 | 2009:7133 | 2013:14986 | 2013:17050 |
| Step 2 | 2009:6185 | 2009:7515 | 2013:15674 | 2013:17619 |
| Step 3 | 2009:6709 | 2009:7911 | 2013:16373 | 2013:18203 |

- Breadcrumb: «الرئيسية › حالاتي › انشر حالة» / "Home › My cases › Publish a case".
- **No tabs row and no page actions.** A card-style 3-step indicator sits under the header:
  - «تفاصيل الحالة · التقرير الطبي · الدفع والمراجعة»;
  - "Case details · Medical report · Payment & review".
- The wizard buttons are in the form footer, not the page top. Step 1: «كمّل» / "Continue" and «احفظ كمسودة» / "Save as draft" (kit).

### 3c. `/cases/[id]?tab=summary|offers|payment|documents` (CH-0318 sample)

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Summary | 2009:8287 | 2009:9254 | 2013:18771 | 2013:20220 |
| Documents & log | 2009:8799 | 2009:9701 | 2013:19521 | 2013:20834 |
| Offers (sealed, CH-0318) | 2017:22114 | 2017:22563 | 2019:30783 | 2019:31478 |

| Item | AR | EN |
|---|---|---|
| Breadcrumb | الرئيسية › حالاتي › CH-0318 | Home › My cases › CH-0318 |
| Tabs | الملخص · العروض · الدفع والتنفيذ · المستندات والسجل | Summary · Offers · Payment & execution · Documents & log |
| `?tab=` | summary · offers · payment · documents | |
| Export-type (Outline sm, `close-circle`) | ألغِ الحالة | Cancel case |
| Secondary (Outline, `calendar-tick`) | مدّد الموعد | Extend deadline |
| Primary (`edit-2`) | عدّل الحالة | Edit case |
| 768 | ⋯ + round primary `edit-2` | same |

- Visual left→right: `[Cancel case][Extend deadline][Edit case]` in both languages.
- The same top appears on the sealed Offers tab (CH-0318), with «العروض» active.

### 3d. States (1440 only)

| State | AR | EN |
|---|---|---|
| Loading | 2009:10108 | 2013:21402 |
| Empty | 2009:10527 | 2013:22046 |
| Error | 2009:10887 | 2013:22643 |
| Publish step-1 errors | 2009:11219 | 2013:23232 |

- **The page top stays the same in every state:** breadcrumb, tabs (Active), Export + Publish.
- **Loading:**
  - 4 stat-card skeletons (big block + 2 lines);
  - one table card with 4 skeleton rows: an avatar circle + 2 lines on the start side, and 2 two-line cells.
  - Goes to Active after 2 s.
- **Empty:** Empty in a card, icon `clipboard-text`, primary action.
  - Title: «ما نشرتوا أي حالة للحين» / "You haven't published a case yet"
  - Body: «انشروا أول حالة، ونوصلها للمزودين المعتمدين بدون اسم المستفيد. العروض توصلكم مغلقة لين الموعد اللي تحددونه.» / "Publish your first case and we send it to approved providers without the beneficiary's name. Offers arrive sealed until your deadline."
  - Action (Primary, no icon): «انشر حالة» / "Publish a case" → `/cases/new`.
- **Error:** destructive Alert, icon `info-circle`.
  - Title: «ما قدرنا نجيب الحالات» / "We couldn't load your cases"
  - Body: «تأكدوا من الاتصال وجرّبوا مرة ثانية. حالاتكم وعروضها محفوظة.» / "Check your connection and try again. Your cases and offers are safe."
  - Under it, on the start side: Outline button «جرّبوا مرة ثانية» / "Try again", icon `refresh`.

---

## 4. Pending offers + case offer pages (file B, page 2004:3)

### 4a. `/offers?tab=waiting|committee|chosen`

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Waiting for you | 2014:57 | 2015:1517 | 2019:4797 | 2019:7155 |
| With committee | 2015:568 | — | 2019:5819 | — |
| Chosen | 2015:1060 | — | 2019:6476 | — |

- Breadcrumb: «الرئيسية › عروض بانتظار القرار» / "Home › Pending offers".
- Tabs: «بانتظار قراركم · عند اللجنة · تم الاختيار» / "Waiting for you · With committee · Chosen". These map to `waiting · committee · chosen`.
- **No page actions. Tabs only.** At 768 there are tabs only, on the start side.

### 4b. `/cases/[id]?tab=offers` opened (CH-0321)

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| CH-0321 Offers tab | 2015:2106 | 2016:3436 | 2019:7911 | 2019:10185 |

- **Breadcrumb: «الرئيسية › عروض بانتظار القرار › CH-0321» / "Home › Pending offers › CH-0321".** This is not under My cases. See the oddities list.
- Tabs: the case detail tabs, with «العروض» / "Offers" active.
- Actions:
  - export-type (Outline sm, `close-circle`): «ما ناسبنا أي عرض» / "None suit us"
  - secondary (Outline, `profile-2-user`): «أرسل للجنة» / "Send to committee"
  - primary (`arrow-swap-horizontal`): «قارن العروض» / "Compare offers"
- 768: ⋯ + round primary `arrow-swap-horizontal`.

### 4c. `/cases/[id]/compare`

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Compare | 2016:2413 | 2016:2951 | 2019:8731 | 2019:10862 |

- Breadcrumb: «الرئيسية › عروض بانتظار القرار › CH-0321 › قارن العروض» / "Home › Pending offers › CH-0321 › Compare offers".
- **No tabs.** Actions-only row, **with no primary**. Visual left→right:
  - «ما ناسبنا أي عرض» / "None suit us" (Outline sm, `close-circle`);
  - «أرسل للجنة» / "Send to committee" (Outline, `profile-2-user`).
- 768: **only ⋯** (no round primary).
- Per-column «اختر هالعرض» buttons are in the table, not the top.

### 4d. `/cases/[id]/offers/[offerId]` (Al-Ruya)

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Offer detail | 2015:3202 | 2016:3992 | 2019:9510 | 2019:11514 |

- Breadcrumb: «الرئيسية › عروض بانتظار القرار › CH-0321 › عرض عيون الرؤية» / "Home › Pending offers › CH-0321 › Al-Ruya offer".
- The last crumb uses the provider name: «عرض <provider>» / "<Provider> offer".
- No tabs. Actions, visual left→right:
  - «قارن العروض» / "Compare offers" (Outline sm, `arrow-swap-horizontal`)
  - «أرسل للجنة» / "Send to committee" (Outline, `profile-2-user`)
  - «اختر هالعرض» / "Choose this offer" (Primary, `tick-circle`)
- 768: ⋯ + round primary `tick-circle`.

### 4e. `/cases/[id]/committee` (CH-0322)

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Before your vote | 2016:4359 | 2016:5238 | 2019:12049 | 2019:13428 |
| Voting closed | 2016:4798 | — | 2019:12738 | — |

- Breadcrumb: «الرئيسية › عروض بانتظار القرار › CH-0322 · اللجنة» / "Home › Pending offers › CH-0322 · Committee".
  - The last crumb is one string with an RLM before the ID in AR.
- No tabs. Actions, primary only:
  - before the vote: «صوّتي» / "Cast your vote", icon `tick-square`;
  - closed: «اختر عرض وتين» / "Choose Wateen's offer" (EN uses a typographic apostrophe), icon `tick-circle`.
- 768: round primary only (`tick-square`).

### 4f. States (1440)

| State | AR | EN |
|---|---|---|
| Loading | 2017:3880 | 2019:14002 |
| Empty | 2017:4253 | 2019:14582 |
| Error | 2017:4576 | 2019:15146 |

- **Loading:**
  - breadcrumb and tabs (Waiting) stay;
  - 4 stat skeletons;
  - one card with 4 pairs of lines on the start side.
- **Empty:** icon `ticket-discount`, primary action.
  - Title: «ما فيه عروض تنتظركم» / "No offers waiting for you"
  - Body: «لما ينتهي موعد أي حالة تنفتح عروضها هنا، ونبلغكم في الإشعارات. الحالات اللي عروضها مغلقة تلقونها في «حالاتي».» / "When a case's deadline passes its offers open here, and we notify you. Cases with sealed offers are under My cases."
  - Action: «روح لحالاتي» / "Go to My cases" → `/cases`.
  - The Pending offers sidebar count is hidden in this frame.
- **Error:**
  - Title: «ما قدرنا نجيب العروض» / "We couldn't load the offers"
  - Body: «تأكدوا من الاتصال وجرّبوا مرة ثانية. العروض محفوظة ومغلقة عند نبضي.» / "Check your connection and try again. The offers are safe and sealed with Nabdi."
  - Button: «جرّبوا مرة ثانية» / "Try again".

---

## 5. Payment & execution: `/cases/[id]?tab=payment` (file B, page 2004:4)

- Breadcrumb: «الرئيسية › حالاتي › <CH-id>» / "Home › My cases › <CH-id>".
- Tabs: the case detail tabs, with «الدفع والتنفيذ» / "Payment & execution" active.

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 | Actions, visual L→R (AR / EN) | 768 |
|---|---|---|---|---|---|---|
| CH-0321 deposit | 2021:64 | 2021:831 | 2023:3683 | 2023:4738 | راسل المزود (Outline, `message`) · حرّر العربون (Primary, `wallet-money`) / Message provider · Release deposit | ⋯ + round `wallet-money` |
| CH-0312 booked | 2021:1437 | 2021:1915 | 2023:5505 | 2023:6230 | راسل المزود (Primary, `message`) / Message provider | round `message` (kit; not screenshotted) |
| CH-0309 invoice | 2021:2347 | 2021:4096 | 2023:6840 | 2023:9325 | نزّل الفاتورة (Outline sm, `document-download`) · افتح اعتراض (Outline, `warning-2`) · اعتمد الفاتورة (Primary, `tick-circle`) / Download invoice · Open a dispute · Approve invoice | ⋯ + round `tick-circle` |
| CH-0309 dispute | 2021:2940 | 2021:4632 | 2023:7675 | 2023:10018 | نزّل الفاتورة (Outline sm) · أضف رد (Primary, `message`) / Download invoice · Add a reply | ⋯ + round `message` (kit) |
| CH-0309 completed | 2021:3515 | 2021:5169 | 2023:8493 | 2023:10710 | نزّل تقرير الحالة (Primary, `document-download`) / Download case report | round only (kit) |

### States

| State | AR | EN |
|---|---|---|
| Loading | 2022:3047 | 2023:11419 |
| Release failed | 2022:3463 | 2023:12033 |

- **Loading** (CH-0312, actions shown):
  - a narrow side card (≈1/3) with 5 two-line skeleton rows;
  - 2–3 wide main cards of line skeletons.
- **Release failed:** the top shows the deposit actions.
  - Title: «ما قدرنا نحرر العربون» / "We couldn't release the deposit"
  - Body: «البنك ما رد علينا. المبلغ باقي محجوز في نبضي وما انخصم شي، جرّبوا بعد شوي.» / "The bank didn't respond. The amount is still held in Nabdi and nothing was deducted. Try again shortly."
  - Button: «جرّبوا مرة ثانية» / "Try again".
- There is no Empty state for this tab.

---

## 6. Beneficiaries (file C, page 2004:2)

### 6a. `/beneficiaries?tab=all|active|archived`

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| All | 2006:5918 | 2006:7967 | 2011:5252 | 2011:8520 |
| With active cases | 2006:6669 | — | 2011:6734 | — |
| Archived | 2006:7346 | — | 2011:7671 | — |

| Item | AR | EN |
|---|---|---|
| Breadcrumb | الرئيسية › المستفيدون | Home › Beneficiaries |
| Tabs | الكل · لهم حالات نشطة · مؤرشفون | All · With active cases · Archived |
| Export-type (Outline sm, `export`) | صدّر | Export |
| Primary (`add`) | أضف مستفيد | Add beneficiary |
| 768 | ⋯ + round `add` | same |

### 6b. `/beneficiaries/[id]?tab=details|cases|documents` (B-0128)

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Details | 2007:2056 | 2007:3503 | 2011:9502 | 2011:11565 |
| Cases | 2007:2629 | — | 2011:10203 | — |
| Documents | 2007:3029 | — | 2011:10848 | — |

- Breadcrumb: «الرئيسية › المستفيدون › محمد العنزي» / "Home › Beneficiaries › Mohammed Al-Anazi". The last crumb is the beneficiary name.
- Tabs: «البيانات · الحالات · المستندات» / "Details · Cases · Documents".
- Actions, visual left→right:
  - «أرشف الملف» / "Archive file" (Outline sm, `archive-tick`)
  - «عدّل البيانات» / "Edit details" (Outline, `edit-2`)
  - «أرسل له» / "Send to him" (Primary, `send-2`)
- 768: ⋯ + round `send-2`.

### 6c. `/beneficiaries/new` and `/beneficiaries/[id]/edit`

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Add | 2007:3907 | 2007:5095 | 2011:12130 | 2011:13563 |
| Edit | 2007:4632 | — | 2011:12849 | — |

- Add breadcrumb: «الرئيسية › المستفيدون › أضف مستفيد» / "Home › Beneficiaries › Add beneficiary".
- Edit breadcrumb: «الرئيسية › المستفيدون › محمد العنزي › عدّل البيانات» / "Home › Beneficiaries › Mohammed Al-Anazi › Edit details".
- **No tabs and no page actions.** The form starts right under the header with the «البيانات الشخصية» / "Personal details" card and the side card «ليش نطلب هالبيانات؟» / "Why we ask".
- The save and cancel buttons are in the form footer. The log names them Cancel · Save.

### 6d. States

| State | AR | EN |
|---|---|---|
| Loading | 2008:3977 | 2011:14168 |
| Empty | 2008:4452 | 2011:14816 |
| No search results | 2008:4805 | 2011:15401 |
| Add errors | 2008:5446 | 2011:16116 |

- **Loading:** same as the Cases list (4 stat skeletons + table skeleton). The top stays.
- **Empty:** icon `profile-2-user`.
  - Title: «ما أضفتوا مستفيدين للحين» / "You haven't added any beneficiaries yet"
  - Body: «أضيفوا أول مستفيد، وبعدها تقدرون تنشرون له حالة. بياناته تبقى عندكم، واسمه ما يوصل إلا للمزود اللي تختارونه.» / "Add your first beneficiary, then you can publish a case for them. Their details stay with you, and only the provider you choose sees their name."
  - Action: «أضف مستفيد» / "Add beneficiary" → `/beneficiaries/new`.
  - The My cases and Pending offers sidebar counts are hidden. Notifications 4 stays.
- **No results:**
  - the filter bar and stats are kept, with «ما فيه نتائج» / "No results" under the filter bar;
  - Empty icon `search-status`;
  - Title: «ما لقينا أحد بهالاسم» / "No one matches that name";
  - Body: «جرّبوا رقم الملف أو رقم الهوية، وإذا كان المستفيد جديد أضيفوه.» / "Try the file number or ID number. If they're new, add them.";
  - Action: «أضف مستفيد» / "Add beneficiary";
  - the filter bar has «مسح الفلاتر» / "Clear filters".
- **Error:** no Error frame for this module. Reuse the pattern with UNSURE copy.

---

## 7. Payments & bills (file C, page 2004:3)

### 7a. `/payments?tab=payments|held|invoices|statements`

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Payments | 2012:71 | 2012:3041 | 2013:3437 | 2013:7530 |
| Held | 2012:1185 | — | 2013:4907 | — |
| Invoices & receipts | 2012:1775 | — | 2013:5728 | — |
| Statements | 2012:2484 | — | 2013:6746 | — |

- Breadcrumb: «الرئيسية › المدفوعات والفواتير» / "Home › Payments & bills".
- Tabs: «المدفوعات · المبالغ المحجوزة · الفواتير والإيصالات · الكشوف» / "Payments · Held amounts · **Invoices and receipts** · Statements". The EN frame says "and"; the kit says "&".
- Action: Primary only, «صدّر كشف» / "Export statement", icon `export`.
- 768: round primary `export` only (no ⋯).

### 7b. `/payments/invoices/[id]`

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Invoice INV-RW-1448-0874 | 2012:4275 | 2012:4737 | 2013:8458 | 2013:9175 |

- Breadcrumb: «الرئيسية › المدفوعات والفواتير › INV-RW-1448-0874» / "Home › Payments & bills › INV-RW-1448-0874".
- The «المدفوعات والفواتير» crumb links to the Invoices tab (log).
- No tabs. Actions, visual left→right:
  - «اطبع» / "Print" (Outline sm, `printer`)
  - «أرسلها للمالية» / "Send to finance" (Outline, `send-2`)
  - «نزّل الفاتورة» / "Download invoice" (Primary, `document-download`)
- 768: ⋯ + round `document-download`.

### 7c. States

| State | AR | EN |
|---|---|---|
| Loading | 2012:5156 | 2013:9758 |
| Empty | 2012:5564 | 2013:10404 |

- **Loading:** the top (tabs + Export statement) stays. Below: 4 stat skeletons + table skeleton.
- **Empty:**
  - **the page action is gone (no Export statement)**;
  - icon `empty-wallet`, **no action button**;
  - Title: «ما فيه مدفوعات للحين» / "No payments yet"
  - Body: «أول ما تختارون عرض لحالة، يطلع هنا تمويل الحجز وكل دفعة تنصرف للمزود.» / "Once you choose an offer for a case, the hold funding and every payment to the provider show up here."
  - The My cases and Pending offers counts are hidden.
- **Error:** no Error frame for this module.

---

## 8. Reports: `/reports?period=1448|1447|custom` (file C, page 2004:4)

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| 1448 so far | 2024:602 | 2024:2033 | 2027:1983 | 2027:4107 |
| 1447 | 2024:1332 | — | 2027:3190 | — |
| Loading | 2024:2813 | — | 2027:5034 | — |
| Empty period | 2024:3244 | — | 2027:5690 | — |

- Breadcrumb: «الرئيسية › التقارير» / "Home › Reports".
- Tabs: «1448 حتى الآن · 1447 · فترة مخصّصة» / "1448 so far · 1447 · Custom period". These map to `period=1448 | 1447 | custom`.
  - «فترة مخصّصة» opens the Custom period dialog (2025:2687 / EN 2027:6377).
- Action: Primary only, «صدّر التقرير» / "Export report", icon `export`. It opens the Export dialog (2025:2362 / 2027:6280).
- 768: round primary `export` only.

**Period line** under the tabs row. Body sm muted, icon `calendar-2`, start side:

| Period | AR | EN |
|---|---|---|
| 1448 | من 1 محرم إلى 6 رجب 1448 · 16 يونيو إلى 15 ديسمبر 2026 | 1 Muharram to 6 Rajab 1448 · 16 June to 15 December 2026 |
| 1447 | من 1 محرم إلى 29 ذو الحجة 1447 · 26 يونيو 2025 إلى 15 يونيو 2026 | 1 Muharram to 29 Dhu al-Hijjah 1447 · 26 June 2025 to 15 June 2026 |
| Custom (empty) | من 1 رمضان إلى 10 شوال 1446 · 1 مارس إلى 8 أبريل 2025 | 1 Ramadan to 10 Shawwal 1446 · 1 March to 8 April 2025 |

### States
- **Loading:**
  - tabs + Export stay;
  - 4 stat skeletons;
  - then a narrow and a wide card with avatar + line rows.
- **Empty period:** the «فترة مخصّصة» tab is active. Icon `graph` in the kit (the render looks like a pie: UNSURE).
  - Title: «ما فيه بيانات في هالفترة» / "No data for this period"
  - Body: «الفترة قبل انضمامكم لنبضي في 14 شوال 1446. جرّبوا فترة ثانية.» / "This period is before you joined Nabdi on 14 Shawwal 1446. Try another period."
  - The Empty's own action is hidden. A separate **Outline** button «غيّروا الفترة» / "Change the period" (icon `calendar`) sits under it and reopens the Custom period dialog.

---

## 9. Team & roles: `/team?tab=users|roles|committee` and `/team/users/[id]` (file C, page 2004:5)

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Users | 2016:139 | 2016:2323 | 2019:5116 | 2019:8132 |
| Roles | 2016:1260 | — | 2019:6586 | — |
| Committee | 2016:1883 | — | 2019:7451 | — |
| User Amal | 2016:3120 | — | 2019:9027 | — |

### List
- Breadcrumb: «الرئيسية › الفريق والصلاحيات» / EN frame "Home › **Team and roles**". The brief says use «Team & roles».
- Tabs: «المستخدمون · الأدوار والصلاحيات · اللجنة» / "Users · Roles & permissions · Committee".
- Action: Primary only, «ادعُ مستخدم» / EN frame «**Invite a user**» (kit "Invite user"), icon `user-add`. It is the same on all three tabs.
- 768: round primary `user-add` only.

### User detail
- Breadcrumb: «الرئيسية › الفريق والصلاحيات › أمل الغامدي» / "Home › Team and roles › Amal Al-Ghamdi".
- No tabs. Actions, visual left→right:
  - «أوقف الحساب» / "Pause account" (Outline, `minus-cirlce`; the icon name is spelled like this in iconsax)
  - «غيّر الدور» / "Change role" (Primary, `profile-tick`)
- There is no 768 frame. Use ⋯ + round `profile-tick`.

### States
There are no Team states frames.

---

## 10. Settings: `/settings/[section]` (file C, page 2004:5)

| Section slug | Frame AR 1440 | EN 1440 | Last crumb AR | Last crumb EN | Side-nav icon |
|---|---|---|---|---|---|
| info | 2016:3516 (768 2016:5499) | 2019:9680 (768 2019:12930) | معلومات الجمعية | Charity info | building-3 |
| documents | 2016:3952 | 2019:10353 | المستندات والاعتماد | Documents & accreditation | document-text |
| bank | 2016:4351 | 2019:11010 | الحساب البنكي والدفع | Bank account & payment | wallet-money |
| policy | 2016:4689 | 2019:11604 | سياسة الحالات | Case policy | setting-4 |
| notifications | 2016:5057 | 2019:12232 | الإشعارات | Notifications | notification |

- Breadcrumb: «الرئيسية › بيانات الجمعية › <section>».
- EN frame breadcrumb: "Home › **Charity details** › <section>". The sidebar says "Settings" and the kit says "Charity settings".
- **No tabs and no page actions.** Section-level actions live inside the cards, for example «غيّر الحساب» Outline with `edit-2` on Bank, next to the «موثّق» badge.

### Navigation
- **1440:** a side section nav. It is a card 248 wide, padding 8, on the start side (AR right, EN left).
  - Each row: an 18 px icon + a Label sm label.
  - The active row has an `accent` fill and primary text and icon.
  - The content card sits beside it.
- **768:** a DS **Select** field above the content.
  - Label: «القسم» / "Section".
  - Value: the section label, for example «معلومات الجمعية» / "Charity info".
  - There is no side nav.
- The Notifications section opens with an info Alert: «هذي تنبيهاتك أنت. تنبيهات الجمعية العامة تضبطها المديرة.»

---

## 11. Notifications `/notifications` and Help `/help` (file C, page 2004:5)

| Frame | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Notifications | 2016:5871 | 2016:6311 | 2019:13481 | 2019:14172 |
| Notifications Empty | 2016:6703 | — | 2019:14744 | — |
| Help | 2016:7032 | 2016:7441 | 2019:15305 | 2019:15972 |

### Notifications
- Breadcrumb: «الرئيسية › الإشعارات» / "Home › Notifications".
- Tabs: «الكل · تحتاج إجراء · غير مقروءة» / "All · Needs action · Unread". There is no `?tab=` in §5c. Proposal: `?tab=all|action|unread`.
- Action: Primary only, «علّم الكل كمقروء» / "Mark all as read", icon `tick-square`.
- 768: round `tick-square` only.

**Empty (all caught up):**
- The **Unread** tab is active.
- **No page action.**
- Icon `notification`, no action button.
- Title: «ما عندكم شي جديد» / "You're all caught up"
- Body: «قريتوا كل التنبيهات. نبلغكم أول ما يوصل عرض أو قرار يحتاجكم.» / "You've read every notification. We'll tell you as soon as an offer or decision needs you."

### Help
- Breadcrumb: «الرئيسية › المساعدة» / "Home › Help".
- No tabs.
- Action: Primary only, «تواصلوا معنا» / "Contact us", icon `headphone`. It opens the Contact support dialog.
- 768: round `headphone` only.

---

## 12. Header behaviour per page
- **Header contents:**
  - the same on every shell page: breadcrumb, search «دوّر على حالة أو مستفيد» / "Search cases or people" with ⌘K, the Language Switch, the bell with a red unread dot, and the avatar «نق» / "NQ";
  - the Language Switch shows the *other* language: «English» on AR pages, «العربية» on EN pages;
  - the search is 280 wide at 1440 and **hidden at 768**.
- **The bell dot** is shown on every frame, including the Notifications Empty frame. Code should drop it when there are 0 unread.
- **Sidebar counts are hidden in empty states:**
  - My cases and Pending offers are hidden on the Beneficiaries Empty, Bills Empty and Dashboard First run;
  - only Pending offers is hidden on the Offers Empty;
  - Notifications 4 stays on all of them;
  - in code, compute the counts and hide the badge at 0.
- No status pill. There is no other per-page header difference.

---

## Conflicts / oddities

1. **«Team & roles» vs «Team and roles».** The EN breadcrumbs in file C say "Team and roles": Team list, User detail. Some EN sidebars in file C also say "Team and roles": the Reports Empty 2027:5690 and Notifications Empty 2019:14744. Other EN sidebars say "Team & roles". The brief says use «Team & roles» everywhere.
2. **The Settings name has three EN versions:**
   - the EN sidebar says "Settings";
   - the EN breadcrumb says "**Charity details**";
   - the kit says "Charity settings";
   - the EN Reports-Empty sidebar says "Charity details";
   - the form card title is "Charity details".
   - AR is consistently «بيانات الجمعية».
   - Pick one; suggestion: "Charity settings" for nav and crumb.
3. **Offers-side breadcrumbs put the case under Pending offers.** CH-0321 Offers tab, Compare, Offer detail and Committee use «الرئيسية › عروض بانتظار القرار › CH-xxxx». CH-0318 (sealed offers) and every Payment-tab frame use «الرئيسية › حالاتي › CH-xxxx». The same route `/cases/[id]?tab=offers` therefore has two trails. Suggestion: derive from the entry point, or always use My cases for `/cases/[id]` and Pending offers only for compare, offer and committee.
4. **EN label differences from the kit:**
   - "Invoices **and** receipts" (tab) vs kit "Invoices & receipts";
   - "Invite **a** user" vs kit "Invite user";
   - "Add **a** beneficiary" (Dashboard) vs "Add beneficiary" (Beneficiaries module);
   - "Choose Wateen's offer" uses a curly apostrophe.
5. **The Bills Empty AR frame (2012:5564) has the tabs on the left (end) side.** This is the known tabs-only-row gotcha. The other AR tabs-only rows put the tabs on the right. Code: tabs always on the start side.
6. **Bills Empty and Notifications Empty drop the page action.** Export statement and Mark all as read are not shown. Bills Empty also has no Empty action button. The Cases and Beneficiaries empties keep their page actions.
7. **The Compare page has no primary,** only Outline actions. At 768 it shows only ⋯, with no round primary. The detail page's export-type slot holds «قارن العروض» as Outline sm.
8. **Missing 768 frames:**
   - Cases: every tab exists at 768.
   - Offers: With committee and Chosen.
   - Beneficiaries: Active, Archived, Profile Cases/Documents, Edit.
   - Payments & bills: Held, Invoices, Statements.
   - Reports: 1447.
   - Team: Roles, Committee, User detail.
   - Settings: all but Info.
   - Committee voting closed; Notifications Empty; all states.
   - Use the 768 rules in §0.
9. **Missing state frames:** there is no Error frame for Beneficiaries, Payments & bills, Reports, Team, Settings, Notifications or Dashboard. Cases, Offers and Payment-tab (release failed) have them. Reuse the Alert + «جرّبوا مرة ثانية» pattern; the copy is UNSURE.
10. **The Dashboard breadcrumb in the kit is `[Home, Home]` with the first link and separator hidden.** Code renders one crumb «الرئيسية». The Dashboard **Loading** frame has no greeting row and no actions.
11. **The CH-0318 detail Cancel button in AR renders as «ألغِ الحالة».** The kasra is easy to miss in screenshots. The kit string is «ألغِ الحالة».
12. **The Reports empty-period icon is `graph` in the kit but renders like a pie/chart icon.** UNSURE. Confirm the icon name when building.
13. **Tabs never carry count badges in Figma.** Sidebar counts are the only counts.
14. **The Notifications tabs have no `?tab=` mapping in §5c.** Proposed: `all | action | unread`.
15. **The Settings slug list in §5c** is "info · documents · bank · policy · notifications". It matches the 5 side-nav sections in the order above.
16. **The auth titles (§1) were read from screenshots** (UNSURE on diacritics). Confirm with `get_design_context` on frames 16:4240 etc. when building Auth.
