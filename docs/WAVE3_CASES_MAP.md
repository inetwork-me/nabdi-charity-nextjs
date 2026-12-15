# WAVE 3 · Cases map (Figma file B `umwUYjxSMQg7m6QYwufJoZ`, page «Cases» 2004:2)

Read-only map for coding Wave 3 (My cases list · Publish a case · Case detail CH-0318 Summary / Documents & log / Offers sealed · states · overlays · toasts). Made 2026-12-15. Nothing was changed in Figma.
AR copy = the Figma text (design context of the AR overlays, row menu and Active list, screenshots of every other AR frame) cross-checked with the builder kit `scripts/cases-kit.js` / `offers-kit.js` (the exact `[AR, EN]` pairs written into the frames). EN copy = the file-B `en-dict` text node (`_Scripts` 2004:32, every AR→EN pair of the file) corrected where the EN frame differs (marked **EN frame**). There is **no en-dict node on page 2004:2**; the file's en-dict lives on `_Scripts` 2004:6.

Not on this page (other waves): the CH-0321 Offers tab when opened, Compare, Offer detail, Committee (Wave 4, page 2004:3), every Payment & execution tab (Wave 5, page 2004:4). The «الدفع والتنفيذ» tab is drawn on every detail frame but has **no link** here.

## 0. Sources looked at

- Figma: `get_metadata` of page 2004:2 (all 72 frame ids confirmed, below) and `_Scripts` 2004:6; `get_design_context` of AR Active 1440 2008:3172, Extend deadline 2011:7072, Row menu instance 2011:7956, en-dict 2004:32; `get_screenshot` of AR Active 768, In progress / Completed / Drafts / Row menu 1440, Publish 1/2/3 1440, Publish 1 768, Publish 1 errors, Detail Summary 1440 + 768, Documents 1440, Offers sealed 1440, Loading / Empty / Error, Cancel / Personal data / Add document dialogs, all 7 AR toasts, the whole Overlays section (EN dialogs + toasts), EN Active, EN Completed, EN Publish 1/2/3, EN Summary, EN Documents, EN Offers sealed; `get_interaction_context` of the five sections (My cases 144 links, Publish 68, Case detail 94, States 14, Overlays 36).
- Disk: `CODE_CHAT_CHARITY_PORTAL_V1_BUILD.md` §5b, §5c, §6a, §6b, §6c, §6i, §7; `docs/DESIGN_LOG.md` (Wave 2 Cases AR/EN entries lines 106–122, Wave 2 choices, card-head patch line 228); `scripts/cases-kit.js`, `scripts/offers-kit.js` (O.sealed).
- Code: `src/components/ui/*`, `src/components/nabdi/*` (data-table, filter-bar, stat-card, responsive-dialog, date-field, choice-row, radio-card, currency-input, search-input, notify, file-upload), `src/components/portal/*.jsx` (page-top, icon-tile, list-row, summary-box, step-list, visit-timeline, action-row, countdown-chip), `src/components/portal/compositions/cases/*` (case-card, countdown-banner, sealed-offer-card, documents), `compositions/shared/{step-indicator,meter-bar}.jsx`, `compositions/money/timeline.jsx`, `src/components/portal/auth/register/shared.jsx` (GroupCard, GregorianCaption, ActionRow), `src/components/portal/pages/{routes.js,states.jsx}`, `docs/WAVE1_PAGETOP_MAP.md`, `docs/WAVE2_AUTH_MAP.md` (format), `src/data/seed/{cases,beneficiaries,offers,providers,money,h,charity}.js`, `src/lib/domain/{cases,counts,labels,records}.js`, `messages/{ar,en}/cases.json`, `messages/{ar,en}/portal/cases.json`.

## 1. Frame ids (confirmed with get_metadata)

| Screen | AR 1440 | AR 768 | EN 1440 | EN 768 | Body (Content) AR 1440 |
|---|---|---|---|---|---|
| My cases · Active | 2008:3172 | 2009:1112 | 2013:7386 | 2013:11230 | 2008:3414 |
| My cases · In progress | 2009:1814 | 2009:2459 | 2013:8652 | 2013:12059 | — |
| My cases · Completed | 2009:3003 | 2009:4274 | 2013:9465 | 2013:12662 | — |
| My cases · Drafts & cancelled | 2009:3648 | 2009:4882 | 2013:10364 | 2013:13325 | — |
| Active · Row menu open | 2011:7688 (menu instance 2011:7956) | — | 2013:13959 (menu I2013:13981) | — | 2011:7691 |
| Publish 1 · Case details | 2009:5458 | 2009:7133 | 2013:14986 | 2013:17050 | — |
| Publish 2 · Medical report | 2009:6185 | 2009:7515 | 2013:15674 | 2013:17619 | — |
| Publish 3 · Payment & review | 2009:6709 | 2009:7911 | 2013:16373 | 2013:18203 | — |
| Detail CH-0318 · Summary | 2009:8287 | 2009:9254 | 2013:18771 | 2013:20220 | — |
| Detail CH-0318 · Documents & log | 2009:8799 | 2009:9701 | 2013:19521 | 2013:20834 | — |
| Detail CH-0318 · Offers (sealed) | 2017:22114 | 2017:22563 | 2019:30783 | 2019:31478 | — |

Sections: My cases 2008:56 · Publish a case 2009:5457 · Case detail 2009:8286 · States 2009:10107 · Overlays 2011:6865.

States (1440 only): Loading 2009:10108 / EN 2013:21402 · Empty 2009:10527 / EN 2013:22046 · Error 2009:10887 / EN 2013:22643 · Publish 1 errors 2009:11219 / EN 2013:23232.

Overlays: Extend deadline 2011:7072 / EN 2013:23927 · Cancel case (alert) 2011:7217 / EN 2013:23986 · Personal data found 2011:7299 / EN 2013:24014 · Add document 2011:7407 / EN 2013:24058.

Toasts (360 w): published 2011:7565 / EN 2013:24120 · draft 2011:7588 / EN 2013:24147 · extended 2011:7611 / EN 2013:24163 · cancelled 2011:7640 / EN 2013:24179 · hidden 2011:7663 / EN 2013:24206 · doc 2011:7686 / EN 2013:24222 · exported 2012:7515 / EN 2013:24238.

All brief ids match. Frame heights: lists 1240 (1440) · 1254 / 1031 / 1477 / 1250 (AR 768 Active / In progress / Completed / Drafts); Publish 2 1440 is 1333 h, Publish 3 1252 h; Summary 768 1933 h.

## 2. Shared layout notes (page top already coded in Wave 1 — differences only)

- Shell = Portal Sidebar (1440) / Portal Rail (768), nav «حالاتي» active (count 3 solid). Header as Wave 1 (search hidden at 768).
- Page tops match `WAVE1_PAGETOP_MAP` §3a–3d. Confirmed on the frames: list `[صدّر][انشر حالة]`; detail `[ألغِ الحالة][مدّد الموعد][عدّل الحالة]` (also on the sealed Offers tab); publish = crumb «الرئيسية › حالاتي › انشر حالة», no tabs, no actions.
- Differences / notes:
  - **States keep the page top** (tabs Active + Export + Publish). Empty and Error have **no filter bar and no stats**; Loading has stat skeletons but no filter bar.
  - 768 list: `⋯` (More actions) opens… in Figma it is wired to the **exported toast** (2012:7515) — i.e. ⋯ = Export only. 768 detail `⋯` is wired straight to **Extend deadline** (log: placeholder, "goes to Extend for now"). Code: ⋯ menu = desktop order (export → secondary) per `page-top.jsx`.
  - Content padding 32 (1440) / 24 (768), section gap 24. Cards: bg card, 1 px border, radius-xl (14), padding 20 × 24, title Title 18/30 (= `CaseCard` / `GroupCard`). Card heads with one title sit on the start side (patched 2026-12-15).
  - Body row on Publish and Summary (1440): main column flex-1 + side column **360** wide, gap 24, aligned top. At 768 the side card(s) move **under** the main cards (Publish: side card after the last form group, then the action row; Summary: order banner → Case details → What providers see → Beneficiary → Payment → Case stages).
  - Documents & log (1440): two equal cards side by side (equal height, `L.eqRow`); 768: stacked (Documents, then Case log).

## 3. Screens

Conventions: "→" = prototype link. AR = RTL, visual order described right→left; code uses logical order. Latin digits everywhere; IDs/amounts/dates LTR (`<bdi>`). Arabic strings that start with an ID carry RLM `‏` (drawn: «‏CH-0318 · جراحة العظام · الرياض»).

### 3.1 My cases list `/cases?tab=active|in-progress|completed|drafts` (Active 2008:3172 / 2009:1112 · EN 2013:7386 / 2013:11230)

Top → bottom (1440): Tabs row (Wave 1) → **Filter bar** → **Stats** (4) → **Cases table**. The stats and filter bar are **identical on all 4 tabs**; only the result line and the table change.

**Filter bar** = `nabdi/filter-bar.jsx` `FilterBar` (DS 42:695):
- Controls row (gap 8), logical order: Search (fills) `nabdi/search-input.jsx` with Kbd ⌘K (shortcut="hint") placeholder «دوّر برقم الحالة أو الإجراء» / "Search by case number or procedure" · Select specialty (w 180) «كل التخصصات» / "All specialties" · Select status (w 160) «كل الأوضاع» / "All statuses" · Reset Outline (icon `refresh`) «مسح الفلاتر» / "Clear filters".
- Active row: results Body sm muted, per tab: Active «3 حالات» / "3 cases" · In progress «حالتين» / "2 cases" · Completed «4 حالات» / "4 cases" · Drafts «3 حالات» / "3 cases". No chips drawn. Code: ICU plural (AR two = «حالتين», few = «# حالات»; other forms not drawn — UNSURE: one «حالة وحدة», many «# حالة»).
- 768: Search (full) + Filters icon button (Outline, `filter`) — the mobile FilterBar; **no results line** and no chips at 768.
- Select options are **not drawn** (GAP): specialties = the 10 seed specialties; statuses = the badge labels of the current tab (UNSURE).
- No sort control, no pagination, no view toggle drawn.

**Stats** = 4 × `nabdi/stat-card.jsx` `StatCard` (DS 42:387; label Body sm muted + icon tile 36 primary-soft at the logical end, value Heading 2, caption line Caption muted — **no delta badge**). 1440: 4 in a row, equal height; 768: 2 × 2. Logical order (AR right→left, EN left→right):
| # | Icon | Label AR / EN | Value AR / EN | Caption AR / EN |
|---|---|---|---|---|
| 1 | `clipboard-text` | حالات نشطة / Active cases | 3 | آخر حالة انتشرت 1 رجب / Last published 1 Rajab |
| 2 | `ticket-discount` | عروض تنتظر قراركم / **EN frame** Offers to decide (en-dict maps the AR key to "Waiting for you", a collision with the Offers tab) | 5 | في حالتين / Across 2 cases |
| 3 | `activity` | في التنفيذ / In progress | 2 | وحدة تنتظر تأكيدكم / 1 awaiting your confirmation |
| 4 | `wallet-money` | محجوز في نبضي / Held in Nabdi | 81,300 ر.س / SAR 81,300 | لحالتين في التنفيذ / For 2 cases in progress |
Compute all four from the store (brief §6a). See §6 for the 81,300 question.

**Cases table** (1440) = `nabdi/data-table.jsx` `DataTable` (Table Row DS: header h 40 on muted, Caption-size Label xs muted; rows h 60, border-b; rounded-lg card). Columns in logical order (all cells start-aligned, Figma `justify-end` in RTL = start):
| Key | Width | Header (per tab) | Cell |
|---|---|---|---|
| case (`Col / Patient`) | fills | الحالة / Case | 2 lines: title Label sm (AR Label sm 14 Medium) + meta Caption muted (Inter 12/16, RLM-prefixed in AR) |
| who (`Col / Doctor`) | 200 | Active & Drafts: المستفيد / Beneficiary · In progress & Completed: المزود / Provider | Body sm |
| date (`Col / Date`) | 170 | Active: آخر موعد للعروض / Offers deadline · In progress: موعد العلاج / Treatment date · Completed: اكتملت في / Completed on · Drafts: آخر تحديث / Last updated | Body sm, Hijri «10 رجب 1448» / "10 Rajab 1448" (no Gregorian) |
| status (`Col / Status`) | 130 | الوضع / Status | Badge **soft** (radius md, Label xs) |
| amount (`Col / Amount`) | 120 | Active & Drafts: الميزانية / Budget · In progress: قيمة العرض / Offer total · Completed: المدفوع / Paid | Price style (SemiBold 16) «48,000 ر.س» / "SAR 48,000"; «—» when no budget |
| actions (`Col / Actions`) | 48 | (empty) | Icon Button ghost sm 32 `more` (aria «خيارات CH-0318»), opens the Row menu (§4.5) |
Whole row clickable (`rowHref`) → `/cases/[id]`.

Rows per tab (exact copy; badge tone in brackets):

Active:
| Title AR / EN | Meta AR / EN | Who | Date | Status | Amount |
|---|---|---|---|---|---|
| استبدال مفصل الركبة الكامل / Total knee replacement | ‏CH-0318 · جراحة العظام · الرياض / CH-0318 · Orthopaedics · Riyadh | سعد الدوسري / Saad Al-Dosari | 10 رجب 1448 | 4 عروض مغلقة / 4 sealed offers [Info] | 48,000 ر.س |
| عملية الماء الأبيض (العين اليمنى) / Cataract surgery (right eye) | ‏CH-0321 · طب العيون · الرياض / CH-0321 · Ophthalmology · Riyadh | هيلة العتيبي / Haila Al-Otaibi | 5 رجب 1448 | 3 عروض تنتظركم / 3 offers waiting [Warning] | 9,500 ر.س |
| قسطرة قلبية تشخيصية / Diagnostic cardiac catheterisation | ‏CH-0322 · أمراض القلب · الرياض / CH-0322 · Cardiology · Riyadh | عبدالعزيز الشهري / Abdulaziz Al-Shehri | 3 رجب 1448 | عند اللجنة / With committee [Primary soft] | 14,000 ر.س |

In progress:
| Title | Meta (specialty · beneficiary) | Provider | Treatment date | Status | Offer total |
|---|---|---|---|---|---|
| تثبيت فقرات قطنية / Lumbar spinal fusion | ‏CH-0309 · جراحة المخ والأعصاب · فاطمة الزهراني / CH-0309 · Neurosurgery · Fatimah Al-Zahrani | مستشفى رواء التخصصي / Rawa Specialist Hospital | 28 جمادى الآخرة 1448 / 28 Jumada II 1448 | بانتظار تأكيدكم / Awaiting your confirmation [Warning] | 62,400 ر.س |
| زراعة أسنان (4 غرسات) / Dental implants (4 implants) | ‏CH-0312 · طب الأسنان · محمد العنزي / CH-0312 · Dentistry · Mohammed Al-Anazi | مركز ابتسامة نجد لطب الأسنان / Najd Smile Dental Centre | 13 رجب 1448 | محجوز · دُفع العربون / Booked · deposit paid [Info] | 18,900 ر.س |

Completed (all badges «مكتملة» / "Completed" [Success]):
| Title | Meta | Provider | Completed on | Paid |
|---|---|---|---|---|
| استئصال المرارة بالمنظار / Laparoscopic gallbladder removal | ‏CH-0295 · الجراحة العامة · نوال الحربي / CH-0295 · General surgery · Nawal Al-Harbi | مستشفى رواء التخصصي | 23 جمادى الآخرة 1448 | 16,540 ر.س |
| إصلاح الفتق الإربي / Inguinal hernia repair | ‏CH-0288 · الجراحة العامة · خالد السبيعي / CH-0288 · General surgery · Khalid Al-Subaie | مستشفى سما الطبي / Sama Medical Hospital | 15 جمادى الآخرة 1448 | 11,800 ر.س |
| علاج طبيعي بعد جلطة (12 جلسة) / Post-stroke physiotherapy (12 sessions) | ‏CH-0279 · العلاج الطبيعي · منيرة الشمري / CH-0279 · Physiotherapy · Munirah Al-Shammari | مركز حركة للعلاج الطبيعي / **EN frame** Haraka Physio Centre | 30 جمادى الأولى 1448 / 30 Jumada I 1448 | 4,800 ر.س |
| استئصال اللوزتين واللحمية / Tonsil and adenoid removal | ‏CH-0270 · الأنف والأذن والحنجرة · ريان المالكي / CH-0270 · ENT · Rayan Al-Malki | مستشفى سما الطبي | 17 جمادى الأولى 1448 | 7,350 ر.س |

Drafts & cancelled:
| Title | Meta | Beneficiary | Last updated | Status | Budget |
|---|---|---|---|---|---|
| تنظير القولون التشخيصي / Diagnostic colonoscopy | ‏CH-0324 · الجهاز الهضمي · الرياض / CH-0324 · Gastroenterology · Riyadh | عبدالله القرني / Abdullah Al-Qarni | 5 رجب 1448 | مسودة / Draft [Secondary soft] | — |
| عملية الماء الأبيض (العين اليسرى) / Cataract surgery (left eye) | ‏CH-0290 · طب العيون · تكفّلت فيها جهة ثانية / CH-0290 · Ophthalmology · Covered by another body | هيلة العتيبي | 21 جمادى الآخرة 1448 | ملغاة / Cancelled [Destructive soft] | 9,000 ر.س |
| سماعات طبية للأذنين / Hearing aids (both ears) | ‏CH-0283 · السمعيات · الرياض / CH-0283 · Audiology · Riyadh | سلطان الحربي / Sultan Al-Harbi | 10 جمادى الآخرة 1448 | انتهت بدون عروض / Closed with no offers [Warning] | 12,000 ر.س |
(Cancelled meta shows the cancel reason instead of the city.)

**768 = case cards** (not a table): one `CaseCard` per row (padding 16, gap 12): top row = title (Label, fills) · status Badge soft · Ghost sm `more` (Row menu); meta Caption muted; Separator; 3 lines (gap 8), each = icon 16 muted + label Caption muted (fills) + value Label sm at the end:
- Line 1 icon `profile-2-user` (Active, Drafts) / `hospital` (In progress, Completed), label = the "who" column header.
- Line 2 icon `calendar`, label = the date column header.
- Line 3 icon `wallet-money`, label = the amount column header.
- Whole card → detail (768 frames link CH-0318 → 2009:9254; CH-0324 card → Publish 1 768).

### 3.2 Publish a case `/cases/new` (3 steps)

Shared: under the header a **Steps card** (Card padding 16 × 24) holding `compositions/shared/step-indicator.jsx` `StepIndicator` (3 steps, connector `line`): «تفاصيل الحالة · التقرير الطبي · الدفع والمراجعة» / "Case details · Medical report · Payment & review". **At 768 all three labels are shown** → `compactLabels={false}`. Done steps = primary + `tick-circle`; connector primary once passed.
Body row: form column (groups gap 16) + side card 360. Form groups = `portal/auth/register/shared.jsx` `GroupCard` (Title 18 + optional desc Body sm muted; rows separated by `Separator`; two fields side by side in one row = 2 equal columns, gap 16). Fields = `ui/field.jsx` (`Field` + `FieldLabel` Label sm + control + hint Caption muted).
Action row (under the form column, not under the side card): AR `justify-between` (primary at the right edge, outline at the left edge of the form column); **EN both right-aligned** (Secondary then Primary). At 768 the action row is the last thing on the page, full width, same split.

#### Step 1 · Case details (2009:5458 / 2009:7133 · EN 2013:14986 / 2013:17050)
1. Group «المستفيد» / "Beneficiary": Field «المستفيد» / "Beneficiary" → Select (`nabdi/responsive-select.jsx`; Combobox would suit 46 beneficiaries — UNSURE, Figma draws a Select) value «سعد الدوسري · B-0142» / "Saad Al-Dosari · B-0142"; hint «اسمه وهويته ما يوصلون للمزودين لين تختارون مزود.» / "Their name and ID reach a provider only after you choose them."
2. Group «الإجراء المطلوب» / "Requested procedure":
   - Row: «التخصص» / "Specialty" → Select «جراحة العظام» / "Orthopaedics" · «المدينة» / "City" → Select «الرياض» / "Riyadh".
   - Separator. «الإجراء» / "Procedure" → `ui/input` «استبدال مفصل الركبة الكامل (اليسرى)» / "Total knee replacement (left)".
   - Separator. «وصف للمزود» / "Description for providers" → `ui/textarea` (≈96 h) «يعاني من خشونة متقدمة في الركبة اليسرى، ويحتاج استبدال كامل للمفصل مع تنويم وعلاج طبيعي بعد العملية.» / "Advanced osteoarthritis in the left knee. Needs a full joint replacement with a hospital stay and physiotherapy after surgery."
   - Separator. «الأولوية» / "Priority" → RadioGroup, 2 `nabdi/choice-row.jsx` radios side by side (each flex-1): «عادية · خلال شهر» / "Normal · within a month" (**selected**) · «مستعجلة · خلال أسبوع» / "Urgent · within a week".
3. Group «العروض» / "Offers", one row: «آخر موعد للعروض» / "Offers deadline" → `nabdi/date-field.jsx` DateField (Hijri, short display drawn «10 رجب 1448» / "10 Rajab 1448", `calendar-1` at the end), hint «19 ديسمبر 2026 · العروض تبقى مغلقة لين هالتاريخ» / "19 Dec 2026 · Offers stay sealed until then" · «الميزانية التقديرية (اختياري)» / "Estimated budget (optional)" → input drawn as plain Input value «48,000 ر.س» / "SAR 48,000" (code: `nabdi/currency-input.jsx`, UNSURE — Figma has no suffix divider), hint «لكم بس، ما يشوفها المزود» / "For you only. Providers don’t see it".
4. Actions: primary «كمّل» / "Continue" → Step 2 · outline «احفظ كمسودة» / "Save as draft" → draft toast (stays).
5. Side card «وش يشوف المزود؟» / "What providers see" (Separators between items; item = icon 18 + Label sm title + optional Caption muted desc):
   - `tick-circle` success: «التخصص والإجراء والمدينة» / "Specialty, procedure and city"
   - `tick-circle` success: «العمر والجنس» / "Age and sex"
   - `tick-circle` success: «التقرير الطبي بعد إخفاء البيانات الشخصية» / "The medical report, with personal data removed"
   - `tick-circle` success: «آخر موعد للعروض» / "Offers deadline"
   - `eye-slash` destructive: «اسم المستفيد وهويته وجواله» / "Beneficiary name, ID and mobile" — «تنكشف للمزود اللي تختارونه بس» / "Shown only to the provider you choose"
   - `eye-slash` destructive: «الميزانية التقديرية» / "Estimated budget" — «لكم بس» / "For you only"

**State · Publish 1 errors** (2009:11219 / EN 2013:23232): same screen, Procedure input **empty + invalid** (destructive border) with hint (destructive) «اكتبوا الإجراء المطلوب» / "Enter the requested procedure"; deadline value «4 رجب 1448» / "4 Rajab 1448" with hint (destructive) «الموعد راح، اختاروا تاريخ بعد اليوم» / "That date has passed. Choose a date after today" — the DateField border itself is **not** drawn invalid (code: set `invalid` too; UNSURE). No error summary alert. No links besides the Language Switch.

#### Step 2 · Medical report (2009:6185 / 2009:7515 · EN 2013:15674 / 2013:17619)
1. Group «التقرير الطبي» / "Medical report", desc «ارفعوا التقرير والأشعة. نفحصها ونخفي أي اسم أو رقم هوية قبل ما يشوفها المزود.» / "Upload the report and imaging. We check them and hide any name or ID before providers see them."
   - `compositions/cases/documents.jsx` `Dropzone` (dashed, muted 40 %, radius lg, padding 24 × 16): `document-upload` 24 primary, «اسحبوا الملفات هنا أو اختاروها من جهازكم» / "Drag files here or choose them from your device", Outline sm «اختاروا ملف» / "Choose a file" (→ **Personal data found** dialog), hint «ملف PDF أو صورة · لين 10 ميجا للملف» / "PDF or image · up to 10 MB each". Multi-file.
   - Separator. `DocRow` state `anonymised`: tile `document-text`, «تقرير-العظام.pdf» / "orthopaedic-report.pdf", meta «ملف PDF · صفحتين · 1.1 ميجا» / "PDF · 2 pages · 1.1 MB", Badge success soft «انخفت البيانات» / "Anonymised", Outline sm `eye` «شوف» / "View" (no link).
   - Separator. DocRow tile `gallery`, «أشعة-الركبة.jpg» / "knee-x-ray.jpg», «صورة JPG · 2.4 ميجا» / "JPG · 2.4 MB", «انخفت البيانات», «شوف».
   - Separator. `AnonymisationCheck` (Alert success, `tick-circle`): «فحصنا الملفين: ما فيها اسم أو رقم هوية أو رقم ملف طبي.» / "We checked both files: no name, ID number or medical record number."
2. Group «معلومات للمزود» / "Information for providers": Row «العمر» / "Age" → Input «64 سنة» / "64 years" · «الجنس» / "Sex" → Select «ذكر» / "Male"; Separator; «التشخيص» / "Diagnosis" → Textarea «خشونة متقدمة في الركبة اليسرى (الدرجة الرابعة) مع تشوّه بسيط. جرّب العلاج الدوائي والطبيعي 8 شهور بدون تحسّن.» / "Advanced left knee osteoarthritis (grade 4) with mild deformity. 8 months of medication and physiotherapy without improvement."; Separator; «أمراض مزمنة» / "Chronic conditions" → Input «سكري النوع الثاني، ضغط الدم» / "Type 2 diabetes, high blood pressure".
3. Declaration ChoiceRow checkbox (**checked**), outside the cards: «أقرّ إن الملفات والمعلومات ما فيها اسم المستفيد أو هويته» / "I confirm the files and details contain no beneficiary name or ID".
4. Actions: «كمّل» / "Continue" → Step 3 · «رجوع» / "Back" → Step 1.
5. Side card «كيف نخفي البيانات؟» / "How we hide personal data" (icons primary 18):
   - `scan` «نقرأ كل صفحة» / "We read every page" — «نلقى الاسم ورقم الهوية والجوال ورقم الملف» / "We find names, ID, mobile and record numbers"
   - `shield-tick` «نغطّيها قبل النشر» / "We cover them before publishing" — «المزود يشوف نسخة بدون بيانات شخصية» / "Providers see a copy without personal data"
   - `eye` «تراجعونها بنفسكم» / "You check it yourselves" — «اضغطوا «شوف» قبل ما تكمّلون» / "Tap View before you continue"

#### Step 3 · Payment & review (2009:6709 / 2009:7911 · EN 2013:16373 / 2013:18203)
1. Group «الدفع» / "Payment":
   - Switch ChoiceRow (control `switch`, **on**, switch at the logical end): «احجزوا المبلغ في نبضي لين يتنفّذ العلاج» / "Hold the amount in Nabdi until treatment is done" — desc «العربون يندفع عند الحجز، والباقي يبقى محجوز في نبضي ويوصل المزود بعد تأكيدكم.» / "The deposit is paid on booking. The rest stays held in Nabdi and reaches the provider after you confirm."
   - Separator. Row: «العربون عند الحجز» / "Deposit on booking" → Select «30%», hint «من سياسة الجمعية» / "From the charity policy" · «طريقة الدفع» / "Payment method" → Select «تحويل بنكي عبر نبضي» / "Bank transfer through Nabdi".
   - Separator. Money row (label Body sm muted start · value Label end): «العربون · بعد اختيار العرض» / "Deposit · after choosing an offer" — «30%».
   - Separator. «الباقي · بعد العلاج وتقرير ما بعد العلاج» / "The rest · after treatment and the post-treatment report" — «70%».
2. Group «اللجنة» / "Committee": ChoiceRow checkbox (**unchecked**) «أرسلوا العروض للجنة قبل الاختيار» / "Send the offers to the committee before choosing" — desc «قاعدة الجمعية: اللجنة تعتمد الحالات فوق 50,000 ر.س. هالحالة تحتها، فالإرسال اختياري.» / "Charity rule: the committee approves cases over SAR 50,000. This case is below, so it’s optional."
3. Group «راجعوا الحالة» / "Review the case", head = title + Outline sm `edit-2` «عدّل» / "Edit" (→ Step 1) at the logical end; 6 label/value rows with Separators (`InfoRows`):
   - «المستفيد» / "Beneficiary" — «سعد الدوسري · مخفي عن المزودين» / "Saad Al-Dosari · hidden from providers"
   - «الإجراء» / "Procedure" — «استبدال مفصل الركبة الكامل (اليسرى)» / "Total knee replacement (left)"
   - «التخصص والمدينة» / "Specialty and city" — «جراحة العظام · الرياض» / "Orthopaedics · Riyadh"
   - «الأولوية» / "Priority" — «عادية · خلال شهر» / "Normal · within a month"
   - «آخر موعد للعروض» / "Offers deadline" — «10 رجب 1448» / "10 Rajab 1448"
   - «الملفات» / "Files" — «ملفين بدون بيانات شخصية» / "2 files without personal data"
4. Declaration ChoiceRow checkbox (**checked**): «أقرّ إن المعلومات صحيحة، وإن المستفيد موافق على مشاركة تقريره بدون اسمه» / "I confirm the details are correct and the beneficiary agrees to share their report without their name".
5. Actions: primary with `send-2` «انشر الحالة» / "Publish case" → published toast → (after delay) Detail Summary · outline «رجوع» / "Back" → Step 2.
6. Side card «بعد النشر» / "After you publish" (icons primary):
   - `send-2` «نبلغ المزودين المطابقين» / "We notify matching providers" — «جراحة العظام في الرياض» / "Orthopaedics in Riyadh"
   - `lock` «توصلكم العروض مغلقة» / "Offers arrive sealed" — «ما أحد يشوفها قبل الموعد» / "Nobody sees them before the deadline"
   - `calendar-tick` «تنفتح كلها 10 رجب 1448» / "All open on 10 Rajab 1448" — «19 ديسمبر 2026» / "19 Dec 2026"
   - `task` «تقارنون وتختارون» / "You compare and choose" — «مع ملخص محايد من نبضي» / "With a neutral summary from Nabdi"

### 3.3 Case detail CH-0318 · Summary `/cases/CH-0318?tab=summary` (2009:8287 / 2009:9254 · EN 2013:18771 / 2013:20220)
1. **Status banner** = `compositions/cases/countdown-banner.jsx` `CountdownBanner` / `StatusBanner` with progress: lock IconTile 40 · title «العروض مغلقة لين 10 رجب 1448» / "Offers are sealed until 10 Rajab 1448" · text «وصلتكم 4 عروض من مزودين معتمدين. تنفتح كلها مع بعض بعد 4 أيام، وما أحد يقدر يشوفها قبل.» / "You have 4 offers from approved providers. They all open together in 4 days, and nobody can see them before." · StatusPill warning `timer-1` «باقي 4 أيام» / "4 days left" · DS Progress **60 %** (fill from the logical start) · labels «انتشرت 1 رجب 1448» / "Published 1 Rajab 1448" (start) and «تنفتح 10 رجب 1448» / "Opens 10 Rajab 1448" (end).
2. Body row (main + side 360):
   - Main card «تفاصيل الحالة» / "Case details" — `InfoRows` (py 10, Separators):
     - «التخصص» / "Specialty" — «جراحة العظام» / "Orthopaedics"
     - «الإجراء» / "Procedure" — «استبدال مفصل الركبة الكامل (اليسرى)» / "Total knee replacement (left)"
     - «المدينة» / "City" — «الرياض» / "Riyadh"
     - «الأولوية» / "Priority" — «عادية · خلال شهر» / "Normal · within a month"
     - «آخر موعد للعروض» / "Offers deadline" — «10 رجب 1448 · 19 ديسمبر 2026» / "10 Rajab 1448 · 19 Dec 2026"
     - «الميزانية التقديرية» / "Estimated budget" — «48,000 ر.س · لكم بس» / "SAR 48,000 · for you only"
     - «نشرتها» / "Published by" — «نورة القحطاني · 1 رجب 1448» / "Noura Al-Qahtani · 1 Rajab 1448"
   - Main card «اللي يشوفه المزود» / "What providers see", head badge success soft «بدون بيانات شخصية» / "No personal data": Label sm «رجل، 64 سنة · سكري النوع الثاني، ضغط الدم» / "Male, 64 · Type 2 diabetes, high blood pressure"; Body sm muted diagnosis (same text as Step 2); DocRow (no button) «تقرير-العظام.pdf» — «ملف PDF · صفحتين» / "PDF · 2 pages" — «انخفت البيانات»; DocRow `gallery` «أشعة-الركبة.jpg» — «صورة JPG» / "JPG image" — «انخفت البيانات».
   - Side card «المستفيد» / "Beneficiary", head badge secondary soft «مخفي عن المزودين» / "Hidden from providers": person row (Avatar 40 initials «سد» / "SD" primary-soft + name Label «سعد الدوسري» / "Saad Al-Dosari" + Caption «‏B-0142 · رجل، 64 سنة» / "B-0142 · Male, 64"); rows «الجوال» / **EN frame "Mobile"** (en-dict "Phone") — «‪05•• ••• 412‬» (LTR embed U+202A…U+202C); «يوصل اسمه» / **EN frame "Name shown to"** — «المزود اللي تختارونه بس» / **EN frame "Chosen provider only"** (en-dict "Name shared with" / "Only the provider you choose").
   - Side card «الدفع» / "Payment": «الحجز في نبضي» / "Hold in Nabdi" — «مفعّل» / "On"; «العربون» / "Deposit" — «30% بعد الاختيار» / "30% after choosing"; «طريقة الدفع» / "Payment method" — «تحويل بنكي عبر نبضي» / "Bank transfer through Nabdi".
   - Side card «مراحل الحالة» / "Case stages" = `compositions/money/timeline.jsx` `TimelineCard`: done «انتشرت الحالة» / "Case published" — «1 رجب 1448»; current «تجمع العروض» / "Collecting offers" — «4 عروض مغلقة» / "4 sealed offers"; future «تنفتح العروض» / "Offers open" — «10 رجب 1448»; future «تختارون مزود» / "You choose a provider"; future «الدفع والتنفيذ» / "Payment & execution".

### 3.4 Case detail · Documents & log `?tab=documents` (2009:8799 / 2009:9701 · EN 2013:19521 / 2013:20834)
Two equal-height cards (1440) / stacked (768):
1. Card «المستندات» / "Documents" = `DocsCardHead` (title + Outline sm `document-upload` «أضف مستند» / "Add document" → Add document dialog) + desc «المستندات الداخلية ما تنرسل للمزود أبد، حتى بعد الاختيار.» / "Internal documents are never sent to providers, even after you choose." + 4 DocRows (no buttons, Separators):
   - `document-text` «تقرير-العظام.pdf» — «ملف PDF · صفحتين · يشوفه المزود» / "PDF · 2 pages · shared with providers" — Badge success «انخفت البيانات» / "Anonymised"
   - `gallery` «أشعة-الركبة.jpg» — «صورة JPG · يشوفها المزود» / "JPG · shared with providers" — «انخفت البيانات»
   - `profile-circle` «هوية المستفيد» / "Beneficiary ID" — «صورة JPG · للجمعية بس» / "JPG · charity only" — Badge secondary «داخلي» / "Internal"
   - `document-text` «دراسة الحالة الاجتماعية» / "Social assessment" — «ملف PDF · للجمعية بس» / "PDF · charity only" — «داخلي»
2. Card «سجل الحالة» / "Case log" = `ListRow`s (IconTile 40 primary + Label 16 + Caption muted, Separators), newest first:
   - `ticket-discount` «وصل عرض رابع (مغلق)» / "A fourth offer arrived (sealed)" — «6 رجب 1448 · 9:10 ص» / "6 Rajab 1448 · 9:10 AM"
   - `ticket-discount` «وصل عرض ثالث (مغلق)» / "A third offer arrived (sealed)" — «5 رجب 1448 · 4:32 م» / "5 Rajab 1448 · 4:32 PM"
   - `ticket-discount` «وصل أول عرضين (مغلقة)» / "The first two offers arrived (sealed)" — «3 رجب 1448 · 11:05 ص» / "3 Rajab 1448 · 11:05 AM"
   - `send-2` «أرسلنا الحالة لـ 9 مزودين في الرياض» / "We sent the case to 9 providers in Riyadh" — «2 رجب 1448 · 8:40 ص» / "2 Rajab 1448 · 8:40 AM"
   - `clipboard-text` «نورة القحطاني نشرت الحالة» / "Noura Al-Qahtani published the case" — «1 رجب 1448 · 1:15 م» / "1 Rajab 1448 · 1:15 PM"
   - `shield-tick` «فحصنا الملفات وأخفينا البيانات الشخصية» / "We checked the files and hid personal data" — «1 رجب 1448 · 1:12 م» / "1 Rajab 1448 · 1:12 PM"

### 3.5 Case detail · Offers (sealed) `?tab=offers` (2017:22114 / 2017:22563 · EN 2019:30783 / 2019:31478)
1. `StatusBanner` **without progress** (gap 8): lock tile · «4 عروض مغلقة لين 10 رجب 1448» / "4 offers sealed until 10 Rajab 1448" · «تنفتح كلها مع بعض، وتقارنونها بعدها مع ملخص نبضي.» / "They all open together, then you compare them with a Nabdi summary." · pill «باقي 4 أيام» / "4 days left".
2. `SealedOfferGrid` of 4 `SealedOfferCard`s (4 per row at 1440, **2 per row at 768**, equal height): lock tile · «مغلق» / "Sealed" · gold Offer-soft badge «العرض 1…4» / "Offer 1…4" · arrival Caption: «وصل 3 رجب · 11:05 ص» / "Arrived 3 Rajab · 11:05 AM", «وصل 3 رجب · 11:40 ص» / "Arrived 3 Rajab · 11:40 AM", «وصل 5 رجب · 4:32 م» / "Arrived 5 Rajab · 4:32 PM", «وصل 6 رجب · 9:10 ص» / "Arrived 6 Rajab · 9:10 AM" (no year in the frames; en-dict also holds a with-year variant that is not drawn) · 3 static skeleton pairs · note «المزود والسعر مخفيين لين الموعد» / "Provider and price hidden until the deadline".
3. `SealedExplainer` card «ليش العروض مغلقة؟» / "Why are offers sealed?" — «عشان كل المزودين ينافسون بعدل: ما أحد يشوف سعر غيره، ولا يقدر يعدّل عرضه بعد ما ينفتح.» / "So every provider competes fairly: nobody sees another’s price, and nobody can change an offer after it opens." (**messages/ar/portal/cases.json `sealed.whyText` has «يتنافسون» — Figma says «ينافسون»; fix the message.**)

### 3.6 States (1440)
- **Loading** (2009:10108 / EN 2013:21402): page top stays; 4 stat-card skeletons (big block + 2 lines); one table card with **5** skeleton rows (avatar circle + 2 lines at the start, two 2-line cells at the end). No filter bar. AFTER_DELAY → Active (log: 2 s). `StateSkeleton` has no matching kind (`table7` = 7 plain rows, no KPIs) → GAP.
- **Empty** (2009:10527 / EN 2013:22046): `ui/empty.jsx` in a card, icon tile `clipboard-text`; title «ما نشرتوا أي حالة للحين» / "You haven’t published a case yet"; body «انشروا أول حالة، ونوصلها للمزودين المعتمدين بدون اسم المستفيد. العروض توصلكم مغلقة لين الموعد اللي تحددونه.» / "Publish your first case and we send it to approved providers without the beneficiary’s name. Offers arrive sealed until your deadline."; primary (no icon) «انشر حالة» / "Publish a case" → Publish 1. No filter bar, no stats. (Already in `messages/*/cases.json`.)
- **Error** (2009:10887 / EN 2013:22643): `ui/alert.jsx` destructive, `info-circle`: «ما قدرنا نجيب الحالات» / "We couldn’t load your cases" — «تأكدوا من الاتصال وجرّبوا مرة ثانية. حالاتكم وعروضها محفوظة.» / "Check your connection and try again. Your cases and offers are safe."; under it at the start Outline `refresh` «جرّبوا مرة ثانية» / "Try again" → Active. No filter bar, no stats.
- **Publish 1 errors**: see §3.2.
- No loading/empty/error drawn for the publish wizard or the detail tabs.

## 4. Overlays

All dialogs = `nabdi/responsive-dialog.jsx` (dialog ≥ 768, bottom sheet below) except Cancel = `ui/alert-dialog.jsx`. Card radius xl, padding 24, gap 20, shadow lg. Header: Title (Title 18) + Description (Body sm muted) + close Icon Button ghost sm `nabdi-x` (32) at the logical end. Footer: buttons grouped at the logical end, gap 8 — AR visual `[Outline][Primary]` with primary rightmost; EN Outline then Primary.

### 4.1 Extend deadline (2011:7072 / EN 2013:23927), width 512 — from detail «مدّد الموعد», row menu, 768 detail ⋯
- Title «مدّد موعد العروض» / "Extend the offers deadline"; desc «المزودين اللي أرسلوا عروض يقدرون يعدّلونها لين الموعد الجديد.» / "Providers who sent offers can update them until the new deadline."
- Field «الموعد الجديد» / "New deadline" → DateField «15 رجب 1448» / "15 Rajab 1448"; hint «24 ديسمبر 2026 · تقدرون تمدّدون لين 14 يوم» / "24 Dec 2026 · you can extend by up to 14 days".
- Field «السبب» / "Reason" → Select «نبي عروض أكثر» / "We want more offers" (other options not drawn — GAP).
- Alert info (`info-circle`, title only): «نبلغ المزودين الأربعة بالموعد الجديد.» / "We tell the four providers about the new deadline."
- Footer: Outline «إلغاء» / "Cancel" → close · Primary «مدّد الموعد» / "Extend deadline" → extended toast. Close X → close.

### 4.2 Cancel case (alert, 2011:7217 / EN 2013:23986), width 440, no close X
- Title «تلغون الحالة CH-0318؟» / "Cancel case CH-0318?"; desc «العروض الأربعة تنحذف بدون ما تنفتح، ونبلغ المزودين. ما تقدرون ترجعون عنها.» / "The four offers are deleted without being opened, and we tell the providers. You can’t undo this."
- Footer: Outline «لا، خلّها» / "No, keep it" → close · **Destructive** «ألغِ الحالة» / "Cancel case" → cancelled toast (code: case → Drafts & cancelled tab; reason not asked — UNSURE).

### 4.3 Personal data found (2011:7299 / EN 2013:24014), width 512 — from Step 2 «اختاروا ملف»
- Title «لقينا بيانات شخصية في الملف» / "We found personal data in the file"; desc «في تقرير-العظام.pdf. نخفيها في النسخة اللي يشوفها المزود، والأصل يبقى عندكم.» / "In orthopaedic-report.pdf. We hide it in the copy providers see; the original stays with you."
- Findings list (gap 8): each row bg muted, radius lg, padding 10 × 12: `eye-slash` 16 destructive + Label sm finding (fills) + Caption muted location at the end:
  - «اسم المستفيد» / "Beneficiary name" — «صفحة 1 · السطر 3» / "Page 1 · line 3"
  - «رقم الهوية الوطنية» / "National ID number" — «صفحة 1 · السطر 4» / "Page 1 · line 4"
  - «رقم الجوال» / "Mobile number" — «صفحة 2 · السطر 18» / "Page 2 · line 18"
- Footer: Outline «ارفع ملف ثاني» / "Upload another file" → close · Primary «اخفها وكمّل» / "Hide it and continue" → hidden toast. Close X.

### 4.4 Add document (2011:7407 / EN 2013:24058), width 512 — from Documents «أضف مستند»
- Title «أضف مستند للحالة» / "Add a document to the case"; desc «اختاروا مين يشوفه. المستندات الداخلية ما تنرسل للمزود أبد.» / "Choose who sees it. Internal documents are never sent to providers."
- `Dropzone` (same copy as Step 2).
- RadioGroup of 2 ChoiceRow radios (title Label sm + desc Body sm muted): «يشوفه المزود» / "Shared with providers" — «نخفي البيانات الشخصية قبل ما يوصل» / "We hide personal data before it’s shared" (**selected**) · «داخلي للجمعية بس» / "Internal, charity only" — «ما يطلع لأي مزود» / "Never shown to any provider".
- Footer: Outline «إلغاء» / "Cancel" → close · Primary «أضف المستند» / "Add document" → doc toast. Close X.

### 4.5 Row menu (Active, 2011:7956 / EN I2013:13981) — `ui/dropdown-menu.jsx`, min-w 224, anchored under the row ⋯ (align end); bottom sheet below md
- Label (Label sm): «‏CH-0318 · استبدال مفصل الركبة» / "CH-0318 · Knee replacement" (short title, not the full title — GAP: no short title in seed).
- Items (32 h, icon 16 at the start): `eye` «شوف الحالة» / "View case" → Detail Summary · `edit-2` «عدّل الحالة» / "Edit case" → Publish 1 · `calendar-tick` «مدّد الموعد» / "Extend deadline" → Extend dialog · `copy` «انسخها كحالة جديدة» / "Copy as a new case" → Publish 1 · Separator · destructive `close-circle` «ألغِ الحالة» / "Cancel case" → Cancel alert.
- Clicking outside → closes (back to Active). Only CH-0318's menu is drawn; menus for deciding / committee / in-progress / completed / draft / cancelled rows are not drawn (GAP).

## 5. Toasts (`nabdi/notify.js`; title Label sm + description Caption; icon at the logical start)

| Toast | Tone / icon | AR title — body | EN title — body | Trigger |
|---|---|---|---|---|
| published 2011:7565 | success `tick-circle` | «انتشرت الحالة CH-0318» — «نبلغ المزودين المطابقين الحين، والعروض توصلكم مغلقة لين 10 رجب.» | "Case CH-0318 published" — "We’re notifying matching providers. Offers arrive sealed until 10 Rajab." | Step 3 «انشر الحالة» → then detail Summary (AFTER_DELAY, log 2 s) |
| draft 2011:7588 | success | «انحفظت المسودة» — «تلقونها في «مسودات وملغاة».» | "Draft saved" — "Find it under Drafts & cancelled." | «احفظ كمسودة» (Step 1; brief: any step) |
| extended 2011:7611 | success | «تمدّد الموعد» — «العروض تنفتح 15 رجب 1448.» | "Deadline extended" — "Offers open on 15 Rajab 1448." | Extend dialog primary |
| cancelled 2011:7640 | **info** `info-circle` | «انلغت الحالة» — «بلغنا المزودين وحذفنا العروض المغلقة.» | "Case cancelled" — "We told the providers and deleted the sealed offers." | Cancel alert destructive |
| hidden 2011:7663 | success | «أخفينا البيانات الشخصية» — «الملف جاهز للمزودين.» | "Personal data hidden" — "The file is ready for providers." | Personal data «اخفها وكمّل» |
| doc 2011:7686 | success | «انضاف المستند» — «يظهر في المستندات والسجل.» | "Document added" — "It’s now under Documents & log." | Add document primary |
| exported 2012:7515 | success | «جهّزنا ملف الحالات» — «نزل ملف Excel بالحالات الظاهرة.» | "Cases file ready" — "An Excel file of the listed cases has downloaded." | List «صدّر» (and 768 ⋯) |

Usage: `notify.success(t('toasts.published.title', { id }), { description: t('toasts.published.body', { date }) })`; `notify.info(...)` for cancelled. Toasts with a dynamic id/date: published (id, deadline without year), extended (new date with year), Cancel/Extend dialogs (count word «الأربعة» / "four").

## 6. Data drawn vs seed

Demo today = Tue 6 Rajab 1448 / 15 Dec 2026. Gregorian checks: 10 Rajab 1448 = 19 Dec 2026 ✓ · 15 Rajab = 24 Dec ✓ (seed `h()` helper).
The charity sees beneficiary **names** in its own portal (not anonymised); anonymisation is only towards providers («مخفي عن المزودين»).

| Case | Drawn | Seed | Match |
|---|---|---|---|
| CH-0318 | Total knee replacement (title) / «… (اليسرى)» (procedure); Ortho · Riyadh; Saad Al-Dosari B-0142, male 64; deadline 10 Rajab; budget 48,000; 4 sealed offers (3 Rajab 11:05, 11:40 · 5 Rajab 16:32 · 6 Rajab 09:10); priority normal; hold on; deposit 30 %; bank transfer through Nabdi; published by Noura 1 Rajab 1:15 PM; sent to 9 providers 2 Rajab 8:40 AM; files checked 1 Rajab 1:12 PM; mobile «05•• ••• 412» | status receiving, priority normal, deadline h(7,10), budget 48,000, hold true, publishedAt 13:15, publishedBy U-01, sentToProviders 9; offers OF-0318-1..4 times ✓; B-0142 64 m ✓ | ✓ except: **no** description, diagnosis, chronic conditions, files (2 anonymised + 2 internal), deposit % / payment method on the case, `sentAt` 2 Rajab 08:40, files-checked 1 Rajab 13:12, short title «استبدال مفصل الركبة» / "Knee replacement" (row-menu label) → add. **Mobile**: Figma gives Saad «05•• ••• 412», seed B-0142 has **no mobile**, and B-0151 Haila has `mobileMasked '05•• ••• 412'` → decide (UNSURE which is right) |
| CH-0321 | Cataract (right eye), Eye · Riyadh, Haila, deadline 5 Rajab, budget 9,500, «3 offers waiting» | deciding, h(7,5), 9,500, B-0151 | ✓ |
| CH-0322 | Cardiac cath, Cardio · Riyadh, Abdulaziz, deadline 3 Rajab, 14,000, With committee | committee, h(7,3), 14,000, B-0155 | ✓ |
| CH-0309 | Lumbar fusion, Neuro, Fatimah; Rawa; treatment 28 Jumada II; 62,400; «بانتظار تأكيدكم» | invoice, P-RAWA, 62,400, dates.surgery h(6,28), B-0117 | ✓ (badge label for status `invoice` = «بانتظار تأكيدكم» / "Awaiting your confirmation") |
| CH-0312 | Dental implants, Dentistry, Mohammed Al-Anazi; Najd Smile; 13 Rajab; 18,900; «محجوز · دُفع العربون» | booked, P-NAJD, 18,900, appointment 13 Rajab 10:30, B-0128 | ✓ |
| CH-0295 | Rawa · 23 Jumada II · 16,540 · Nawal | completed h(6,23), 16,540, B-0096 | ✓ |
| CH-0288 | Sama · 15 Jumada II · 11,800 · Khalid | ✓ | ✓ |
| CH-0279 | Haraka · 30 Jumada I · 4,800 · Munirah; EN provider "**Haraka Physio Centre**" | P-HARAKA name EN "Haraka Physiotherapy Centre" | **EN name mismatch** (log: shortened for column overflow; the 768 cards keep… UNSURE, en-dict has only "Haraka Physio Centre") |
| CH-0270 | Sama · 17 Jumada I · 7,350 · Rayan | ✓ | ✓ |
| CH-0236 | not shown in Completed (4 rows drawn) | completed, total 2,350 | **Extra seed row**: the Completed tab would show 5 rows and «5 حالات», Figma 4 («4 حالات»). Decide (hide from the list or accept 5) |
| CH-0324 | Colonoscopy, Gastro · Riyadh, Abdullah Al-Qarni, updated 5 Rajab, budget —, Draft | draft, budget null, updatedOn h(7,5), B-0160 | ✓ |
| CH-0290 | Cataract (left), Eye, «تكفّلت فيها جهة ثانية», Haila, 21 Jumada II, 9,000, Cancelled | cancelled, cancelReason ✓, 9,000, h(6,21) | ✓ |
| CH-0283 | Hearing aids, Audiology · Riyadh, Sultan Al-Harbi, 10 Jumada II, 12,000, Closed with no offers | noOffers ✓ | ✓ |

Stats vs computed (pre-choice seed):
- Active cases 3 ✓ (receiving + deciding + committee); «آخر حالة انتشرت 1 رجب» = latest `publishedAt` ✓.
- Offers to decide **5** «في حالتين» = CH-0321 3 open + CH-0322 2 open ✓ (count offers with status `open` on deciding/committee cases).
- In progress 2 ✓; «وحدة تنتظر تأكيدكم» = cases in `invoice` (CH-0309) ✓.
- **Held in Nabdi 81,300 «لحالتين في التنفيذ»** = funded total (62,400 + 18,900). Seed `money.js` comment: still held = funded − paid out = **56,910** (43,680 + 13,230); brief §6b defines held as funded − released; brief §6a says this stat predates CH-0321 (65,810 after choosing). → **Mismatch**: computed value will be 56,910 pre-choice, 65,810 after choosing Al-Ruya; Figma 81,300. Decide which definition the stat uses (funded vs still held).
- Sidebar count My cases 3 ✓.
- Detail progress 60 % drawn; computed elapsed = 5 of 9 days (1 → 10 Rajab) = 56 % (UNSURE whether to compute or use 60).
- Countdown «باقي 4 أيام» = 10 − 6 Rajab ✓.

## 7. Validation / business rules visible

- Publish step 1: beneficiary (Select of the charity's beneficiaries), specialty, city, procedure (**required**: error «اكتبوا الإجراء المطلوب»), description (no required mark drawn), priority radio normal (within a month) / urgent (within a week), offers deadline (**must be after today**: error «الموعد راح، اختاروا تاريخ بعد اليوم»), budget **optional**, visible **only to the charity** («لكم بس، ما يشوفها المزود», summary «· لكم بس»). No required asterisks drawn; only the two error messages are drawn (UNSURE which other fields are required — specialty/city/beneficiary surely; description UNSURE).
- Deadline hint always shows the Gregorian date + «العروض تبقى مغلقة لين هالتاريخ». Policy offers window (Settings: 7 days) not shown in the wizard (UNSURE whether the default deadline = today + 7).
- Step 2: files PDF / image ≤ **10 MB** each (`DOC_MAX_BYTES`; not the 5 MB `file-upload` default); every file is checked → state «انخفت البيانات» + success check alert when clean; **personal data found** → dialog listing finding + page/line, «اخفها وكمّل» hides it in the providers' copy (original kept). Age / sex / diagnosis / chronic conditions are the only medical data sent. Declaration checkbox (no-name-or-ID) — drawn checked; blocking state not drawn (code: Continue disabled until checked — UNSURE).
- Step 3: hold switch on by default (policy `holdByDefault`); deposit **30 % from the charity policy** (Select, so editable per case — UNSURE whether editable), rest 70 % after treatment + post-treatment report; payment method bank transfer through Nabdi (only option drawn). **Committee**: rule text «اللجنة تعتمد الحالات فوق 50,000 ر.س» → for budget < 50,000 the checkbox is optional (unchecked); above 50,000 it is required (code: checked + disabled with the rule text; not drawn — UNSURE copy). Threshold from `charity.committee.threshold` (50,000). Consent checkbox (details correct + beneficiary agrees to share the report without the name) — drawn checked.
- Save as draft: drawn on Step 1 only («احفظ كمسودة»); brief §6c: "Save as draft at any step" → Steps 2–3 have only «رجوع» (GAP: where the draft action sits on steps 2–3).
- Sealed offers: until the deadline (or every invited provider replied) the Offers tab shows only lock cards + count + arrival time; **no provider and no price** anywhere (row badge «4 عروض مغلقة», banner, log «(مغلق)»).
- Extend: new date + reason; «تقدرون تمدّدون لين 14 يوم» (max 14 days — from the current deadline or from today: UNSURE; drawn 10 → 15 Rajab); providers who sent offers can update them; all providers notified. Available on receiving cases (row menu + detail).
- Cancel: irreversible; sealed offers deleted unopened; providers told; case → Drafts & cancelled (status cancelled). Reason not asked in the dialog (the list meta shows a reason on CH-0290 — UNSURE where it comes from).
- Internal documents (beneficiary ID, social assessment) never go to providers, even after choosing; Add document asks Shared (anonymised) vs Internal.
- Name reveal: the beneficiary's name / ID / mobile go only to the chosen provider («يوصل اسمه · المزود اللي تختارونه بس»).
- Detail actions «عدّل الحالة» → Publish 1 (edit mode prefilled; GAP: no edit-mode copy/crumb drawn — crumb stays «انشر حالة»).

## 8. Flow (prototype links; AR = EN mirrored; every Language Switch → same frame in the other language)

- Lists: tabs ↔ each other; «انشر حالة» → Publish 1 (768 → Publish 1 768); «صدّر» / 768 ⋯ → exported toast; crumb «حالاتي» and sidebar «حالاتي» → Active.
- Active: row CH-0318 → Detail Summary; row ⋯ CH-0318 → Row menu frame. Rows CH-0321 / CH-0322 **not linked here** (→ Wave 4 offers pages). In progress / Completed rows **not linked** (→ Wave 5 Payment tab). Drafts: row CH-0324 → Publish 1 (edit draft); CH-0290 / CH-0283 not linked.
- 768: card CH-0318 → Detail Summary 768; card CH-0324 → Publish 1 768.
- Row menu: View → Detail Summary · Edit → Publish 1 · Extend → Extend dialog · Copy → Publish 1 · Cancel → Cancel alert · click outside → Active.
- Publish 1: «كمّل» → Step 2 · «احفظ كمسودة» → draft toast (auto-close). Publish 2: «اختاروا ملف» → Personal data found · «كمّل» → Step 3 · «رجوع» → Step 1. Publish 3: «عدّل» → Step 1 · «رجوع» → Step 2 · «انشر الحالة» → published toast → Detail Summary (1440); **768 «انشر الحالة» → Detail Summary 768 directly** (no toast).
- Detail (all tabs): «ألغِ الحالة» → Cancel alert · «مدّد الموعد» → Extend · «عدّل الحالة» → Publish 1 · tabs Summary ↔ Offers (sealed) ↔ Documents & log; «الدفع والتنفيذ» not linked · 768 ⋯ → Extend (placeholder) · round primary → Publish 1 768.
- Documents: «أضف مستند» → Add document.
- Dialogs: X / Outline → close; primary → swap to its toast; toasts auto-close (published → detail).
- States: Loading → Active after delay; Empty «انشر حالة» → Publish 1; Error «جرّبوا مرة ثانية» → Active.
- Not drawn (code decides): after cancel → stay on detail with the cancelled state or go to Drafts tab; after extend → banner shows the new date; after Add document → new row in Documents + a log entry; after publish (code) → new case CH-0325 in Active with «0 عروض» — no copy for a case with 0 offers (GAP).

## 9. GAPS vs DS / code

1. **768 case cards from a DataTable**: `DataTable` switches to cards only **below md (768)**; the 768 frames show cards at 768 (tables start at 1024). Needs a breakpoint option (`cardsBelow="lg"`) or a separate case-card list; and the card layout here (title + badge + ⋯ on one row, meta, separator, 3 icon lines label/value) differs from DataTable's mobile card (title/status/meta/amount). → new `CaseListCard` composition or DataTable mobile variant.
2. **Loading skeleton for Cases**: `StateSkeleton` has no "4 KPI + table with avatar + 2-line cells, 5 rows" kind (`table7` = 7 plain rows without KPIs). Add a `casesList` kind (Wave 1 route config uses `table7`).
3. **Side info list** («وش يشوف المزود؟», «كيف نخفي البيانات؟», «بعد النشر»): icon 18 (tone per item) + Label sm + optional Caption, Separators. `ListRow` uses a 40 IconTile — no bare-icon variant. Needs `IconList` / ListRow `bare` variant.
4. **Personal-data finding row** (muted rounded row: `eye-slash` destructive + label + location at the end) — no component.
5. **Person row** (Avatar 40 initials + name Label + Caption) inside a card — composed from `ui/avatar` (no PersonRow composition found).
6. **Form group card** = `GroupCard` lives in `portal/auth/register/shared.jsx`; promote to `compositions/shared` for Publish (also its `GregorianCaption`, `ActionRow`). Group head with an «عدّل» button (Review the case) not supported by GroupCard (title only) → add an `action` slot.
7. **Wizard action row** split: AR `justify-between`, EN right-aligned — differs from `portal/action-row.jsx` (end-aligned, below 1024 only); reuse the register ActionRow if it does the same.
8. **StatCard without delta**: check `StatCard` renders caption only when `delta` is absent (drawn: caption line, no badge).
9. **Row menu label** needs a case short title (not in seed); row menus for other statuses not drawn.
10. **Filter options** (specialty list, status list per tab) and **Extend reasons** not drawn; only «نبي عروض أكثر».
11. **Select vs Combobox** for the beneficiary picker (46 beneficiaries; DS rule: Combobox for long lists). Figma draws Select.
12. **Budget input**: CurrencyInput (suffix divider) vs drawn plain Input «48,000 ر.س». **Age input** «64 سنة» — plain Input with the unit in the value (code: number + unit suffix? UNSURE).
13. **DateField hint with Gregorian** is a free hint line «19 ديسمبر 2026 · …» (AR full month name, EN "19 Dec 2026"); `GregorianCaption` in auth renders Inter `2 Feb 2028` — the Cases frames use the **Arabic month name** in AR («19 ديسمبر 2026», «24 ديسمبر 2026»), unlike Auth.
14. **Committee required state** (budget ≥ 50,000) — no copy/visual drawn.
15. **Draft save on Steps 2–3**, **edit-mode** wizard (crumb/title/primary label «احفظ التعديلات»?) and **copy as new case** prefilled state — not drawn.
16. **Status badges** need tones Info soft and Destructive soft and Secondary soft (`ui/badge` tones exist per Wave 0 — confirm `info`).
17. `nabdi/file-upload.jsx` 5 MB default — use `documents.jsx` Dropzone (10 MB).
18. Message fix: `portal.cases.sealed.whyText` AR «يتنافسون» → «ينافسون».

## 10. Oddities / AR-EN differences / UNSURE

- EN stat 2 label: **EN frame "Offers to decide"**; en-dict maps «عروض تنتظر قراركم» to "Waiting for you" (the Offers tab label overwrote it in the dict). Use "Offers to decide".
- EN Beneficiary card: «الجوال» → **"Mobile"** (frame) vs en-dict "Phone"; «يوصل اسمه · المزود اللي تختارونه بس» → **"Name shown to · Chosen provider only"** (frame, log EN fix) vs en-dict "Name shared with · Only the provider you choose".
- EN Haraka: "Haraka Physio Centre" (frame + en-dict) vs seed "Haraka Physiotherapy Centre".
- Case stages last step: kit EN "Payment and treatment", **EN frame "Payment & execution"** (= tab name). Use the frame.
- Row-menu label uses a short title «استبدال مفصل الركبة» (not the list title «استبدال مفصل الركبة الكامل»).
- Toast «انلغت الحالة» is **info** (blue), the others success.
- Sealed arrival lines on the Offers tab drop the year («وصل 3 رجب · 11:05 ص»); the Case log keeps it («3 رجب 1448 · 11:05 ص»). The log merges offers 1+2 at 11:05 («وصل أول عرضين») though offer 2 arrived 11:40.
- Gregorian in Arabic text: Cases frames write «19 ديسمبر 2026» (Arabic month); brief §6a says Gregorian lines inside Arabic are Latin-only («15 Dec 2026»). Conflict → UNSURE (frame wins by the copy rule).
- Dialog count words are literal («المزودين الأربعة», «العروض الأربعة» / "four") — need number words for other counts (UNSURE copy).
- Publish 3 at 768 skips the toast and goes straight to the detail; 1440 shows the toast then the detail.
- 768 list ⋯ opens the export toast directly (no menu); 768 detail ⋯ goes to Extend — both placeholders (log).
- Detail page-top actions are the same on the sealed Offers tab; whether Cancel/Extend stay once offers open is Wave 4.
- Stat 4 «محجوز في نبضي 81,300» predates CH-0321 (brief §6a) and is the funded total, not the still-held amount (§6 mismatch).
- Progress 60 % hard-drawn; computed 56 %.
- Publish 1 errors: the deadline field border is not invalid in Figma; only its hint is red.
- Step 2 «شوف» buttons and the detail doc rows have no link (file viewer not designed).
- The «الدفع والتنفيذ» tab is visible on CH-0318 (receiving) with no destination — Wave 5 decides whether it is disabled before choosing (UNSURE).
- 768 frames show the rail (64) instead of the sidebar; header search hidden; breadcrumb kept.
