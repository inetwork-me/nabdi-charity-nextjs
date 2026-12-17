# WAVE 6 (part 2) · Payments & bills map (Figma file C `ILMw6edxq16ccii1aKF5tt`, page «Payments & bills» 2004:3)

Read-only map for coding `/payments?tab=payments|held|invoices|statements` and `/payments/invoices/[id]`: 4 list tabs, the invoice detail, 2 states, 2 dialogs and 4 toasts, AR + EN. Made 2026-12-17. Nothing was changed in Figma or in code.
AR copy = live Figma text (read-only plugin dump of every frame's visible TEXT nodes and instance texts, shell excluded). EN copy = the live EN frames. Where the builder kit (`scripts/bills-kit.js`) and the frame differ, the **frame** wins.

## 0. Sources looked at

- Figma: read-only `use_figma` dumps of page 2004:3 (4 sections, 30 frames + 21 captions): full structure + component variants for every AR frame (1440, 768, states, overlays, toasts); flat text of every EN frame (incl. EN 768); icon names of the page actions, row actions, filter bars, stat cards, held-card button, empty and toasts; sidebar item states/counts on Payments, Empty and Invoice; `get_screenshot` of AR Payments 1440 (2012:71); `get_interaction_context` of the 4 sections (Lists 102, Invoice detail 28, States 24, Overlays 20 = **174 links**). Settings › Bank (page 2004:5, 2016:4351) text read only for the Nabdi hold IBAN.
- Disk: `CODE_CHAT_CHARITY_PORTAL_V1_BUILD.md` §5b, §5c, §5d, §6a, §6b, §6e, §6h, §6i, §7; `docs/DESIGN_LOG.md` (Wave 6 Payments & bills AR/EN entries, "Wave 6 choices", flow → roles table row 18, Wave 4 choices, Wave 8 choices for the 412,650 spend); `charity-portal-web/docs/WAVE1_SEED_MAP.md` §1e, §7, Conflicts 1, 3–6, 8, 17, 18; `docs/WAVE5_PAYMENTS_MAP.md` (format, §6).
- Code: `src/data/seed/{money,cases,providers,charity,users,beneficiaries,h}.js`, `src/lib/domain/{money,money-state,payments,payment-actions,offer-actions}.js`, `src/lib/{pdf,csv,clock,demo}.js`, `src/components/portal/compositions/money/{held-amount-card,pay-row,index}.js(x)`, `compositions/records/charity-permissions.js`, `src/components/portal/pages/routes.js`, `src/app/[locale]/(app)/payments/**` (both are `<ModulePage />` placeholders), `src/data/static-ids.js`, `messages/{ar,en}/payments.json`, `messages/{ar,en}/portal/money.json`.

## 1. Frame ids (confirmed on page 2004:3)

| Screen | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Payments tab | 2012:71 (h 1240) | 2012:3041 (h 2321) | 2013:3437 | 2013:7530 (h 2129) |
| Held amounts tab | 2012:1185 (h 1532) | — | 2013:4907 (h 1432) | — |
| Invoices & receipts tab | 2012:1775 | — | 2013:5728 | — |
| Statements tab | 2012:2484 | — | 2013:6746 | — |
| Invoice INV-RW-1448-0874 (CH-0295, paid) | 2012:4275 | 2012:4737 (h 1838) | 2013:8458 | 2013:9175 (h 1704) |
| Loading (1440 only) | 2012:5156 | — | 2013:9758 | — |
| Empty «new charity» (1440 only) | 2012:5564 | — | 2013:10404 | — |

Sections: Lists 2012:70 · Invoice detail 2012:4274 · States 2012:5155 · Overlays 2012:5888.
Overlays (512 w): Payment detail (deposit CH-0312) 2012:6086 / EN 2013:10971 · Export statement 2012:6202 / EN 2013:11023.
Toasts (360 w): exported 2012:6401 / EN 2013:11136 · downloaded 2012:6423 / EN 2013:11163 · sent (to finance) 2012:6445 / EN 2013:11179 · print 2012:6473 / EN 2013:11195.

**30 frames** (15 AR + 15 EN twins). All ids match brief §5c and the design log.

## 2. Shared layout notes

- **Shell:** sidebar item «المدفوعات والفواتير» / "Payments & bills" **Active** on every frame (group «المال»). Counts drawn: My cases 3 · Pending offers 2 · Notifications 4 (compute). **Empty** hides My cases / Pending offers counts but **keeps Notifications 4**.
- **Breadcrumb:** lists «الرئيسية › المدفوعات والفواتير» / "Home › Payments & bills". Invoice: «الرئيسية › المدفوعات والفواتير › INV-RW-1448-0874» / "Home › Payments & bills › INV-RW-1448-0874"; the middle crumb links to the **Invoices tab** (1440) and to the **Payments 768** frame (768) → code: `moduleHref: '/payments?tab=invoices'` (already in `routes.js`).
- **Tabs** (Segmented, default): «المدفوعات · المبالغ المحجوزة · الفواتير والإيصالات · الكشوف» / "Payments · Held amounts · Invoices and receipts · Statements". Tabs at the start, actions at the end (5b). Matches `PAY_TABS` + `messages/*/payments.json`.
- **Page actions per view:**

| View | 1440 | 768 | Prototype |
|---|---|---|---|
| All 4 tabs + Loading | Primary `export` «صدّر كشف» / "Export statement" | round Primary icon-only (`export`) | → Export statement dialog |
| Empty | **none** (no action, no stats) | — | — |
| Invoice detail | AR right→left: Primary `document-download` «نزّل الفاتورة» · Outline (default) `send-2` «أرسلها للمالية» · **Outline sm** `printer` «اطبع». EN: Print · Send to finance · Download invoice (primary last) | round Primary `document-download` + round Outline `more` (⋯) | Download → downloaded toast; Send → sent toast; Print → print toast; 768 ⋯ → **print toast directly** |

  - The 768 ⋯ is not drawn as a menu → code: DropdownMenu «اطبع» · «أرسلها للمالية» (the non-primary actions). Print is `sm` at 1440 while the other two are `default` (as drawn; UNSURE intended).
  - `routes.js` `/payments` primary ability = `seePayments` → a viewer could export; see §8 Roles.
- **Body (1440):** content padding 32, gap 24. Order per list tab: Tabs row → Filter bar (Payments, Invoices only) → **Stats row (4 Stat Cards, on all 4 tabs)** → content. Held / Statements / Invoice = two columns: Main 736 + Side 360 (gap 24). 768 = one column 656: stats 2 × 2, then the cards; invoice 768 = Main cards, then Payment trail, then Receipts.
- **Stat Cards** (Trend Neutral, AR right→left = start→end): Still held `lock` · Paid to providers `money` · Needs your action `task` · Spent in 1448 `wallet-money`. 768: row 1 Still held + Paid, row 2 Needs action + Spent.
- **Filter bar** (DS Filter Bar Desktop): search Input Group + Select «كل الأنواع» / Select «كل الأوضاع» + Outline `refresh` «مسح الفلاتر» / "Clear filters"; result line under it. Mobile variant (768): Outline square `filter` icon button (layer «Filters (3)») + search only, no count, no clear. Filters stay inline (log: no filter sheet).

## 3. Screens

Conventions: AR read right→left; code uses logical order. Latin digits; IDs / amounts / VAT numbers / IBAN LTR (`<bdi>`); strings starting with an id carry an RLM («‏CH-0309 · …» is drawn with U+200F). Lists and held cards draw money as whole riyals «8,900 ر.س» / "SAR 8,900" (`decimals: 'auto'`); the invoice lines draw 2 decimals «6,800.00 ر.س» / "SAR 6,800.00".

### 3.1 Payments tab (2012:71 / 768 2012:3041 · EN 2013:3437 / 2013:7530)

Filter bar: search «دوّر برقم الحالة أو المرجع» / "Search by case or reference" (⌘K) · «كل الأنواع» / "All types" · «كل الأوضاع» / "All statuses" · «مسح الفلاتر» / "Clear filters". Result: «8 عمليات · آخر 30 يوم» / "8 transactions · last 30 days".

Stats (same on all 4 tabs, AR / EN):
| Stat | Label | Value | Caption |
|---|---|---|---|
| Still held | «باقي محجوز في نبضي» / "Still held in Nabdi" | «65,810 ر.س» / "SAR 65,810" | «من أصل 90,200 لـ 3 حالات» / "Of 90,200 for 3 cases" |
| Paid out | «انصرف للمزودين» / "Paid to providers" | 44,228 | «4 دفعات · آخر 30 يوم» / "4 payments · last 30 days" |
| Action | «يحتاج إجراء منكم» / "Needs your action" | 3 | «فاتورة · عربون · تحويل إضافات» / "Invoice · deposit · extras" |
| Spent | «صرفتوا في 1448» / "Spent in 1448" | 412,650 | «على 23 حالة» / "Across 23 cases" |

Table (DS Table Row Header + Row): columns AR right→left «العملية · المزود · الاتجاه · الوضع · المبلغ» / EN "Transaction | Provider | Direction | Status | Amount", plus an unlabelled **Actions** column with a Ghost square sm `more` (⋯) Icon Button (not wired). Transaction cell = title (Label) + meta «date · ref» (Caption). Status = Soft badge. Whole row → Payment detail dialog.

| Ref | Title AR / EN | Meta (date · ref) | Provider AR / EN | Direction | Status AR / EN (badge) | Amount |
|---|---|---|---|---|---|---|
| TR-48-2213 | تمويل حجز CH-0321 / Hold funding CH-0321 | 5 رجب 1448 | مركز الرؤية للعيون / Al-Ruya Eye Centre | to Nabdi | وصل / Received (Success) | 8,900 |
| RL-48-0871 | عربون CH-0312 / Deposit CH-0312 | 4 رجب 1448 | مركز ابتسامة نجد / Najd Smile Dental Centre | to provider | انصرف / Paid out (Success) | 5,670 |
| CH-0309-EXT | إضافات CH-0309 / Extras CH-0309 | 2 رجب 1448 | مستشفى رواء التخصصي / Rawa Specialist Hospital | to Nabdi | بانتظار التحويل / Awaiting transfer (Warning) | 2,750 |
| RL-48-0846 | عربون CH-0309 / Deposit CH-0309 | **29** جمادى الآخرة 1448 | Rawa | to provider | Paid out | 18,720 |
| TR-48-2187 | تمويل حجز CH-0312 / Hold funding CH-0312 | 28 جمادى الآخرة 1448 | Najd Smile | to Nabdi | Received | 18,900 |
| TR-48-2164 | تمويل حجز CH-0309 / Hold funding CH-0309 | **24** جمادى الآخرة 1448 | Rawa | to Nabdi | Received | 62,400 |
| RL-48-0832 | الدفعة النهائية CH-0295 / Final payment CH-0295 | 23 جمادى الآخرة 1448 | Rawa | to provider | Paid out | 11,578 |
| RL-48-0815 | الدفعة النهائية CH-0288 / Final payment CH-0288 | 15 جمادى الآخرة 1448 | مستشفى سما الطبي / Sama Medical Hospital | to provider | Paid out | 8,260 |

EN month form: "29 Jumada II 1448"; the EN meta keeps the year here.

**Money direction captions** (the Direction column / 768 «الاتجاه» line):
| Kind | AR | EN (Figma) | Direction |
|---|---|---|---|
| `holdFunding` | من حسابكم لنبضي | From you to Nabdi | in |
| `extras` (charity's transfer `CH-xxxx-EXT`) | من حسابكم لنبضي | From you to Nabdi | in |
| `directFunding` (no-hold case, Wave 5) | not drawn → proposal «من حسابكم لنبضي» | From you to Nabdi | in |
| `deposit` | من الحجز للمزود | From hold to provider | out |
| `final` | من الحجز للمزود | From hold to provider | out |
| `extrasRelease` (Wave 5) | not drawn → proposal «من الحجز للمزود» | From hold to provider | out |

Titles per kind: holdFunding «تمويل حجز {id}» / "Hold funding {id}"; deposit «عربون {id}» / "Deposit {id}"; extras «إضافات {id}» / "Extras {id}"; final «الدفعة النهائية {id}» / "Final payment {id}". Not drawn: extrasRelease, directFunding, a partial `final` (dispute) → proposals «صرف الإضافات {id}» / "Extras payout {id}", «تمويل مباشر {id}» / "Direct funding {id}" (UNSURE).
Statuses: in+received «وصل» / Received (Success); in+awaitingTransfer «بانتظار التحويل» / Awaiting transfer (Warning); out+paid «انصرف» / Paid out (Success). These keys are **not in `portal.money.status`** yet.

**768 (row cards):** one Card per transaction (gap 12): top = icon tile 40 (`wallet-money` for **in**, `money` for **out**) + title + meta + badge at the end; Separator; 3 lines label/value «المزود / الاتجاه / المبلغ» / "Provider / Direction / Amount". No ⋯ on cards. Card → Payment detail dialog.

### 3.2 Held amounts tab (2012:1185 · EN 2013:4907) — no filter bar

Main (736): one **HeldAmountCard** per case with money still held (composition exists, `held-amount-card.jsx`). Card: icon tile `lock` + title «‏CH-0309 · تثبيت فقرات قطنية» + meta «provider · beneficiary» + Soft badge; 6 px bar (ratio paid / full) + caption «انصرف 18,720 من 62,400 ر.س» / "Paid out 18,720 of SAR 62,400"; rows «المبلغ الكامل / انصرف للمزود / باقي محجوز / الخطوة الجاية» / "Full amount / Paid to provider / Still held / Next step"; Outline sm «افتح الحالة» / "Open case" (icon `arrow-left` in AR) **not wired** → code links `/cases/[id]?tab=payment`.

| Case | Title AR / EN | Meta AR / EN | Badge | Full | Paid | Held | Next step AR / EN |
|---|---|---|---|---|---|---|---|
| CH-0309 | تثبيت فقرات قطنية / Lumbar spinal fusion | مستشفى رواء التخصصي · فاطمة الزهراني / Rawa Specialist Hospital · Fatimah Al-Zahrani | بانتظار اعتمادكم / Awaiting your approval (Warning) | 62,400 | 18,720 (bar 0.300) | 43,680 | تعتمدون الفاتورة النهائية، مرسلة 2 رجب / Approve the final invoice, sent 2 Rajab |
| CH-0312 | زراعة أسنان (4 غرسات) / Dental implants (4 implants) | مركز ابتسامة نجد · محمد العنزي / Najd Smile Dental Centre · Mohammed Al-Anazi | محجوز / Booked (Info) | 18,900 | 5,670 (0.300) | 13,230 | الزراعة 13 رجب 1448 · 10:30 الصبح / Implants on 13 Rajab 1448 · 10:30 AM |
| CH-0321 | عملية الماء الأبيض / Cataract surgery | مركز الرؤية للعيون · هيلة العتيبي / Al-Ruya Eye Centre · Haila Al-Otaibi | بانتظار العربون / Deposit due (Warning) | 8,900 | 0 (0.000, 6 px dot) | 8,900 | تصرفون العربون 2,670 قبل 9 رجب / Release the 2,670 deposit by 9 Rajab |

Side (360): «كيف يشتغل الحجز؟» / "How the hold works" with 4 items (icons wallet-money, money, receipt-2, refresh) — copy already in `portal.money.held.how*` (word for word ✓ AR and EN); Info Alert «نبضي ما يصرف ولا ريال من الحجز بدون موافقتكم.» / "Nabdi never pays out a riyal from the hold without your approval." ✓ (`held.note`).
Next-step copy per status (to compute): invoice → «تعتمدون الفاتورة النهائية، مرسلة {invoice day}»; booked → «{treatment word} {appointment} · {time}» (CH-0312 says «الزراعة» — needs a per-case short procedure word, UNSURE; generic «الموعد» proposal); awaitingDeposit + confirmed → «تصرفون العربون {deposit} قبل {depositDueBy}»; awaitingDeposit not yet confirmed and `dispute` → not drawn (proposals «ننتظر المزود يأكد الموعد» / «نوقف {amount} لين يتقرر الاعتراض»).

### 3.3 Invoices & receipts tab (2012:1775 · EN 2013:5728)

Filter bar: «دوّر برقم الفاتورة أو الحالة» / "Search by invoice or case" · «كل المزودين» / "All providers" · «كل الأوضاع» / "All statuses" · «مسح الفلاتر»; result «7 مستندات» / "7 documents". Stats row as 3.1.
Columns «المستند · المزود · التاريخ · الوضع · المبلغ» / "Document | Provider | Date | Status | Amount" + ⋯ (Ghost sm `more`, not wired). Document cell = title + meta «kind · id». **Every row → the INV-RW-1448-0874 frame** (receipts included) → code: `/payments/invoices/[id]` for each id.

| Id | Title AR / EN | Meta AR / EN | Provider | Date | Status | Amount |
|---|---|---|---|---|---|---|
| INV-RW-1448-0912 | فاتورة نهائية · CH-0309 / Final invoice · CH-0309 | فاتورة ضريبية · id / Tax invoice · id | Rawa | 2 رجب 1448 | بانتظار اعتمادكم / Awaiting your approval (Warning) | 65,150 |
| RC-NJ-1448-0233 | إيصال عربون · CH-0312 / Deposit receipt · CH-0312 | إيصال من نبضي · id / Nabdi receipt · id | Najd Smile | 4 رجب 1448 | مدفوعة / Paid (Success) | 5,670 |
| RC-RW-1448-0901 | إيصال عربون · CH-0309 | Nabdi receipt | Rawa | **29** جمادى الآخرة 1448 | Paid | 18,720 |
| INV-RW-1448-0874 | فاتورة نهائية · CH-0295 | Tax invoice | Rawa | 21 جمادى الآخرة 1448 | Paid | 16,540 |
| INV-SM-1448-0412 | فاتورة نهائية · CH-0288 | Tax invoice | Sama | 14 جمادى الآخرة 1448 | Paid | 11,800 |
| INV-HR-1448-0157 | فاتورة نهائية · CH-0279 | Tax invoice | مركز حركة للعلاج الطبيعي / Haraka Physio Centre | 30 جمادى الأولى 1448 | Paid | 4,800 |
| INV-SM-1448-0388 | فاتورة نهائية · CH-0270 | Tax invoice | Sama | 17 جمادى الأولى 1448 | Paid | 7,350 |

Only **deposit** receipts are listed (no final receipts for CH-0295 / CH-0288 although the invoice detail lists a «الإيصال النهائي»).

### 3.4 Statements tab (2012:2484 · EN 2013:6746) — no filter bar

Main card «الكشوف الشهرية» / "Monthly statements", sub «كل كشف فيه المدفوعات والمبالغ المحجوزة والفواتير للشهر.» / "Each statement has the month’s payments, held amounts and invoices." Doc rows (icon tile `document-text`, title, meta, badge, Outline sm `document-download` «نزّل» / "Download" → downloaded toast):

| Title AR / EN | Meta AR / EN | Badge |
|---|---|---|
| كشف رجب 1448 / Rajab 1448 statement | من 1 رجب لين اليوم · يتحدّث كل يوم / 1 Rajab to today · updated daily | للحين / So far (Info) |
| كشف جمادى الآخرة 1448 / Jumada II 1448 statement | 14 عملية · ملف PDF و Excel / 14 transactions · PDF and Excel | جاهز / Ready (Success) |
| كشف جمادى الأولى 1448 | 9 عمليات · ملف PDF و Excel | Ready |
| كشف ربيع الآخر 1448 / Rabi II 1448 statement | 11 عملية · … | Ready |
| كشف ربيع الأول 1448 / Rabi I 1448 statement | 7 عمليات · … | Ready |

Side: card «كشف لفترة تحددونها» / "A statement for any period" + «اختاروا التاريخ وش يشمل، ونجهّزه لكم PDF أو Excel.» / "Pick the dates and what to include, and we prepare a PDF or Excel file." + Outline `calendar-2` «اطلب كشف» / "Request a statement" → Export dialog. Card «يوصلكم كل شهر» / "Sent every month": item icon `sms` (Iconsax envelope) «أول يوم من كل شهر» / "On the 1st of each month" + «لسارة المطيري (المالية) ونورة القحطاني» / "To Sarah Al-Mutairi (finance) and Noura Al-Qahtani". **Read-only info, no toggle** — the preference lives in Settings › Notifications («كشف الحساب الشهري» / "Monthly statement": email only, WAVE1_SEED_MAP §1e).
Statement contents (brief §6e, nothing drawn): per month = transactions (date, ref, title, provider, direction, status, amount), held per case at month end, invoices & receipts of the month; PDF via `documentPdf`, Excel via `csvDocument` (CSV-as-Excel), download through `downloadBlob` / `withBase()`. Excel «للمحاسب، كل عملية في سطر» = one row per transaction.

### 3.5 Invoice detail INV-RW-1448-0874 (2012:4275 / 2012:4737 · EN 2013:8458 / 2013:9175)

No tabs; actions-only row (§2). Main 736:
- **Head card:** icon tile `hospital` + «مستشفى رواء التخصصي» + «الرياض · الرقم الضريبي 310987654300003» / "Riyadh · VAT no. 310987654300003" + Badge «مدفوعة» / "Paid" (Success).
- **«بيانات الفاتورة» / "Invoice details"** (label start / value end, Separators): «رقم الفاتورة» Invoice no. INV-RW-1448-0874 · «النوع» Type «فاتورة ضريبية نهائية» / "Final tax invoice" · «تاريخ الإصدار» Issued on «21 جمادى الآخرة 1448» · «بالميلادي» Gregorian «1 ديسمبر 2026» / "1 December 2026" · «إلى» To «جمعية وصل الصحية · 300000000000003» / "Wasl Health Charity · 300000000000003" · «الحالة» Case «‏CH-0295 · استئصال المرارة بالمنظار» / "CH-0295 · Laparoscopic gallbladder removal" · «المستفيد» Beneficiary «نوال الحربي · B-0096» / "Nawal Al-Harbi · B-0096".
- **«البنود» / "Items"**, note «نفس بنود العرض اللي اخترتوه، بدون إضافات.» / "The same items as the offer you chose, with no extras." Lines: أجر العملية والجراح / Surgery and surgeon fee 6,800.00 · غرفة العمليات والتخدير / Operating room and anaesthesia 4,200.00 · تنويم ليلة وحدة / One night’s stay 1,450.00 · تحاليل وأشعة قبل العملية / Pre-op tests and imaging 1,182.61 · أدوية ومستلزمات / Medicines and supplies 750.00 · **«المجموع قبل الضريبة» / "Subtotal" 14,382.61 · «ضريبة القيمة المضافة 15%» / "VAT 15%" 2,157.39 · «الإجمالي» / "Total" 16,540.00**. Totals are plain info rows (no emphasis component).

Side 360:
- **«مسار الدفع» / "Payment trail"** (Timeline, all done `tick-circle`): «انحجز المبلغ في نبضي» «2 جمادى الآخرة 1448 · 16,540 ر.س» / "Amount held in Nabdi" "2 Jumada II 1448 · SAR 16,540" · «انصرف العربون للمستشفى» «9 جمادى الآخرة · 4,962 ر.س» / "Deposit paid to the hospital" · «سوّوا العملية» «16 جمادى الآخرة · خرجت بعدها بيوم» / "Surgery done" "16 Jumada II · discharged the next day" · «اعتمدتوا الفاتورة» «22 جمادى الآخرة · نورة القحطاني» / "You approved the invoice" · «انصرف الباقي» «23 جمادى الآخرة · 11,578 ر.س» / "The rest was paid out".
- **«إيصالات من نبضي» / "Nabdi receipts"**: «إيصال العربون» «9 جمادى الآخرة 1448 · ملف PDF» / "Deposit receipt" "PDF · 9 Jumada II" · «الإيصال النهائي» «23 جمادى الآخرة 1448 · ملف PDF» / "Final receipt" "PDF · 23 Jumada II"; Outline sm «نزّل» → downloaded toast. No Paid badge on these rows (log). EN meta drops the year.

Not drawn (code must decide): the detail of an invoice **awaiting approval** (INV-RW-1448-0912, extras, cap) — proposal: same layout, Warning badge, lines with the `InvoiceLines` extra tags, and a primary «افتح الحالة» → `/cases/CH-0309?tab=payment` instead of approving here (UNSURE); a **receipt** detail (RC-…) — every invoices row opens this one frame.

## 4. States (1440)

- **Loading** (2012:5156 / EN 2013:9758): tabs + export action; Stats skeleton = 4 × Skeleton Card; table skeleton = 6 rows (Line · Line · Avatar). AFTER_DELAY (≈2 s per log) → Payments. No 768 / other-tab variant.
- **Empty «new charity»** (2012:5564 / EN 2013:10404): tabs only, no action, no stats, no filter; Empty (icon `empty-wallet`) «ما فيه مدفوعات للحين» / "No payments yet" + «أول ما تختارون عرض لحالة، يطلع هنا تمويل الحجز وكل دفعة تنصرف للمزود.» / "Once you choose an offer for a case, the hold funding and every payment to the provider show up here." **No CTA**. Copy already in `payments.json` ✓ and `routes.js` (`empty-wallet`, `noAction`) ✓. Same Empty for every tab (tabs stay clickable to the full frames).
- **Error:** not drawn → brief §6i: Alert/Empty + «جرّبوا مرة ثانية» Try again (reuse the shared states pattern).
- **Filter with no results:** not drawn (reuse the list "no results" pattern from Cases/Beneficiaries).

## 5. Overlays

### 5.1 Payment detail (2012:6086 / EN 2013:10971) — Dialog default 512
Header: Close Ghost sm; title «عربون CH-0312» / "Deposit CH-0312"; desc «دفعة من الحجز في نبضي لمركز ابتسامة نجد.» / "A payment from the hold in Nabdi to Najd Smile Dental Centre."
Rows: «المبلغ» Amount 5,670 · «من» From «الحجز في نبضي · CH-0312» / "Nabdi hold · CH-0312" · «إلى» To «مركز ابتسامة نجد · ‪SA03 •••• 4471‬» (LTR embed) · «التاريخ» Date «4 رجب 1448 · 11:20 الصبح» / "4 Rajab 1448 · 11:20 AM" · «المرجع» Reference RL-48-0871 · «وافق عليها» / "Approved by" «نورة القحطاني».
Footer: Outline «سكّر» / "Close" · Primary «نزّل الإيصال» / "Download receipt" → downloaded toast.
Only the **out** sample is drawn. Proposals for other kinds (UNSURE): in rows → From «حسابكم · {bank} ‪{ibanMasked}‬», To «الحجز في نبضي · {case}», no "Approved by"; `awaitingTransfer` extras → the transfer box from file B (Nabdi bank + IBAN + reference `CH-0309-EXT`) and no receipt button.

### 5.2 Export statement (2012:6202 / EN 2013:11023) — Dialog default 512
Title «صدّروا كشف حساب» / "Export a statement"; desc «نجهّزه لكم الحين وينزل على جهازكم.» / "We prepare it now and download it to your device."
Dates row (2 fields, gap 12): «من» / "From" Date Field (Hijri, Short, Filled) «1 جمادى الآخرة 1448» + caption «22 نوفمبر 2026» / "22 November 2026" · «إلى» / "To" «6 رجب 1448» + «15 ديسمبر 2026» / "15 December 2026". → shared Hijri Date Picker.
«وش يشمل؟» / "What to include": 3 Checkbox Choice Rows, all checked: «المدفوعات» Payments · «المبالغ المحجوزة» Held amounts · «الفواتير والإيصالات» Invoices and receipts.
«الصيغة» / "Format": Radio Choice Rows «ملف PDF» «للطباعة والأرشيف» / "PDF file" "For printing and records" (selected) · «ملف Excel» «للمحاسب، كل عملية في سطر» / "Excel file" "For your accountant, one row per transaction". (Brief §5a names **Radio Card** for the export format; Figma uses Choice Row Radio.)
Footer: Outline «إلغاء» / "Cancel" · Primary «صدّر» / "Export" → exported toast.
Default range = 1 Jumada II → today (proposal: first day of the previous month → DEMO_TODAY). Validation not drawn (From ≤ To, at least one include → disable Export, UNSURE).

## 6. Toasts (`nabdi/notify.js`)

| Toast | Tone / icon | AR title · body | EN title · body |
|---|---|---|---|
| exported | Success `tick-circle` | «جهّزنا الكشف» · «من 1 جمادى الآخرة لين 6 رجب 1448، نزل على جهازكم.» | "Your statement is ready" · "1 Jumada II to 6 Rajab 1448, downloaded to your device." |
| downloaded | Success | «نزل الملف» · «تلقونه في مجلد التنزيلات بجهازكم.» | "File downloaded" · "You’ll find it in your downloads folder." |
| sent | Success | «أرسلنا الفاتورة للمالية» · «وصلت لسارة المطيري على إيميلها.» | "Invoice sent to finance" · "Sarah Al-Mutairi has it in her email." |
| print | **Info** `info-circle` | «جهّزنا الفاتورة للطباعة» · «انفتحت نسخة A4 بشعار المستشفى ورقمها الضريبي.» | "Invoice ready to print" · "An A4 copy opened with the hospital’s logo and VAT number." |

All close AFTER_DELAY. Exported body is computed from the chosen range. Sent names the finance user (compute: active finance user(s); seed U-04 Sarah). No formal «تم» ✓.

## 7. Data drawn vs seed (demo today Tue 6 Rajab 1448 / 15 Dec 2026, 16:30)

Calendar facts (Umm al-Qura via Intl): 1 Jumada II 1448 = **11 Nov 2026**; Jumada II has **29 days** (29 Jum II = 9 Dec); 1 Rajab = 10 Dec; "last 30 days" from 15 Dec = from **15 Nov = 5 Jumada II**.
"Pre" = seed as loaded (CH-0321 not chosen). "Post" = after the demo chooses Al-Ruya (`chooseOffer` adds TR-48-2213 in 8,900 `received` at DEMO_NOW; `confirmDueDates` on boot confirms the date → appointment 12 Rajab 08:00, `depositDueBy` 9 Rajab).

| Item | Figma | Pre (computed) | Post (computed) | Match |
|---|---|---|---|---|
| Still held | 65,810 «من أصل 90,200 لـ 3 حالات» | `holdTotals`: CH-0309 62,400 − 18,720 = 43,680; CH-0312 18,900 − 5,670 = 13,230 → **56,910 of 81,300 for 2 cases** (CH-0295 16,540 − 4,962 − 11,578 = 0 and CH-0288 11,800 − 3,540 − 8,260 = 0 excluded) | + CH-0321 8,900 − 0 → **65,810 of 90,200 for 3** | Post ✓ / Pre differs (expected, brief §6a) |
| Paid to providers, last 30 days | **44,228 · 4 payments** (5,670 + 18,720 + 11,578 + 8,260) | out+paid with `at` ≥ 5 Jum II: RL-48-0871 5,670 + RL-48-0846 18,720 + RL-48-0832 11,578 + RL-48-0815 8,260 + **RL-48-0790 4,962 (9 Jum II)** = **49,190 · 5 payments** | same 49,190 · 5 | **Mismatch.** The CH-0295 deposit (9 Jum II, drawn in the invoice trail) falls inside 30 days but the list omits it. Fix = move RL-48-0790 (and the trail) before 5 Jum II, or accept 49,190 |
| Needs your action | 3 «فاتورة · عربون · تحويل إضافات» | invoice awaiting approval (CH-0309) + extras `awaitingTransfer` (CH-0309-EXT) = **2** «فاتورة · تحويل إضافات» | + CH-0321 deposit (awaitingDeposit, date confirmed) = **3** | Post ✓ (caption must be built from the items) |
| Spent in 1448 | 412,650 «على 23 حالة» | **no source**: all out payments in the seed = 5,670 + 18,720 + 11,578 + 8,260 + 4,962 + 3,540 = **52,730**; completed cases in 1448 = CH-0295, CH-0288, CH-0279, CH-0270, CH-0236 = **5** | same | **Mismatch / aggregate.** 412,650 = Reports monthly spend 48,200 + 61,900 + 55,300 + 72,400 + 64,100 + 68,350 + 42,400 (brief §6b). Needs a shared reports aggregate seed (Wave 7) — decide with Reports |
| List result «8 عمليات · آخر 30 يوم» | 8 rows (incl. TR-48-2213, excl. RL-48-0790) | in-window: RL-48-0871, CH-0309-EXT, RL-48-0846, TR-48-2187, TR-48-2164, RL-48-0832, RL-48-0815, RL-48-0790 = **8** (different set) | **9** (+ TR-48-2213) | Count matches pre by coincidence; post 9 ≠ 8 |
| TR-48-2213 date | 5 رجب | — | DEMO_NOW **6 Rajab** | Conflict 3 (keep computed) |
| RL-48-0846 (CH-0309 deposit) | **29** Jum II (Payments 1440 + 768, EN too) | seed **22** Jum II (moved to match file B) | — | **Mismatch** (decided in Wave 5; report, don't patch) |
| TR-48-2164 (CH-0309 funding) | **24** Jum II | seed **20** Jum II | — | **Mismatch** (decided in Wave 5) |
| RC-RW-1448-0901 (CH-0309 deposit receipt) | **29** Jum II | seed issuedOn **22** Jum II | — | **Mismatch**, follows the RL-48-0846 move |
| TR-48-2187 (CH-0312 funding) | 28 Jum II | 28 Jum II ✓ (before CH-0312 chosen 2 Rajab, Conflict 5) | — | ✓ (conflict stays) |
| CH-0309 invoice id | INV-RW-1448-0912 (list) | `CH-0309.invoiceId` INV-RW-1448-0912 ✓ (file B tab shows INV-RW-48217, Conflict 17) | — | ✓ here |
| Invoice amounts | 65,150 / 5,670 / 18,720 / 16,540 / 11,800 / 4,800 / 7,350 | `invoices` ✓ all 7, same order by date desc | — | ✓ |
| Invoice INV-RW-1448-0874 VAT | 14,382.61 + 2,157.39 = 16,540.00 | lines sum 1,438,261 halalas; `vat(1438261)` = 215,739.15 → 215,739 → total 1,654,000 ✓; seed `vatIncluded: true` with **net** line amounts | — | ✓ maths. Note: INV-RW-1448-0912 lines are **gross** (sum = 65,150 = total) → two line semantics in one collection. If its detail shows the breakdown: 56,652.17 + 8,497.83 = 65,150.00 |
| Issued Gregorian | 21 Jum II = «1 ديسمبر 2026» | 2026-12-01 ✓ | — | ✓ (AR month name, see §10) |
| Payment trail CH-0295 | held 2 Jum II 16,540 · deposit 9 Jum II 4,962 · surgery 16 Jum II · approved 22 Jum II Noura · rest 23 Jum II 11,578 | TR-48-2101 2 Jum II ✓ · RL-48-0790 9 Jum II ✓ · `dates.surgery` 16 ✓ · `dates.approved` 22 ✓ (**no approvedBy on INV-RW-1448-0874**) · RL-48-0832 23 ✓ | — | ✓ values; add `approvedBy: 'U-01'` |
| CH-0295 receipts | deposit 9 Jum II · final 23 Jum II | **no receipt records** for CH-0295 (only RC-NJ-0233, RC-RW-0901) | — | Derive receipts from out transactions, or seed them |
| Payment detail RL-48-0871 | 5,670 · 4 Rajab 11:20 · Noura · Najd SA03 •••• 4471 | tx ✓ `at` 11:20, `approvedBy U-01` ✓; `P-NAJD.ibanMasked` ✓ | — | ✓. Other providers have **no `ibanMasked`**; older out tx (0832, 0815, 0790, 0772) have **no `approvedBy`** |
| Held CH-0309 / 0312 / 0321 | 62,400/18,720/43,680 · 18,900/5,670/13,230 · 8,900/0/8,900 | `caseHold` ✓ | ✓ | ✓ |
| Held next steps | «مرسلة 2 رجب» · «13 رجب 1448 · 10:30» · «2,670 قبل 9 رجب» | invoice issuedOn 2 Rajab ✓ · appointment 13 Rajab 10:30 ✓ | `depositSplit(890000)` 267000 ✓ · `depositDueBy` 9 Rajab ✓ | ✓ |
| Held card provider name | «مركز الرؤية للعيون» / "Al-Ruya Eye Centre" | `P-RUYA.name` «مستشفى عيون الرؤية التخصصي» / "Al-Ruya Eye Specialist Hospital" | — | **Mismatch** (Conflict 18; file C uses the Centre name everywhere) |
| Najd name | «مركز ابتسامة نجد» / "Najd Smile Dental Centre" | name AR «مركز ابتسامة نجد لطب الأسنان», short AR «مركز ابتسامة نجد», EN name ✓ | — | AR uses the **short** form, EN the full name |
| Statement counts | Jum II 14 · Jum I 9 · Rabi II 11 · Rabi I 7 | seed tx per month: Jum II **8** (2101, 0772, 0790, 0815, 2164, 0846, 0832, 2187) · Jum I **1** (2079) · Rabi II **0** · Rabi I **0**; Rajab 2 | Rajab 3 | **Mismatch** (aggregate; older months have no transactions). Options: count transactions + invoices, seed history, or show computed |
| Export default From | 1 Jum II 1448 «22 نوفمبر 2026» | Umm al-Qura **11 Nov 2026** | — | **Mismatch** (Conflict 8): show the computed Gregorian |
| Monthly email recipients | Sarah Al-Mutairi (finance) + Noura | U-04 finance active, U-01 admin; **U-08 Khalid is also finance** (invite pending) | — | compute = active finance + admin (excl. pending) ✓ |
| Nabdi hold account | (not on this page) Settings › Bank in file C: «البنك الأهلي · ‪SA03 1000 •••• 0457‬» | `charity.nabdiHold` SA03 1000 •••• 0457 ✓ (full `SA03 1000 0002 4810 3366 0457`) | — | ✓ file C. File B transfer box drew SA44 2000 0002 4810 3366 0011 (Wave 5 map) — seed merged them |
| Sidebar counts | 3 · 2 · 4 | compute | compute | — |

## 8. Business rules visible

- **Hold:** full offer held from the choice; still held = funded (in, received) − paid (out, paid). Extras transfer `awaitingTransfer` doesn't count as funded until it arrives (`caseHold` ✓).
- **Two money directions** on every payment row (Direction column / 768 line): funding + extras «من حسابكم لنبضي»; deposits + finals «من الحجز للمزود».
- **Nabdi never pays out without approval** (Held note); refund in full if the provider cancels before treatment.
- **Needs your action** = invoices awaiting approval + deposits to release (date confirmed) + extras transfers due.
- **Payments list = last 30 days** (no period picker); older history → Statements / custom export.
- **Invoices list** = providers' final tax invoices + Nabdi deposit receipts. Invoice totals include VAT 15 %; the detail shows subtotal + VAT + total.
- **Statements:** monthly (current month «للحين» updated daily; past months «جاهز»), PDF + Excel; custom period export (Hijri from/to with Gregorian, includes, format); sent by email on the 1st of each month to finance + admin (pref «كشف الحساب الشهري», email only).
- **Send to finance** = email the invoice to the finance officer (mock: log + toast). **Print** = A4 print copy (window.print of a print view, or the PDF).
- Files generated client-side: `documentPdf` / `downloadBlob` (`src/lib/pdf.js`), `csvDocument` (`src/lib/csv.js`, BOM + formula-injection guard); paths via `withBase()`.

### Roles (flow 18 «Payments, held amounts, invoices, export»: admin, finance (viewer read))
Matrix row `seePayments` «يشوف المدفوعات والكشوف» = admin ✓ · caseManager ✗ · finance ✓ · committee (add-on) ✗ · viewer ✓.

| Action | Proposal | Note |
|---|---|---|
| See the module (all tabs, invoice detail, download receipts/statements) | `seePayments`: admin, finance, viewer | Case manager: sidebar item hidden or disabled with tooltip (not drawn, UNSURE) |
| Export statement / custom period | admin, finance | Flow 18 "viewer read" → viewer disabled with role tooltip. `routes.js` uses `seePayments` today → needs an `exportPayments` ability (EXTRA_ABILITIES) |
| Send to finance | admin, finance | — |
| Print / download invoice | `seePayments` | read |
| Release / approve (not on this page) | `releasePayments` / `approveInvoices` | live on the case Payment tab |
| Monthly email | Settings › Notifications (own pref; admin charity-wide) | Wave 7 |

## 9. Flow (prototype links; 174 total = AR 87 + EN 87; EN mirrors AR; Language Switch on all 10 full frames each way)

- Tabs: every list frame + Loading + Empty → the other three tab frames (1440).
- «صدّر كشف» (1440 + 768 round) on all 4 tabs and Loading → Export dialog; Statements «اطلب كشف» → Export dialog.
- Payments rows (1440) and row cards (768) → Payment detail dialog (all 8 → the one CH-0312 sample).
- Invoices rows → Invoice detail (all 7 → INV-RW-1448-0874).
- Statements «نزّل» ×5 → downloaded toast.
- Invoice: Download → downloaded; Send to finance → sent; Print → print; receipts «نزّل» → downloaded; 768 round primary → downloaded, 768 ⋯ → print; breadcrumb «المدفوعات والفواتير» → Invoices tab (1440) / Payments 768 (768); **AR 1440 sidebar item «المدفوعات والفواتير» → Invoices tab** (EN too).
- Dialogs: Close / Cancel → CLOSE_OVERLAY; Payment detail primary → SWAP to downloaded; Export primary → SWAP to exported. Toasts AFTER_DELAY → close.
- Loading AFTER_DELAY → Payments (AR 2012:71 / EN 2013:3437).
- **Not wired** (code must): held cards «افتح الحالة» → `/cases/[id]?tab=payment`; table ⋯ row menus; the 768 tabs other than Payments (Held / Invoices / Statements at 768 = same content, one column); 768 filter button; sidebar/header; Empty → nothing (no CTA).
- Proposed ⋯ menus: payment row «افتح الحالة» (→ `/cases/[id]?tab=payment`) · «نزّل الإيصال» (out rows); invoice row «افتح» · «نزّل» · «افتح الحالة». **No frame links to `/cases/[id]?tab=payment` directly.** Inbound links into this module: Dashboard «باقي محجوز» stat and Reports (Wave 8), Notifications «انصرفت دفعة».

## 10. Gaps vs DS / code

1. Both routes are `<ModulePage />` placeholders → new `src/components/modules/payments/` (list page with 4 tabs, invoice detail) + `src/lib/domain/payments-list.js` (or extend `payments.js`): `paymentRows(state, { days: 30, type, status, q })`, `heldCases(state)`, `actionItems(state)`, `documents(state)`, `monthlyStatements(state)`, `statementRows(state, from, to, include)`.
2. **Stat aggregates not in the seed:** «صرفتوا في 1448 412,650 على 23 حالة» and the monthly statement counts → need a shared aggregate (same numbers as Reports, Wave 7/8) or a decision to show computed values.
3. `portal.money.status` lacks transaction statuses «وصل / انصرف / بانتظار التحويل» and invoice «مدفوعة»; `PAY_STATUS` lacks `received`, `paidOut`, `awaitingTransfer`, `paid`.
4. **EN direction copy differs:** code `portal.money.direction` EN = "From your account to Nabdi" / "From the hold to the provider"; Figma file C = **"From you to Nabdi" / "From hold to provider"** → change EN messages (file B didn't draw them).
5. `PayRow direction` renders the direction as a caption with icons `money-send` / `money-recive`; here it is a table column (plain text) and the 768 card uses icon tiles `wallet-money` (in) / `money` (out) → a Payments-table row + a mobile row card composition (none exist; build from Table + Card).
6. **No receipt records** are created by `releaseDeposit` / `approveInvoice` (Wave 5) → the Invoices list won't grow; CH-0295/CH-0288 receipts missing; propose deriving receipts from out transactions (id `RC-{prov}-1448-{n}`), or creating them in the actions.
7. Invoice detail needs: provider `vatNo` (only Rawa has it), invoice `approvedBy`, line semantics (net vs gross) unified, lines for INV-SM-0412 / HR-0157 / SM-0388 (none in seed → detail shows no items; UNSURE: show total only), the awaiting-approval and receipt variants (§3.5).
8. Payment detail needs provider `ibanMasked` for Rawa/Sama/Al-Ruya and `approvedBy` on older out tx; the in-row variant isn't drawn.
9. Export dialog: Date Field + shared Hijri Date Picker ✓ (DS); Choice Row Radio vs brief's **Radio Card** — follow Figma. Monthly statement PDF/Excel contents not drawn → define a statement PDF layout (sections: summary, transactions, held, invoices) in `documentPdf`.
10. «اطبع» — Print view not drawn; toast says hospital logo, but rule 11 (no logos) and no logos in seed → text-only A4 (PDF opened in a new tab or `window.print()` on a print stylesheet).
11. Loading skeleton = 4 stat cards + 6 table rows (Line · Line · Avatar) → check the `skeleton: 'finance'` kind in `states.jsx` matches.
12. Filter Selects (type/status/provider) options not drawn → types: hold funding · deposit · final payment · extras (+ extras payout, direct funding); statuses: received · paid out · awaiting transfer; invoice statuses: awaiting approval · paid; providers from data.
13. 768 frames exist only for Payments and Invoice → Held / Invoices / Statements at 768 = one column (cards for the invoices table like the payment cards).
14. Error state and "no results" not drawn.
15. Monthly email: no UI on this page beyond the info card; the mock "send on the 1st" has no trigger in a fixed-clock demo (just show the info).

## 11. Oddities / AR-EN differences / UNSURE

- **Paid to providers 44,228 / 4** excludes the CH-0295 deposit 4,962 of 9 Jum II that is within 30 days (and drawn in the invoice trail) → computed 49,190 / 5.
- **CH-0309 dates:** file C draws deposit + receipt 29 Jum II and funding 24 Jum II; the seed uses 22 / 20 (file B, Wave 5). The funding date 24 after a 22 release would be impossible — the seed choice is consistent; Figma C isn't.
- **TR-48-2213 «5 رجب»** vs choice at DEMO_NOW (6 Rajab).
- Export From Gregorian «22 نوفمبر 2026» / "22 November 2026" is wrong (11 Nov). Also Gregorian is written with **Arabic month names** («1 ديسمبر 2026», «15 ديسمبر 2026») — brief §6a says Latin-only «15 Dec 2026» inside Arabic (UNSURE which wins; Figma = copy rule 4).
- Every invoices row opens the one INV-RW-1448-0874 frame, incl. the two Nabdi receipts and the awaiting-approval invoice.
- Invoices list shows deposit receipts only; the invoice detail lists a «الإيصال النهائي» that has no list row.
- 768 invoice ⋯ goes straight to the print toast; «أرسلها للمالية» has no 768 entry.
- Sidebar «المدفوعات والفواتير» on the AR/EN invoice 1440 frames links to the **Invoices** tab (not Payments) — code: sidebar → `/payments` (default tab), crumb → invoices tab.
- Print is Outline **sm** next to two default buttons.
- Al-Ruya «مركز الرؤية للعيون» here vs «مستشفى عيون الرؤية التخصصي» in seed (Conflict 18); Najd AR short vs EN full name.
- The statement «يوصلكم كل شهر» card uses icon `sms` (Iconsax envelope) for an email — fine visually.
- Empty keeps the Notifications count 4 while hiding the other two counts.
- Held tab badge «محجوز» (Booked) for CH-0312 next to the hold concept «محجوز في نبضي» — two meanings of «محجوز» on one card (as drawn).
- «خرجت بعدها بيوم» is gendered (Nawal, f) → compute from beneficiary gender.
- EN: "Paid out 18,720 of SAR 62,400" (currency on the second number only); EN receipt meta drops the year, AR keeps it; EN table copy «Haraka Physio Centre» / «Invoice · deposit · extras» shortened (log).
- Kit vs frame: identical (frame wins where checked).
