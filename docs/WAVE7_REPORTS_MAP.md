# WAVE 7 · Reports map (Figma file C `ILMw6edxq16ccii1aKF5tt`, page «Reports» 2004:4)

Read-only map for coding `/reports?period=1448|1447|custom`: 2 period views (+ 768), the custom-period view (Empty drawn), Loading, 2 dialogs and 2 toasts, AR + EN. Made 2026-12-17. Nothing was changed in Figma or in code.
AR copy = live Figma text (read-only plugin dump of every frame's visible TEXT nodes and instance texts, shell excluded). EN copy = the live EN frames. The builder kit `scripts/rep-kit.js` (G.REP, G.READY, G.exportDlg, G.periodDlg, G.repEmpty, G.TOASTS) matches the frames except where noted (EN donut label). Where they differ, the **frame** wins.

## 0. Sources looked at

- Figma: read-only `use_figma` dumps of page 2004:4 (3 sections, 18 frames + 12 captions): full structure + component variants of AR 1448 1440 (2024:602) and AR 768 (2024:2033), flat text of AR 1447 and EN 1448 / 1447, structure of EN 768 / Loading / Empty, all dialogs and toasts; Tabs item `State` per frame; bound fill variables of every bar, bar value and donut slice (+ arc angles); sidebar counts; `get_interaction_context` of the 3 sections (Reports 70 · States 16 · Overlays 16 = **102 links**, AR 51 + EN 51).
- Disk: `CODE_CHAT_CHARITY_PORTAL_V1_BUILD.md` §5c, §6a, §6b, §6e, §6i, §7, §8; `docs/DESIGN_LOG.md` (Wave 8 Reports AR/EN entries, "Wave 8 choices", flow → roles row 19, Wave 6 choices on 412,650); `scripts/rep-kit.js`; `docs/WAVE6_PAYMENTS_BILLS_MAP.md` (format, §7 spend row).
- Code: `src/data/seed/{ledger,money,cases,beneficiaries,offers,providers,charity,index,h}.js`; `src/lib/domain/{bills,beneficiaries,money-state,payment-actions,roles,counts}.js`; `src/lib/{dates,clock}.js`; `src/components/portal/compositions/records/charts.jsx` (+ `index.js`), `src/components/nabdi/chart-card.jsx`, `src/components/portal/bar-list.jsx`, `src/components/ui/chart.jsx`; `src/components/portal/pages/{routes.js,states.jsx}`; `src/app/[locale]/(app)/reports/page.jsx` (`<ModulePage />` placeholder); `messages/{ar,en}/reports.json`, `messages/*/cases.json` (specialty labels); `design-sync.json` (`/reports?period=1448` row exists).
- Store figures below were computed by running the real seed + helpers (`spentInYear`, `monthlyStatements`, `beneficiaryStats`, `completedCases`, `toHijri`/`fromHijri`) in a scratch vitest outside the repo.

## 1. Frame ids (confirmed on page 2004:4)

| Screen | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| 1448 so far (`?period=1448`, default) | 2024:602 (h 1892) | 2024:2033 (h 2868) | 2027:1983 (h 1830) | 2027:4107 (h 2702) |
| 1447 (`?period=1447`) | 2024:1332 (h 1892) | — | 2027:3190 (h 1830) | — |
| Loading (1440 only) | 2024:2813 | — | 2027:5034 | — |
| Empty period = custom range before joining (`?period=custom`) | 2024:3244 | — | 2027:5690 | — |

Sections: Reports 2024:601 · States 2024:2812 · Overlays 2025:1963.
Overlays: Export report 2025:2362 (512 × 520) / EN 2027:6280 · Custom period 2025:2687 (400 × 386, Dialog sm) / EN 2027:6377.
Toasts (360): exported 2025:2830 / EN 2027:6425 · download 2025:2858 / EN 2027:6452.
**18 frames** (9 AR + 9 EN). All ids match brief §5c and the design log. `design-sync.json` already maps `/reports?period=1448`; add 1447, custom/empty, loading, dialogs.

## 2. Shared layout notes

- **Shell:** sidebar item «التقارير» / "Reports" Active (group with Payments). 1440 sidebar counts drawn My cases 3 · Pending offers 2 · Notifications 4 on every 1440 frame incl. Loading and Empty (compute, `navCounts`). 768 = Rail (no counts).
- **Breadcrumb:** «الرئيسية › التقارير» / "Home › Reports" (title in the breadcrumb, 5b). No page title block.
- **Tabs** (Segmented, default; AR right→left): «1448 حتى الآن · 1447 · فترة مخصّصة» / "1448 so far · 1447 · Custom period" = `REPORT_PERIODS` (`periods.y1448|y1447|custom`, labels already in `messages/*/reports.json` ✓). Active: 1448 frames → tab 1; 1447 → tab 2; Empty → tab 3; Loading → tab 1.
  - Tab labels are period-relative: «1448 حتى الآن» = the current Hijri year (from `DEMO_TODAY`), «1447» = the previous full year. Keep values `1448`/`1447` in the route as drawn, but derive the labels/years from the clock (proposal) — the messages hard-code 1448/1447 today.
  - «فترة مخصّصة» **opens the Custom period dialog** (prototype: OPEN_OVERLAY, not a navigation). Code: clicking the tab opens the dialog; «اعرض التقرير» navigates to `?period=custom&from=YYYY-MM-DD&to=YYYY-MM-DD` (proposal; params not in `routes.js`).
- **Page action** (tabs row end, 5b): Primary `export` «صدّر التقرير» / "Export report" (1440); 768 = round Primary icon-only `export` (aria-label «صدّر التقرير»). Present on 1448, 1447, Loading **and Empty** → Export dialog. `routes.js` already: `actions.primary { label 'actions.export', icon 'export', ability 'reports' }` ✓.
- **Period line** under the tabs: icon `calendar-2` 16 + Body sm muted «من {from Hijri} إلى {to Hijri} · {from Greg} إلى {to Greg}». Not on Loading.
- **Body 1440** (content padding 32, gap 24): Tabs row → Period → Stats row (4 Stat Cards 268) → Body row 1 = Main 736 «الصرف حسب الشهر» + Side 360 «كيف اخترتوا المزود» (both h 396) → Body row 2 = Main 736 «الحالات حسب التخصص» + Side 360 «أكثر المزودين تعاملًا» (both h 508, specialty card has a Spacer so its foot sits at the bottom) → full-width list card «تقارير جاهزة للتنزيل» → Info Alert (privacy note). Main column is on the start side (right in AR).
- **Body 768** (656 wide, one column): Tabs row → Period → Stats 2 × 2 (row 1 «حالات مكتملة» + «المبلغ المصروف», row 2 «وفّرتوا» + «متوسط وقت الاختيار», start→end) → Spending by month → How you chose → Cases by specialty → Top providers → Ready-made reports → Privacy note. Same content as 1440.
- **Equal heights:** rows are equalised (`G.eq`); cards end with a Spacer + Caption foot pinned to the bottom (rule 8) — `RecordsChartCard` already does `mt-auto` on the foot ✓.
- **Stat Cards** (Trend Neutral, icon tile 36 + label; value; caption in `Delta/Compare`), reading order start→end: `tick-circle` Completed cases · `wallet-money` Amount spent · `discount-shape` You saved · `timer-1` Average time to choose.

## 3. Screens

Conventions: AR read right→left; code uses logical order. Latin digits; amounts LTR (`<bdi>`). Amounts are whole riyals «412,650 ر.س» / "SAR 412,650". Chart values are **thousands with 1 decimal** («68.4» for 68,350; values in `foreground`, the "so far" month value in `muted-foreground`).

### 3.1 Period «1448 حتى الآن» (2024:602 / 768 2024:2033 · EN 2027:1983 / 2027:4107)

Period line: «من 1 محرم إلى 6 رجب 1448 · 16 يونيو إلى 15 ديسمبر 2026» / "1 Muharram to 6 Rajab 1448 · 16 June to 15 December 2026". (Umm al-Qura check: 1 Muharram 1448 = **2026-06-16** ✓, 6 Rajab = 2026-12-15 ✓.)

**Stats**
| Stat | Label AR / EN | Value | Caption AR / EN |
|---|---|---|---|
| Completed | حالات مكتملة / Completed cases | 23 | لـ 21 مستفيد / For 21 beneficiaries |
| Spent | المبلغ المصروف / Amount spent | 412,650 ر.س / SAR 412,650 | منها 9,870 إضافات معتمدة / Incl. 9,870 in approved extras |
| Saved | وفّرتوا / You saved | 96,400 ر.س / SAR 96,400 | 19% أقل من أعلى عرض / 19% below the highest offer |
| Time | متوسط وقت الاختيار / Average time to choose | 6 أيام / 6 days | من نشر الحالة لاختيار المزود / From publishing to choosing |

**Card «الصرف حسب الشهر» / "Spending by month"** — desc «بالألف ريال» / "In thousands of SAR". Vertical bars (frame bars, not the DS Chart Card vectors): plot h 190 (bar scale 170 per **80** k, fixed max 80), 4 grid lines (`border`), bars 32 wide radius 4 top, gap 12; value above each bar (Caption). Series (chronological; AR axis reversed = Muharram at the right):

| Month | Axis AR / EN | Value drawn | Bar fill | Value text |
|---|---|---|---|---|
| 1 | محرم / Muh | 48.2 | chart-1 | foreground |
| 2 | صفر / Saf | 61.9 | chart-1 | foreground |
| 3 | ربيع 1 / Rab I | 55.3 | chart-1 | foreground |
| 4 | ربيع 2 / Rab II | 72.4 | chart-1 | foreground |
| 5 | جمادى 1 / Jum I | 64.1 | chart-1 | foreground |
| 6 | جمادى 2 / Jum II | 68.4 (= 68,350) | chart-1 | foreground |
| 7 | رجب / Raj | 42.4 | **chart-2** (so far) | **muted-foreground** |

Sum = **412.65 k** = the Spent stat. Foot: «رجب حتى الآن · أعلى شهر ربيع الآخر 72,400 ر.س» / "Rajab so far · highest month Rabi II, SAR 72,400" (note: full month name «ربيع الآخر» in the foot, short «ربيع 2» on the axis).

**Card «كيف اخترتوا المزود» / "How you chose the provider"** — no desc. Donut 150, ring inner radius 0.70, clockwise from 12 o'clock, slice 1 chart-1, slice 2 chart-2 (small gap between slices). Centre: «23» (Heading 3) over «حالة مكتملة» (Caption muted) / EN "23" over **"cases"**. Legend (dot 10 + label Body sm + value Label sm, Separator between): «اختيار مباشر» / "Chosen directly" «14 حالة» / "14 cases" · «عبر اللجنة» / "Through the committee" «9 حالات» / "9 cases". Foot: «اللجنة تراجع الحالات فوق 50,000 ر.س.» / "The committee reviews cases above SAR 50,000." (50,000 = the committee threshold, brief §6c — compute from policy).

**Card «الحالات حسب التخصص» / "Cases by specialty"** — desc «عدد الحالات المكتملة» / "Number of completed cases". Rows (label 120 · 6 px meter chart-1, ratio value/max · value 32 centred, row gap 14):

| Row AR / EN | Value | Ratio |
|---|---|---|
| العظام / Orthopaedics | 6 | 1.000 |
| القلب / Cardiology | 4 | 0.667 |
| العيون / Ophthalmology | 4 | 0.667 |
| الأسنان / Dentistry | 3 | 0.500 |
| العلاج الطبيعي / Physiotherapy | 3 | 0.500 |
| تخصصات ثانية / Other specialties | 3 | 0.500 |

Sum 23. Foot: «العظام أكثر تخصص طلبتوه هالفترة.» / "Orthopaedics was your most requested specialty." (computed: top specialty). Labels are **short report names**, not `cases.specialties.*` («جراحة العظام», «طب العيون», «أمراض القلب»…) → new `reports.specialties.*` keys (+ `other`).

**Card «أكثر المزودين تعاملًا» / "Top providers"** — desc «حسب المبلغ المصروف» / "By amount spent". List rows (icon tile `hospital` primary 40 + title Label + description Body sm muted, Separators), top 5:

| Provider AR / EN (as drawn) | Description AR / EN |
|---|---|
| مستشفى رواء التخصصي / Rawa Specialist Hospital | 5 حالات · 168,400 ر.س / 5 cases · SAR 168,400 |
| مستشفى سما الطبي / Sama Medical Hospital | 4 حالات · 96,200 ر.س / 4 cases · SAR 96,200 |
| مركز الرؤية للعيون / Al-Ruya Eye Centre | 4 حالات · 52,800 ر.س / 4 cases · SAR 52,800 |
| مركز ابتسامة نجد / Najd Smile Dental Centre | 3 حالات · 31,900 ر.س / 3 cases · SAR 31,900 |
| مركز حركة للعلاج الطبيعي / Haraka Physiotherapy Centre | 3 حالات · 18,600 ر.س / 3 cases · SAR 18,600 |

Top 5 = 19 cases · 367,900. No foot, no "see all". Rows not clickable (no provider page).

**Card «تقارير جاهزة للتنزيل» / "Ready-made reports"** — desc «كل تقرير يطلع للفترة اللي اخترتوها فوق.» / "Each report covers the period you picked above." (desc sits under the head, not inside it). 4 rows: icon tile (primary) · title Label · desc Body sm muted · actions Outline sm «PDF» then «Excel» (PDF first in reading order; kit gives both a `document-download` start icon).

| Key | Icon | Title AR / EN | Desc AR / EN |
|---|---|---|---|
| spending | money | تقرير الصرف / Spending report | كل دفعة وإيصال في الفترة، مع الإضافات المعتمدة. / Every payment and receipt in the period, with approved extras. |
| casesBeneficiaries | health | الحالات والمستفيدون / Cases and beneficiaries | بأرقام الملفات بس، بدون أسماء. / File numbers only, no names. |
| providers | hospital | أداء المزودين / Provider performance | الحالات والمبالغ والالتزام بالمواعيد لكل مزود. / Cases, amounts and on-time rate for each provider. |
| committee | security-user | قرارات اللجنة / Committee decisions | كل تصويت وقراره ووقته. / Every vote, its decision and time. |

**Privacy note** (Alert Info, full width): «التقارير تعرض أرقام ملفات المستفيدين بس، بدون أسماءهم.» / "Reports show beneficiary file numbers only, never their names."

### 3.2 Period «1447» (2024:1332 · EN 2027:3190) — same layout, no 768

Period line: «من 1 محرم إلى 29 ذو الحجة 1447 · 26 يونيو 2025 إلى 15 يونيو 2026» / "1 Muharram to 29 Dhu al-Hijjah 1447 · 26 June 2025 to 15 June 2026" (Umm al-Qura: 1 Muh 1447 = 2025-06-26 ✓; Dhu al-Hijjah 1447 has **29** days ✓ → last day 2026-06-15 ✓; compute the last day, never hard-code 29/30).
Stats: 31 «لـ 28 مستفيد» / "For 28 beneficiaries" · 538,900 «منها 12,450 إضافات معتمدة» · 121,300 «18% أقل من أعلى عرض» · «7 أيام» / "7 days".
Spending by month (12 bars, **all chart-1, all values foreground** — no "so far" month; kit uses bar 20 wide, gap 6 for >8 bars; scale still /80):
Muh 38.5 · Saf 41.2 · Rab I 44.8 · Rab II 39.6 · Jum I 47.3 · Jum II 52.1 · Raj 45.9 · Sha 49.4 · Ram 58.7 · Shw 36.2 · Dhq 42.6 · Dhh 42.6 (sum **538.9 k** ✓). Axis AR adds «شعبان · رمضان · شوال · ذو القعدة · ذو الحجة», EN "Sha · Ram · Shw · Dhq · Dhh". Foot (no "so far" part): «أعلى شهر رمضان 58,700 ر.س» / "Highest month Ramadan, SAR 58,700".
Donut 31: «اختيار مباشر 19 حالة» · «عبر اللجنة 12 حالة» (Arabic 11+ → «حالة») / "19 cases" · "12 cases"; same foot.
Specialty: Ortho 8 · Cardio 6 · Eye 5 · Dental 5 · Physio 4 · Other 3 (sum 31; same foot «العظام أكثر تخصص…»).
Providers: Rawa «7 حالات · 214,300» · Sama «6 حالات · 131,500» · Al-Ruya «5 حالات · 63,900» · Najd «5 حالات · 48,200» · Haraka «4 حالات · 27,400» (top 5 = 27 cases · 485,300).
Ready-made reports + privacy note identical.

### 3.3 Custom period (`?period=custom`) — only the Empty result is drawn (2024:3244 · EN 2027:5690)

Tabs: «فترة مخصّصة» Active; export action still shown. Period line «من 1 رمضان إلى 10 شوال 1446 · 1 مارس إلى 8 أبريل 2025» / "1 Ramadan to 10 Shawwal 1446 · 1 March to 8 April 2025" (✓ 2025-03-01 → 2025-04-08). Then an Empty card (pad 64/24, centred): DS Empty, icon `graph`, title «ما فيه بيانات في هالفترة» / "No data for this period", description «الفترة قبل انضمامكم لنبضي في 14 شوال 1446. جرّبوا فترة ثانية.» / "This period is before you joined Nabdi on 14 Shawwal 1446. Try another period." (Empty's own Action hidden) + separate Outline `calendar-2` «غيّروا الفترة» / "Change the period" → Custom period dialog. Copy already in `reports.json` ✓ (`empty.*`, `actions.changePeriod`). The date = `charity.accreditedOn` (h(10, 14, 1446) = 2025-04-12) → compute it.
A custom range **with** data is not drawn → same layout as 3.1 (proposal), period line from the range; the month chart shows the Hijri months the range touches (partial months marked like "so far"? UNSURE).

## 4. States

- **Loading** (2024:2813 / EN 2027:5034, 1440 only): Tabs (1448 active) + export action; no period line; 4 × Skeleton Card (268 × 194); Body row: two cards (360 + 736) each with 5 rows of Skeleton Avatar 40 + Line. AFTER_DELAY → 1448 (log: 2 s). `routes.js` uses `skeleton: 'dashboard'` (Kpis + 2 × 2 blocks) — close but not the drawn 1 row of 2 list cards (minor).
- **Empty period** (§3.3): a custom range fully before joining (`to < charity.accreditedOn`). Proposal: a range that starts before joining is clamped to the joining day and shown normally; a range with no data after joining (e.g. a future range) → the same Empty with a generic body (not drawn, UNSURE).
- **First-run / new charity** (no cases ever): not drawn → reuse the Empty card with the `routes.js` empty icon `graph` (UNSURE copy; 1448/1447 tabs of a just-approved charity would otherwise show zeros).
- **Error:** not drawn → shared Error + «جرّبوا مرة ثانية» (brief §6i).

## 5. Overlays

### 5.1 Export report (2025:2362 / EN 2027:6280) — Dialog default 512
Header: Close Ghost sm; «صدّروا التقرير» / "Export a report"; «نجهّز الملف ويبدأ التنزيل على طول.» / "We prepare the file and the download starts right away."
Body:
- «التقرير» / "Report": Select (Filled) «تقرير الصرف» / "Spending report" → options = the 4 ready-made reports (§3.1).
- Dates row (2 × 225, gap 12): «من» / "From" Date Field (Hijri, Short, Filled) «1 محرم 1448» + hint «16 يونيو 2026» / "16 June 2026" · «إلى» / "To" «6 رجب 1448» + «15 ديسمبر 2026» / "15 December 2026" → shared Hijri Date Picker (rule 6). Default = the current tab's period.
- «الصيغة» / "Format": Choice Row Radio «ملف PDF للطباعة والمشاركة» / "PDF for printing and sharing" (checked) · «ملف Excel للتحليل» / "Excel for analysis".
- Choice Row Checkbox (checked) «أرسل نسخة لإيميل المسؤولة المالية» / "Send a copy to the finance officer’s email".
Footer: Outline «إلغاء» / "Cancel" · Primary «صدّر» / "Export" (AR primary rightmost) → SWAP to exported toast.

### 5.2 Custom period (2025:2687 / EN 2027:6377) — Dialog sm 400
«اختاروا الفترة» / "Choose a period"; «التاريخ الهجري أولًا، والميلادي تحته.» / "Hijri date first, Gregorian below it." Fields stacked: «من» «1 رمضان 1446» hint «1 مارس 2025» / "1 March 2025" · «إلى» «10 شوال 1446» hint «8 أبريل 2025» / "8 April 2025" (Date Field Hijri Short + shared picker). Footer «إلغاء» / "Cancel" · Primary «اعرض التقرير» / "Show report" → the custom report (prototype → Empty because the sample range is before joining). Validation not drawn (From ≤ To; To ≤ today; proposal: disable the primary). Default range in code: proposal = current tab's period.

## 6. Toasts (`nabdi/notify.js`)

| Toast | Tone | AR title · body | EN title · body |
|---|---|---|---|
| exported (after Export dialog) | Success | «جهّزنا التقرير» · «بدأ تنزيل تقرير الصرف لسنة 1448 وأرسلنا نسخة لسارة.» | "Report ready" · "The 1448 spending report is downloading and a copy went to Sarah." |
| download (ready-made PDF / Excel) | **Info** | «بدأ التنزيل» · «الملف يوصل خلال ثواني.» | "Download started" · "The file arrives in a few seconds." |

Both close AFTER_DELAY. Exported body is computed: report name (4 variants) · period («لسنة 1448» for a year; a custom range wording is not drawn → proposal «من {from} إلى {to}») · recipient = first name of the first active finance user (`financeRecipients`, seed U-04 Sarah). Copy unticked → drop «وأرسلنا نسخة لسارة» (not drawn). No formal «تم» ✓.

## 7. Data drawn vs seed (demo today Tue 6 Rajab 1448 / 15 Dec 2026)

### 7.1 What the store holds today
- `ledger.js` (1448 only): monthly `spent` archive 48,200 · 61,900 · 55,300 · 72,400 · 64,100 · **21,290** · **36,730** (Jum II / Rajab = drawn − seeded payouts) + `casesBefore: 19`. `spentInYear()` = archive + out/paid tx of 1448 = **412,650.00 on 23 cases** ✓ (19 + CH-0295, CH-0288, CH-0309, CH-0312). Per-month (archive + tx of the month): 48,200 · 61,900 · 55,300 · 72,400 · 64,100 · 68,350 · 42,400 ✓ (same as `monthlyStatements().spent`; Muharram/Safar have `transactions: null` so `monthlyStatements` skips them — Reports must walk `ledger.months` directly, like `statementTotals`).
- Seeded payouts in 1448 (out, paid): RL-48-0871 CH-0312 dep 5,670 (4 Raj) · RL-48-0846 CH-0309 dep 18,720 (22 Jum II) · RL-48-0832 CH-0295 final 11,578 · RL-48-0815 CH-0288 final 8,260 · RL-48-0790 CH-0295 dep 4,962 · RL-48-0772 CH-0288 dep 3,540 = **52,730**. No `extrasRelease` yet. **No 1447 money at all** (no ledger year 1447, no tx).
- Completed cases (live `status: completed` + beneficiaries' `history`), via `completedCases`: **1448 = 21 cases / 21 beneficiaries / totals 235,290** (live CH-0236 8 Saf · CH-0270 · CH-0279 · CH-0288 · CH-0295 + 16 history entries CH-0238…CH-0287); **1447 = 6 cases / 5 beneficiaries / 58,600**; 1446 = 0. `beneficiaryStats().completed` = **21** ✓ (the Beneficiaries page «اكتمل علاجهم»).
- Specialty: live cases have `specialty` keys; **history entries have none** (title only). Providers: history has `providerId` + `total`.
- Offers: only CH-0321 (3) and CH-0322 (2) have competing offers; CH-0309 / CH-0312 have just their chosen offer; completed cases have none → no savings data. `publishedOn`/`publishedAt` exists only on CH-0318 (and CH-0236 in 1447) → no time-to-choose data for any chosen case. `viaCommittee` only on CH-0309; `committeeDecision` on CH-0309 (4/4) and CH-0274 (declined 9 Jum I); votes only for CH-0322.
- `charity.accreditedOn` = 14 Shawwal 1446 (2025-04-12) → the Empty copy date and the earliest valid report day.

### 7.2 The case set behind every card (decision)
The drawn numbers only add up as **one set = cases with a payout in the period** («صرفتوا في 1448 … على 23 حالة» on Payments = Reports' «23»):
- 23 = `ledger.casesBefore` 19 + the 4 seeded cases with a payout (CH-0295, CH-0288, CH-0309, CH-0312).
- The 19 archived cases are exactly the store's completed-in-1448 cases **without** seeded transactions (CH-0236, CH-0270, CH-0279 + the 16 history cases) — so the ledger already intends this set.
- Caveat: the copy says «حالات مكتملة» / "Completed cases" but CH-0309 (invoice) and CH-0312 (booked) are in treatment. With a pure "completed" definition the store gives **21** (and 21 per specialty/provider below), not 23. Recommendation: keep the paid-case set (it ties Reports = Payments = Dashboard «412,650 ر.س على 23 حالة»), report the label mismatch to the design chat (don't patch Figma).

### 7.3 Every drawn figure → formula → store today → archive needed

| Figure | Formula (period P, set S = cases with a payout in P) | Store today, no new archive | Drawn | Smallest archive (beside `ledger.js`) |
|---|---|---|---|---|
| Spent | Σ ledger months in P + Σ out/paid tx in P | 1448 **412,650** ✓ · 1447 **0** | 412,650 · 538,900 | 1447 months (below) |
| Months chart | per Hijri month: archive + tx of the month (÷1000, 1 decimal); current month → chart-2 | 1448 ✓ all 7 · 1447 none | §3.1 / §3.2 | `ledger` year 1447: 12 months |
| Highest month (foot) | max over months, full month name + amount | ✓ Rabi II 72,400 | ✓ | — (ties: first in order; 1447 Dhq = Dhh 42.6 not the max, fine) |
| Completed cases | casesBefore(P) + distinct caseIds of out/paid tx in P | 1448 **23** ✓ (`spentInYear().cases`) · 1447 0 | 23 · 31 | 1447 `casesBefore: 31` |
| «لـ N مستفيد» | beneficiariesBefore(P) + distinct beneficiaryIds of the live paid cases (B-0096, B-0074, B-0117, B-0128 = 4) | 4 (or `beneficiaryStats().completed` = 21, other meaning) | 21 · 28 | 1448 `beneficiariesBefore: 17` · 1447 `28` |
| Approved extras (stat caption) | extrasBefore(P) + Σ `extrasRelease` tx in P | **0** | 9,870 · 12,450 | 1448 `extras: 987000` · 1447 `1245000` (halalas) |
| You saved | savedBefore(P) + Σ over live cases in S of (highest opened offer − chosen offer total) | **0** (no competing offers on S) | 96,400 · 121,300 | 1448 `saved: 9640000` · 1447 `12130000` |
| «19% أقل من أعلى عرض» | round(saved ÷ (spent + saved) × 100) — the only formula that gives both 19% (96,400 / 509,050 = 18.9) and 18% (121,300 / 660,200 = 18.4) | — | 19% · 18% | none (derived) |
| Average time to choose | round((daysBefore + Σ live (chosenOn − publishedOn)) ÷ (nBefore + live n with both dates)) | **no data** (no `publishedOn` on CH-0309/0312) | 6 · 7 days | 1448 `choose: { days: 114, cases: 19 }` · 1447 `{ days: 217, cases: 31 }`; optional seed `publishedOn` CH-0309 14 Jum II, CH-0312 26 Jum II (6 days each → still 6) |
| Donut direct / committee | before + live S split by `viaCommittee` (CH-0309 true; CH-0295, CH-0288, CH-0312 direct) | 3 direct / 1 committee | 14 / 9 · 19 / 12 | 1448 `{ direct: 11, committee: 8 }` · 1447 `{ 19, 12 }` |
| Specialty rows | before + live S by `specialty`; top 5 by count, rest → «تخصصات ثانية» | live S: general 2 (CH-0295, CH-0288), neuro 1 (CH-0309), dental 1 (CH-0312) | Ortho 6 · Cardio 4 · Eye 4 · Dental 3 · Physio 3 · Other 3 | 1448 `{ ortho: 6, cardio: 4, eye: 4, dental: 2, physio: 3 }` (general 2 + neuro 1 fall in Other = 3 ✓) · 1447 `{ ortho: 8, cardio: 6, eye: 5, dental: 5, physio: 4, other: 3 }` |
| Specialty order on ties | drawn Cardio before Eye, Dental before Physio | `SPECIALTIES` order is ortho, **eye**, cardio… → Eye would come first | — | a `REPORT_SPEC_ORDER` = ortho, cardio, eye, dental, physio (tie-break) |
| Top providers (cases · amount) | before + live out/paid tx in P grouped by provider (amount = payouts, cases = distinct caseIds), top 5 by amount | Rawa 2 · 35,260 · Sama 1 · 11,800 · Najd 1 · 5,670 | §3.1 / §3.2 | 1448 `{ 'P-RAWA': [3, 13314000], 'P-SAMA': [3, 8440000], 'P-RUYA': [4, 5280000], 'P-NAJD': [2, 2623000], 'P-HARAKA': [3, 1860000], 'P-WATEEN': [2, 1840000], 'P-NAHAR': [1, 1490000], 'P-BASEERA': [1, 1145000] }` (sum 19 cases · 359,920 = ledger archive ✓; the 3 others stay below Haraka 18,600) · 1447 `{ RAWA [7, 214,300], SAMA [6, 131,500], RUYA [5, 63,900], NAJD [5, 48,200], HARAKA [4, 27,400], WATEEN [2, 26,800], NAHAR [1, 14,600], BASEERA [1, 12,200] }` (31 · 538,900 ✓) |
| Provider names | as drawn: Al-Ruya «مركز الرؤية للعيون» / "Al-Ruya Eye Centre", Najd AR short + EN full, Haraka EN **"Haraka Physiotherapy Centre"** | seed: Al-Ruya «مستشفى عيون الرؤية التخصصي»; Haraka EN "Haraka Physio Centre" (Payments drew "Physio") | — | Conflict 18 (keep seed or add a report name; same decision as Wave 6) |
| Committee threshold (donut foot) | policy (50,000) | `charity` policy ✓ | 50,000 | — |
| Period lines | Hijri via `fromHijri` + Gregorian | ✓ all four ranges | ✓ | — |
| Empty «14 شوال 1446» | `charity.accreditedOn` | ✓ | ✓ | — |
| Export toast «لسارة» | `financeRecipients(state)[0]` first name | ✓ U-04 Sarah | ✓ | — |

**Proposed shape** (`src/data/seed/ledger.js`, one object per Hijri year; amounts in halalas; "before" = activity not in `transactions`, exactly like today's `months`/`casesBefore`):
```js
export const ledger = {
  year: 1448, // keep for spentInYear / monthlyStatements
  months: { /* unchanged */ },
  casesBefore: 19,
  years: {
    1448: { months: /* = ledger.months */, casesBefore: 19, beneficiariesBefore: 17, extras: sar(9870), saved: sar(96400),
            choose: { days: 114, cases: 19 }, path: { direct: 11, committee: 8 },
            specialty: { ortho: 6, cardio: 4, eye: 4, dental: 2, physio: 3 },
            providers: { 'P-RAWA': { cases: 3, amount: sar(133140) }, 'P-SAMA': { cases: 3, amount: sar(84400) }, 'P-RUYA': { cases: 4, amount: sar(52800) },
                         'P-NAJD': { cases: 2, amount: sar(26230) }, 'P-HARAKA': { cases: 3, amount: sar(18600) }, 'P-WATEEN': { cases: 2, amount: sar(18400) },
                         'P-NAHAR': { cases: 1, amount: sar(14900) }, 'P-BASEERA': { cases: 1, amount: sar(11450) } } },
    1447: { months: { 1: sar(38500), 2: sar(41200), 3: sar(44800), 4: sar(39600), 5: sar(47300), 6: sar(52100), 7: sar(45900), 8: sar(49400),
                      9: sar(58700), 10: sar(36200), 11: sar(42600), 12: sar(42600) },
            casesBefore: 31, beneficiariesBefore: 28, extras: sar(12450), saved: sar(121300), choose: { days: 217, cases: 31 },
            path: { direct: 19, committee: 12 }, specialty: { ortho: 8, cardio: 6, eye: 5, dental: 5, physio: 4, other: 3 },
            providers: { /* Rawa 7·214,300 · Sama 6·131,500 · Al-Ruya 5·63,900 · Najd 5·48,200 · Haraka 4·27,400 · Wateen 2·26,800 · Nahar 1·14,600 · Baseera 1·12,200 */ } },
  },
}
```
One pure helper `reportFor(state, { from, to })` (new `src/lib/domain/reports.js`, reusing `toHijri`, `monthRange`, `spentInYear` logic, `financeRecipients`) returns `{ stats, months, path, specialty, providers, empty }`. A year archive counts only when the range covers the whole archived year/month (as `statementTotals` does for months); a partial range uses the archived **months** for spend + the live store for everything else (custom-period gap, §10).

### 7.4 Pre / post the scripted demo steps
| Step | Changes on Reports 1448 |
|---|---|
| Seed (pre-choice) | All drawn values ✓ with the archive above |
| Choose Al-Ruya for CH-0321 | nothing (no payout yet) ✓ — Figma's post-choice moment matches too |
| Release CH-0321 deposit 2,670 | Spent 415,320; Rajab 45.1; cases 24; beneficiaries 22 (B-0151); Al-Ruya 5 · 55,470; specialty Eye 5; direct 15; saved +450 (9,350 − 8,900) = 96,850 → 18.9% → 19%; time to choose: + CH-0321 if `publishedOn` is seeded |
| Approve CH-0309 invoice | + final 43,680 + extrasRelease 2,750 → Spent +46,430; extras 12,620; Rawa amount +46,430 (cases unchanged) |
| Release CH-0312 / others | add up the same way |

### 7.5 What the store gives with **no** archive change (if the archive is refused)
1448: 23 cases ✓ · 21 beneficiaries only if `beneficiaryStats().completed` is reused · 412,650 ✓ · months ✓ · extras 0 · saved 0 (0%) · time to choose "—" · donut 3/1 · specialty General 2 · Neuro 1 · Dental 1 · providers Rawa 2·35,260 · Sama 1·11,800 · Najd 1·5,670. 1447: everything 0 → would need the Empty/first-run treatment. Completed-only model instead (live + history): 21 cases · 235,290 by case totals · specialty (from history titles) Ortho 1 · Cardio 2 · Eye 4 · Dental 3 · Physio 3 · Other 8 · providers Wateen 2·61,500 · Rawa 2·57,740 · Sama 5·45,750 · Al-Ruya 2·20,000 · Nahar 2·16,000 — far from the drawn values.

### 7.6 Known residual inconsistency (archive model)
The 19 archived cases are, by count, the store's completed-in-1448 cases without transactions, but their **attributes** differ from the archive split: providers in the store Rawa 1 · Sama 4 · Al-Ruya 2 · Najd 3 · Haraka 3 · Wateen 2 · Nahar 2 · Baseera 2 (archive 3 · 3 · 4 · 2 · 3 · 2 · 1 · 1); specialties include ENT (CH-0270), gastro, audiology, urology, general surgery (archive has no "other"); history totals (206,950 for the 19) < archived payouts (359,920). Visible only by cross-checking beneficiary profiles (not drawn). Full fix (optional, bigger): give every history entry `specialty`, retag ~7 non-drawn history entries' titles/providers and raise their totals so the 19 cases carry the archive — then Reports can be computed per case. Not recommended for this wave.

## 8. Business rules + roles

- Periods: current Hijri year so far (1 Muharram → today), the previous full Hijri year, a custom Hijri range (shared Date Picker, Hijri first + Gregorian hint). Nothing before joining (`accreditedOn`) → Empty.
- One case set per period (cases with a payout in it); one chart per card; charts **chart-1 / chart-2 only, never gold** (rule 7); the current month's bar is chart-2 with a muted value.
- Savings are measured against the highest opened offer on each case; % = saved ÷ (spent + saved).
- Committee threshold 50,000 (policy) — donut foot.
- **Privacy:** reports and exports use B-numbers only, never beneficiary names (privacy note + «بأرقام الملفات بس»). Cases & beneficiaries export columns proposal: case id · B-number · specialty · provider · chosen via · paid in period · completed date.
- Files generated client-side: PDF `documentPdf` / Excel `csvDocument`, `downloadBlob` via `withBase()`; export copy to finance = mocked email (log + toast, like Wave 6 "send to finance").

### Roles (flow 19 «Reports + export»: admin, finance, viewer; `roles.js` n 19 ✓, matrix row `reports` «يشوف التقارير ويصدّرها» = admin ✓ · caseManager ✗ · finance ✓ · committee add-on ✗ · viewer ✓)
| Action | Who | Note |
|---|---|---|
| See Reports (all periods) | `reports` | case manager: sidebar item disabled + role tooltip (as other modules, UNSURE hidden vs disabled) |
| Export report / ready-made PDF·Excel | `reports` (viewer included — flow 19 says "export" for viewer too, unlike Payments) | `routes.js` primary already `ability: 'reports'` ✓ |
| «أرسل نسخة لإيميل المسؤولة المالية» | `reports` | disabled when no active finance user (not drawn) |

## 9. Flow (prototype links; 102 = AR 51 + EN 51; EN mirrors AR)

- Tabs: 1448 ⇄ 1447 (1440); «فترة مخصّصة» → Custom period dialog (all full frames + Empty). Empty: tab 1 → 1448, tab 2 → 1447.
- «صدّر التقرير» (1440 + 768 round) on 1448, 1447, 768, **Empty** → Export dialog; Export primary → SWAP exported toast; Close / Cancel → CLOSE_OVERLAY.
- Every ready-made PDF / Excel (8 per frame × 1448, 1447, 768) → download toast.
- Custom period: «اعرض التقرير» → Empty period frame; Close / Cancel → close. Empty «غيّروا الفترة» → Custom period dialog.
- Loading AFTER_DELAY → 1448 (AR 2024:602 / EN 2027:1983). Toasts AFTER_DELAY → close.
- Language Switch on all 6 full frames each way (AR ⇄ EN twins).
- **Not wired (code must):** 768 tab «1447» (no 768 frame for 1447 → same content, 768 layout); 768 Loading / Empty; sidebar / header; Dashboard «افتح التقارير» and the spending mini chart → `/reports` (Wave 8, file A); a custom range with data; download contents.

## 10. Gaps vs DS / code

1. `/reports` is a `<ModulePage />` placeholder → new `src/components/modules/reports/` + `src/lib/domain/reports.js` (pure `reportFor`, `reportPeriods(today)`, `readyReportRows`, export builders).
2. **Charts exist:** `compositions/records/charts.jsx` exports `RecordsChartCard`, `VerticalBars`, `HorizontalBars`, `Donut` (+ sr-only tables), already built from these frames (chart-1/2, RTL axis reversed, `current` → chart-2 + muted value, Donut 150 / inner 51 / legend with separators, HorizontalBars = MeterBar rows). Also `nabdi/chart-card.jsx` (`ChartCard`, `compactTick`), `portal/bar-list.jsx` (`BarList`), `ui/chart.jsx` (`ChartContainer`, `formatNumber`). Differences to check: `VerticalBars` y-max = ceil(max × 1.1 / 10) × 10 → 80 for 1448 ✓ but **70 for 1447** (Figma kept 80; bars a bit taller) — pass a fixed `max` or accept; `barSize` is always 32 (Figma 20 for 12 bars) — add a prop; Donut legend values need Arabic plural rules («9 حالات» / «14 حالة»).
3. Hijri axis labels: short forms «ربيع 1 / جمادى 2», EN "Rab I / Jum II / Dhq / Dhh" are not what `hijriMonthName(..., 'short')` (Intl) returns → fixed `reports.months.short.*` (12) + long names for the foot («ربيع الآخر», "Rabi II").
4. Specialty short labels + `other` not in messages (`cases.specialties` are long forms) → `reports.specialties.*`.
5. `messages/*/reports.json` has only title / periods / actions / empty → add stats, cards, ready reports, privacy note, dialogs, toasts, plural forms; period labels should be built from the clock (they hard-code 1448 / 1447).
6. Data archive: everything in §7.3 beyond spend/months/cases (extras, saved, choose days, path, specialty, providers, beneficiaries) and the whole of 1447.
7. `REPORT_PERIODS` has no `from`/`to` params for custom; the tab must open a dialog instead of navigating (Tabs component with an onClick for the 3rd item).
8. Loading skeleton kind `'dashboard'` ≠ drawn (4 cards + one row of two list cards with Avatar + Line rows).
9. Ready-made report **contents** are not drawn. With the archive they can only be partly itemised: Spending = seeded payments + one line per archived month («قبل التفاصيل»); Provider performance «الالتزام بالمواعيد» (on-time rate) has **no data anywhere** (needs an archive per provider, or drop the column — UNSURE); Committee decisions has 3 records (CH-0322 votes, CH-0309 4/4, CH-0274 declined) vs 9 / 12 committee cases drawn → archived decisions shown as a count only.
10. Export dialog: Select options + Date Fields (DS ✓), Choice Row Radio/Checkbox (DS ✓; brief §5a names Radio Card for formats — follow Figma, as in Wave 6).
11. Below 768 not designed: stats 1 column, chart cards full width (rule: DS only).
12. Dashboard (Wave 8) «الصرف في 1448» card reuses the same months series + «412,650 ر.س على 23 حالة» → share `reportFor`.

## 11. Oddities / AR–EN differences / UNSURE

- «حالات مكتملة 23» includes 2 cases still in treatment (CH-0309, CH-0312) — the number only ties to Payments' «على 23 حالة» (paid cases). Report the label to the design chat.
- «لـ 21 مستفيد»: with the paid set and B-0128 counted once, the live part is 4 → needs `beneficiariesBefore: 17`; the Beneficiaries page's own «21» (completed treatment) is a different count that happens to be equal today and diverges after the demo (approve CH-0309 → 22 there; release CH-0321 deposit → 22 here).
- EN donut centre label is **"cases"** (kit: "completed cases"); AR «حالة مكتملة». Frame wins.
- 1448 foot uses «ربيع الآخر» while the axis says «ربيع 2»; EN "Rabi II" vs axis "Rab II".
- Jum II drawn «68.4» = 68,350 rounded half-up; `formatNumber(68.35, { maximumFractionDigits: 1 })` gives 68.4 in V8 (verify in a test).
- Gregorian in Arabic lines uses Arabic month names («16 يونيو إلى 15 ديسمبر 2026», hints «16 يونيو 2026») — brief §6a says Latin-only «15 Dec 2026»; same open point as Wave 6 (Figma = copy rule 4).
- Al-Ruya «مركز الرؤية للعيون» / "Al-Ruya Eye Centre" vs seed «مستشفى عيون الرؤية التخصصي» (Conflict 18); Haraka EN "Haraka Physiotherapy Centre" here vs "Haraka Physio Centre" on Payments and in the seed.
- 1447 Dhq and Dhh both 42.6 (identical bars).
- Export is offered on the Empty period frame (exporting an empty period — proposal: keep enabled, export yields an empty report; or disable, UNSURE).
- The Custom period sample (1 Ramadan–10 Shawwal 1446) ends 4 days before joining (14 Shawwal) — fully before, so Empty is right.
- Ready-made rows have no file-size/format hint; PDF/Excel buttons go straight to a toast (no dialog) while the page CTA opens the export dialog with the same reports — two entry points by design.
- Viewer may export here (flow 19) but not on Payments (flow 18 "viewer read") — intentional per the roles table.
