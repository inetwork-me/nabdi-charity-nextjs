# WAVE 6 · Beneficiaries map (Figma file C `ILMw6edxq16ccii1aKF5tt`, page «Beneficiaries» 2004:2)

Read-only map for coding Wave 6 part 1: `/beneficiaries?tab=all|active|archived`, `/beneficiaries/new`, `/beneficiaries/[id]?tab=details|cases|documents`, `/beneficiaries/[id]/edit`, their states, 3 overlays and 6 toasts. Made 2026-12-17. Nothing was changed in Figma or in the code.
AR copy = live Figma text (read-only plugin dump of every frame's visible TEXT nodes, shell excluded), cross-checked with the builder kit `D:\INetwork\Nabdi\Charity Portal\scripts\bene-kit.js` (`[AR, EN]` pairs). EN copy = the live EN frames. Where kit and frame differ the **frame** wins and it is marked.

## 0. Sources looked at

- Figma: page 2004:2 structure (5 sections, 48 frames + 32 captions); `use_figma` read-only dumps of every AR frame (structure, component sets + variants, text) and every EN frame (flat text); `get_screenshot` of AR Profile Details 1440 (2007:2056) and the Send dialog (2009:7724); `get_interaction_context` of all 5 sections (List 78 · Profile 46 · Add & edit 18 · States 48 · Overlays 26 = **216 links**); Dropdown Menu item variants (2009:7871); Empty sidebar counts.
- Disk: `CODE_CHAT_CHARITY_PORTAL_V1_BUILD.md` §5, §5c, §6a, §6e, §6f, §6h, §6i, §7; `docs/DESIGN_LOG.md` (Wave 5 Beneficiaries AR/EN entries, Wave 5 choices, flow → roles rows 3 and 12); `scripts/bene-kit.js`; `charity-portal-web/docs/WAVE1_SEED_MAP.md` §3, §3a, Conflicts 7, 9, 10, 22, 23; `docs/WAVE5_PAYMENTS_MAP.md` (format).
- Code: `src/data/seed/beneficiaries.js` (13 records), `src/data/seed/cases.js` (beneficiary links, CH-0236, CH-0312), `src/data/static-ids.js` (`beneficiaryParams`), `src/lib/domain/{records,roles,counts,case-actions,payment-actions}.js`, `src/components/portal/compositions/records/{send-to-beneficiary.jsx,charity-permissions.js}`, `src/components/modules/cases/payment/dialogs/send-dialog.jsx` (`beneficiaryContacts` adapter), `src/components/modules/cases/publish/publish-page.jsx` (archived filter), `src/components/portal/pages/{routes.js,states.jsx}`, the 4 placeholder pages under `src/app/[locale]/(app)/beneficiaries` (all `<ModulePage />`), `messages/{ar,en}/beneficiaries.json`, `messages/ar/portal/records.json` (send block).

## 1. Frame ids (confirmed on page 2004:2)

| Screen | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| List · All | 2006:5918 (h 1240) | 2006:7967 (h 2241) | 2011:5252 | 2011:8520 (h 2049) |
| List · With active cases | 2006:6669 | — | 2011:6734 | — |
| List · Archived | 2006:7346 | — | 2011:7671 | — |
| Profile B-0128 · Details | 2007:2056 (h 1336) | 2007:3503 (h 1708) | 2011:9502 (h 1254) | 2011:11565 (h 1622) |
| Profile · Cases | 2007:2629 | — | 2011:10203 | — |
| Profile · Documents | 2007:3029 | — | 2011:10848 | — |
| Add beneficiary | 2007:3907 (h 1445) | 2007:5095 (h 1733) | 2011:12130 (h 1389) | 2011:13563 (h 1671) |
| Edit details (B-0128) | 2007:4632 (h 1445) | — | 2011:12849 | — |

Sections: List 2006:2895 · Profile 2007:2055 · Add & edit 2007:3906 · States 2008:3976 · Overlays 2009:7642.

States (1440 only): Loading 2008:3977 / EN 2011:14168 · Empty (new charity) 2008:4452 / EN 2011:14816 · No search results 2008:4805 / EN 2011:15401 · Add errors 2008:5446 (h 1471) / EN 2011:16116.
Overlays: Send to beneficiary 2009:7724 (512 × 760) / EN 2011:16847 · Archive file (Alert Dialog 440) 2009:7852 / EN 2011:16941 · 768 profile ⋯ menu 2009:7871 / EN 2011:16969.
Toasts (360): saved 2009:7990 / EN 2011:17108 · saved · 768 2010:5241 / EN 2011:17210 · edited 2009:8012 / EN 2011:17135 · sent 2009:8034 / EN 2011:17151 · archived 2009:8062 / EN 2011:17167 · exported 2009:8084 / EN 2011:17194.

**48 frames** (24 AR + 24 EN twins). All brief §5c ids match; EN ids match the design log. 768 exists only for List All, Profile Details and Add (log: "768 list tabs (only All built at 768); Edit at 768 (menu → Edit 1440)") → code renders the other tabs / Edit at 768 with the same 768 layout.

## 2. Shared layout notes

- **Shell:** nav «المستفيدون» / "Beneficiaries" active; sidebar counts 3 / 2 / 4 (compute). In **Empty** the My cases / Pending offers counts are hidden (new charity) and Notifications 4 stays.
- **Breadcrumbs** (Portal Header): List «الرئيسية › المستفيدون» / "Home › Beneficiaries"; Profile «… › محمد العنزي» / "… › Mohammed Al-Anazi"; Add «… › أضف مستفيد» / "… › Add beneficiary"; Edit «الرئيسية › المستفيدون › محمد العنزي › عدّل البيانات» / "Home › Beneficiaries › Mohammed Al-Anazi › Edit details" (kit names the page «عدّل بيانات محمد العنزي», not drawn). Routes already have these crumbs (`crumbs.new`, `crumbs.edit`, `{ param: 'id' }` → page `crumbLabel` = short name).
- **Body:** content padding 32 (1440) / 24 (768), gap 24. Profile / Add / Edit 1440 = **Main 736 + Side 360**, gap 24 (Side on the logical end — in AR it is on the left). 768 = one column 656.
- **Cards:** list cards (title on the start side; optional badge or Outline sm button at the end; optional muted description line; rows separated by Separators). Info rows h 44: label muted at the start, value at the end.
- **Page actions per view** (AR visual right→left = primary, secondary, outline; EN = outline, secondary, primary):

| View | 1440 actions (code order: export · secondary · primary) | 768 | Prototype |
|---|---|---|---|
| List (all 3 tabs, Loading, Empty, No results) | Outline **sm** `export` «صدّر» / "Export" · Primary `add` «أضف مستفيد» / "Add beneficiary" | round Outline `more` «More actions» + round Primary `add` | Export → exported toast; Add → Add form. **768 ⋯ is wired straight to the exported toast** (no menu drawn) → code: ⋯ = Dropdown with «صدّر» only, or one Export item |
| Profile (all 3 tabs) | Outline **sm** `archive-tick` «أرشف الملف» / "Archive file" · Outline (default size) `edit-2` «عدّل البيانات» / "Edit details" · Primary `send-2` «أرسل له» / "Send to him" | round Outline `more` + round Primary `send-2` | Archive → Archive alert; Edit → Edit page; Send → Send dialog; 768 ⋯ → **More menu** (2009:7871) |
| Add / Edit / Add errors | **no tabs row, no page actions**; the form's own footer «إلغاء» (Outline) + Primary «احفظ المستفيد» / «احفظ التعديلات» at the end of the form | footer after the "Why we ask" card | Cancel → list (Add) / profile (Edit) |

  - `routes.js` already holds these (`/beneficiaries` export + `A.addBeneficiary`; `/beneficiaries/:id` archive/edit/send with abilities). Export has **no ability** today — see §7.
  - «أرسل له» is gendered: female beneficiary → «أرسل لها» / "Send to her" (not drawn; UNSURE copy, follow `{gender, select}` like the send block).
  - The edit button is drawn **Outline** (layer "Secondary", variant Outline) — not the Secondary variant.
- **768 profile ⋯ menu** (2009:7871, Dropdown Menu 224): label «محمد العنزي» / "Mohammed Al-Anazi"; items «عدّل البيانات» `edit-2` (Default) → Edit; «أرشف الملف» `archive-tick` (**Destructive** item) → Archive alert.

## 3. Screens

Conventions: AR described right→left; code uses logical order. Latin digits; B-numbers, CH ids, ID / mobile numbers and national address LTR (`<bdi>`); masked numbers in an LTR embed «‪…‬». Case-id lines in AR start with RLM «‏CH-0318 · …». Money «3,800 ر.س» / "SAR 3,800" (whole riyals drawn). Hijri first. Ages are **Hijri** ages (WAVE1 §3).

### 3.1 List (All 2006:5918 / 2006:7967 · EN 2011:5252 / 2011:8520)

Order: Tabs row → Filter bar → Stats → Table (1440) / Cards (768).

- **Tabs** (Segmented): «الكل · لهم حالات نشطة · مؤرشفون» / "All · With active cases · Archived" (no counts on tabs).
- **Filter bar** (Filter Bar Desktop, 1120 × 72): Search Input Group «دوّر بالاسم أو رقم الملف» / "Search by name or file number" with ⌘K kbd (636 wide) · Select «كل المدن» / "All cities" (180; layer named "Clinic") · Select «كل الأوضاع» / "All statuses" (160) · Outline `refresh` «مسح الفلاتر» / "Clear filters" (120). Result line: «46 مستفيد» / "46 beneficiaries" · Active «5 مستفيدين» / "5 beneficiaries" · Archived «9 مستفيدين» / "9 beneficiaries" (ICU plural; compute). Select options **not drawn** (cities: from the seed cities; statuses: the 4 badge labels — proposal).
  - 768: Filter Bar Mobile = Outline square icon `filter` (layer "Filters (3)", no count badge visible) + search (612). The filter sheet is **not drawn** → Bottom Sheet with the two Selects + Clear (DS rule).
- **Stats** (4 Stat Card Neutral; 768 = 2 × 2): «كل المستفيدين» / "All beneficiaries" **46** `profile-2-user` — «6 جدد هالشهر» / "6 new this month"; «لهم حالات نشطة» / "With active cases" **5** `clipboard-text` — «3 بانتظار العروض · 2 في التنفيذ» / "3 awaiting offers · 2 in treatment"; «اكتمل علاجهم» / "Treatment completed" **21** `tick-circle` — «من بداية 1448» / "Since the start of 1448"; «مؤرشفون» / "Archived" **9** `archive-tick` — «انتهى دعمهم أو انتقلوا» / "Support ended or moved away". Same 4 stats on every tab (not filtered by tab). Stats are not clickable in Figma.
- **Table** (1440; Table Row header h 40, rows h 60), columns (start → end): «المستفيد» / "Beneficiary" (570, grow: Avatar sm initials + name Label + sub Caption) · «المدينة والحي» / "City and district" (200) · «الحالات» / "Cases" (170) · «الوضع» / "Status" (130, Badge Soft) · actions (48, Icon Button Ghost sm `more`). The «آخر تحديث» column was dropped at 1440 (log). **Whole row → profile.** ⋯ row menu **not drawn / not wired**.
- **768 cards** (656, pad 16, gap 12): top = Avatar default + name + sub, status badge at the end; Separator; 3 lines (icon 16 + Caption label + Label sm value at the end): `location` «المدينة والحي» · `clipboard-text` «الحالات» · `calendar` «آخر تحديث» / "Last update". Whole card → profile. No ⋯ on cards.
- **Paging:** none drawn (8 of 46 rows shown, table ends). See §9.

Rows (All = 8; Active = first 5; same badge and cases text in every tab):

| id | AR name · sub | EN name · sub | City · district AR / EN | Cases AR | Cases EN 1440 table | Cases EN 768 card | Status | Last update (768) |
|---|---|---|---|---|---|---|---|---|
| B-0142 | سعد الدوسري · «64 سنة · ذكر · B-0142» | Saad Al-Dosari · "B-0142 · 64 · male" | الرياض · السويدي / Riyadh · Al-Suwaidi | ‏CH-0318 · العروض مغلقة | CH-0318 · offers sealed | same | Primary «حالة نشطة» / "Active case" | 1 رجب 1448 |
| B-0151 | هيلة العتيبي · 58 سنة · أنثى | Haila Al-Otaibi · 58 · female | الرياض · النسيم / Riyadh · Al-Naseem | ‏CH-0321 · عروض تنتظركم | **CH-0321 · 3 offers** | CH-0321 · offers waiting | Primary حالة نشطة | 5 رجب 1448 |
| B-0155 | عبدالعزيز الشهري · 52 سنة · ذكر | Abdulaziz Al-Shehri · 52 · male | الرياض · بدر / Riyadh · Badr | ‏CH-0322 · عند اللجنة | **CH-0322 · at committee** | CH-0322 · with committee | Primary حالة نشطة | 6 رجب 1448 |
| B-0117 | فاطمة الزهراني · 47 سنة · أنثى | Fatimah Al-Zahrani · 47 · female | الخرج · الخالدية / Al-Kharj · Al-Khalidiyah | ‏CH-0309 · الفاتورة النهائية | CH-0309 · final invoice | same | Info «في التنفيذ» / "In treatment" | 2 رجب 1448 |
| B-0128 | محمد العنزي · 39 سنة · ذكر | Mohammed Al-Anazi · 39 · male | الرياض · الشفا / Riyadh · Al-Shifa | ‏CH-0312 · محجوز 13 رجب | **CH-0312 · 13 Rajab** | CH-0312 · booked 13 Rajab | Info في التنفيذ | 4 رجب 1448 |
| B-0096 | نوال الحربي · 44 سنة · أنثى | Nawal Al-Harbi · 44 · female | الرياض · العزيزية / Riyadh · Al-Aziziyah | حالة مكتملة | 1 completed case | same | Secondary «بدون حالة» / "No open case" | 23 جمادى الآخرة 1448 |
| B-0102 | ريان المالكي · «9 سنوات · ذكر · وليّه عبدالله · B-0102» | Rayan Al-Malki · "B-0102 · 9 · male · guardian Abdullah" | الرياض · الملز / Riyadh · Al-Malaz | حالة مكتملة | 1 completed case | same | Secondary بدون حالة | 17 جمادى الأولى 1448 |
| B-0089 | منيرة الشمري · 71 سنة · أنثى | Munirah Al-Shammari · 71 · female | الدرعية · العمارية / Diriyah · Al-Ammariyah | حالة مكتملة | 1 completed case | same | Secondary بدون حالة | 30 جمادى الأولى 1448 |

(AR age word: «سنة» 11+, «سنوات» 3–10. EN puts the B-number first.)

### 3.2 With active cases (2006:6669 · EN 2011:6734)
Same page, tab 2 active, result «5 مستفيدين», rows B-0142 · B-0151 · B-0155 · B-0117 · B-0128 (= beneficiaries with a non-draft open case: receiving / deciding / committee → «حالة نشطة»; chosen → completed-not-yet → «في التنفيذ»).

### 3.3 Archived (2006:7346 · EN 2011:7671)
Result «9 مستفيدين». Column «المدينة والحي» becomes **«سبب الأرشفة» / "Reason archived"**. Badge Secondary «مؤرشف» / "Archived".

| id | AR | EN | Reason AR / EN | Cases AR / EN |
|---|---|---|---|---|
| B-0074 | خالد السبيعي · 36 سنة · ذكر | Khalid Al-Subaie · B-0074 · 36 · male | صار عنده تأمين / Now has insurance | حالة مكتملة / 1 completed case |
| B-0061 | سلطان القرني · 55 سنة · ذكر | Sultan Al-Qarni · 55 · male | انتقل خارج منطقة الجمعية / **Moved out of the area** (seed + kit: "Moved outside the charity’s area") | حالتين مكتملة / 2 completed cases |
| B-0048 | لطيفة الدوسري · 62 سنة · أنثى | Latifah Al-Dosari · 62 · female | طلبت إيقاف الدعم / Asked to stop support | ما عندها حالات / No cases |

Rows aren't wired in Figma (profile sample is active); code links them to their profiles (archived view, §3.6). Kit-only (not drawn): archived 768 card lines «سبب الأرشفة» + «أرشفته» / "Archived on" with the archive date.

### 3.4 Profile · Details (2007:2056 / 2007:3503 · EN 2011:9502 / 2011:11565)

- **Tabs** «البيانات · الحالات · المستندات» / "Details · Cases · Documents".
- **Profile head** (full-width card, gap 12): Avatar default «مع» + name Heading «محمد العنزي» + meta Body sm muted «39 سنة · ذكر · الرياض · الشفا · B-0128» / "B-0128 · 39 · male · Riyadh · Al-Shifa"; badges at the end: Info «في التنفيذ» / "In treatment" + Success «مؤهل لين 30 رمضان 1448» / "Eligible until 30 Ramadan 1448". Same head on all 3 tabs.
- **Main** (736):
  1. **«البيانات الشخصية» / "Personal details"**: «رقم الهوية» / "National ID" — «‪1•••••••437‬» (masked: first digit + 7 dots + last 3) · «تاريخ الميلاد» / "Date of birth" — «9 شوال 1408 · 39 سنة» / "9 Shawwal 1408 · 39 years" · «بالميلادي» / "Gregorian" — «24 مايو 1988» / "24 May 1988" · «الجنس» / "Sex" — «ذكر» / "Male" · «الجنسية» / "Nationality" — «سعودي» / "Saudi" · «الحالة الاجتماعية» / "Marital status" — «متزوج · 3 أطفال» / "Married · 3 children".
  2. **«التواصل» / "Contact"**: «الجوال» / "Mobile" — «‪05•• ••• 237‬» · «واتساب» / "WhatsApp" — «نفس رقم الجوال» / "Same as mobile" · «الإيميل» / "Email" — «ما عنده» / "None" · «يفضّل» / "Prefers" — «واتساب ثم SMS» / "WhatsApp, then SMS" · «رقم بديل» / "Alternative contact" — «زوجته نورة · ‪05•• ••• 902‬» / "His wife Noura · 05•• ••• 902" · «العنوان الوطني» / "National address" — «RSFA 3127 · الرياض» / "RSFA 3127 · Riyadh".
  3. **«التقييم الاجتماعي» / "Social assessment"** + head badge Secondary «داخلي» / "Internal"; desc «للجمعية بس، ما يوصل لأي مزود.» / "For the charity only. Never shared with providers."; rows «دخل الأسرة الشهري» / "Monthly household income" — «3,800 ر.س» / "SAR 3,800" · «أفراد الأسرة» / "Household size" — 5 · «التأمين الصحي» / "Health insurance" — «ما عنده» / "None" · «آخر تقييم» / "Last assessment" — «14 جمادى الأولى 1448 · أمل الغامدي» / "14 Jumada I 1448 · Amal Al-Ghamdi".
- **Side** (360):
  4. **«حالته الحالية» / "Current case"**: `calendar-tick` + «‏CH-0312 · زراعة أسنان (4 غرسات)» / "CH-0312 · Dental implants (4 implants)" + Caption «محجوز 13 رجب 1448 · مركز ابتسامة نجد» / "Booked 13 Rajab 1448 · Najd Smile" (AR full provider name, EN short). Not linked in Figma → code links to `/cases/CH-0312?tab=payment`.
  5. **«ملاحظات داخلية» / "Internal notes"**: desc «أمل الغامدي · 4 رجب 1448» / "Amal Al-Ghamdi · 4 Rajab 1448"; text «يخاف من التخدير، طلب يكون معه زوجته يوم الزراعة. نسّقنا مع المركز.» / "He’s anxious about anaesthesia and asked for his wife to be with him on the day. We arranged it with the centre." (No add-note control drawn; no «داخلي» badge on this card, though the title says internal.)
  6. **Alert Info** «اسمه وهويته وجواله ما يوصلون إلا للمزود اللي تختارونه لحالته.» / "His name, ID and mobile reach only the provider you choose for his case." (gendered: female «اسمها وهويتها وجوالها …» not drawn).
- **768 order:** Tabs row · Head · Personal · Contact · Social · Current case · Internal notes · Privacy Alert.

### 3.5 Profile · Cases (2007:2629 · EN 2011:10203)
- Main **«حالاته» / "His cases"**, desc «المجموع اللي صرفته الجمعية عليه: 21,250 ر.س» / "Total spent by the charity on him: SAR 21,250". Case rows (h 74): Icon tile `clipboard-text` 40 + title Label + meta Caption, badge, amount Label at the end:
  - «زراعة أسنان (4 غرسات)» — «‏CH-0312 · مركز ابتسامة نجد · محجوز 13 رجب 1448» / "CH-0312 · Najd Smile · booked 13 Rajab 1448" — Info «في التنفيذ» — **18,900 ر.س**
  - «علاج عصب وتلبيسة» / "Root canal and crown" — «‏CH-0236 · مركز ابتسامة نجد · اكتملت 8 صفر 1448» / "CH-0236 · Najd Smile · completed 8 Safar 1448" — Success «مكتملة» / "Completed" — **2,350 ر.س**
  - Rows not wired (other file) → `/cases/:id` (completed → Summary; in progress → Payment tab).
- Side **«ملخص» / "Summary"**: `clipboard-text` «حالتين» / "2 cases" — «وحدة في التنفيذ · وحدة مكتملة» / "1 in treatment · 1 completed"; `wallet-money` «21,250 ر.س» / "SAR 21,250" — «من 1447 لين الحين» / "Since 1447"; `calendar` «أول حالة 2 ذو الحجة 1447» / "First case 2 Dhu al-Hijjah 1447".
- Empty case list (beneficiary with no cases, e.g. B-0048) **not drawn**.

### 3.6 Profile · Documents (2007:3029 · EN 2011:10848)
- Main **«المستندات» / "Documents"** + head Outline sm `add` «أضف مستند» / "Add document" (dialog not drawn on this page → reuse the Cases «Add document» dialog, file B 2011:7407, UNSURE). Doc rows (h 74): Icon tile `document-text` + name Label + meta Caption + visibility badge + Outline sm `eye` «شوف» / "View" (not wired):
  - «الهوية الوطنية» / "National ID" — «3 رجب 1447 · ملف PDF» / "PDF · 3 Rajab 1447" — Secondary «داخلي» / "Internal"
  - «التقييم الاجتماعي» / "Social assessment" — «14 جمادى الأولى 1448 · ملف PDF» — «داخلي»
  - «تعريف بالراتب» / "Salary certificate" — «14 جمادى الأولى 1448 · صورة» / "Image · 14 Jumada I 1448" — «داخلي»
  - «تقرير الأسنان والأشعة المقطعية» / "Dental report and CT scan" — «‏CH-0312 · 28 جمادى الآخرة 1448» — **Success** «للمزود بعد الإخفاء» / "Shared, anonymised"
- Side **«مين يشوف المستندات؟» / "Who sees documents?"** (rows separated): `lock` muted «داخلي» — «فريق الجمعية بس» / "Internal — Charity team only"; `eye` success «للمزود بعد الإخفاء» — «نخفي الاسم والهوية والجوال قبل ما يوصل» / "Shared, anonymised — We hide name, ID and mobile first".
- **Archived profile** (any archived beneficiary): **not drawn** — proposal: same profile, status badge «مؤرشف», Archive action replaced by a «رجّع الملف» restore (the archived toast promises restore, §5) — UNSURE copy.

### 3.7 Add beneficiary (2007:3907 / 2007:5095 · EN 2011:12130 / 2011:13563) and Edit (2007:4632 · EN 2011:12849)

Full page (log: the Wave 0 "sheet" became a page). Main = Form 736 (gap 16) of **4 Form/Group cards** (title + fields, Separators between field rows) + Consent + Actions; Side = «ليش نطلب هالبيانات؟». Field = Label sm + control (h 36) + optional hint. Two-column rows are 335 + 335 (gap 16), also at 768 (656 wide).

**Group 1 «البيانات الشخصية» / "Personal details"**

| Field (start → end) | DS control | Add sample | Edit sample (B-0128) |
|---|---|---|---|
| «الاسم الكامل» / "Full name" (full row) | Input | عائشة محمد البقمي / Aishah Mohammed Al-Buqami | محمد سعد العنزي / Mohammed Saad Al-Anazi |
| «رقم الهوية أو الإقامة» / "National ID or Iqama" | Input (LTR digits) | 1094523318 | 1087421437 (unmasked) |
| «تاريخ الميلاد» / "Date of birth" | **Date Field · Calendar=Hijri · Display=Short** (`calendar-1`) → shared Hijri Date Picker; hint under it = Gregorian + age | 2 محرم 1395 — hint «16 يناير 1975 · 53 سنة» / "16 Jan 1975 · 53 years" | 9 شوال 1408 — «24 مايو 1988 · 39 سنة» / "24 May 1988 · 39 years" |
| «الجنس» / "Sex" | Select | أنثى / Female | ذكر / Male |
| «الجنسية» / "Nationality" | Select | سعودي / Saudi | سعودي |

**Group 2 «التواصل» / "Contact"**

| Field | DS control | Add | Edit |
|---|---|---|---|
| «الجوال» / "Mobile" | **Input** (drawn plain, not Input Group Phone) | 0553 718 044 | 0559 214 237 |
| «القناة المفضلة» / "Preferred channel" | Select | SMS | واتساب ثم SMS / WhatsApp, then SMS |
| «رقم بديل (اختياري)» / "Alternative contact (optional)" (full row) | Input (free text: who · number) | ابنها تركي · 0507 266 190 / Her son Turki · 0507 266 190 | زوجته نورة · 0551 330 902 / His wife Noura · 0551 330 902 |

**Group 3 «العنوان» / "Address"**

| Field | DS control | Add | Edit |
|---|---|---|---|
| «المدينة» / "City" | Select | الرياض / Riyadh | الرياض |
| «الحي» / "District" | Select (depends on city) | العريجاء / Al-Uraija | الشفا / Al-Shifa |
| «العنوان الوطني المختصر» / "Short national address" (full row) | Input (LTR) | RAUA 7742 | RSFA 3127 |

**Group 4 «التقييم الاجتماعي» / "Social assessment"** + desc «داخلي للجمعية، ما يوصل لأي مزود.» / "Internal to the charity. Never shared with providers." (no «داخلي» badge on the form group)

| Field | DS control | Add | Edit |
|---|---|---|---|
| «دخل الأسرة الشهري» / "Monthly household income" | **Input** showing «2,900 ر.س» (should be Input Group Currency, §9) | 2,900 ر.س / SAR 2,900 | 3,800 ر.س |
| «أفراد الأسرة» / "Household size" | Input (number) | 4 | 5 |
| «التأمين الصحي» / "Health insurance" (full row) | Select | «ما عندها تأمين» / "No insurance" (gendered AR option) | «ما عنده تأمين» |

- **Consent** = Choice Row · Checkbox, drawn **checked**: «المستفيد موافق نحفظ بياناته ونشاركها مع المزود اللي نختاره لحالته بس» / "The beneficiary agrees we keep their data and share it only with the provider we choose for their case". Proposal: required to save (unchecked = Save disabled or a field error); its error copy is **not drawn** (UNSURE).
- **Actions** (end of form; AR primary rightmost): Outline «إلغاء» / "Cancel" · Primary «احفظ المستفيد» / "Save beneficiary" (Add) · «احفظ التعديلات» / "Save changes" (Edit).
- **Side «ليش نطلب هالبيانات؟» / "Why we ask"** (rows separated): `user` «الاسم والهوية» — «يوصلون للمزود اللي تختارونه بس، عشان يحجز الموعد» / "Name and ID — Only the chosen provider gets them, to book the date"; `call` «الجوال» — «نرسل عليه المواعيد وكود الحضور برسالة أو واتساب» / "Mobile — We send appointments and the attendance code by SMS or WhatsApp"; `lock` (muted) «التقييم الاجتماعي» — «داخلي، عشان قرار الدعم» / "Social assessment — Internal, for the support decision".
- **768 order:** Form groups + Consent → "Why we ask" card → Actions (Cancel · Save) last.
- **Not in the form but shown on the profile** (§9): marital status, WhatsApp number, email, eligibility end date, last-assessment date/by, internal notes, guardian (B-0102 «وليّه عبدالله»).
- Select options other than the drawn value are **not drawn** (Sex, Nationality, Preferred channel, City, District, Insurance).

### 3.8 Add errors (2008:5446 · EN 2011:16116)
- Side gets an Alert **Destructive** (title only) above "Why we ask": «فيه حقلين يحتاجون تعديل» / "Two fields need fixing" (pluralise by count; UNSURE for 1 / 3+).
- «رقم الهوية أو الإقامة» Input **State=Invalid** value «10874», hint (destructive) «رقم الهوية 10 أرقام ويبدأ بـ 1 أو 2» / "An ID has 10 digits and starts with 1 or 2".
- «الجوال» Input **Invalid**, empty, hint «نحتاج الجوال عشان نرسل له المواعيد» / "We need a mobile to send appointments" (gendered «لها» for female — the drawn sample is female Aishah but the hint says «له»; §10).
- Rules drawn: ID = 10 digits starting 1 (citizen) or 2 (Iqama); mobile required. **Not drawn:** name required, DOB required, mobile format (05xxxxxxxx), duplicate ID («already on your list»), consent required, household/income numeric.
- Prototype: Save on the errors frame → back to Add; Add's Save → saved toast (errors are a separate state, not chained).

## 4. Overlays

### 4.1 Send to beneficiary (2009:7724 / EN 2011:16847) — from Profile primary «أرسل له» (1440 + 768 round)
= existing `SendToBeneficiary` (Dialog default 512; Bottom Sheet below md). Header: Title «أرسل لمحمد العنزي» / "Send to Mohammed Al-Anazi" + desc «نرسلها من نبضي باسم جمعيتكم.» / "We send it from Nabdi in your charity’s name." + close `nabdi-x` ghost sm.
- «وش ترسل؟» / "What to send" → Select «الموعد وكود الحضور» / "Appointment and attendance code" (other items not drawn).
- «معاينة الرسالة» / "Message preview" (muted box): «هلا محمد، موعد زراعة الأسنان يوم الأحد 13 رجب الساعة 10:30 الصبح في مركز ابتسامة نجد بحي النرجس. كود الحضور 4827، ورّه للاستقبال مع هويتك. جمعية وصل الصحية.» / "Hi Mohammed, your dental implant appointment is on Sunday 13 Rajab at 10:30 AM at Najd Smile Dental Centre, Al-Narjis. Your attendance code is 4827; show it at reception with your ID. Wasl Health Charity." (**«الأحد» is wrong: 13 Rajab 1448 = Tuesday 22 Dec 2026**, WAVE1 Conflict 7 → compute the weekday.)
- «القنوات» / "Channels", 5 Choice Rows · Checkbox: «رسالة SMS» / "SMS" ✓ — «‪05•• ••• 237‬» · «واتساب» / "WhatsApp" ✓ — «القناة اللي يفضّلها» / "His preferred channel" · «إيميل» / "Email" ☐ **disabled** — «ما عنده إيميل مسجّل» / "No email on file" · «نسخة مطبوعة» / "Printed copy" ☐ (enabled) — «نطلع لكم PDF تسلّمونه له» / "We make a PDF for you to hand him" · «تطبيق نبضي» / "Nabdi app" ☐ **disabled** — «ما عنده حساب في التطبيق» / "He has no app account".
- Footer Outline «إلغاء» / "Cancel" · Primary «أرسل» / "Send" → toast sent. X / Cancel → close.
- Code: `buildBeneficiaryChannels` + `beneficiaryContacts` (send-dialog.jsx) already produce exactly this for B-0128 (prefers[0] = whatsapp; SMS defaults on). Items + preview builder live in `modules/cases/payment/dialogs/send-dialog.jsx` (case-bound: `sendToBeneficiary(caseId, …)`); the profile needs the beneficiary's **current case** for the appointment items — a beneficiary with no current case: «أرسل له» disabled or a different item set (not drawn, UNSURE).

### 4.2 Archive file (Alert Dialog 440 × 190, 2009:7852 / EN 2011:16941) — from Profile «أرشف الملف» and the 768 menu
- Title «تأرشفون ملف محمد العنزي؟» / "Archive Mohammed Al-Anazi’s file?"
- Body «ملفه وحالاته تبقى محفوظة، بس ما يطلع لكم لما تنشرون حالة جديدة. حالته CH-0312 تكمل عادي لين تخلص.» / "His file and cases stay saved, but he won’t show up when you publish a new case. His case CH-0312 carries on until it’s done." (2nd sentence only when there is an open case; gendered.)
- Footer Outline «لا، خلّه» / "No, keep it" (close) · **Destructive** «أرشف الملف» / "Archive file" → archived toast → Archived tab.
- **No reason field**, although the Archived tab shows «سبب الأرشفة» (§9).

### 4.3 768 profile ⋯ menu (2009:7871 / EN 2011:16969) — see §2.

## 5. Toasts (`notify`)

| Toast | Tone | AR title — body | EN title — body | Trigger → after |
|---|---|---|---|---|
| saved 2009:7990 (+ 768 2010:5241) | Success `tick-circle` | «انحفظ المستفيد» — «عائشة البقمي صارت في قائمتكم برقم B-0156‏.» | "Beneficiary saved" — "Aishah Al-Buqami is on your list as B-0156." | Add Save → **All list** (768 → All 768) |
| edited 2009:8012 | Success | «انحفظت التعديلات» — «بيانات محمد العنزي محدّثة.» | "Changes saved" — "Mohammed Al-Anazi’s details are up to date." | Edit Save → **profile** |
| sent 2009:8034 | Success | «انرسلت الرسالة لمحمد» — «وصلته على SMS وواتساب.» | "Message sent to Mohammed" — "Sent by SMS and WhatsApp." | Send → close (channels list dynamic; «وصلته/وصلتها») |
| archived 2009:8062 | **Info** `info-circle` | «انأرشف ملف محمد» — «تلقونه في تبويب «مؤرشفون» وتقدرون ترجعونه أي وقت.» | "Mohammed’s file archived" — "Find it under Archived. You can restore it any time." | Archive → **Archived tab** |
| exported 2009:8084 | **Info** | «جهّزنا الملف» — «46 مستفيد في ملف Excel، نزل على جهازكم.» | "Your file is ready" — "46 beneficiaries in an Excel file, downloaded to your device." | Export (1440 + 768 ⋯) → close |

Dynamic parts: short name (first + last name, drops the middle: «عائشة البقمي»), first name («لمحمد»), new B-number, channel list, count. Saved-toast body ends with RLM after the id.

## 6. Data drawn vs seed (demo today Tue 6 Rajab 1448 / 15 Dec 2026)

`src/data/seed/beneficiaries.js` = **13** records (11 drawn rows + B-0160 Abdullah Al-Qarni + B-0137 Sultan Al-Harbi, ids assigned in Wave 1). Figma totals = 46 / 5 / 21 / 9; brief §6a says "46 beneficiaries" in the seed.

| Item | Figma | Seed / code | Match |
|---|---|---|---|
| All beneficiaries | 46 («46 مستفيد», export «46 مستفيد») | 13 | **Mismatch** → generate 33 fictional extras or compute 13 (WAVE1 §3, Conflict 22) — decision needed |
| New this month | 6 | `addedOn` only on B-0155 (3 Rajab) → 1 | **Mismatch** (needs `addedOn` on all) |
| With active cases | 5 (3 awaiting offers · 2 in treatment) | compute from cases: CH-0318 / 0321 / 0322 open + CH-0309 / 0312 in progress = 5 ✓. **But** seed `status: 'active'` on B-0160 (CH-0324 is a **draft**) → a status-field count gives 6 | ✓ if computed from cases (drafts excluded); fix B-0160 to `none` |
| Treatment completed since 1448 | 21 | completed 1448 cases: CH-0295 B-0096, CH-0288 B-0074, CH-0279 B-0089, CH-0270 B-0102, CH-0236 B-0128 → 5 | **Mismatch** (aggregate) |
| Archived | 9 | 3 (B-0074, B-0061, B-0048) | **Mismatch** (aggregate) |
| Next B-number | saved toast **B-0156** | max seeded id **B-0160** → a max+1 counter gives **B-0161** | **Mismatch** → renumber B-0160 (Abdullah Al-Qarni) below B-0155 (e.g. B-0136) or hard-start the counter at 156 |
| Row status | static `status` field | should be computed from cases + an archive flag | Change: `archived: { on, by, reason }` + computed case status |
| Cases cell text | «العروض مغلقة / عروض تنتظركم / عند اللجنة / الفاتورة النهائية / محجوز 13 رجب / حالة مكتملة / حالتين مكتملة / ما عندها حالات» | not in seed (derive from case status) | Labels for awaitingDeposit / dispute / draft / cancelled **not drawn** (after "choose Al-Ruya" Haila's row needs one) |
| Last update dates (768) | 1 Rajab · 5 · 6 · 2 · 4 Rajab · 23 Jum II · 17 Jum I · 30 Jum I | `updatedOn` ✓ all 8 | ✓ |
| Archive dates | not drawn (kit «أرشفته»: 20 Jum II · 3 Jum I · 12 Rabi II) | `updatedOn` holds them ✓ | ✓ (kit only) |
| B-0061 reason EN | "Moved out of the area" (table) | "Moved outside the charity’s area" | EN differs (column width, log) — pick one |
| B-0151 Haila mobile | (CH-0321 Summary) 05•• ••• 412 | `mobileMasked` ✓, channels sms+whatsapp ✓ | ✓; B-0142 has the same masked ending (Figma coincidence) |
| B-0128 full name / ID / mobile | محمد سعد العنزي · 1087421437 · 0559 214 237 | ✓ | ✓ |
| B-0128 ID masked | ‪1•••••••437‬ | no `maskNationalId` helper (only `maskMobile` / `maskEmail`) | Add helper |
| B-0128 DOB / age | 9 شوال 1408 · 39 سنة · 24 مايو 1988 | `dob: h(10, 9, 1408)` ✓; Hijri age 39 ✓; ICU gives **25 May 1988**; Gregorian age 38 | Conflict 10 (show computed) |
| B-0128 marital | متزوج · 3 أطفال | ✓ | ✓ |
| B-0128 WhatsApp / email / prefers | same as mobile · none · WhatsApp then SMS | `whatsappSameAsMobile`, `email: null`, `prefers: ['whatsapp','sms']` ✓ | ✓ |
| B-0128 alt contact | زوجته نورة · 0551 330 902 | `altContact {name, mobile}` ✓ | ✓ (form shows it as one text) |
| B-0128 national address | RSFA 3127 · الرياض | `address` ✓ + city | ✓ |
| B-0128 social | 3,800 · 5 · none · 14 Jum I 1448 · Amal | `social { monthlyIncome: 380000, household 5, insurance false, assessedOn h(JUM1,14), assessedBy 'U-02' }` ✓ (U-02 = Amal) | ✓ |
| B-0128 eligibility | «مؤهل لين 30 رمضان 1448» | `eligibleUntil: h(9, 29)` (Ramadan 1448 has 29 days) | Conflict 9 → shows «29 رمضان 1448» |
| B-0128 note | Amal · 4 Rajab · text | ✓ | ✓ |
| B-0128 app account | none | `hasAppAccount: false` ✓ | ✓ |
| B-0128 status badge | في التنفيذ (CH-0312 booked) | `inTreatment` ✓ | ✓ |
| B-0128 current case | CH-0312 · booked 13 Rajab 1448 · Najd Smile | CH-0312 `appointment ht(RAJAB,13,'10:30')` ✓, P-NAJD ✓ | ✓ |
| B-0128 cases / spent | 18,900 + 2,350 = **21,250**; 2 cases; first case **2 Dhu al-Hijjah 1447** | CH-0312 total 18,900 ✓; CH-0236 total 2,350 ✓ completed 8 Safar 1448 ✓; **CH-0236 has no `publishedOn`** | Add `publishedOn: h(12, 2, 1447)` to CH-0236. Note "spent" counts CH-0312's full 18,900 though only the 5,670 deposit is paid (UNSURE: committed vs paid) |
| B-0128 documents | ID (3 Rajab 1447, PDF), social assessment (14 Jum I 1448, PDF), salary certificate (14 Jum I 1448, image) — internal; dental report + CT (CH-0312, 28 Jum II 1448) — shared anonymised | **no beneficiary documents in the seed**; CH-0312 has no documents list | Add `documents` to B-0128 (and the CH-0312 report) |
| Other 12 beneficiaries' profiles | not drawn (every Figma row opens B-0128) | only list fields (name, age, sex, city, district, status, updatedOn) | Missing ID, DOB, mobile, social… → fill with fictional data or render "—" (UNSURE) |
| Add sample | عائشة محمد البقمي · 1094523318 · 2 Muharram 1395 (16 Jan 1975 · 53) · F · 0553 718 044 · SMS · Al-Uraija · RAUA 7742 · 2,900 · 4 · no insurance | not seeded (form sample) | Use as placeholders / tour data only. ICU: 2 Muharram 1395 = 15 Jan 1975 (Conflict 10); Gregorian age 51 |
| Send preview weekday | «الأحد 13 رجب» | 13 Rajab 1448 = **Tuesday** 22 Dec 2026 | **Mismatch** (Conflict 7) → computed «الثلاثاء» |
| Attendance code | 4827 | CH-0312 `attendanceCode '4827'` ✓ | ✓ |
| Najd address | «بحي النرجس» | P-NAJD district Al-Narjis ✓ | ✓ |
| Ages in list | 64, 58, 52, 47, 39, 44, 9, 71; archived 36, 55, 62 | static `age` ✓ (B-0160 / B-0137 `null`) | ✓ (compute from `dob` when present) |
| Guardian | «وليّه عبدالله» (B-0102) | `guardian` ✓ | ✓ |

## 7. Business rules visible

- **IDs** `B-0xxx`, next = highest + 1 (toast B-0156).
- **Statuses** (badge): «حالة نشطة» (Primary) = an open, non-draft case before a provider is chosen; «في التنفيذ» (Info) = a chosen case not completed; «بدون حالة» (Secondary) = none open; «مؤرشف» (Secondary) = archived. «لهم حالات نشطة» tab = the first two.
- **Archive:** keeps the file and its cases; the beneficiary is hidden from Publish a case (`publish-page.jsx` already filters `status !== 'archived'`); an open case carries on to the end; restorable any time (toast) — restore UI not drawn. Archived list shows the reason.
- **Privacy:**
  - National ID and mobile are **masked everywhere on the profile** («‪1•••••••437‬», «‪05•• ••• 237‬», alternative number too); the Edit form shows them in full (edit ability only).
  - Name, ID and mobile go **only to the provider chosen for the case** (profile Alert, form side note, consent).
  - **Internal-only, never sent to providers:** the social assessment (income, household size, insurance, last assessment), internal notes, and the documents marked «داخلي» (national ID copy, social assessment, salary certificate). Medical documents go **anonymised** («للمزود بعد الإخفاء», name / ID / mobile hidden). Address, marital status, alternative contact and email are not listed as shared — treat as internal (proposal).
- **Send to beneficiary** (brief §6f, never app-only): appears on the **Profile page action «أرسل له»** (all 3 tabs, 768 round primary). Channels from the beneficiary's contacts; disabled with a reason when missing; contacts masked; mocked → log + toast. (Also on the case Payment tab — Wave 5.)
- **Consent** checkbox on add/edit (keep + share with the chosen provider only).
- **Validation:** ID 10 digits starting 1 or 2; mobile required.
- **Roles** (Figma always Noura = admin; role-disabled states not drawn):

| Action | Ability (code) | Roles | Source |
|---|---|---|---|
| Add / edit beneficiary, archive (+ restore) | `editBeneficiaries` | admin, caseManager | matrix «يضيف مستفيد ويعدّله»; flow 3 |
| See the social assessment (+ internal notes?) | `socialAssessment` | admin, caseManager | matrix «يشوف التقييم الاجتماعي» → finance / viewer: hide the Social card + internal notes (proposal; not drawn) and the internal docs? (UNSURE) |
| Send to beneficiary | `sendToBeneficiary` | admin, caseManager | flow 12 (EXTRA_ABILITIES) |
| See the list / profile | none | all roles read (proposal) | not in matrix |
| Export list | **no ability** in `routes.js` | proposal: admin, caseManager (export contains personal data) | UNSURE |
| Add document | `editBeneficiaries` (proposal) | admin, caseManager | not drawn |

## 8. Flow (prototype links; 216 total; EN mirrors AR; every Language Switch → the same frame in the other language, 24 each way)

- List (all tabs + Loading / Empty / No results): tabs ↔ each other; «صدّر» / 768 ⋯ → exported toast (close); «أضف مستفيد» (+768 round) → Add (768 → Add 768); every row / 768 card → Profile Details (768 → Details 768); Empty and No-results «أضف مستفيد» → Add.
- Loading → AFTER_DELAY → All (log: 2 s).
- Profile (3 tabs): tabs ↔; «أرشف الملف» → Archive alert; «عدّل البيانات» → Edit; «أرسل له» (+768 round) → Send dialog; 768 ⋯ → More menu → Edit (1440 Edit) / Archive alert (SWAP).
- Add: «إلغاء» → All (768 → All 768); «احفظ المستفيد» → saved toast → All (768 → All 768). Add errors: Cancel → All; Save → Add.
- Edit: «إلغاء» → Profile; «احفظ التعديلات» → edited toast → Profile.
- Dialogs: X / «إلغاء» / «لا، خلّه» → CLOSE_OVERLAY; Send → SWAP sent toast (close); Archive → SWAP archived toast → **Archived tab**.
- **Not wired** (log + dump): sidebar / header; table ⋯ row menus; archived rows; Current case card; profile case rows → `/cases/:id`; document «شوف»; «أضف مستند»; 768 list filter button; 768 list ⋯ menu content; 768 tabs other than All / Details; Edit at 768.
- Entry points from other modules that must land here: Dashboard «أضف مستفيد» → `/beneficiaries/new`; First-run checklist "add beneficiary"; Publish step 1 beneficiary Select (maybe "add new" link, not drawn); header search «دوّر على حالة أو مستفيد» results → profiles; Cases detail beneficiary rows → profile (UNSURE whether linked).

## 9. Gaps vs DS / code

1. **Everything is a placeholder**: the 4 pages render `<ModulePage />`; no `src/components/modules/beneficiaries/*`, no domain actions (`addBeneficiary`, `updateBeneficiary`, `archiveBeneficiary`, `restoreBeneficiary`, `exportBeneficiaries`, `nextBeneficiaryId`), no list model (status / cases-cell derivation, filters, search), no profile composition. `messages/{ar,en}/beneficiaries.json` has only title / tabs / actions / crumbs / detail tabs / empty — every other string in §3–§5 must be added.
2. **Loading skeleton**: `MODULES.beneficiaries.skeleton = 'table7'` but Figma = 4 Skeleton Card stats (268 × 194) + 6 table rows (Line 240 · Line 606 · Avatar 192), no filter bar → add a kind (Kpis + Table 6) or reuse `finance`-like composition.
3. **List Error state not drawn** (brief §6i says every list has Error + Try again; `MODULES.beneficiaries` has no `error: true`) → reuse the shared Error state (as Cases) — UNSURE copy.
4. **Empty** = no stats, no filter bar, only Empty card (icon `profile-2-user`) + action «أضف مستفيد» ✓ matches `MODULES.beneficiaries.empty`. **No results** = filter bar + stats kept, Empty with `search-status`, title «ما لقينا أحد بهالاسم» / "No one matches that name", body «جرّبوا رقم الملف أو رقم الهوية، وإذا كان المستفيد جديد أضيفوه.» / "Try the file number or ID number. If they’re new, add them.", action «أضف مستفيد»; filter result line «ما فيه نتائج» / "No results"; sample query «عبدالرحمن القحطاني». The body suggests searching by **ID number** but the placeholder says name or file number → search should match name, B-number and national ID (proposal).
5. **Paging** not drawn (8 of 46 rows). With 13 seeded rows none is needed; with 46 use DS Pagination (UNSURE).
6. **Row ⋯ menu** not drawn → proposal: Open · Edit details · Send · Archive (Destructive) / Restore for archived, gated by abilities. Archived 768 card not drawn (kit lines: reason + archived on).
7. **768 list filter sheet** not drawn (Bottom Sheet with City + Status + Clear).
8. **Mobile field** drawn as plain Input; brief lists Input Group Phone in the DS → use Phone Input Group? (rule 6 "DS controls only" — both are DS; frame = plain Input). **Income** drawn as Input with «ر.س» inside the value → use Input Group Currency (halalas). Household size → Input type number. Alternative contact = one free-text Input though the profile masks its number → split into name + number? (UNSURE; proposal keep one Input and mask the digits on display).
9. **Profile fields with no form field:** marital status, email, WhatsApp (if different), eligibility end («مؤهل لين …»), assessment date/by (auto = save date + user?), internal notes (no add/edit UI), guardian for minors. Decide: add optional fields to the form (not drawn) or show «—».
10. **Archive reason** is shown on the Archived tab but the Archive dialog has **no reason input** → add a Select/Textarea (not drawn) or store a default; UNSURE.
11. **Restore** (promised by the archived toast) has no UI.
12. **Send from the profile** needs a case context (appointment + code); `sendToBeneficiary(caseId, …)` and the items builder live in the Payment module → lift the items builder into a shared helper; behaviour for no current case not drawn.
13. **Add document** dialog and «شوف» viewer not drawn on this page (reuse Cases' Add document 2011:7407 + generated file via `withBase()`).
14. No `maskNationalId` helper; gendered copy everywhere (Alert, «أرسل له/لها», archive body, toasts «وصلته», form hint «نرسل له», insurance option «ما عنده/ما عندها تأمين», cases cell «ما عندها حالات», 768 menu) → ICU `{gender, select}`.
15. Export: client-side Excel (CSV-as-Excel) via `withBase()`; which rows (tab / filters) and which columns (internal fields?) not drawn — proposal: current tab + filters, no social assessment, masked ID.
16. Stats deltas («6 جدد هالشهر», «3 بانتظار العروض · 2 في التنفيذ», «من بداية 1448») need `addedOn` and per-case completion dates.
17. **Profile of a beneficiary with no current case / no cases / archived** not drawn (hide Current case card; Cases tab Empty; archived badge + restore).
18. The «آخر تحديث» value needs a rule (last change to the file or its cases) — seed has a fixed `updatedOn`.

## 10. Oddities / AR-EN differences / UNSURE

- Send preview «يوم الأحد 13 رجب» — 13 Rajab 1448 is **Tuesday** (Conflict 7); «الصبح» used instead of «ص».
- «مؤهل لين 30 رمضان 1448» — Ramadan 1448 has 29 days (Conflict 9).
- DOB Gregorian 24 May 1988 / 16 Jan 1975 differ by a day from ICU; ages are Hijri (39 / 53), Gregorian would be 38 / 51 (Conflict 10).
- Saved toast B-0156 vs seed B-0160 (§6).
- EN 1440 table uses shorter case text («CH-0321 · 3 offers», «CH-0322 · at committee», «CH-0312 · 13 Rajab») and «Moved out of the area»; EN 768 cards keep the full wording («offers waiting», «with committee», «booked 13 Rajab») — pick one string per key (proposal: the full 768 wording, it fits a fluid column).
- EN sub order «B-0142 · 64 · male» vs AR «64 سنة · ذكر · B-0142».
- Doc meta order: AR «3 رجب 1447 · ملف PDF» vs EN "PDF · 3 Rajab 1447".
- Current case: AR «مركز ابتسامة نجد» (full) vs EN "Najd Smile" (short).
- Add-errors mobile hint «نرسل له» on a female sample (Aishah); Add insurance option is feminine «ما عندها تأمين» (gendered correctly).
- «حالتين مكتملة» (AR grammar would be «مكتملتين») — keep as drawn.
- «يفضّل» row value «واتساب ثم SMS» = the Preferred channel Select option text; option list unknown.
- Internal notes card has no «داخلي» badge though notes are internal.
- Profile «Spent» 21,250 includes CH-0312's full 18,900 while only the 5,670 deposit has been released (committed vs paid).
- Archived toast says restore is possible — no restore control drawn.
- Archive dialog has no reason yet the list shows reasons.
- The 768 list ⋯ is wired straight to the export toast (Export is the only hidden action).
- Edit-frame layer names: page action "Secondary" is the Outline variant; table column layers are named Patient / Doctor / Date (copied from another table).
- Empty frame hides the My cases / Pending offers sidebar counts but keeps Notifications 4.
- Kit vs frame: identical copy except the kit's unused «أرشفته» / "Archived on" (archived 768 cards) and the Edit page name «عدّل بيانات محمد العنزي» (frame crumb «عدّل البيانات»).
