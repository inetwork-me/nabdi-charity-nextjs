# WAVE 4 · Offers & choice map (Figma file B `umwUYjxSMQg7m6QYwufJoZ`, page «Offers & choice» 2004:3)

Read-only map for coding Wave 4 (Pending offers list · CH-0321 opened Offers tab · Compare · Offer detail · Committee vote / closed · states · overlays · toasts). Made 2026-12-17. Nothing was changed in Figma.
AR copy = the live Figma text (read-only plugin dump of every frame's visible TEXT nodes, shell excluded) cross-checked with the builder kit `scripts/offers-kit.js` (the `[AR, EN]` pairs written into the frames). EN copy = the live EN frames (same dump). Where the kit and the frame differ the **frame** wins and it is marked.

Not on this page: the sealed Offers tab of CH-0318 (Wave 3, page 2004:2, already coded in `offers-tab.jsx`), the CH-0321 Summary / Payment / Documents tabs (Cases page / Wave 5), every Payment & execution frame (page 2004:4, Wave 5).

## 0. Sources looked at

- Figma: `get_metadata` of page 2004:3 (all 54 frames, below); `get_design_context` of AR Send to committee 2017:5091, Vote 2017:5258, None suit us 2017:5829; `use_figma` read-only text dumps of every AR 1440 frame, the 3 AR 768 lists, all overlays/toasts/states, and every EN 1440 frame + EN overlays/toasts/states; dialog header texts AR + EN; toast instance variants; `get_screenshot` of AR Waiting 1440 + 768, Case offers 1440 + 768, Compare 1440 + 768, Offer detail 1440 + 768, Committee vote 1440 + 768, Loading, Empty, Error; `get_interaction_context` of all 5 sections (Pending offers 48 links, Case CH-0321 98, Committee 24, States 22, Overlays 50).
- Disk: `CODE_CHAT_CHARITY_PORTAL_V1_BUILD.md` §5b, §5c, §6a–6c, §7, §8; `docs/DESIGN_LOG.md` (Wave 3 Offers AR/EN entries, Wave 3 choices, gotchas); `scripts/offers-kit.js`; `docs/WAVE3_CASES_MAP.md` (format).
- Code: `src/components/portal/compositions/cases/{offer-card,compare-table,nabdi-summary,committee-votes,countdown-banner,case-card,sealed-offer-card}.jsx`, `src/components/modules/cases/detail/offers-tab.jsx`, `src/components/portal/pages/routes.js`, placeholder pages `src/app/[locale]/(app)/offers/page.jsx`, `cases/[id]/{compare,committee,offers/[offerId]}/page.jsx`, `src/data/static-ids.js`, `src/data/seed/{offers,cases,providers,users,charity,beneficiaries}.js`, `src/lib/domain/{cases,counts,roles,money}.js`, `src/lib/clock.js`, `src/components/portal/compositions/records/charity-permissions.js`, `messages/{ar,en}/offers.json`, `messages/{ar,en}/portal/cases.json`.

## 1. Frame ids (confirmed with get_metadata)

| Screen | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Pending offers · Waiting for you | 2014:57 | 2015:1517 | 2019:4797 | 2019:7155 |
| Pending offers · With committee | 2015:568 | — | 2019:5819 | — |
| Pending offers · Chosen | 2015:1060 | — | 2019:6476 | — |
| CH-0321 · Offers tab (opened) | 2015:2106 | 2016:3436 | 2019:7911 | 2019:10185 |
| CH-0321 · Compare | 2016:2413 | 2016:2951 | 2019:8731 | 2019:10862 |
| CH-0321 · Al-Ruya offer detail | 2015:3202 | 2016:3992 | 2019:9510 | 2019:11514 |
| CH-0322 · Committee vote (before your vote) | 2016:4359 | 2016:5238 | 2019:12049 | 2019:13428 |
| CH-0322 · Committee done (voting closed) | 2016:4798 | — | 2019:12738 | — |

Sections: Pending offers 2014:56 · Case CH-0321 2015:2105 · Committee CH-0322 2016:4358 · States 2017:3879 · Overlays 2017:4888.

States (1440 only): Loading 2017:3880 / EN 2019:14002 · Empty 2017:4253 / EN 2019:14582 · Error 2017:4576 / EN 2019:15146. All three belong to the **Pending offers list** (`/offers`, Waiting tab).

Overlays (512 w): Send to committee 2017:5091 / EN 2019:15717 · Vote 2017:5258 / EN 2019:15827 · Choose Al-Ruya 2017:5384 / EN 2019:15890 · Choose Baseera 2017:5496 / EN 2019:15938 · Choose Al-Nahar 2017:5607 / EN 2019:15985 · Choose Wateen 2017:5718 / EN 2019:16032 · None suit us 2017:5829 / EN 2019:16079.
Toasts (360 w): sent 2017:5986 / EN 2019:16142 · voted 2017:6009 / EN 2019:16169 · chosen 2017:6032 / EN 2019:16185 · reopened 2017:6055 / EN 2019:16201.

All brief ids match. Frame heights: lists 1240; AR 768 Waiting 1159 (EN 1083); Compare 1440 1404 (EN 1306); Case offers 768 2138; Compare 768 1416; Detail 768 1702; Committee 768 1617.

## 2. Shared layout notes (page top already coded — differences only)

- Shell: nav «عروض بانتظار القرار» / "Pending offers" active (count 2, solid) on **every** frame of this page, including Compare, Offer detail and Committee — not «حالاتي». The Empty state hides the Pending offers count.
- Breadcrumbs (Portal Header): list «الرئيسية › عروض بانتظار القرار»; case offers «الرئيسية › عروض بانتظار القرار › CH-0321»; compare «… › CH-0321 › قارن العروض» / "… › CH-0321 › Compare offers"; detail «… › CH-0321 › عرض عيون الرؤية» / "… › CH-0321 › Al-Ruya offer"; committee «الرئيسية › عروض بانتظار القرار › ‏CH-0322 · اللجنة» / "… › CH-0322 · Committee". Crumb «عروض بانتظار القرار» → Waiting list (1440 → 2014:57, 768 → 2015:1517). The CH-0321 crumb has no link.
- Content padding 32 (1440) / 24 (768), gap 24 (1440) / 16 (768). Cards = `CaseCard` rhythm.
- Page-top action rows (AR visual order right→left = primary, secondary, outline/⋯; EN = outline, secondary, primary):
  - `/offers`: tabs only, no actions (tabs row at the start side).
  - Case offers tab (opened): tabs «الملخص · العروض · الدفع والتنفيذ · المستندات والسجل» (Offers active) + actions Primary `arrow-swap-horizontal` «قارن العروض» / "Compare offers" · Outline `profile-2-user` «أرسل للجنة» / "Send to committee" · Outline `close-circle` «ما ناسبنا أي عرض» / "None suit us". **Replaces** the Cancel / Extend / Edit actions of the sealed tab (current `routes.js` gives `/cases/:id` the same 3 actions on every tab → must switch by case status/tab). 768: round primary icon-only (compare) + `⋯` (→ None suit us); **no Send to committee at 768** on this page.
  - Compare: no tabs, no primary; Outline «أرسل للجنة» + Outline «ما ناسبنا أي عرض» at 1440; 768 = `⋯` only (→ None suit us). (`routes.js` has `moreOnly: true` — make sure 1440 still shows both buttons.)
  - Offer detail: Primary `tick-circle` «اختر هالعرض» / "Choose this offer" · Outline `profile-2-user` «أرسل للجنة» · Outline `arrow-swap-horizontal` «قارن العروض». 768: round primary (choose) + `⋯` (→ Compare in Figma).
  - Committee vote: Primary `tick-square` «صوّتي» / "Cast your vote" only; closed: Primary `tick-circle` «اختر عرض وتين» / "Choose Wateen’s offer". 768: round icon-only primary.
- 768 frames show the rail; header search hidden.
- Equal heights: offer cards (3 per row) equal height, actions pinned to the bottom (Spacer in the kit); committee offer cards (2 per row) equal; stats equal.
- Two-column body (Offer detail, Committee): main column fills + side column 360, gap 24, top aligned. At 768 the side column moves **under** the main cards (detail: Provider, Dates & payment, privacy Alert last; committee: Committee votes last).

## 3. Screens

Conventions: AR visual order described right→left; code uses logical order. Latin digits; IDs/amounts/dates LTR (`<bdi>`). Arabic meta lines starting with an ID carry RLM (drawn «‏CH-0321 · …»). Money «8,900 ر.س» / "SAR 8,900" (whole riyals drawn, no decimals).

### 3.1 Pending offers `/offers?tab=waiting|committee|chosen` (2014:57 / 2015:1517 · 2015:568 · 2015:1060)

Top → bottom: Tabs row → **Stats** (4) → tab content (group cards). No filter bar, no table, no results line, no sort, no pagination.

**Tabs** «بانتظار قراركم · عند اللجنة · تم الاختيار» / "Waiting for you · With committee · Chosen" (no counts on tabs). Only Waiting exists at 768 in Figma (build the other two at 768 with the same layout).

**Stats** = 4 × `nabdi/stat-card.jsx` StatCard (Neutral, icon tile primary-soft at the logical end, value Heading 2, caption Caption muted, no delta). **Identical on all 3 tabs.** 1440: 4 in a row; 768: 2 × 2 (row 1 Waiting · With committee, row 2 Opening soon · Chosen this month).

| # | Icon | Label AR / EN | Value | Caption AR / EN |
|---|---|---|---|---|
| 1 | `ticket-discount` | عروض تنتظر قراركم / Waiting for you | 3 | ‏CH-0321 · انفتحت 5 رجب / CH-0321 · opened 5 Rajab |
| 2 | `profile-2-user` | عند اللجنة / With committee | 2 | التصويت ينتهي 8 رجب / Voting ends 8 Rajab |
| 3 | `lock` | تنفتح قريب / Opening soon | 4 | ‏CH-0318 · 10 رجب / CH-0318 · 10 Rajab |
| 4 | `tick-circle` | اخترتوا هالشهر / Chosen this month | 2 | بمجموع 81,300 ر.س / Totalling SAR 81,300 |

Values are **offer** counts for 1–3 (3 open offers, 2 committee offers, 4 sealed offers) and a **case** count for 4. Compute (brief §6a); see §6 for mismatches.

**Group card** (kit `O.gcard`, one `CaseCard` per case, gap 16) — NEW composition (see §9):
- Head: title (Title 18) + meta (Caption muted) at the start; badge at the end.
- Facts row: 3 equal columns, each label Caption muted + value Label sm.
- Optional mini list: one row per offer (py 8, Separators): provider Body sm (fills) · date Caption muted · price Label sm at the end. Not interactive per row.
- Actions row at the **start** side (AR right), buttons size sm, gap 8.
- Whole card is clickable (prototype: card → its page).

Waiting tab content:
1. Card CH-0321: «عملية الماء الأبيض (العين اليمنى)» / "Cataract surgery (right eye)"; meta «‏CH-0321 · طب العيون · الرياض · هيلة العتيبي» / "CH-0321 · Ophthalmology · Riyadh · Haila Al-Otaibi"; badge gold Offer soft «3 عروض» / "3 offers".
   - Facts: «الأسعار» / "Prices" — «من 7,950 إلى 9,350 ر.س» / "SAR 7,950 to 9,350" · «أقرب موعد» / "Earliest date" — «9 رجب 1448» · «انفتحت العروض» / "Offers opened" — «5 رجب 1448».
   - Mini rows: «مستشفى عيون الرؤية التخصصي» · «12 رجب 1448» · «8,900 ر.س» / «مركز بصيرة لطب العيون» · «9 رجب 1448» · «9,350 ر.س» / «مستشفى النهار العام» · «20 رجب 1448» · «7,950 ر.س» (EN names: Al-Ruya Eye Specialist Hospital, Baseera Eye Centre, Al-Nahar General Hospital; "SAR 8,900").
   - Actions (AR right→left): Primary sm `arrow-swap-horizontal` «قارن العروض» → Compare · Outline sm `profile-2-user` «أرسل للجنة» → Send dialog · Outline sm «ما ناسبنا أي عرض» (no icon here) → None suit us dialog. EN order: None suit us · Send to committee · Compare offers.
   - Card click → CH-0321 Offers tab.
2. Group heading (Label muted) «تنفتح قريب» / "Opening soon".
3. Card CH-0318: «استبدال مفصل الركبة الكامل» / "Total knee replacement"; meta «‏CH-0318 · جراحة العظام · الرياض · سعد الدوسري» / "CH-0318 · Orthopaedics · Riyadh · Saad Al-Dosari"; badge gold «4 عروض مغلقة» / "4 sealed offers"; facts «تنفتح» / "Opens" — «10 رجب 1448» · «باقي» / "Time left" — «4 أيام» / "4 days" · «الميزانية» / "Budget" — «48,000 ر.س» / "SAR 48,000"; action Outline sm «شوف الحالة» / "View case" (not linked in Figma → code: `/cases/CH-0318?tab=offers`, the sealed tab). No mini rows (sealed: never provider or price).

With committee tab: one card CH-0322 «قسطرة قلبية تشخيصية» / "Diagnostic cardiac catheterisation"; meta «‏CH-0322 · أمراض القلب · الرياض · عبدالعزيز الشهري» / "CH-0322 · Cardiology · Riyadh · Abdulaziz Al-Shehri"; badge Primary soft «عند اللجنة» / "With committee"; facts «الأصوات» / "Votes" — «3 من 4 · باقي صوتك» / "3 of 4 · yours is left" · «ينتهي التصويت» / "Voting ends" — «8 رجب 1448» · «العروض» / "Offers" — «من 12,400 إلى 13,200 ر.س» / "SAR 12,400 to 13,200"; mini rows «مركز وتين للقلب» · «صوتين» / "2 votes" · «13,200 ر.س» and «مستشفى سما الطبي» · «صوت واحد» / "1 vote" · «12,400 ر.س»; action Primary sm `tick-square` «صوّتي الحين» / "Vote now" → Committee page. Card click → Committee page.

Chosen tab: two cards, badge Success soft «تم الاختيار» / "Chosen", no mini rows, action Outline sm «تابع التنفيذ» / "Follow treatment" (not linked in Figma → `/cases/[id]?tab=payment`):
- CH-0312 «زراعة أسنان (4 غرسات)» / "Dental implants (4 implants)"; meta «‏CH-0312 · طب الأسنان · محمد العنزي» / "CH-0312 · Dentistry · Mohammed Al-Anazi" (no city); facts «المزود» / "Provider" — «مركز ابتسامة نجد لطب الأسنان» / "Najd Smile Dental Centre" · «العرض» / "Offer" — «18,900 ر.س» · «اخترتوه» / "Chosen on" — «2 رجب 1448».
- CH-0309 «تثبيت فقرات قطنية» / "Lumbar spinal fusion"; meta «‏CH-0309 · جراحة المخ والأعصاب · فاطمة الزهراني» / "CH-0309 · Neurosurgery · Fatimah Al-Zahrani"; facts Provider «مستشفى رواء التخصصي» / "Rawa Specialist Hospital" · Offer «62,400 ر.س · اعتمدته اللجنة 4 من 4» / "SAR 62,400 · committee 4 of 4" · Chosen on «20 جمادى الآخرة 1448» / "20 Jumada II 1448".
- Order drawn: CH-0312 (newest choice) first.

### 3.2 CH-0321 · Offers tab, opened `/cases/CH-0321?tab=offers` (2015:2106 / 2016:3436 · EN 2019:7911 / 2019:10185)

What changes vs the sealed tab (Wave 3): page-top actions (see §2), no countdown banner, no lock cards, no «ليش العروض مغلقة؟»; instead:
1. **Case strip** (card, padding 16 × 20, gap 8): title Label «عملية الماء الأبيض (العين اليمنى)» + meta Caption muted «‏CH-0321 · طب العيون · الرياض · انفتحت العروض 5 رجب 1448» / "CH-0321 · Ophthalmology · Riyadh · offers opened 5 Rajab 1448"; badges at the end: gold Offer soft «3 عروض» / "3 offers", Warning soft «بانتظار قراركم» / "Waiting for you" (outermost).
2. **Nabdi summary** = existing `NabdiSummary` (tile `note-text`, «ملخص نبضي» / "Nabdi summary", Secondary soft «بدون توصية» / "No recommendation"). Points (icon 16 muted + Body sm):
   - `wallet-money` «الأقل سعر مستشفى النهار بـ 7,950 ر.س، والأعلى مركز بصيرة بـ 9,350 ر.س. الفرق 1,400 ر.س.» / "Lowest price: Al-Nahar at SAR 7,950. Highest: Baseera at SAR 9,350. SAR 1,400 apart."
   - `calendar` «أقرب موعد عند بصيرة 9 رجب، وأبعد موعد عند النهار 20 رجب.» / "Earliest date: Baseera on 9 Rajab. Latest: Al-Nahar on 20 Rajab."
   - `eye` «العدسة تختلف: بصيرة توريك تصحّح الاستجماتيزم، الرؤية ممتازة، النهار أساسية.» / "Lenses differ: Baseera toric (corrects astigmatism), Al-Ruya premium, Al-Nahar standard."
   - `calendar-tick` «المتابعة: الرؤية 3 زيارات، بصيرة زيارتين، النهار زيارة وحدة.» / "Follow-up: Al-Ruya 3 visits, Baseera 2, Al-Nahar 1."
   - `tick-circle` «كل العروض داخل ميزانيتكم التقديرية 9,500 ر.س.» / "All offers are within your estimated budget of SAR 9,500."
   - Foot: «نبضي ما ترشّح عرض. نلخّص الفروقات بس، والقرار لكم.» / "Nabdi doesn’t recommend an offer. We only sum up the differences; the decision is yours."
   Facts only, built from the offers (provider short names). Never a "best", never a highlighted offer.
3. **Offer cards** = existing `OfferCard` in `OfferGrid`, 3 per row at 1440, **1 per row at 768**, order Offer 1 Al-Ruya · 2 Baseera · 3 Al-Nahar (AR: Offer 1 rightmost). Anatomy: `hospital` tile + provider name (Label) + rating (`star-1` 14 warning + Caption «4.8 · 212 تقييم» / "4.8 · 212 reviews") + gold badge «العرض 1» / "Offer 1" · total Price lg «8,900 ر.س» + Caption «الإجمالي شامل الضريبة» / "Total incl. VAT" · 5 info rows (label muted / value Label sm, Separators): «أقرب موعد» / "Earliest date" · «العدسة» / "Lens" · «المتابعة» / "Follow-up" · «سقف الإضافات» / "Extras cap" · «صلاحية العرض» / "Valid" · provider note Body sm muted · actions pinned bottom, two equal buttons: Primary «اختر العرض» / "Choose offer" (AR right) · Outline «التفاصيل» / "Details". Values:
   - Al-Ruya: 12 رجب 1448 · ممتازة أحادية البؤرة / Premium monofocal · 3 زيارات / 3 visits · «5% · لين 445 ر.س» / "5% · up to SAR 445" · «لين 5 شعبان 1448» / "Until 5 Shaban 1448" · note «نجري العملية بالموجات فوق الصوتية، والمستفيدة ترجع بيتها نفس اليوم.» / "We use phacoemulsification, and she goes home the same day."
   - Baseera 9,350 (4.6 · 148): 9 رجب 1448 · توريك تصحّح الاستجماتيزم / Toric, corrects astigmatism · زيارتين / 2 visits · «5% · لين 467 ر.س» / "5% · up to SAR 467" · لين 28 رجب 1448 / Until 28 Rajab 1448 · «عدسة التوريك تقلّل حاجتها للنظارة، لأن التقرير فيه استجماتيزم بسيط.» / "The toric lens reduces her need for glasses, as the report shows mild astigmatism."
   - Al-Nahar 7,950 (4.2 · 96): 20 رجب 1448 · أساسية أحادية البؤرة / Standard monofocal · زيارة وحدة / 1 visit · «5% · لين 397 ر.س» / "5% · up to SAR 397" · لين 20 شعبان 1448 / Until 20 Shaban 1448 · «الزيارات الزيادة بعد الأولى بـ 200 ر.س للزيارة.» / "Extra visits after the first are SAR 200 each."
- No sort or filter controls drawn. Providers' names and prices ARE shown to the charity once opened. Beneficiary name is not on this tab (only in the list meta).
- Links: Al-Ruya «التفاصيل» → Offer detail; Baseera / Al-Nahar «التفاصيل» → **Compare** (no detail frame drawn for them; code: their own detail page with the same layout); each «اختر العرض» → its Choose dialog.
- CH-0322 (committee) Offers tab is **not drawn** (UNSURE: reuse this layout with a committee banner, or redirect to `/cases/CH-0322/committee`).

### 3.3 Compare `/cases/CH-0321/compare` (2016:2413 / 2016:2951 · EN 2019:8731 / 2019:10862)

Top → bottom: `NabdiSummary` (same 5 points) → **Compare table** = existing `CompareTable` (card radius xl, clipped). No case strip.
- Head band (muted/50, py 16): empty label cell + per offer: gold badge «العرض n», provider Label, rating line.
- Label column: 220 (1440) / **130 (768)**, Label sm muted. Value cells Body sm, start-aligned; tags under the value = Secondary soft badges.
- Rows (AR label / EN label → values Ruya · Baseera · Nahar):
  1. «الإجمالي» / "Total" (Title 18) → 8,900 · 9,350 · 7,950 — tag «الأقل» / "Lowest" on Al-Nahar
  2. «أقرب موعد» / "Earliest date" → 12 رجب 1448 · 9 رجب 1448 · 20 رجب 1448 — tag «الأقرب» / "Soonest" on Baseera
  3. «التقييم» / "Rating" → 4.8 · 212 تقييم · 4.6 · 148 تقييم · 4.2 · 96 تقييم — tag «الأعلى» / "Highest" on Al-Ruya
  4. «أتعاب الجراح» / "Surgeon fee" → 3,200 · 3,000 · 2,800
  5. «العملية وغرفة العمليات» / "Operation and theatre" → 2,100 · 2,300 · 2,250
  6. «العدسة» / "Lens" → 2,400 · 2,900 · 1,500
  7. «الفحوصات قبل العملية» / "Pre-op tests" → 600 · 550 · 800
  8. «المتابعة» / "Follow-up" → 600 · 600 · 600
  9. «نوع العدسة» / "Lens type" → lens text ×3
  10. «زيارات المتابعة» / "Follow-up visits" → 3 زيارات · زيارتين · زيارة وحدة / 3 visits · 2 visits · 1 visit
  11. «الإقامة» / "Stay" → «يوم واحد بدون تنويم» ×3 / "Day surgery"
  12. «سقف الإضافات» / "Extras cap" → 5% · لين 445 / 467 / 397 ر.س
  13. «صلاحية العرض» / "Valid" → لين 5 شعبان 1448 · لين 28 رجب 1448 · لين 20 شعبان 1448
  14. Buttons row: Outline sm full-width «اختر هالعرض» / "Choose this offer" ×3 → Choose dialogs.
- Highlights are neutral grey tags (Secondary soft), never coloured, never "recommended"; each tag only when a single extreme exists (`extremeIndex` already returns −1 on ties).
- **768**: the whole table **fits** (label column 130, three value columns, no horizontal scroll drawn). `CompareTable` scrolls horizontally below 1024 → GAP (§9).

### 3.4 Offer detail `/cases/CH-0321/offers/OF-0321-ruya` (2015:3202 / 2016:3992 · EN 2019:9510 / 2019:11514)

Main column (gap 16):
1. Card «بنود العرض» / "Offer items", head badge Secondary soft «شامل الضريبة» / "Incl. VAT", desc «كل بند بسعره، وأي إضافة لازم توافقون عليها قبل.» / "Each item is priced, and any extra needs your approval first."; 5 key/value rows (Separators): أتعاب الجراح 3,200 · العملية وغرفة العمليات 2,100 · العدسة 2,400 · الفحوصات قبل العملية 600 · المتابعة 600; total row (pt 12, both Title 18) «الإجمالي» / "Total" — «8,900 ر.س».
   **No subtotal / VAT 15% / total breakdown is drawn**: the items are VAT-inclusive and sum to the total (3,200 + 2,100 + 2,400 + 600 + 600 = 8,900). If a VAT line is wanted it is a design gap (§9).
2. Card «ملاحظة المزود» / "Provider note": Body «نجري العملية بالموجات فوق الصوتية، والمستفيدة ترجع بيتها نفس اليوم.»
3. Card «يشمل وما يشمل» / "Included and not included": rows (py 10, Separators, icon 16):
   - `tick-circle` success «الجراح والتخدير وغرفة العمليات» / "Surgeon, anaesthesia and theatre"
   - `tick-circle` success «عدسة ممتازة أحادية البؤرة» / "Premium monofocal lens"
   - `tick-circle` success «الفحوصات قبل العملية و3 زيارات متابعة» / "Pre-op tests and 3 follow-up visits"
   - `close-circle` destructive «النظارة بعد العملية» / "Glasses after surgery"
   - `close-circle` destructive «أي علاج خارج سقف الإضافات 445 ر.س» / "Any treatment beyond the SAR 445 extras cap"

Side column 360:
4. Card «المزود» / "Provider": row `hospital` tile + «مستشفى عيون الرؤية التخصصي» + rating «4.8 · 212 تقييم»; kv «المكان» / "Location" — «الرياض · 8 كم من المستفيدة» / "Riyadh · 8 km from the beneficiary"; «معتمد في نبضي من» / "On Nabdi since" — «1446»; «حالات مع جمعيتكم» / "Cases with your charity" — «2 مكتملة» / "2 completed".
5. Card «المواعيد والدفع» / "Dates and payment": «أقرب موعد» 12 رجب 1448 · «صلاحية العرض» لين 5 شعبان 1448 · «سقف الإضافات» 5% · لين 445 ر.س · «العربون 30%» / "Deposit 30%" — «2,670 ر.س» · «الباقي بعد العلاج» / "Rest after treatment" — «6,230 ر.س».
6. Alert **Info** (`info-circle`, title only): «المزود ما يعرف اسم المستفيدة لين تختارونه.» / "The provider doesn’t know the beneficiary’s name until you choose them."

Privacy: this page is the charity's view (provider name visible); the beneficiary's name is not shown here. Nothing on it goes to the provider. Gendered «المستفيدة» (female beneficiary) — use the beneficiary's sex.
768 order: Offer items · Provider note · Included · Provider · Dates and payment · privacy Alert.

### 3.5 Committee `/cases/CH-0322/committee` (vote 2016:4359 / 2016:5238 · EN 2019:12049 / 2019:13428; closed 2016:4798 / EN 2019:12738)

1. `CommitteeStatusBanner` (full width, above the two columns):
   - open: tile `profile-2-user` primary · «اللجنة تصوّت لين 8 رجب 1448» / "The committee votes until 8 Rajab 1448" · «القرار بالأغلبية: 3 من 4 أصوات. صوّت 3، وباقي صوتك.» / "Majority decides: 3 of 4 votes. 3 have voted; yours is left." · Warning pill `timer-1` «صوّت 3 من 4» / "3 of 4 voted".
   - closed: tile `tick-circle` success · «اعتمدت اللجنة عرض مركز وتين للقلب» / "The committee approved Wateen Heart Centre’s offer" · «3 من 4 أصوات. تقدرون تختارون العرض الحين.» / "3 of 4 votes. You can choose the offer now." · Success pill `tick-circle` «اكتمل التصويت» / "Voting closed".
2. Main column: case strip «قسطرة قلبية تشخيصية» + «‏CH-0322 · أمراض القلب · الرياض · 2 عروض» / "CH-0322 · Cardiology · Riyadh · 2 offers" + gold «2 عروض» / "2 offers" · two committee `OfferCard`s (2 per row at 1440, 1 per row at 768; vote badge Primary soft instead of the offer badge; total Price lg; NO «شامل الضريبة» caption; rows «أقرب موعد» + «الإقامة» / "Stay"; **no buttons**):
   - Wateen «مركز وتين للقلب» 4.7 · 180 · «صوتين» / "2 votes" (closed: «3 أصوات» / "3 votes") · 13,200 · 9 رجب 1448 · «ليلة تنويم بعد القسطرة» / "One night after the procedure"
   - Sama «مستشفى سما الطبي» 4.4 · 131 · «صوت واحد» / "1 vote" · 12,400 · 15 رجب 1448 · «بدون تنويم» / "No overnight stay"
   · `NabdiSummary` with 3 points: `wallet-money` «سما أقل بـ 800 ر.س (12,400 مقابل 13,200).» / "Sama is SAR 800 less (12,400 vs 13,200)." · `calendar` «وتين أقرب بـ 6 أيام (9 رجب مقابل 15 رجب).» / "Wateen is 6 days sooner (9 vs 15 Rajab)." · `hospital` «وتين فيها ليلة تنويم بعد القسطرة، وسما بدون تنويم.» / "Wateen includes one night’s stay after the procedure; Sama has none." + the neutral foot.
3. Side 360: `VotesCard` «أصوات اللجنة» / "Committee votes", desc «أرسلتها نورة القحطاني 6 رجب 1448» / "Sent by Noura Al-Qahtani on 6 Rajab 1448"; members (Avatar initials, name Label, role Caption, vote badge Primary soft short provider name, comment Caption muted):
   - فع «فهد العتيبي» / FO "Fahad Al-Otaibi" · «عضو اللجنة» / "Committee member" · «وتين» / "Wateen" · «وتين أقرب موعد، والفرق 800 ر.س بس.» / "Wateen is sooner, and only SAR 800 more."
   - سم «سارة المطيري» / SM "Sarah Al-Mutairi" · «المسؤولة المالية» / "Finance officer" · «سما» / "Sama" · «سما أرخص بـ 800 ر.س، وموعدها مناسب.» / "Sama is SAR 800 cheaper and the date works."
   - عغ «عبدالرحمن الغامدي» / AG "Abdulrahman Al-Ghamdi" · «عضو اللجنة» · «وتين» · «المستفيد يحتاج متابعة ليلة بعد القسطرة.» / "He needs an overnight watch after the procedure."
   - نق «نورة القحطاني (أنتِ)» / NQ "Noura Al-Qahtani (you)" · «مديرة الجمعية» / "Charity admin" · open: Secondary soft «ما صوّتت للحين» / "Not voted yet" (no comment); closed: «وتين» + «وتين أقرب، والليلة بعد القسطرة أأمن له.» / "Wateen is sooner, and the night after is safer for him."
- Banner + actions; the vote itself happens in the Vote dialog (§4.2). Closed primary → Choose Wateen dialog.

### 3.6 States (1440, Pending offers list)

- **Loading** (2017:3880 / EN 2019:14002): tabs stay; 4 stat skeletons (big block + 2 lines); **2** card skeletons each with 4 pairs of skeleton lines at the start. AFTER_DELAY → Waiting (log: 2 s). Route config uses `skeleton: 'cards'` — check it matches (KPI row + 2 cards).
- **Empty** (2017:4253 / EN 2019:14582): tabs stay, no stats; `ui/empty.jsx` in one card: tile `ticket-discount`, «ما فيه عروض تنتظركم» / "No offers waiting for you", «لما ينتهي موعد أي حالة تنفتح عروضها هنا، ونبلغكم في الإشعارات. الحالات اللي عروضها مغلقة تلقونها في «حالاتي».» / "When a case’s deadline passes its offers open here, and we notify you. Cases with sealed offers are under My cases.", Primary «روح لحالاتي» / "Go to My cases" (not linked; → `/cases`). Sidebar Pending offers count hidden. (Copy already in `messages/*/offers.json`.)
- **Error** (2017:4576 / EN 2019:15146): tabs stay; Alert destructive `info-circle` «ما قدرنا نجيب العروض» / "We couldn’t load the offers" — «تأكدوا من الاتصال وجرّبوا مرة ثانية. العروض محفوظة ومغلقة عند نبضي.» / "Check your connection and try again. The offers are safe and sealed with Nabdi."; Outline `refresh` «جرّبوا مرة ثانية» / "Try again" at the start → Waiting.
- No states drawn for the case offers tab, compare, detail or committee. Empty for With committee / Chosen tabs not drawn (UNSURE copy).

## 4. Overlays

All = `nabdi/responsive-dialog.jsx`, width 512, padding 24, gap 20, shadow lg; header Title 18 + desc Body sm muted + close `nabdi-x` ghost 32 at the logical end; body gap 16; footer at the logical end (AR: buttons at the left edge, primary rightmost of the pair = `[Outline «إلغاء»][Primary]`; EN: Cancel then primary, right-aligned). Close X / «إلغاء» → close.

### 4.1 Send to committee (2017:5091 / EN 2019:15717) — from Waiting card, case offers tab, compare, offer detail
- Title «ترسلون عروض CH-0321 للجنة؟» / "Send CH-0321’s offers to the committee?"; desc «كل عضو يشوف العروض الثلاثة وملخص نبضي ويصوّت. ما تقدرون تختارون عرض قبل ما يخلص التصويت.» / "Each member sees the three offers and the Nabdi summary, then votes. You can’t choose an offer until voting ends."
- Label sm «أعضاء اللجنة» / "Committee members"; 4 ChoiceRow checkboxes (all **checked**; checkbox at the start): «فهد العتيبي» — «عضو اللجنة»; «سارة المطيري» — «المسؤولة المالية»; «عبدالرحمن الغامدي» — «عضو اللجنة»; «نورة القحطاني (أنتِ)» — «مديرة الجمعية · تصوّتين معهم» / "Charity admin · you vote too" (row at **50 % opacity** = disabled, always included). EN roles: Committee member · Finance officer · Committee member.
- Field «آخر موعد للتصويت» / "Voting deadline" → DateField «8 رجب 1448»; hint «17 ديسمبر 2026 · قبل صلاحية أقرب عرض» / "17 Dec 2026 · before the first offer expires".
- Field «طريقة القرار» / "How it’s decided" → Select «الأغلبية · 3 من 4» / "Majority · 3 of 4" (other options not drawn).
- Field «ملاحظة للجنة (اختياري)» / "Note to the committee (optional)" → Textarea «الحالة مستعجلة شوي، المستفيدة نظرها يضعف.» / "Fairly urgent: her sight is getting worse."
- Footer: «إلغاء» / "Cancel" · Primary «أرسل للجنة» / "Send to committee" → toast sent → With committee tab.

### 4.2 Vote (2017:5258 / EN 2019:15827) — from Committee page «صوّتي»
- Title «صوتك على حالة CH-0322» / "Your vote on CH-0322"; desc «صوّت 3 من 4. صوتك يكمّل الأغلبية.» / "3 of 4 have voted. Your vote completes the majority."
- RadioGroup, ChoiceRow radios (radio at the start):
  - «مركز وتين للقلب · 13,200 ر.س» — «أقرب موعد 9 رجب · ليلة تنويم بعد القسطرة» / "Wateen Heart Centre · SAR 13,200" — "Earliest 9 Rajab · one night after the procedure" (**selected**)
  - «مستشفى سما الطبي · 12,400 ر.س» — «أقرب موعد 15 رجب · بدون تنويم» / "Sama Medical Hospital · SAR 12,400" — "Earliest 15 Rajab · no overnight stay"
  - «ما يناسبنا أي عرض» — «نقترح نفتح الحالة من جديد» / "Neither suits us" — "We suggest reopening the case"
- Field «تعليقك (يشوفه أعضاء اللجنة)» / "Your comment (members see it)" → Textarea «وتين أقرب، والليلة بعد القسطرة أأمن له.»
- Footer: «إلغاء» · Primary «أرسل صوتي» / "Submit vote" → toast voted → Committee done.

### 4.3 Choose provider ×4 (Al-Ruya 2017:5384 · Baseera 5496 · Al-Nahar 5607 · Wateen 5718; EN 2019:15890 / 15938 / 15985 / 16032)
One template; only the data changes:
- Title «تختارون عرض {provider}؟» / "Choose {provider}’s offer?" (full provider name); desc «{total} ر.س · أقرب موعد {date}» / "SAR {total} · earliest date {date}".
- Two kv rows (Separator): «العربون 30%» / "Deposit 30%" — «{deposit} ر.س · بعد ما يأكد المزود الموعد» / "SAR {deposit} · after the provider confirms the date"; «الباقي» / "The rest" — «{rest} ر.س · محجوز في نبضي لين العلاج» / "SAR {rest} · held in Nabdi until treatment".
- **Reveal notice** = Alert **Warning**: title «نكشف بيانات المستفيدة لهالمزود بس» (Wateen: «نكشف بيانات **المستفيد** لهالمزود بس», male beneficiary) / EN always "We share the beneficiary’s details with this provider only"; description «الاسم والجوال ورقم الهوية عشان يحجز الموعد. العروض الثانية تنقفل ونبلغ أصحابها.» / "Name, mobile and ID so they can book. The other offers close and we tell their providers."
- Footer: «إلغاء» · Primary «اختر العرض» / "Choose offer" → toast chosen → Chosen tab.
- Variant data: Al-Ruya 8,900 · 12 رجب · 2,670 / 6,230 · Baseera 9,350 · 9 رجب · 2,805 / 6,545 · Al-Nahar 7,950 · 20 رجب · 2,385 / 5,565 · Wateen 13,200 · 9 رجب · 3,960 / 9,240 (opened from the committee-done page; no "approved by the committee" line in the dialog).
- **Not drawn:** hold off (no «محجوز في نبضي» line), over-budget, committee-required-but-not-voted (blocked) states — all UNSURE.

### 4.4 None suit us (2017:5829 / EN 2019:16079) — from Waiting card, case offers tab, compare (+ 768 ⋯)
- Title «ما ناسبكم أي عرض؟» / "None of the offers suit you?"; desc «العروض الثلاثة تنقفل ونبلغ المزودين بدون ما نذكر السبب.» / "The three offers close and we tell the providers, without giving the reason."
- RadioGroup: «افتحوا الحالة من جديد» — «تنتشر مرة ثانية بموعد جديد، ونوصلها لمزودين أكثر» / "Reopen the case" — "It goes out again with a new deadline, to more providers" (**selected**) → nested field «موعد العروض الجديد» / "New offers deadline" DateField «20 رجب 1448», hint «29 ديسمبر 2026» / "29 Dec 2026" · «ألغِ الحالة» — «تنتقل لـ«مسودات وملغاة»» / "Cancel case" — "It moves to Drafts & cancelled".
- Field «السبب (لكم بس)» / "Reason (only you see it)" → Textarea «الأسعار أعلى من اللي توقعناه، ونبي مزودين أقرب للمستفيدة.» / "Prices are higher than expected, and we want providers closer to her."
- Footer: «إلغاء» · Primary «أكّد» / "Confirm" → toast reopened (stays on the page). Cancel-case path has no own toast drawn (reuse Wave 3 «انلغت الحالة» info toast — UNSURE).

## 5. Toasts (`nabdi/notify.js`; all **Success**, `tick-circle`)

| Toast | AR title — body | EN title — body | Trigger → after |
|---|---|---|---|
| sent 2017:5986 | «أرسلتوا العروض للجنة» — «نبلغ الأعضاء الحين، والتصويت ينتهي 8 رجب.» | "Offers sent to the committee" — "We’re notifying members. Voting ends 8 Rajab." | Send dialog primary → With committee tab |
| voted 2017:6009 | «انحسب صوتك» — «اكتمل التصويت: 3 من 4 لمركز وتين.» | "Vote recorded" — "Voting closed: 3 of 4 for Wateen." | Vote dialog primary → Committee done |
| chosen 2017:6032 | «اخترتوا العرض» — «بلغنا المزود، ويرسل الموعد خلال يوم عمل.» | "Offer chosen" — "We told the provider. They’ll send the date within a working day." | Choose dialog primary → Chosen tab |
| reopened 2017:6055 | «‏CH-0321 انفتحت من جديد» — «العروض الجديدة تنفتح 20 رجب 1448.» | "CH-0321 reopened" — "New offers open on 20 Rajab 1448." | None suit us «أكّد» (reopen) → closes, stays |

Dynamic parts: case id, deadline (no year in sent, with year in reopened), provider short name, tally. The voted body only fits the "vote completes the majority" case; for a vote that doesn't close voting there is no copy (UNSURE).

## 6. Data drawn vs seed

Demo today = Tue 6 Rajab 1448 / 15 Dec 2026 (16:30). Gregorian: 8 Rajab = 17 Dec ✓, 20 Rajab = 29 Dec ✓.

| Item | Figma | Seed / helper | Match |
|---|---|---|---|
| CH-0321 offers | Ruya 8,900 · 12 Rajab · valid 5 Shaban · 8 km · 3 visits; Baseera 9,350 · 9 Rajab · 28 Rajab · 14 km · 2; Nahar 7,950 · 20 Rajab · 20 Shaban · 5 km · 1; items as §3.3 | `offers.js` OF-0321-* ✓ (totals, earliest, validUntil, distanceKm, items, lens, followUps, stay 'day', notes) | ✓ |
| Items sum = total | 8,900 / 9,350 / 7,950 | 3200+2100+2400+600+600 etc. ✓ | ✓ (items VAT-inclusive) |
| Ratings | 4.8·212 · 4.6·148 · 4.2·96 · Wateen 4.7·180 · Sama 4.4·131 | `providers.js` ✓ | ✓ |
| Deposit 30% / rest | 2,670/6,230 · 2,805/6,545 · 2,385/5,565 · 3,960/9,240 | `depositSplit` (round) ✓ | ✓ |
| **Extras cap 5%** | «لين 445 / 467 / 397 ر.س» | `extrasCap` = 445.00 · **467.50** · **397.50** | **Mismatch**: Figma truncates the halves. Decide: show 467.50 / 397.50 (exact) or floor to whole riyals. |
| Summary facts | lowest Nahar 7,950, highest Baseera 9,350, diff 1,400, earliest Baseera 9, latest Nahar 20, all ≤ budget 9,500 | computable from offers + `budget sar(9500)` ✓ | ✓ |
| Compare tags | Lowest Nahar, Soonest Baseera, Highest Ruya | `compareTags` ✓ | ✓ |
| Offers opened | 5 Rajab 1448 | `offersOpenedOn h(RAJAB,5)` ✓ | ✓ |
| Ruya "On Nabdi since 1446" | 1446 | `sinceHijriYear: 1446` (Ruya only; other providers missing) | ✓ for Ruya; add for others if their detail pages are built |
| **Ruya "2 completed cases with your charity"** | «2 مكتملة» | **no** completed case with P-RUYA in `cases.js` | **Mismatch** → add a seed field (e.g. `providers.P-RUYA.casesWithCharity: 2`) or 2 historic completed cases (reports also list Al-Ruya 52,800 in 1448). Question. |
| Included / not included | 3 included + 2 excluded lines | not in seed | **Add** `includes` / `excludes` per offer (only Ruya drawn) |
| CH-0322 committee | sent by Noura 6 Rajab, ends 8 Rajab, 3 of 4, Wateen 2 · Sama 1 | `committee { sentAt 6 Rajab 09:52, sentBy U-01, closesAt 8 Rajab 09:52 }`; votes U-03 Wateen, U-04 Sama, U-05 Wateen ✓; `charity.committee` majority 3, members 4, hours 48, memberIds U-01/03/04/05 ✓ | ✓ |
| **Committee member names** | «عبدالرحمن الغامدي» / Abdulrahman **Al-Ghamdi**, initials عغ / AG | U-05 «عبدالرحمن الشهري» / Al-Shehri, عش / AS (and AG is already Amal Al-Ghamdi U-02) | **Mismatch** → which surname? (Wave 7 frames in file C decide; same-initials clash with Amal if Al-Ghamdi) |
| Member roles on the committee page | Fahad «عضو اللجنة», Sarah «المسؤولة المالية», Abdulrahman «عضو اللجنة», Noura «مديرة الجمعية» | U-03 title «مسؤول حالات», U-04 «مسؤولة مالية» | **Mismatch** of role labels: Figma shows the committee role for Fahad and «المسؤولة المالية» (with ال) for Sarah → add a `committeeTitle` or a rule (committee add-on → «عضو اللجنة» unless admin/finance) |
| CH-0322 offer extras | Wateen night / Sama none; dates 9 / 15 Rajab | `stay: 'night' / 'none'`, earliest ✓; no items, lens, validity, notes | OK (no detail page drawn for them) |
| Stat 1 «3 · CH-0321 · opened 5 Rajab» | 3 | open offers on `deciding` cases = 3 ✓ | ✓ |
| Stat 2 «2 · voting ends 8 Rajab» | 2 | open offers on `committee` cases = 2 (cases = 1; the Dashboard says "with committee 1") | ✓ as offer count — decide unit |
| Stat 3 «4 · CH-0318 · 10 Rajab» | 4 | sealed offers = 4 ✓ | ✓ |
| **Stat 4 «Chosen this month 2 · 81,300»** | 2 · 81,300 (CH-0312 18,900 + CH-0309 62,400) | CH-0312 chosen 2 Rajab, **CH-0309 chosen 20 Jumada II** | **Mismatch**: calendar month Rajab → 1 · 18,900 (after choosing Al-Ruya: 2 · 27,800). "Last 30 days" → 2 · 81,300 (then 3 · 90,200). Decide the rule. |
| Sidebar Pending offers 2 | 2 | `navCounts.offers` = cases needsDecision (CH-0321 + CH-0322) = 2 ✓ | ✓ |
| Voting deadline in Send dialog | 8 Rajab 1448 / 17 Dec 2026 | today + 48 h = 8 Rajab ✓ | ✓ |
| None suit us new deadline | 20 Rajab 1448 / 29 Dec 2026 | today + 14 days (policy window is 7 → 13 Rajab) | UNSURE default (drawn 20 Rajab) |
| Chosen tab | CH-0312 chosen 2 Rajab 18,900 · CH-0309 20 Jumada II 62,400 «committee 4 of 4» | `chosenOn` ✓, `viaCommittee: true` ✓; **no vote tally for CH-0309** | add `committee: { votes: 4, of: 4 }` to CH-0309 |
| CH-0318 «4 days» time left | 4 | 10 − 6 Rajab ✓ | ✓ |
| Gender | CH-0321 «المستفيدة» (Haila, f) · CH-0322 «المستفيد» (Abdulaziz, m) | B-0151 f, B-0155 m ✓ | ✓ — copy must switch on sex |

After a scripted "choose Al-Ruya" (brief §6a): CH-0321 → offer `chosen`, others `notChosen`, case status → `awaitingDeposit` (Wave 5), deposit 2,670 due by 9 Rajab, held +8,900 (65,810 still held). The chosen toast says the date comes "within a working day"; Wave 5 frames show Al-Ruya already confirmed 12 Rajab 8:00 AM.

## 7. Business rules visible

- Offers open together after the deadline; until then sealed (Wave 3). Opened: provider name + price + items visible to the charity; the beneficiary's name never reaches a provider before choosing («المزود ما يعرف اسم المستفيدة لين تختارونه.»).
- Neutral summary: only facts (price range + difference, earliest/latest date, lens, follow-ups, within budget / stay); badge «بدون توصية» + foot line; compare tags are grey facts (Lowest / Soonest / Highest). Never a recommended offer.
- Committee: required when the offer total is > 50,000 SAR (`needsCommittee`), optional below (CH-0321 8,900 can still be sent manually). Majority 3 of 4, 48 h window (Send dialog deadline = +48 h, «قبل صلاحية أقرب عرض»). The sender (admin) is always a member and votes too (her row locked on). While voting is open the charity **can’t choose** («ما تقدرون تختارون عرض قبل ما يخلص التصويت») → Choose buttons disabled on committee cases (not drawn; UNSURE copy for the tooltip). After the majority: banner «اعتمدت اللجنة عرض …» + primary «اختر عرض {provider}». Incomplete votes / no majority by the deadline → admin decides (`committeeOutcome` → `noMajority`); **not drawn** (UNSURE screen/copy). A vote can be "neither suits us" (suggest reopening).
- Who: compare/read = all roles (matrix `viewOffers` incl. viewer; flow table 7 excludes viewer — oddity); send to committee = admin, case manager; vote = committee add-on (admin/case manager/finance only when member); choose = admin, case manager (after committee approval when required). Role-only actions disabled with a tooltip (`useCan` / `disabledReason`). Vote button label is gendered: «صوّتي» for Noura (female), «صوّت» otherwise (`messages` has both: offers.actions.vote «صوّتي», portal.cases.committee.vote «صوّت»). «ما صوّتت للحين» likewise (`notVoted` select ✓).
- Choose: confirm dialog with deposit (30 %, after the provider confirms the date) + rest held in Nabdi until treatment + Warning reveal notice (name, mobile, ID to this provider only; other offers close, their providers told). After: offer chosen, others closed (`notChosen`), case leaves Pending offers (→ Chosen tab) and moves to payment & execution.
- None suit us: reopen with a new deadline (DateField) or cancel (→ Drafts & cancelled); reason private («لكم بس»), providers told without the reason. Reopen sends to more providers.
- Offer validity («صلاحية العرض») shown per offer; expiry behaviour not drawn.
- Extras cap 5 % of the offer total shown per offer; anything beyond is "not included".

## 8. Flow (prototype links; EN mirrors AR; every Language Switch → the same frame in the other language)

- List tabs ↔ each other; sidebar «عروض بانتظار القرار» and the crumb → Waiting.
- Waiting: card CH-0321 → Case offers (768 → Case offers 768); «قارن العروض» → Compare (768 → Compare 768); «أرسل للجنة» → Send dialog; «ما ناسبنا أي عرض» → None suit us; CH-0318 «شوف الحالة» not linked (→ code `/cases/CH-0318?tab=offers`).
- With committee: card CH-0322 and «صوّتي الحين» → Committee vote.
- Chosen: «تابع التنفيذ» not linked (→ code `/cases/[id]?tab=payment`).
- Case offers: Compare (primary) → Compare; Send → Send dialog; None suit us → dialog; Al-Ruya Details → Offer detail; Baseera / Al-Nahar Details → Compare (placeholder); each Choose offer → its Choose dialog. 768: round primary → Compare 768; ⋯ → None suit us; Details (Ruya) → Detail 768. Case tabs Summary / Payment / Documents **not linked** (other page) → code links them.
- Compare: Send → dialog; None suit us → dialog; «اختر هالعرض» ×3 → Choose dialogs. 768 ⋯ → None suit us.
- Offer detail: Compare → Compare; Send → dialog; «اختر هالعرض» → Choose Al-Ruya. 768 ⋯ → Compare (placeholder for a menu).
- Committee vote: «صوّتي» → Vote dialog (768 round button too). Closed: «اختر عرض وتين» → Choose Wateen dialog.
- Dialogs: X / «إلغاء» → close; primary → swap to toast. Toasts: sent → With committee tab; voted → Committee done; chosen → Chosen tab; reopened → close (stay).
- States: Loading → Waiting after delay; Error «جرّبوا مرة ثانية» → Waiting; Empty «روح لحالاتي» not linked (→ `/cases`).
- Role-disabled actions: none drawn (Figma is always Noura = admin + committee).

## 9. Gaps vs DS / code

1. **Pending-offers group card** (title/meta + badge head, 3-column facts row, optional mini offer rows name · date · price, start-aligned sm action row) — no composition. New `OfferGroupCard` (+ `FactsRow`, `MiniOfferRow`) in `compositions/cases`.
2. **Case strip** card (title + meta + 1–2 badges at the end, padding 16 × 20) — no composition (Committee page + opened Offers tab).
3. `CompareTable` scrolls horizontally below 1024; Figma 768 fits with a **130** label column. Add a `labelWidth` / compact mode (no scroll at 768).
4. `OfferCard` committee version: no buttons, no VAT caption, rows Earliest + Stay — check `showVatCaption={false}` and no actions render as drawn.
5. Detail «يشمل وما يشمل» list (icon 16 success/destructive + Body sm, Separators) — no IconList composition (same gap as Wave 3 #3).
6. **VAT breakdown** (subtotal · VAT 15% · total) not drawn anywhere on offers; items are VAT-inclusive with a «شامل الضريبة» badge. If the brief's breakdown is required → design question.
7. Page-top actions per case **status/tab**: `/cases/:id` route config always shows Cancel / Extend / Edit; the opened Offers tab needs Compare / Send / None suit us (and the 768 round-primary + ⋯ variant).
8. Offer detail crumb: route config uses `{ param: 'offerId' }` (would show «OF-0321-ruya»); Figma «عرض عيون الرؤية» (`offers.crumbs.offer` with provider short name).
9. `offerParams` builds detail pages for **sealed** CH-0318 offers too → the detail page must refuse sealed offers (no provider/price leak), e.g. Empty or redirect to the sealed tab.
10. Committee page 768 round icon-only primary and detail 768 ⋯ menu content (Compare + Send?) not drawn as a menu.
11. Choose dialog: no variants for hold off / over budget / committee pending; reveal notice EN is not gendered, AR is («المستفيدة» / «المستفيد»).
12. Send dialog member rows: checkbox list with a locked-on row at 50 % opacity → ChoiceRow disabled+checked; whether other members can be unticked is not drawn (UNSURE; majority 3 of 4 assumes all 4).
13. Select options for «طريقة القرار» not drawn (only «الأغلبية · 3 من 4»).
14. No copy for: empty With committee / Chosen tabs; Choose disabled while voting; no-majority admin decision; vote that doesn't complete the majority (voted toast); cancel path of None suit us; CH-0322 Offers tab.
15. Loading skeleton = KPI row + 2 cards of 4 line pairs — confirm `StateSkeleton` kind `cards` has the KPI row.
16. Badges «2 عروض» (drawn) are grammatically «عرضين» — ICU plural would print «عرضين»; decide (Figma vs grammar).

## 10. Oddities / AR-EN differences / UNSURE

- Button label differences: offer cards «اختر العرض» / "Choose offer"; compare + detail page «اختر هالعرض» / "Choose this offer"; dialogs «اختر العرض» / "Choose offer". Keep as drawn.
- «ما ناسبنا أي عرض» (page/card button) vs dialog title «ما ناسبكم أي عرض؟» vs vote option «ما يناسبنا أي عرض» / EN "None suit us" · "None of the offers suit you?" · "Neither suits us".
- EN Send-dialog note is a paraphrase ("Fairly urgent: her sight is getting worse.") of «الحالة مستعجلة شوي، المستفيدة نظرها يضعف.».
- EN vote dialog meta drops "date" ("Earliest 9 Rajab · one night after the procedure").
- Baseera / Al-Nahar «التفاصيل» go to Compare in Figma (no detail frames) — code gives each its own detail page.
- Stat captions drop the year («انفتحت 5 رجب», «10 رجب»), facts keep it («5 رجب 1448»).
- Stats 1–3 count offers, stat 4 counts cases; Dashboard "with committee" counts cases (1) — unit mismatch across screens.
- «اخترتوا هالشهر 2 · 81,300» includes CH-0309 chosen in Jumada II (see §6).
- Chosen tab badge «تم الاختيار» even though CH-0309 is at the invoice stage and CH-0312 booked.
- Committee meta line «‏CH-0322 · … · 2 عروض» repeats the «2 عروض» badge next to it.
- Committee member names/roles differ from `users.js` (Abdulrahman Al-Ghamdi vs Al-Shehri; Fahad shown as committee member) — see §6.
- The chosen toast navigates to the Chosen list in Figma; the brief's Wave 5 flow continues on the case Payment tab (deposit) — UNSURE which the code should land on (proposal: stay on the case → Payment tab, toast visible).
- Reopened toast leaves the user on the same page (close overlay) — the case should then show as receiving with the new deadline (sealed state).
- Extras cap halves truncated in Figma (467 / 397), exact values 467.50 / 397.50.
- Send dialog hint says «قبل صلاحية أقرب عرض» although the earliest-expiring offer (Baseera, 28 Rajab) is weeks away — descriptive only.
- Viewer can view offers per the permission matrix but flow 7 (compare) excludes viewer.
