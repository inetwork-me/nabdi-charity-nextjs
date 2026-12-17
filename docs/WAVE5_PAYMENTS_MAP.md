# WAVE 5 · Payments & execution map (Figma file B `umwUYjxSMQg7m6QYwufJoZ`, page «Payments & execution» 2004:4)

Read-only map for coding Wave 5: the case page **Payment & execution** tab `/cases/[id]?tab=payment` for every in-progress status (awaitingDeposit · booked · invoice · dispute · completed), its states, 5 dialogs and 6 toasts. Made 2026-12-17. Nothing was changed in Figma.
AR copy = live Figma text (read-only plugin dump of every frame's visible TEXT nodes, shell excluded), cross-checked with the builder kit `D:\INetwork\Nabdi\Charity Portal\scripts\payments-kit.js` (`[AR, EN]` pairs). EN copy = the live EN frames (same dump). Where kit and frame differ the **frame** wins and it is marked.

## 0. Sources looked at

- Figma: `get_metadata`-equivalent read of page 2004:4 (4 sections, 46 frames, below); `use_figma` read-only dumps of every AR 1440 frame (structure, component variants, text), every AR 768 frame (section order, page actions), AR states/overlays/toasts (full tree), every EN 1440 frame + EN states/overlays/toasts (flat text), EN 768 step-indicator labels; `get_screenshot` of AR Invoice 1440 (2021:2347) for icons, cap bar and step markers; `get_interaction_context` of all 4 sections (Deposit & treatment 20 links, Final invoice 34, States 12, Overlays 42 = 108).
- Disk: `CODE_CHAT_CHARITY_PORTAL_V1_BUILD.md` §5b, §5c, §6a, §6b, §6d, §6f, §7, §8; `docs/DESIGN_LOG.md` (Wave 4 Payments & execution AR/EN entries, Wave 4 choices, flow → roles table); `scripts/payments-kit.js`; `charity-portal-web/docs/WAVE4_OFFERS_MAP.md`, `WAVE3_CASES_MAP.md` (format), `WAVE1_SEED_MAP.md` (§6 CH-0321 post-choice, §7 money, Conflicts 3–6, 17, 18).
- Code: `src/components/portal/compositions/money/{stage-card,pay-row,invoice-lines,timeline,conversation-thread,held-amount-card,money-math,index}.js(x)`, `compositions/records/{send-to-beneficiary.jsx,charity-permissions.js}`, `compositions/shared/step-indicator.jsx`, `src/components/modules/cases/detail/{case-detail-page,offers-tab}.jsx`, `modules/offers/case/case-offers-top.jsx`, `src/components/portal/pages/routes.js`, `src/lib/money.js`, `src/lib/domain/{money,money-state,cases,offer-actions,roles}.js`, `src/lib/store/store.js`, `src/data/seed/{cases,money,offers,providers,beneficiaries,charity,notifications}.js`, `messages/{ar,en}/portal/money.json`.

## 1. Frame ids (confirmed on page 2004:4)

| Screen | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| CH-0321 · deposit to release (`awaitingDeposit`, date confirmed) | 2021:64 (h 1240) | 2021:831 (h 1787) | 2023:3683 | 2023:4738 (h 1679) |
| CH-0312 · booked (`booked`) | 2021:1437 (h 1240) | 2021:1915 (h 1654) | 2023:5505 | 2023:6230 (h 1562) |
| CH-0309 · final invoice to approve (`invoice`) | 2021:2347 (h 1597) | 2021:4096 (h 2123) | 2023:6840 (h 1473) | 2023:9325 (h 1979) |
| CH-0309 · dispute under review (`dispute`) | 2021:2940 (h 1486) | 2021:4632 (h 2372) | 2023:7675 (h 1408) | 2023:10018 (h 2240) |
| CH-0309 · completed (`completed`) | 2021:3515 (h 1573) | 2021:5169 (h 2166) | 2023:8493 (h 1473) | 2023:10710 (h 2018) |

Sections: Deposit & treatment 2021:62 · Final invoice CH-0309 2021:2345 · States 2022:3046 · Overlays 2022:3809.

States (1440 only): Loading 2022:3047 / EN 2023:11419 · Release failed 2022:3463 / EN 2023:12033.
Overlays (512 w): Release deposit 2022:4037 / EN 2023:12633 · Approve invoice 2022:4166 / EN 2023:12684 · Open dispute 2022:4305 / EN 2023:12750 · Message provider 2022:4411 / EN 2023:12827 · Dispute reply 2022:4508 / EN 2023:12869.
Toasts (360 w): released 2022:4631 / EN 2023:12902 · approved 2022:4654 / EN 2023:12929 · disputed 2022:4677 / EN 2023:12945 · sent 2022:4700 / EN 2023:12961 · replied 2022:4723 / EN 2023:12977 · downloaded 2022:4746 / EN 2023:12993.

**46 frames** (23 AR + 23 EN twins). All brief ids match; EN ids match the design log.

## 2. Shared layout notes

- **Shell:** nav «حالاتي» / "My cases" active (count 3) on every frame — not Pending offers. Sidebar counts 3 / 2 / 4 as drawn (compute; brief §6a).
- **Breadcrumb:** «الرئيسية › حالاتي › CH-0321» / "Home › My cases › CH-0321" (CH-0312 / CH-0309 likewise). Same as the case route's `crumbs: [{ param: 'id' }]` under My cases — **unlike** the opened Offers tab, which uses `crumbModule="offers"`. Keep `cases` here.
- **Tabs** (Segmented, default): «الملخص · العروض · الدفع والتنفيذ · المستندات والسجل» / "Summary · Offers · Payment & execution · Documents & log", «الدفع والتنفيذ» active. Tabs on the start side, actions on the end side (5b). Summary / Offers / Documents not linked in Figma (other page) → code links them.
- **Body:** content padding 32 (1440) / 24 (768), gap 24. 1440 = two columns: **Main 736** (gap 16) + **Side 360** (gap 16), gap 24, top-aligned. 768 = one column (656): Main cards first, then the Side cards in the same order, then the Alert last.
- **Cards:** `MONEY_CARD` chrome (px 24, py 20, gap 8 head→list, no shadow); card head = lone title on the start side (patched 2026-12-15) or title + badge at the end; rows separated by Separators.
- **Page actions per case status** (drawn; AR visual right→left = primary, secondary, outline; EN = outline, secondary, primary):

| Status (frame) | 1440 actions (code order: export · secondary · primary) | 768 | Prototype |
|---|---|---|---|
| `awaitingDeposit` CH-0321 | Secondary Outline `message` «راسل المزود» / "Message provider" · Primary `wallet-money` «حرّر العربون» / "Release deposit" | round Primary (icon only, release) + round Outline `⋯` «More actions» | primary → Release dialog; secondary / 768 ⋯ → Message dialog |
| `booked` CH-0312 | **Primary** `message` «راسل المزود» only | round Primary icon-only | → Message dialog |
| `invoice` CH-0309 | Outline `document-download` «نزّل الفاتورة» / "Download invoice" · Outline `warning-2` (drawn as a "!" circle, UNSURE icon) «افتح اعتراض» / "Open a dispute" · Primary `tick-circle` «اعتمد الفاتورة» / "Approve invoice" | round Primary (approve) + round ⋯ | approve → Approve dialog; dispute / 768 ⋯ → Open dispute dialog; download → downloaded toast |
| `dispute` CH-0309 | Outline `document-download` «نزّل الفاتورة» · Primary `message` «أضف رد» / "Add a reply" | round Primary (reply) + round ⋯ | reply → Dispute reply dialog; download / 768 ⋯ → downloaded toast |
| `completed` CH-0309 | Primary `document-download` «نزّل تقرير الحالة» / "Download case report" | round Primary icon-only | → downloaded toast |

  - These **replace** the case-level Cancel / Extend / Edit (`routes.js` `/cases/:id` actions). Today `case-detail-page.jsx` `CaseTop` swaps the set only for `tab === 'offers'` via `useCaseOffersTop(c)` → add a `useCasePaymentTop(c)` (same `{ actionSpecs, actionOverrides, dialogs }` contract, `actionSpecs.ns` e.g. `'cases'` or a new `payment` ns) used when `tab === 'payment'`.
  - For in-progress cases Cancel / Extend / Edit are already hidden on every tab (`canCancel` / `canExtend` / `canEdit` exclude awaitingDeposit…completed), so Summary / Documents tabs of these cases have **no actions** today. Whether they should show the payment actions too is **not drawn (UNSURE)**; proposal: payment actions only on the Payment tab.
  - 768 ⋯ menu content isn't drawn as a menu: Figma wires ⋯ straight to one target (deposit → Message, invoice → Open dispute, dispute → downloaded toast). Code: ⋯ = DropdownMenu with the non-primary actions of the row (Message · / Open a dispute · Download invoice / Download invoice).
  - Role-only actions stay visible, disabled with the role tooltip (route-top via the spec's `ability`), see §7.
- **States** apply to the Payment tab only (Loading, Release failed); no Empty / Error drawn for this tab.

## 3. Screens

Conventions: AR described right→left; code uses logical order. Latin digits; IDs, amounts, dates, phone numbers LTR (`<bdi>`); phone drawn inside an LTR embed «‪011 482 9100‬». Money drawn as whole riyals «2,670 ر.س» / "SAR 2,670" (use `formatMoney(…, { decimals: 'auto' })`). Hijri first; Gregorian only in the Appointment card.

Shared building blocks (all exist in `compositions/money`):
- **Stage card** = `StageCard` (icon tile 40 + Title + Body sm muted + `StageChip` at the end, then `PaymentSteps`). Steps «اخترتوا العرض · تأكد الموعد · العربون · العلاج · الفاتورة النهائية» / "Offer chosen · Date confirmed · Deposit · Treatment · Final invoice"; done = `tick-circle` marker, current = filled number, future = outline number; connectors dashed. Current index: deposit → 2 (3rd), booked → 3, invoice/dispute → 4, completed → **5 (all done)**.
  - 768: AR shows **all 5 labels** (done steps label + tick, numbers for the rest); EN 768 shows **only the current step's label** (deposit «Deposit», invoice «Final invoice», completed «Final invoice»), numbers for the others. `PaymentSteps` hides non-current labels below md in **both** languages (`compactLabels`) → AR 768 differs (§9).
- **Pay row** = `PayRow` (Label sm + Caption sub at the start, Soft badge, Label amount at the end; py 10) + `PayTotalRow` (Title). **No money-direction caption is drawn on this page** (see §9).
- **Timeline** = `Timeline` / `TimelineCard` (done = primary dot + tick, now = primary-soft + `clock`, todo = outline, muted text).
- **Provider card** (side): head «المزود» / "Provider"; row `hospital` tile primary + name (Label) + rating Caption «4.8 · 212 تقييم» / "4.8 · 212 reviews"; 3 info rows (label muted at the start / value at the end).

### 3.1 CH-0321 · deposit to release `awaitingDeposit` (2021:64 / 2021:831 · EN 2023:3683 / 2023:4738)

Main:
1. **Stage card** variant deposit: tile `wallet-money` warning; title «تأكد الموعد · حرّروا العربون» / "Date confirmed · release the deposit"; text «أكد مستشفى عيون الرؤية العملية 12 رجب 1448 الساعة 8:00 ص. حرّروا العربون عشان يثبت الحجز، والباقي يبقى محجوز في نبضي.» / "Al-Ruya confirmed the surgery for 12 Rajab 1448 at 8:00 AM. Release the deposit to secure the booking; the rest stays held in Nabdi."; chip warning `timer-1` «حرّروه قبل 9 رجب» / "Release by 9 Rajab"; steps current = 3 (Deposit).
2. **Payments card** «الدفعات» / "Payments", desc «المبلغ كله محجوز عندنا من يوم اخترتوا العرض.» / "The full amount has been held with us since you chose the offer."
   - «العربون 30%» / "Deposit 30%" — sub «يروح للمزود أول ما تحررونه» / "Goes to the provider once you release it" — Warning soft «ينتظر التحرير» / "Waiting for release" — **2,670**
   - «الباقي 70%» / "The rest 70%" — «يتحرر بعد ما تعتمدون الفاتورة النهائية» / "Released after you approve the final invoice" — Secondary soft «محجوز في نبضي» / "Held in Nabdi" — **6,230**
   - Total «الإجمالي» / "Total" **8,900**
3. **Case progress** «سير الحالة» / "Case progress" (Timeline, 6 steps):
   - done «اخترتوا عرض عيون الرؤية» / "You chose Al-Ruya’s offer" — «6 رجب 1448 · نورة القحطاني» / "6 Rajab 1448 · Noura Al-Qahtani"
   - done «شاركنا بيانات المستفيدة مع المزود» / "We shared the beneficiary’s details with the provider" — «الاسم والجوال ورقم الهوية · 6 رجب» / "Name, mobile and ID · 6 Rajab"
   - done «أكد المزود الموعد» / "The provider confirmed the date" — «7 رجب · العملية 12 رجب 1448، 8:00 ص» / "7 Rajab · surgery 12 Rajab 1448, 8:00 AM"
   - now «حرّروا العربون» / "Release the deposit" — «قبل 9 رجب عشان ما ينلغي الحجز» / "By 9 Rajab, or the booking is released"
   - todo «العملية» / "Surgery" — «12 رجب 1448»
   - todo «الفاتورة النهائية وتحرير الباقي» / "Final invoice and the rest" — «بعد العملية» / "After the surgery"

Side:
4. **Provider**: «مستشفى عيون الرؤية التخصصي» / "Al-Ruya Eye Specialist Hospital", «4.8 · 212 تقييم»; «المكان» / "Location" — «الرياض · حي الملقا» / "Riyadh · Al-Malqa"; «الجوال» / "Phone" — «011 482 9100»; «المنسقة» / "Coordinator" — «ريم الزهراني» / "Reem Al-Zahrani".
5. **Appointment** «الموعد» / "Appointment": «التاريخ» / "Date" — «12 رجب 1448 · 8:00 ص» / "12 Rajab 1448 · 8:00 AM"; «بالميلادي» / "Gregorian" — «21 ديسمبر 2026» / "21 Dec 2026"; «المستفيدة» / "Beneficiary" — «هيلة العتيبي» / "Haila Al-Otaibi"; «الحضور» / "Arrive" — «قبلها بساعتين» / "2 hours before".
6. Alert **Info** (title only) «بلغنا هيلة بالموعد برسالة SMS وواتساب.» / "We told Haila about the date by SMS and WhatsApp."

768 order: Stage · Payments · Case progress · Provider · Appointment · Alert.

### 3.2 CH-0312 · booked `booked` (2021:1437 / 2021:1915 · EN 2023:5505 / 2023:6230)

Main:
1. **Stage card**: tile `calendar-tick` **primary** (no `booked` variant in `StageCard` → pass `icon`/`tone`); title «الزراعة 13 رجب 1448 · 10:30 ص» / "Implant surgery 13 Rajab 1448 · 10:30 AM"; text «انحرر العربون لمركز ابتسامة نجد، والباقي محجوز في نبضي لين تعتمدون الفاتورة النهائية.» / "The deposit went to Najd Smile; the rest is held in Nabdi until you approve the final invoice."; chip **info** `calendar-tick` «بعد 7 أيام» / "In 7 days"; steps current = 4 (Treatment).
2. **Payments** (no desc): «العربون 30%» — «حرّرته نورة القحطاني 4 رجب 1448» / "Released by Noura Al-Qahtani on 4 Rajab 1448" — Success soft «انحرر» / "Released" — **5,670**; «الباقي 70%» — «يتحرر بعد ما تعتمدون الفاتورة النهائية» — «محجوز في نبضي» — **13,230**; Total **18,900**.
3. **Treatment plan** «خطة العلاج» / "Treatment plan", desc «يحدّثها المزود بعد كل زيارة.» / "The provider updates it after each visit.":
   - done «الكشف والأشعة المقطعية» / "Check-up and CT scan" — «4 رجب 1448 · تم» / "4 Rajab 1448 · done" (note the formal «تم», drawn — see §10)
   - now «زراعة الغرسات الأربع» / "Placing the four implants" — «13 رجب 1448 · 10:30 ص» / "13 Rajab 1448 · 10:30 AM"
   - todo «مراجعة بعد أسبوع» / "Check after one week" — «20 رجب 1448»
   - todo «تركيب التيجان» / "Fitting the crowns" — «بعد 3 شهور تقريبًا · ضمن العرض» / "In about 3 months · included in the offer"
   - todo «الفاتورة النهائية وتحرير الباقي» / "Final invoice and the rest" — «بعد التركيب» / "After the fitting"

Side:
4. **Provider**: «مركز ابتسامة نجد لطب الأسنان» / "Najd Smile Dental Centre", «4.7 · 164 تقييم»; المكان «الرياض · حي النرجس» / "Riyadh · Al-Narjis"; الجوال «011 230 7781»; «الطبيب» / "Dentist" — «د. فيصل القرني» / "Dr Faisal Al-Qarni".
5. **Beneficiary** «المستفيد» / "Beneficiary": «الاسم» / "Name" — «محمد العنزي» / "Mohammed Al-Anazi"; «الجوال» / **"Phone"** (kit "Mobile"; frame wins) — «05•• ••• 237» (LTR embed, masked); «يعرف اسمه» / "Name shown to" — «ابتسامة نجد بس» / "Najd Smile only".
6. Alert **Info** «نذكّر محمد قبل الموعد بيوم برسالة SMS وواتساب.» / "We remind Mohammed a day before by SMS and WhatsApp."

**Not drawn here:** attendance code 4827, Send-to-beneficiary block / button (see §9).

### 3.3 CH-0309 · final invoice to approve `invoice` (2021:2347 / 2021:4096 · EN 2023:6840 / 2023:9325)

Main:
1. **Stage card** variant invoice: tile `receipt-2` warning; «الفاتورة النهائية تنتظر اعتمادكم» / "The final invoice is waiting for your approval"; «تمت العملية 28 جمادى الآخرة وطلعت فاطمة 1 رجب. راجعوا الفاتورة واعتمدوها عشان نحرر الباقي للمستشفى.» / "Surgery was on 28 Jumada II and Fatimah went home on 1 Rajab. Review and approve the invoice so we release the rest to the hospital."; chip warning `timer-1` «وصلت 2 رجب» / "Arrived 2 Rajab"; steps current = 5.
2. **Final invoice** = `InvoiceLines`: title «الفاتورة النهائية» / "Final invoice", Secondary badge «INV-RW-48217» (LTR).
   - «العرض المتفق عليه» / "Agreed offer" — sub «جراحة التثبيت والتنويم 3 ليالي» / "Fusion surgery and a 3-night stay" — no badge — **62,400** (note: the **label** is "Agreed offer" and the sub is the procedure; the seed line has them the other way round, see §6)
   - «ليلة تنويم إضافية» / "Extra night’s stay" — «وافقت عليها نورة 29 جمادى الآخرة» / "Approved by Noura on 29 Jumada II" — Secondary «إضافة» / "Extra" — **1,800**
   - «دعامة ظهر طبية» / "Medical back brace" — «أضافها المستشفى بدون طلب موافقة» / "Added by the hospital without an approval request" — **Destructive** soft «ما انطلبت موافقتكم» / "Not sent for your approval" (kit "Not pre-approved"; frame + `messages/en` agree on the frame) — **950**
   - Total «الإجمالي شامل الضريبة» / "Total incl. VAT" **65,150**
   - **Extras cap** (pt 8): «سقف الإضافات 5%» / "Extras cap 5%" — «2,750 من 3,120 ر.س» / "SAR 2,750 of 3,120"; bar primary 88.1 %; note «الإضافات 4.4% من قيمة العرض، داخل السقف المتفق عليه.» / "Extras are 4.4% of the offer, within the agreed cap."
   - **No subtotal / VAT 15% / total breakdown drawn** (§9).
3. **Payments**: «العربون 30%» — «انحرر 22 جمادى الآخرة 1448» / "Released 22 Jumada II 1448" — «انحرر» Success — **18,720**; «الباقي 70%» — «نحرره أول ما تعتمدون الفاتورة» / "We release it when you approve" — «محجوز في نبضي» — **43,680**; «الإضافات» / "Extras" — «تحوّلونها لحساب نبضي» / "You transfer it to Nabdi" — **Warning** «مطلوب منكم» / "Due from you" — **2,750**; Total **65,150**.
4. **Case progress**: done «اخترتوا عرض مستشفى رواء» / "You chose Rawa’s offer" — «20 جمادى الآخرة · اعتمدته اللجنة 4 من 4» / "20 Jumada II · committee 4 of 4"; done «تأكد الموعد وانحرر العربون» / "Date confirmed and deposit released" — «22 جمادى الآخرة 1448»; done «تمت العملية» / "Surgery done" — «28 جمادى الآخرة 1448»; done «وافقتوا على ليلة تنويم إضافية» / "You approved an extra night" — «29 جمادى الآخرة · 1,800 ر.س» / "29 Jumada II · SAR 1,800"; done «طلعت فاطمة من المستشفى» / "Fatimah went home" — «1 رجب 1448»; now «اعتمدوا الفاتورة النهائية» / "Approve the final invoice" — «وصلت 2 رجب 1448» / "Arrived 2 Rajab 1448".

Side:
5. **Provider**: «مستشفى رواء التخصصي» / "Rawa Specialist Hospital", «4.6 · 301 تقييم»; المكان «الرياض · حي الصحافة» / "Riyadh · Al-Sahafa"; الجوال «011 506 3300»; «الجراح» / "Surgeon" — «د. منصور الحربي» / "Dr Mansour Al-Harbi".
6. **Documents** «المستندات» / "Documents": doc rows (`document-text` 20 primary + Label sm + Caption + Outline sm «عرض» / "View"): «تقرير الخروج» / "Discharge report" — «1 رجب 1448 · ملف PDF» / "PDF · 1 Rajab 1448"; «الفاتورة INV-RW-48217» / "Invoice INV-RW-48217" — «2 رجب 1448 · ملف PDF» / "PDF · 2 Rajab 1448". «عرض» not linked (→ code: open/download the generated file).

### 3.4 CH-0309 · dispute under review `dispute` (2021:2940 / 2021:4632 · EN 2023:7675 / 2023:10018)

Main (no Final invoice card, no Case progress card):
1. **Stage card** variant dispute: tile `warning-2` warning; «اعتراض على الفاتورة · تحت مراجعة نبضي» / "Invoice dispute · under Nabdi review"; «فتحتوا اعتراض على دعامة الظهر 950 ر.س. حررنا المبلغ غير المعترض عليه، ونرد عليكم خلال 3 أيام عمل.» / "You disputed the back brace (SAR 950). We released the undisputed amount and will reply within 3 working days."; chip warning `shield-tick` «DP-0047» (LTR); steps current = 5.
2. **Dispute card** «الاعتراض DP-0047» / "Dispute DP-0047", head badge Warning soft «تحت المراجعة» / "Under review"; kv rows: «البند» / "Item" — «دعامة ظهر طبية»; «المبلغ الموقوف» / "Amount on hold" — «950 ر.س»; «السبب» / "Reason" — «إضافة ما انطلبت موافقتنا عليها» / "Extra added without our approval"; «فتحته» / "Opened by" — «نورة القحطاني · 7 رجب 1448»; «يتابعه في نبضي» / "Nabdi contact" — «سلمان العمري · حل النزاعات» / "Salman Al-Omari · Disputes".
3. **Conversation** = `ConversationThread` «المحادثة» / "Conversation":
   - نق / NQ «نورة القحطاني» · «جمعية وصل الصحية» / "Wasl Health Charity" · «7 رجب · 10:12 ص» / "7 Rajab · 10:12 AM" · muted bubble «الدعامة ما انطلبت موافقتنا عليها قبل، وما كانت في العرض.» / "The brace wasn’t sent to us for approval, and it wasn’t in the offer."
   - مح / MH «د. منصور الحربي» · «مستشفى رواء التخصصي» · «7 رجب · 1:40 م» / "7 Rajab · 1:40 PM" · «طلبها الجراح بعد العملية عشان ثبات الفقرات، ومرفق التقرير الطبي.» / "The surgeon prescribed it after surgery to stabilise the spine; the medical report is attached."
   - سع / SO «سلمان العمري» · «نبضي · حل النزاعات» / "Nabdi · Disputes" · «7 رجب · 3:05 م» / "7 Rajab · 3:05 PM" · **primary-soft** bubble «استلمنا رد المستشفى. نراجع التقرير ونرجع لكم بقرار خلال 3 أيام عمل.» / "We have the hospital’s reply. We’ll review the report and come back with a decision within 3 working days."
4. **Payments**: «العربون 30%» — «22 جمادى الآخرة 1448» — «انحرر» — **18,720**; «الباقي والليلة الإضافية» / "The rest and the extra night" — «7 رجب 1448» — «انحرر» — **45,480**; «دعامة الظهر» / "Back brace" — «لين قرار الاعتراض» / "Until the dispute is decided" — Warning «موقوف» / "On hold" — **950**; Total **65,150**.

Side: 5. **Dispute steps** «خطوات الاعتراض» / "Dispute steps" (Timeline): done «فتحتوا الاعتراض» / "You opened the dispute" — «7 رجب · 10:12 ص»; done «رد المستشفى» / "The hospital replied" — «7 رجب · 1:40 م»; now «مراجعة نبضي» / "Nabdi review" — «خلال 3 أيام عمل» / "Within 3 working days"; todo «القرار» / "Decision" — «نبلغكم والمستشفى برسالة وإيميل» / "We tell you and the hospital by SMS and email". 6. Provider (as 3.3). 7. Documents (2 rows as 3.3).
768 order: Stage · Dispute · Conversation · Payments · Dispute steps · Provider · Documents.

### 3.5 CH-0309 · completed `completed` (2021:3515 / 2021:5169 · EN 2023:8493 / 2023:10710)

1. **Stage card** variant completed: tile `tick-circle` success; «اكتملت الحالة» / "Case completed"; «اعتمدتوا الفاتورة 7 رجب، وحررنا الباقي لمستشفى رواء. المجموع 65,150 ر.س.» / "You approved the invoice on 7 Rajab and we released the rest to Rawa. Total SAR 65,150."; chip **success** `tick-circle` «مكتملة» / "Completed"; all 5 steps done.
2. **Final invoice** as 3.3 except the brace: sub «اعتمدتوها مع الفاتورة» / "Approved with the invoice", badge Secondary «إضافة» / "Extra"; cap bar identical.
3. **Payments**: deposit «22 جمادى الآخرة 1448» 18,720 «انحرر»; «الباقي 70%» «7 رجب 1448» 43,680 «انحرر»; «الإضافات» «وصلت حوالتكم 7 رجب 1448» / "Your transfer arrived 7 Rajab 1448" 2,750 «انحرر»; Total 65,150.
4. **Case progress**: first 5 as 3.3, last = done «اعتمدتوا الفاتورة وحررنا الباقي» / "You approved the invoice; we released the rest" — «7 رجب 1448».
Side: Provider; Documents with 3 rows (+ «إيصال تحويل الإضافات» / "Extras transfer receipt" — «7 رجب 1448 · ملف PDF» / "PDF · 7 Rajab 1448").

### 3.6 States (1440, Payment tab)

- **Loading** (2022:3047 / EN 2023:11419): tabs row stays (1 Primary action = the booked set), body = Side skeleton card (5 Skeleton lines 310 × 32) + Main 3 skeleton cards (4 lines 686 × 32 each). AFTER_DELAY → **CH-0312 booked** (log: 2 s). Needs a `StateSkeleton` kind for "two-column: 3 main cards + 1 side card" (§9).
- **Release failed** (2022:3463 / EN 2023:12033), CH-0321: tabs row + same actions as 3.1; body replaced by Alert **Destructive** `info-circle` «ما قدرنا نحرر العربون» / "We couldn’t release the deposit" — «البنك ما رد علينا. المبلغ باقي محجوز في نبضي وما انخصم شي، جرّبوا بعد شوي.» / "The bank didn’t respond. The amount is still held in Nabdi and nothing was deducted. Try again shortly." + Outline `refresh` «جرّبوا مرة ثانية» / "Try again" (start side) → **opens the Release dialog again**. How the demo reaches it is not specified (proposal: dev-only `?sim=releaseFail`, no UI; UNSURE).
- No Empty/Error for the tab; no state for a case without a chosen offer (Payment tab of receiving/deciding/committee/draft cases — keep the current placeholder or an Empty «ما بدأ الدفع للحين» — **not drawn, UNSURE copy**).

## 4. Overlays

All = `nabdi/responsive-dialog.jsx`, 512 wide, padding 24, gap 20; header Title 18 + desc Body sm muted + close `nabdi-x` ghost at the logical end; footer AR `[Outline «إلغاء»][Primary]` at the left edge (primary rightmost of the pair), EN "Cancel" then primary right-aligned. X / «إلغاء» → close; primary → swap to its toast.

### 4.1 Release deposit (2022:4037 / EN 2023:12633) — from CH-0321 primary, 768 round primary, Release failed (primary + Try again)
- Title «تحرر العربون لعيون الرؤية؟» / "Release the deposit to Al-Ruya?"; desc «2,670 ر.س من المبلغ المحجوز في نبضي، يوصلهم خلال يوم عمل.» / "SAR 2,670 from the amount held in Nabdi. It reaches them within a working day."
- kv list: «المحجوز الحين» / "Held now" — 8,900 · «يتحرر الحين» / "Released now" — 2,670 · «يبقى محجوز» / "Stays held" — 6,230.
- Alert Info «يرجع لكم العربون كامل لو ألغى المزود الموعد.» / "You get the deposit back in full if the provider cancels."
- Footer «إلغاء» / "Cancel" · Primary «حرّر العربون» / "Release deposit" → toast released.

### 4.2 Approve invoice (2022:4166 / EN 2023:12684) — from CH-0309 invoice primary (+768)
- Title «تعتمدون الفاتورة النهائية؟» / "Approve the final invoice?"; desc «65,150 ر.س شامل الضريبة · الفاتورة INV-RW-48217» / "SAR 65,150 incl. VAT · invoice INV-RW-48217".
- kv list: «نحرر من المحجوز» / "We release from the held amount" — 43,680 · «الإضافات تحوّلونها» / "Extras you transfer" — 2,750 · «يوصل المستشفى» / "The hospital receives" — 46,430.
- **Transfer box** (muted card): heading «حوّلوا الإضافات 2,750 ر.س لحساب نبضي» / "Transfer the SAR 2,750 extras to Nabdi"; «البنك» / "Bank" — «البنك الأهلي السعودي» / "Saudi National Bank"; «الآيبان» / "IBAN" — «SA44 2000 0002 4810 3366 0011»; «المرجع» / "Reference" — «CH-0309-EXT». (Copy buttons not drawn.)
- ChoiceRow checkbox (drawn **checked**) «تأكدنا إن العلاج انتهى والإضافات صحيحة» / "We confirm treatment is done and the extras are correct". Proposal: primary disabled until ticked (UNSURE, drawn ticked).
- Footer «إلغاء» · Primary «اعتمد الفاتورة» / "Approve invoice" → toast approved → **completed** frame.
- Note: approving includes the **unapproved** brace (950) — approving the invoice approves it («اعتمدتوها مع الفاتورة»). No separate approve/decline-extra control drawn.

### 4.3 Open dispute (2022:4305 / EN 2023:12750) — from invoice «افتح اعتراض» / 768 ⋯
- Title «افتح اعتراض على الفاتورة» / "Open an invoice dispute"; desc «نوقف المبلغ المعترض عليه بس، والباقي نحرره للمستشفى عادي.» / "We hold only the disputed amount and release the rest to the hospital as usual."
- Label sm «البنود المعترض عليها» / "Disputed items"; ChoiceRow checkboxes, one per **extra** line (the agreed-offer line isn't listable):
  - «ليلة تنويم إضافية · 1,800 ر.س» — «وافقتوا عليها 29 جمادى الآخرة» / "Extra night’s stay · SAR 1,800" — "You approved it on 29 Jumada II" (unchecked)
  - «دعامة ظهر طبية · 950 ر.س» — «ما انطلبت موافقتكم» / "Medical back brace · SAR 950" — "Not sent for your approval" (**checked**)
- Field «السبب» / "Reason" → Select «إضافة ما انطلبت موافقتنا عليها» / "Extra added without our approval" (other options **not drawn**).
- Field «وضّحوا لنا» / "Tell us more" → Textarea «الدعامة ما انطلبت موافقتنا عليها قبل، وما كانت في العرض.» / "The brace wasn’t sent to us for approval, and it wasn’t in the offer."
- Alert Info «يرد عليكم فريق حل النزاعات في نبضي خلال 3 أيام عمل.» / "Nabdi’s disputes team replies within 3 working days."
- Footer «إلغاء» · Primary «افتح الاعتراض» / "Open dispute" → toast disputed → **dispute** frame.

### 4.4 Message provider (2022:4411 / EN 2023:12827) — from CH-0321 (secondary, 768 ⋯), CH-0312 (primary), Release failed
- Title «رسالة للمزود» / "Message the provider"; desc «توصلهم في بوابة المزودين وبالإيميل، والرد يجيكم في الإشعارات.» / "It reaches them in the provider portal and by email; replies come to your notifications."
- Field «الموضوع» / "Subject" → Select «الموعد والتجهيز» / "Date and preparation" (other options not drawn).
- Field «رسالتك» / "Your message" → Textarea «هل يحتاج المستفيد يوقف أي أدوية قبل الموعد؟» / "Does the beneficiary need to stop any medicines before the date?" (masculine «المستفيد» also used from CH-0321 / Haila — sample text, make it a placeholder or gender it).
- Footer «إلغاء» · Primary «أرسل» / "Send" → toast sent (close). Mock: log in the store (`logEvent`), maybe add to case log.

### 4.5 Dispute reply (2022:4508 / EN 2023:12869) — from dispute «أضف رد» (+768)
- Title «ردك على الاعتراض DP-0047» / "Your reply on dispute DP-0047"; desc «يشوفه المستشفى وفريق حل النزاعات في نبضي.» / "The hospital and Nabdi’s disputes team see it."
- Field «ردك» / "Your reply" → Textarea «اطلعنا على التقرير. نقبل الدعامة لو يأكد الجراح إنها ضرورية، بس نبي طلب موافقة قبل أي إضافة بعدين.» / "We’ve read the report. We’ll accept the brace if the surgeon confirms it’s needed, but we want an approval request before any future extra."
- Footer «إلغاء» · Primary «أرسل الرد» / "Send reply" → toast replied (close). Code: append the reply to the thread (charity bubble).

## 5. Toasts (`nabdi/notify.js`; all **Success** `tick-circle`)

| Toast | AR title — body | EN title — body | Trigger → after |
|---|---|---|---|
| released 2022:4631 | «انحرر العربون» — «يوصل عيون الرؤية خلال يوم عمل.» | "Deposit released" — "It reaches Al-Ruya within a working day." | Release primary → close (stay; no CH-0321-after-release frame drawn) |
| approved 2022:4654 | «اعتمدتوا الفاتورة» — «حررنا 43,680 ر.س، ونحرر الإضافات أول ما توصل حوالتكم.» | "Invoice approved" — "We released SAR 43,680; the extras follow once your transfer arrives." | Approve primary → **completed** |
| disputed 2022:4677 | «انفتح الاعتراض DP-0047» — «حررنا المبلغ غير المعترض عليه للمستشفى.» | "Dispute DP-0047 opened" — "We released the undisputed amount to the hospital." | Open dispute primary → **dispute** |
| sent 2022:4700 | «انرسلت رسالتك» — «نبلغك أول ما يردون.» | "Message sent" — "We’ll let you know when they reply." | Message primary → close |
| replied 2022:4723 | «انضاف ردك» — «نبلغك بقرار نبضي.» | "Reply added" — "We’ll tell you Nabdi’s decision." | Reply primary → close |
| downloaded 2022:4746 | «نزل الملف» — «تلقونه في التنزيلات.» | "File downloaded" — "Find it in your downloads." | Download invoice / Download case report → close |

Dynamic parts: provider short name, released amount, dispute id. Note the approved toast vs the completed frame: the toast says extras follow the transfer, yet completed shows the transfer **arrived** the same day (§10).

## 6. Data drawn vs seed (demo today Tue 6 Rajab 1448 / 15 Dec 2026, 16:30)

| Item | Figma | Seed / helper | Match |
|---|---|---|---|
| CH-0321 deposit / rest | 2,670 / 6,230 of 8,900 | `depositSplit(sar(8900))` = 267000 / 623000 | ✓ (brief §6b) |
| CH-0321 held | «المحجوز الحين 8,900» | after `chooseOffer`: TR-48-2213 in 8,900 received → `caseHold` held 8,900 | ✓ |
| Held total after choose | (Payments & bills) 65,810 of 90,200 | `holdTotals` = 43,680 + 13,230 + 8,900 = 65,810; funded 90,200 | ✓ |
| CH-0321 chosen on / by | 6 Rajab 1448 · Noura | `chooseOffer` sets `chosenOn: DEMO_TODAY`, `chosenBy` session (U-01) | ✓ (TR-48-2213 dated 5 Rajab in file C — Seed Conflict 3) |
| **CH-0321 date confirmation** | provider confirmed **7 Rajab**; surgery 12 Rajab 8:00 AM; release by 9 Rajab; arrive 2 h before | **nothing** — `chooseOffer` sets status `awaitingDeposit` only; no `appointment`, `dateConfirmedAt`, `depositDueBy`, `arriveBefore` | **Missing** → see simulation below |
| CH-0321 appointment Gregorian | 21 Dec 2026 | 12 Rajab 1448 = 2026-12-21 ✓ (Monday) | ✓ |
| CH-0321 Al-Ruya provider card | Al-Malqa · 011 482 9100 · «المنسقة» Reem Al-Zahrani | `P-RUYA` district / phone / `contact` ✓ | ✓ values; **no `contactRole`** (labels differ: «المنسقة» Coordinator / «الطبيب» Dentist / «الجراح» Surgeon) → add `contactRole` per provider |
| Haila notice channels | SMS + WhatsApp | B-0151 `channels: ['sms','whatsapp']` ✓ | ✓ |
| CH-0312 split | 5,670 / 13,230 of 18,900 | `depositSplit` ✓; RL-48-0871 out 5,670 paid 4 Rajab 11:20 approvedBy U-01 ✓; held 13,230 ✓ | ✓ |
| CH-0312 appointment | 13 Rajab 1448 · 10:30, «بعد 7 أيام» | `appointment ht(RAJAB,13,'10:30')` ✓; 13 − 6 = 7 ✓ | ✓ |
| CH-0312 plan dates | check-up 4 Rajab, check 20 Rajab, crowns ~3 months | `dates.checkup` 4 ✓, `dates.followUp` 20 ✓; no plan steps text | Add `treatmentPlan` steps (titles) to the seed |
| CH-0312 beneficiary card | «محمد العنزي» · 05•• ••• 237 · «ابتسامة نجد بس» | B-0128 mobile 0559 214 237 → `maskMobile` ✓; **CH-0312 has no `revealedTo`** | Add `revealedTo: 'P-NAJD'` (and P-RAWA on CH-0309) |
| Najd short name | «ابتسامة نجد» (card) / «مركز ابتسامة نجد» (banner) | `short: «مركز ابتسامة نجد» / Najd Smile` | AR short differs between the two places — use full for banner, «ابتسامة نجد» for "shown to" (UNSURE) |
| Attendance code | (not drawn on 2004:4) | CH-0312 `attendanceCode '4827'` | Seed has it; no screen uses it here (§9) |
| CH-0309 split | 18,720 / 43,680 of 62,400 | `depositSplit` ✓; RL-48-0846 18,720 paid; held = 62,400 − 18,720 = 43,680 ✓ | ✓ |
| **CH-0309 deposit date** | «انحرر 22 جمادى الآخرة 1448» | RL-48-0846 `at` **29 Jumada II** (+ receipt RC-RW-1448-0901 29 Jum II); funding TR-48-2164 **24 Jum II** (after the release) | **Mismatch** (Seed Conflict 4). Proposal: drive the Payment tab sub from a case field `dates.depositReleased: h(JUM2,22)` or move RL-48-0846 to 22 Jum II and TR-48-2164 to ≤ 20 Jum II — question for the user (file C shows 29 / 24) |
| CH-0312 funding date | (not drawn here) | TR-48-2187 28 Jum II < chosen 2 Rajab | Seed Conflict 5 (unchanged) |
| **Invoice number** | «INV-RW-48217» (badge, doc row, dialog desc) | `CH-0309.invoiceId` = **INV-RW-1448-0912** | **Mismatch** (Seed Conflict 17). Decide one id; brief rule = Figma per frame → maybe store `providerRef: 'INV-RW-48217'` shown on the case tab |
| Invoice lines | Agreed offer 62,400 · extra night 1,800 (approved by Noura 29 Jum II) · brace 950 (not pre-approved); total 65,150 | `invoices[0].lines` ✓ amounts, `approvedBy U-01`, `approvedOn h(JUM2,29)`, `extra: 'notPreApproved'` ✓; sum 65,150 ✓ | ✓; line 1 label/sub swapped vs frame (seed label = procedure, sub = «العرض المتفق عليه»; frame: label «العرض المتفق عليه», sub = procedure) |
| Extras cap | 2,750 of 3,120 · 4.4% · bar 0.881 | `extrasCap(sar(62400), sar(2750))` → cap 312000, ofOfferPct 4.4, ratio 0.8814 | ✓ |
| VAT | only «الإجمالي شامل الضريبة 65,150» | `vatFromGross(6515000)` = 849783 (8,497.83), `netFromGross` = 5665217 (56,652.17) | Not drawn (§9); if a breakdown is wanted: 56,652.17 + 8,497.83 = 65,150.00 |
| Extras transfer | 2,750 «مطلوب منكم» · ref CH-0309-EXT | tx `CH-0309-EXT` in 2,750 `awaitingTransfer` ✓ (excluded from `caseHold` ✓) | ✓ |
| Approve dialog | release 43,680 + extras 2,750 = 46,430 to the hospital | 43,680 + 2,750 = 46,430 ✓ | ✓ |
| **Nabdi hold account** | «البنك الأهلي السعودي» / "Saudi National Bank" · **SA44 2000 0002 4810 3366 0011** | `charity.nabdiHold` «البنك الأهلي» / "SNB" · **SA03 1000 •••• 0457** (masked) | **Mismatch** (IBAN and bank name form). Also the charity's own IBAN is SA44 8000 …3961 → the drawn Nabdi IBAN starting SA44 is confusing. Question: which IBAN; full or masked |
| Dispute amount / released | on hold 950; released «الباقي والليلة الإضافية» 45,480 | `releasableDuringDispute(sar(46430), sar(950))` = 45,480 ✓ | ✓ maths; but 45,480 includes the **1,800 extra**, which is charity-funded via CH-0309-EXT (`awaitingTransfer`) — releasing it needs the transfer → simulate the transfer arriving, then `caseHold`: funded 65,150, paid 64,200 → **held 950** ✓ |
| Completed | all released: 18,720 + 43,680 + 2,750 = 65,150; extras transfer arrived 7 Rajab | after approve + transfer: funded 65,150, paid 65,150, held 0 ✓ | ✓ |
| DP-0047, Salman Al-Omari, Dr Mansour reply, times 10:12 / 1:40 / 3:05 | — | **no disputes / thread in the seed** (Rawa `contact` Dr Mansour ✓) | Add a `disputes` collection (id counter from DP-0047) + thread messages; hospital + Nabdi replies need a simulation (below) |
| Dates «7 رجب» (dispute opened, invoice approved, transfer arrived, release) | 7 Rajab | demo today = 6 Rajab | Seed Conflict 6: show `DEMO_TODAY`-based dates (6 Rajab) |
| Provider ratings | Rawa 4.6 · 301; Najd 4.7 · 164; Al-Ruya 4.8 · 212 | `providers.js` ✓ | ✓ |
| Sidebar counts | My cases 3 · Pending offers 2 · Notifications 4 | compute (`navCounts`) | compute |
| Post-choice notifications | (Dashboard / Notifications: «مركز الرؤية أكّد موعد CH-0321 …» + «اخترتوا عرض مركز الرؤية…») | `notifications.js` header says the choose flow adds them; **`chooseOffer` does not** | Add in the Wave 5 simulation |

**Simulation proposal (CH-0321 after choose; brief §6a "matches once the demo has chosen Al-Ruya"):**
1. `chooseOffer` (Wave 4) → `awaitingDeposit`, hold funded 8,900 (exists).
2. **Provider confirms the date** (new `confirmDate(caseId)` in a `payment-actions.js`): run automatically right after choosing (like the register "under review" auto-advance, ~3 s, or immediately on the next store read), setting `c.appointment = <offer.earliest>T08:00` (Al-Ruya 12 Rajab; time 8:00 from Figma → seed `offer.slotTime` or provider default), `c.dateConfirmedAt = DEMO_NOW`, `c.depositDueBy = appointment − 3 days` (= 9 Rajab; rule UNSURE), `c.arriveBefore = 120` (min), case log `dateConfirmed`, notification «… أكّد موعد CH-0321» with action Release deposit → `/cases/CH-0321?tab=payment`, and the beneficiary notice (mock send via SMS + WhatsApp from B-0151 channels → `logEvent`). Timeline shows the computed date (6 Rajab), not Figma's 7 Rajab.
   - Until confirmed the Payment tab needs a **"waiting for the provider to confirm"** variant (not drawn): stage step 1 current, deposit row badge «بانتظار العربون»?, Release button disabled with a reason. UNSURE copy — or confirm instantly so this state never shows.
3. **Release deposit** (`releaseDeposit`): only when `dateConfirmedAt` set and role can; adds `RL-48-…` out 2,670 paid (approvedBy), status → `booked`; refund rule if provider cancels (not drawn as a flow).
4. **Treatment → final invoice**: nothing drawn for CH-0321 after release. Proposal: dev-only `?sim=treatment` (no UI, like `?as=`) or an automatic step after the appointment date when the demo clock is advanced: provider marks attended / treatment done, posts discharge report + invoice = offer total 8,900 (no extras; cap 0 of 445) → status `invoice`. Then approve → `completed` (no extras → no transfer).
5. **CH-0309 dispute branch**: `openDispute({ items, reason, note })` → DP-0047, status `dispute`, the extras transfer is treated as arrived (or required first — UNSURE), releases `due − disputed`; hospital reply + Nabdi acknowledgement appended after short delays (simulated), Nabdi decision not drawn.

## 7. Business rules visible

- **Hold:** the full offer total is held from the choice («المبلغ كله محجوز عندنا من يوم اخترتوا العرض»). Still held = funded − released.
- **Deposit 30 %** released by the charity only **after the provider confirms the date**, before a due date («حرّروه قبل 9 رجب» … «عشان ما ينلغي الحجز» — the booking is released if not paid; consequence not drawn). Refund in full if the provider cancels (Release dialog Alert). It reaches the provider within a working day.
- **Rest 70 %** released when the charity approves the final invoice.
- **Extras:** each needs approval before it's added; cap 5 % of the offer (bar + %); an extra added without approval is flagged Destructive «ما انطلبت موافقتكم» and can be disputed or approved with the invoice. Approved extras are **transferred by the charity to Nabdi** (bank + IBAN + reference `CH-xxxx-EXT`), then released to the provider when the transfer arrives.
- **Dispute:** pick the disputed items (extras only), reason + note; only the disputed amount is held («نوقف المبلغ المعترض عليه بس»), the rest released; Nabdi disputes team replies within 3 working days; conversation charity · hospital · Nabdi; decision by SMS + email (not drawn).
- **Money directions:** Payments rows here don't print «من حسابكم لنبضي» / «من الحجز للمزود»; the subs imply them (extras «تحوّلونها لحساب نبضي» = to Nabdi; deposit/rest = from the hold). Brief §6b: every payment row shows the direction → `PayRow direction="toNabdi"|"toProvider"` (code adds a caption line not drawn — decide, §9).
- **Privacy:** the beneficiary's name is shown to the chosen provider only («يعرف اسمه · ابتسامة نجد بس»; «شاركنا بيانات المستفيدة مع المزود · الاسم والجوال ورقم الهوية»). Mobile masked.
- **Beneficiary notices** go by SMS + WhatsApp (never app-only), from the beneficiary's channels.
- **Roles** (Figma always Noura = admin; role-disabled states not drawn):

| Action | Ability (code) | Roles | Source |
|---|---|---|---|
| Release deposit | `releasePayments` (flow 11 `payDeposit`) | admin, finance | matrix «يصرف العربون والدفعات» |
| Approve invoice (+ approve the unapproved extra with it) | `approveInvoices` (flows 14 `approveExtra`, 16 `payFinal`) | admin, finance | matrix «يعتمد الفاتورة والإضافات» |
| Review post-treatment report | `reviewReport` (flow 15, EXTRA_ABILITIES) | admin, caseManager | not drawn as a step (only the discharge report doc) |
| Open dispute / Add a reply | `openDispute` (flow 17) | admin, finance; caseManager `nonMoney` only | matrix «يفتح نزاع» «غير مالي». The drawn reason is money (an extra) → case manager disabled unless a non-money reason exists (Select options not drawn, UNSURE) |
| Message provider | none in matrix | proposal: admin, caseManager, finance (viewer disabled) | UNSURE |
| Send to beneficiary | `sendToBeneficiary` (flow 12) | admin, caseManager | not drawn on this page |
| Download invoice / case report, view docs | `followExecution` (flow 13) / `seePayments` | all (viewer read) | — |

## 8. Flow (prototype links; 108 total; EN mirrors AR; every Language Switch → the same frame in the other language, 12 each way)

- CH-0321 deposit: Primary «حرّر العربون» (1440 + 768 round) → Release dialog; Secondary «راسل المزود» / 768 ⋯ → Message dialog.
- CH-0312 booked: Primary «راسل المزود» (1440 + 768) → Message dialog.
- CH-0309 invoice: «اعتمد الفاتورة» (+768 round) → Approve dialog; «افتح اعتراض» (+768 ⋯) → Open dispute dialog; «نزّل الفاتورة» → downloaded toast.
- CH-0309 dispute: «أضف رد» (+768 round) → Reply dialog; «نزّل الفاتورة» (+768 ⋯) → downloaded toast.
- CH-0309 completed: «نزّل تقرير الحالة» (+768) → downloaded toast.
- Loading → AFTER_DELAY → CH-0312 booked (AR 2021:1437 / EN 2023:5505).
- Release failed: Primary + «جرّبوا مرة ثانية» → Release dialog; Secondary → Message dialog.
- Dialogs: Close / «إلغاء» → CLOSE_OVERLAY; primary → SWAP_OVERLAY to its toast. Toasts AFTER_DELAY: released / sent / replied / downloaded → close; approved → **Completed** (2021:3515 / EN 2023:8493); disputed → **Dispute** (2021:2940 / EN 2023:7675).
- Not wired (other page / not drawn): Summary / Offers / Documents tabs; sidebar; doc «عرض»; Cases In-progress rows, Offers Chosen «تابع التنفيذ», Payments & bills held cards «افتح الحالة», Dashboard «Release CH-0321 deposit» / appointments, notification action «اصرف العربون» → all must land on `/cases/[id]?tab=payment` (brief §5d). After the released toast there is no "CH-0321 booked" frame → code shows the booked layout for CH-0321.

## 9. Gaps vs DS / code

1. **Payment tab** is a placeholder (`PaymentTab` in `cases/detail/offers-tab.jsx`, no props) → new `modules/cases/detail/payment-tab.jsx` (or `modules/payment/…`) that switches on `c.status` (awaitingDeposit / booked / invoice / dispute / completed) + a payment page-top hook (§2). Status not in the list → not drawn (UNSURE Empty).
2. **No domain actions** for Wave 5: `confirmDate` (simulated), `releaseDeposit`, `approveInvoice` (with extras transfer), `markTransferArrived`, `openDispute`, `replyDispute`, `messageProvider`, `downloadInvoice/caseReport` (client PDF via `withBase()`); store has no `disputes` / thread / appointment fields.
3. `StageCard` has no `booked` variant (`calendar-tick` primary) — pass `icon`/`tone`; and the completed step index = 5 (all done) — check `StepIndicator current={5}` renders all ticks.
4. `PaymentSteps` hides non-current labels below md in AR too; Figma AR 768 shows all 5 labels (only EN 768 is compacted) → make `compactLabels` locale-aware.
5. Pay rows: `PayRow direction` adds a caption line **not drawn** on 2004:4; brief §6b wants the direction on every payment row (drawn in file C). Decide: omit here (match Figma) or show (brief).
6. **VAT breakdown** (subtotal · VAT 15 % · total) not drawn — invoice shows only «الإجمالي شامل الضريبة». Brief asks for invoice lines incl. VAT 15 % → design question (helpers `netFromGross` / `vatFromGross` ready).
7. **Send-to-beneficiary block** (SMS · WhatsApp · Email · Printed + Nabdi app) is **not on this page**: only Info alerts «بلغنا هيلة…» / «نذكّر محمد…». The composition exists (`records/send-to-beneficiary.jsx`, file C 2009:7724 preview already says the 4827 code). Entry point here not drawn → propose an Outline «أرسل للمستفيد» on booked / awaitingDeposit (role `sendToBeneficiary`) or a link in the Alert. UNSURE.
8. **Attendance code 4827** and the timeline step «حضر المستفيد» (brief §6d: offer chosen → date confirmed → deposit → **beneficiary attended (code 4827)** → treatment done → **post-treatment report** → final invoice → completed) are **not drawn**; the drawn stage indicator has 5 steps and the timelines differ per case.
9. **Approve / decline an extra** (flow 14) and **review post-treatment report** (flow 15) have no UI here; DESIGN_LOG planned "Approve extra (≤5%)" and "Pay sheet (bank transfer via Nabdi / mada)" dialogs — not drawn.
10. Dispute dialog: Reason Select options and Message Subject options not drawn; per-item checkbox list = ChoiceRow (exists); the dispute → decision (Nabdi resolves, brace refunded or released) and dispute → completed path not drawn.
11. `InvoiceLines` has no `disputed` kind (Warning «معترض عليها» exists in the kit but the dispute frame drops the invoice card) — fine as drawn; Payments card in dispute uses a combined row «الباقي والليلة الإضافية».
12. Loading skeleton = 1 side card (5 lines) + 3 main cards (4 lines) → no matching `StateSkeleton` kind (check `states.jsx`).
13. Provider card needs a per-provider contact **role label** (Coordinator / Dentist / Surgeon) — seed field missing.
14. Doc rows («عرض») and the Documents side card: reuse `compositions/cases/documents.jsx` if it fits (Outline sm «عرض»), else a small DocRow.
15. Transfer box (muted card with 3 kv rows inside a dialog) — no composition; copy-to-clipboard not drawn.
16. 768 ⋯ menu contents not drawn as a menu (§2).
17. Message provider/reply/dispute "thread" persistence: `ConversationThread` has no composer (page action «أضف رد» opens a dialog) ✓.

## 10. Oddities / AR-EN differences / UNSURE

- Frames show events dated **7 Rajab** (provider confirmed, dispute opened, invoice approved, transfer arrived) — after demo today 6 Rajab. Use the demo clock.
- Release toast closes in place; no frame for CH-0321 after release (→ booked layout for CH-0321: banner «العملية 12 رجب 1448 · 8:00 ص», chip «بعد 6 أيام», UNSURE copy).
- Approved toast: «ونحرر الإضافات أول ما توصل حوالتكم» but the Completed frame (target of that toast) already shows the transfer arrived + 2,750 released — the "transfer pending after approval" state isn't drawn.
- Dispute frame releases the 1,800 extra night (charity-funded) though the extras transfer isn't shown as arrived; disputing the brace after the charity already transferred 2,750 is also unclear (the brace's 950 would sit in the hold).
- Completed frame = direct-approval branch (brace «اعتمدتوها مع الفاتورة»), not the end of the dispute branch.
- CH-0312 Treatment plan «4 رجب 1448 · تم» uses the formal «تم» (brief rule 4 says no formal «تم») — keep as drawn or change to «خلص»? Question. («تمت العملية» on CH-0309 likewise.)
- EN: booked beneficiary «الجوال» → "Phone" (kit "Mobile"); invoice brace badge "Not sent for your approval" (kit "Not pre-approved"); EN 768 step labels compacted, AR not.
- Kit vs frame: identical otherwise.
- Message dialog sample says «المستفيد» (male) also when opened from CH-0321 (Haila, female).
- Provider names: «مستشفى عيون الرؤية التخصصي» / «عيون الرؤية» here vs «مركز الرؤية للعيون» in file C (Seed Conflict 18); dialog title «تحرر العربون لعيون الرؤية؟» uses the short name.
- Najd Smile short name «ابتسامة نجد» (beneficiary card) vs seed short «مركز ابتسامة نجد».
- Invoice id INV-RW-48217 vs INV-RW-1448-0912 (Conflict 17); Nabdi hold IBAN SA44 2000 … vs seed SA03 1000 •••• 0457.
- «بعد 7 أيام» chip is computed (13 − 6); «حرّروه قبل 9 رجب» due rule unknown (appointment − 3 days or confirmation + 2 days) — UNSURE.
- `CH-0309` timeline «اعتمدته اللجنة 4 من 4» vs Team › Committee «3 من 4 · 22 جمادى الآخرة» (Conflict 13).
- Release failed: how it is triggered in a browser-only demo is undefined.
- Stage chip for dispute uses `shield-tick` with an id label (LTR) — `StageChip ltr` ✓.
- Open-dispute icon in the page action looks like an exclamation circle in the render; kit says `warning-2` (UNSURE).
