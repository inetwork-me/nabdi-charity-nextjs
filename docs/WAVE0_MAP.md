# Wave 0 map: Charity Portal DS in code (from Figma)

Read-only map. Source = Figma frames (AR first, EN twin). Frames win over component defaults for copy.
Files: A `mqkEvch7scUonu6o3p8nV1` (shell, auth, dashboard) · B `umwUYjxSMQg7m6QYwufJoZ` (cases, offers, payments) · C `ILMw6edxq16ccii1aKF5tt` (beneficiaries, payments & bills, team, reports).
Screenshots: `docs/figma/wave0/` (index at the end). All px at 1440 unless noted.

---

## 1. Tokens and type

`get_variable_defs` on A 8:54 and C 2024:602. Values are identical to the Provider Portal for primary, background, foreground, card, border, input, radius, shadows. New for this portal: `chart-1`/`chart-2` usage, `offer-soft` (gold) on offers, `info-*` notes.

| Token | Value |
|---|---|
| primary / primary-foreground | #5b3a8e / #ffffff |
| primary-soft | #eae2f8 |
| background / foreground | #f6f2fc / #2e1d52 |
| card / popover | #ffffff |
| muted / muted-foreground | #f5f3f8 / #6c677a |
| border / input | #e5e3ec / #d5d2de |
| destructive | #bb392e |
| destructive-soft / -foreground | #fef2f1 / #982b22 |
| success / success-soft / -foreground | #16a34a / #f0fdf4 / #15803d |
| warning-soft / -foreground | #fffbeb / #b45309 |
| info / info-soft / -foreground | #2563eb / #eff6ff / #1d4ed8 |
| offer-soft / -foreground (gold, offers only) | #fff9eb / #815c2a |
| chart-1 / chart-2 | #5b3a8e / #baa2e8 |
| sidebar / -foreground / -accent / -accent-foreground / -primary / -border | #fff / #2e1d52 / #f6f2fc / #5b3a8e / #5b3a8e / #e5e3ec |
| radius sm/md/lg/xl/full | 6 / 8 / 10 / 14 / 9999 |
| spacing | 4px base (multiples of 4, plus 2, 6, 10, 14) |
| Shadow/xs | 0 1 2 0 #2E1D520D |
| Shadow/sm | 0 1 3 0 #2E1D521A, 0 1 2 -1 #2E1D521A (stat cards) |
| Shadow/md | 0 4 6 -1 #2E1D521A, 0 2 4 -2 #2E1D521A (dropdown) |
| Shadow/lg | 0 10 15 -3 #2E1D521A, 0 4 6 -4 #2E1D521A (dialog) |
| Scrim | foreground @40% (#2e1d5266) |

`ring` was not returned by any frame (no focus state drawn); keep the Provider Portal value.

Type (AR = IBM Plex Sans Arabic, EN = Inter):

| Style | AR | EN |
|---|---|---|
| Heading 1 | 36/56 Bold | - |
| Heading 2 (stat value) | 30/48 SemiBold | - |
| Heading 3 (donut centre) | - | 24/32 SemiBold, -1.5% |
| Price lg | 24/36 Bold | - |
| Title (card title) | 18/30 SemiBold | - |
| Body lg | 18/32 | - |
| Body / Label | 16/28 Regular / Medium | - |
| Body sm / Label sm | 14/24 Regular / Medium | Label sm 14/20 Medium |
| Caption / Label xs | 12/20 Regular / Medium | Caption 12/16, Label xs 12/16 Medium |

Numbers, chip codes (DP-0047), avatar initials and chart values use Inter even on AR pages.

Brand copy (Sign in brand panel, A 16:4240 / EN 23:7897):
- App name: «بوابة الجمعيات الخيرية» / "Charity Portal"
- Tagline: «اربطوا جمعيتكم بمستشفيات ومراكز معتمدة، وخلّوا تكلفة علاج مستفيديكم واضحة من أول عرض.» / "Connect your charity with approved hospitals and centres, and see the cost of each treatment clearly from the first offer."
- Footer: «© 2026 نبضي · بوابة الجمعيات» / "© 2026 Nabdi · Charity Portal"

---

## 2. Shell components (file A)

### 2.1 Portal Sidebar (A 4:3570; RTL 4:1930, LTR 4:3067)
- 256 × full height. Fill sidebar. 1px sidebar-border on the inline end. p 12, column, gap 16.
- Header row (px 4, py 8, gap 8), start → end:
  1. Nabdi tile 44×32, primary, radius md, Nabdi logo on-dark 34×13.88.
  2. Charity logo tile 32×32, primary-soft, radius md, icon `lovely` 20. Static, not a button.
  3. Text column: «جمعية وصل الصحية» (Label sm, ellipsis) over «الرياض» (Caption, muted). EN "Wasl Health Charity" / "Riyadh".
  4. Collapse Icon Button 32, radius md, icon `sidebar-left` 16 → Rail.
- Group label: p 8, Label xs, muted-foreground. Items gap 2.
- Sidebar Item (shadcn SidebarMenuButton): h 40, px 12, gap 12, radius md, icon 20, label Body sm sidebar-foreground. Active: bg sidebar-accent, icon + text sidebar-primary, Label sm.
- Count badge: inline end; primary-soft bg, primary text, Label xs, px 8 py 2, radius md. On the active item: solid primary, white text.

| Group | Item | Icon | EN (frames) | Badge |
|---|---|---|---|---|
| «الحالات» Cases | «الرئيسية» | category | Home | |
| | «حالاتي» | clipboard-text | My cases | 3 |
| | «عروض بانتظار القرار» | ticket-discount | Pending offers | 2 |
| | «المستفيدون» | profile-2-user | Beneficiaries | |
| «المال» Money | «المدفوعات والفواتير» | wallet-money | Payments & bills | |
| | «التقارير» | graph | Reports | |
| «الجمعية» Charity | «الفريق والصلاحيات» | security-user | Team & roles (file C: "Team and roles") | |
| | «الإشعارات» | notification | Notifications | 4 |
| | «بيانات الجمعية» | setting-2 | Settings (file C: "Charity details") | |
| | «المساعدة» | message-question | Help | |

- Spacer, then user card: 1px sidebar-border, radius md, p 8, gap 10. Avatar 32 initials «نق»/"NQ" (primary-soft bg, primary text, Inter Medium 14), name «نورة القحطاني» (Label sm) over «مديرة الجمعية» (Caption). EN "Noura Al-Qahtani" / "Charity admin". `more` 16 at the end. Opens the user menu.

### 2.2 Portal Rail (A 4:3571; RTL 4:2433, LTR 4:3569)
- 64 wide, p 12, gap 16, centred.
- Header column (py 8, gap 8): Nabdi tile 40×32 (logo 32×13.06), charity tile 32 (`lovely` 20), Expand Icon Button 32 (`sidebar-left`).
- Rail Item 40×40, radius md, icon 20, same icons/active colours. Groups gap 2, divided by full-width 1px Separator. No group labels. No count badges or dots.
- Footer: Avatar 32 «نق» (py 8).
- Tooltip (A 8:3398, DS Tooltip, desktop only): bg foreground, text background, Caption, px 12 py 6, radius md; sits on the logical end side of the rail item.

### 2.3 Portal Header (A 4:3906; RTL 4:3829, LTR 4:3905)
- h 64, card bg, 1px border-bottom, px 24, gap 12. Start → end:
  1. Breadcrumb: gap 6, separator `arrow-left-2` 14 (mirrors). Links Body sm muted; current Label sm foreground.
  2. Flex spacer.
  3. Search Input Group 280 × 36: card bg, 1px input, Shadow/xs, radius md, px 12, gap 8; `search-normal-1` 16; placeholder «دوّر على حالة أو مستفيد» / "Search cases or people"; Kbd «⌘K» (muted bg, border, radius sm, px 4, Inter 12).
  4. Language Switch: card bg, 1px input, px 12 py 8, gap 6, `global` 16. Shows «English» on AR, «العربية» on EN.
  5. Notifications Icon Button 36, `notification` 16, 8px destructive dot at top 6 / inline 24.
  6. Avatar 32 «نق». Opens the user menu.
- At 768: no search field (breadcrumb, language, bell, avatar).
- Component default copy is stale medical DS («دوّر على طبيب، خدمة أو عيادة», crumbs «المواعيد…», "SQ"). Use frame copy above.

---

## 3. Shell states (A page 0:1)

| State | AR | EN | Size |
|---|---|---|---|
| Expanded | 8:54 | 11:2014 | 1440 × 1240 |
| Collapsed (Rail) | 8:2202 | 11:2865 | 1440 |
| Rail tooltip | 8:2610 | 11:3469 | 1440 |
| Tablet | 8:2870 | 11:3934 | 768 × 980 |
| Tablet overlay | 8:3131 | 11:4375 | 768 |
| User menu open | 8:3623 | 11:5261 | 1440 |

- Main column 1184 (1440 − 256). Content padding 32 (24 at 768). Page bg background.
- Compact page top: no title block. Tabs row h 37: Tabs (DS Tabs, muted pill, active = card) at the start; page actions at the end. Gap 24 to content.
- Sample tabs: «نشطة · في التنفيذ · مكتملة · مسودات وملغاة» / "Active · In progress · Completed · Drafts & cancelled". Primary CTA «انشر حالة» + `add` (106 × 36). EN expanded/user-menu frames do not show a "Publish a case" CTA (verify).
- 768: Rail 64 always; primary CTA becomes a Round Icon Button 36 (primary, `add`); extra page actions collapse into a 36 outline `more` Icon Button.
- Tablet overlay: Scrim over the full frame (clickable), full 256 Sidebar on the start side above it.
- User menu (A 8:3925, DS Dropdown Menu): 224 wide, popover bg, 1px border, Shadow/md, radius md, p 4, anchored below the avatar at the end.
  - Label row px 8 py 6 Label sm: AR «نورة القحطاني · مديرة الجمعية», EN "Noura Al-Qahtani" (name only).
  - Items h 32, px 8 py 6, gap 8, radius sm, icon 16, Body sm.

| Icon | AR | EN |
|---|---|---|
| user | «ملفي الشخصي» | My profile |
| setting-2 | «بيانات الجمعية» | Settings |
| message-question | «المساعدة» | Help |
| translate | «English» | «العربية» |
| (Separator, 1px in py 4) | | |
| logout (destructive text) | «سجّلي خروجك» | Log out |

---

## 4. Compositions

Shared card: card bg, 1px border, radius xl 14, px 24 py 20, gap 12–16, no shadow. Card title = Title 18/30. Icon tile = 40, radius lg, primary-soft (tone-soft for status), icon 20. Info row = py 10, space-between, label Body sm muted, value Label sm foreground, Separators between.

### 4.1 Step indicator, 3 steps (custom; DS Booking Stepper is fixed at 5)
Register A 16:5086 / EN 23:8334; done A 17:4972 / EN 23:9038; Publish B 2009:5458 / EN 2013:14986.
- Row h 28, gap 12. Step = marker 28 circle + label (Label sm), gap 8. Connector flex-1, h 2: border when pending, primary once passed.

| State | Marker | Label |
|---|---|---|
| Current | primary fill, white Inter Medium 14 number | foreground |
| Pending | card fill, 1px border, muted number | muted-foreground |
| Done | primary fill + `tick-circle` 16 white | muted-foreground |

- Register: «بيانات الجمعية · المستندات · المراجعة والإرسال» / "Charity details · Documents · Review".
- Publish: «تفاصيل الحالة · التقرير الطبي · الدفع والمراجعة» / "Case details · Medical report · Payment & review"; wrapped in a Steps card (radius xl, px 24 py 16, h 62, full width).

### 4.2 Step indicator, 5 steps (payment / execution) (B 2021:64 node 2021:644 / EN 2023:3683; 768 B 2021:831)
- Same anatomy as 4.1, inside the stage card. Labels «اخترتوا العرض · تأكد الموعد · العربون · العلاج · الفاتورة النهائية» / "Offer chosen · Date confirmed · Deposit · Treatment · Final invoice".
- Connectors here are short dashes (fixed ~16), not flex lines. At 768 all five labels still show (smaller gaps).

### 4.3 Stage card (B 2021:64 / EN 2023:3683)
- Card gap 16. Top row gap 12: icon tile 40 (warning-soft `wallet-money`; `receipt-2` invoice; `warning-2` dispute), text (Title + Body sm muted), status chip at the end.
- Status chip: warning-soft, radius full, px 10 py 4, Label xs, icon 14 (`timer-1`; `shield-tick` on dispute).
- AR: title «تأكد الموعد · حرّروا العربون», text «أكد مستشفى عيون الرؤية العملية 12 رجب 1448 الساعة 8:00 ص. حرّروا العربون عشان يثبت الحجز، والباقي يبقى محجوز في نبضي.», chip «حرّروه قبل 9 رجب».
- EN: "Date confirmed · release the deposit" / "Al-Ruya confirmed the surgery for 12 Rajab 1448 at 8:00 AM. Release the deposit to secure the booking; the rest stays held in Nabdi." / chip "Release by 9 Rajab".
- Dispute variant (B 2021:3270): «اعتراض على الفاتورة · تحت مراجعة نبضي», «فتحتوا اعتراض على دعامة الظهر 950 ر.س. حررنا المبلغ غير المعترض عليه، ونرد عليكم خلال 3 أيام عمل.», chip «DP-0047». EN "Invoice dispute · under Nabdi review".
- Page actions (EN frame): Outline "Message provider" + Primary "Release deposit" (AR copy: read from stage-card-ar.png).

### 4.4 Dropzone + document rows
Dropzone (B 2009:6452 in Publish 2, 2009:6185 / EN 2013:15674):
- bg muted @40% (#f5f3f866), 1px dashed border, radius lg, px 16 py 24, gap 8, centred.
- `document-upload` 24; «اسحبوا الملفات هنا أو اختاروها من جهازكم» (Body sm) / "Drag files here or choose them from your device"; Outline sm «اختاروا ملف» / "Choose a file"; hint «ملف PDF أو صورة · لين 10 ميجا للملف» / "PDF or image · up to 10 MB each" (Caption muted).
- Card title «التقرير الطبي»; desc «ارفعوا التقرير والأشعة. نفحصها ونخفي أي اسم أو رقم هوية قبل ما يشوفها المزود.»
- Result Alert (success): success-soft bg, 1px success border, radius xl, px 16 py 12, `tick-circle` 16, «فحصنا الملفين: ما فيها اسم أو رقم هوية أو رقم ملف طبي.» / "We checked both files: no name, ID number or medical record number."

Doc row: h 74, py 12, gap 12. Icon tile 40 (primary-soft; warning-soft when missing), icon 20 (`document-text`, `gallery` image, `profile-circle` ID). Name Label 16/28, meta Caption muted. Then Soft Badge, then optional sm 32 button. Separators between rows.

| State | Badge | AR | EN | Action |
|---|---|---|---|---|
| Uploaded | Success soft | «مرفوع» | Uploaded | Outline sm «بدّل» / Replace (`refresh`) |
| Missing | Warning soft | «ناقص» | Missing | Primary sm «ارفع» / Upload (`document-upload`) |
| Shared anonymised | Success soft | «انخفت البيانات» | Anonymised | Outline sm «شوف» / View (`eye`) |
| Internal | Secondary (muted bg, border, muted text) | «داخلي» | Internal | none |

- Register docs card (A 17:5267): title «المستندات المطلوبة» / "Required documents"; count chip «3 من 4» / "3 of 4" (warning-soft, radius full, px 10 py 4); custom bar h 6 (muted track, primary fill, radius full, 75%).
- Case documents (B 2009:8799 / EN 2013:19521): Outline sm «أضف مستند» / "Add document"; desc «المستندات الداخلية ما تنرسل للمزود أبد، حتى بعد الاختيار.»

### 4.5 Countdown banner + sealed-offer card
Countdown banner (B 2009:8608 / EN 2013:18771):
- Card gap 12. Top row gap 12: icon tile 40 primary-soft `lock`; text Title «العروض مغلقة لين 10 رجب 1448» / "Offers are sealed until 10 Rajab 1448" + Body sm «وصلتكم 4 عروض من مزودين معتمدين. تنفتح كلها مع بعض بعد 4 أيام، وما أحد يقدر يشوفها قبل.»; chip warning-soft `timer-1` «باقي 4 أيام» / "4 days left".
- DS Progress: h 8, primary-soft track, primary indicator, fills from start, value 60.
- Labels row Caption muted, space-between: «انتشرت 1 رجب 1448» / «تنفتح 10 رجب 1448» ("Published 1 Rajab 1448" / "Opens 10 Rajab 1448").
- Offers-tab variant (B 2017:22443 / EN 2019:30783): no progress, gap 8; «4 عروض مغلقة لين 10 رجب 1448» / "4 offers sealed until 10 Rajab 1448".

Sealed-offer card (B 2017:22455): 268 wide, 4 per row, gap 16, card gap 12.
- Head: tile 40 primary-soft `lock`, «مغلق» / "Sealed" (Label 16), Offer-soft badge «العرض 1» / "Offer 1". Arrival Caption «وصل 3 رجب · 11:05 ص» / "Arrived 3 Rajab · 11:05 AM".
- 3 DS Skeleton pairs: muted, h 12, radius md, full + 180 wide, gap 8.
- Note «المزود والسعر مخفيين لين الموعد» / "Provider and price hidden until the deadline".
- Explainer card «ليش العروض مغلقة؟» / "Why are offers sealed?".

### 4.6 Offer card (B 2015:2493 in 2015:2106 / EN 2019:7911)
- 362.67 wide, 3 per row, gap 16, equal height; card gap 12.
- Head: tile `hospital`, name Label 16, rating «4.8 · 212 تقييم» (`star-1` 14, amber), Offer-soft badge «العرض 1».
- Total «8,900 ر.س» (Price lg 24/36 Bold) / "SAR 8,900"; caption «الإجمالي شامل الضريبة» / "Total incl. VAT".
- Info rows: أقرب موعد / العدسة / المتابعة / سقف الإضافات («5% · لين 445 ر.س») / صلاحية العرض. EN Earliest date / Lens / Follow-up / Extras cap / Valid.
- Provider note Body sm muted, spacer, actions row gap 8, 2 equal buttons h 36: Outline «التفاصيل» / "Details", Primary (purple) «اختر العرض» / "Choose offer".
- Page actions: Outline sm «ما ناسبنا أي عرض» (`close-circle`) · Outline «أرسل للجنة» · Primary «قارن العروض» / "None suit us" · "Send to committee" · "Compare offers".

### 4.7 Compare table (B 2016:2935 in 2016:2413 / EN 2019:8731)
- Custom frames, not DS Table. Card 1px border, radius xl.
- Head row h 112, muted band: per column Offer badge + provider name + rating.
- Rows px 20 py 12, gap 16. Label column 220 at the inline start (Label sm muted), 3 value columns 270 flex.
- Total row values Title 18/30. Neutral tag under value = Secondary badge: «الأقل» Lowest (total), «الأقرب» Soonest (date), «الأعلى» Highest (rating).
- Rows: Total · Earliest date · Rating · Surgeon fee · Operation and theatre · Lens · Pre-op tests · Follow-up · Lens type · Follow-up visits · Stay · Extras cap · Valid.
- Last row: Outline sm full width «اختر هالعرض» / "Choose this offer" per column.

### 4.8 Nabdi summary (B 2015:2457)
- Card gap 12. Head: tile `note-text`, Title «ملخص نبضي», Secondary badge «بدون توصية» / "No recommendation".
- Points gap 10: icon 16 + Body sm (icons wallet-money, calendar, eye, calendar-tick, tick-circle). E.g. «الأقل سعر مستشفى النهار بـ 7,950 ر.س، والأعلى مركز بصيرة بـ 9,350 ر.س. الفرق 1,400 ر.س.» / "Lowest price: Al-Nahar at SAR 7,950. Highest: Baseera at SAR 9,350. SAR 1,400 apart."
- Foot Caption muted «نبضي ما ترشّح عرض. نلخّص الفروقات بس، والقرار لكم.» / "Nabdi doesn't recommend an offer. We only sum up the differences; the decision is yours."

### 4.9 Committee vote card (B 2016:4359 / EN 2019:12049; closed 2016:4798 / EN 2019:12738)
- Status banner = countdown-banner anatomy without progress. Open: chip warning-soft «صوّت 3 من 4» / "3 of 4 voted"; title «اللجنة تصوّت لين 8 رجب 1448»; text «القرار بالأغلبية: 3 من 4 أصوات. صوّت 3، وباقي صوتك.»; tile `profile-2-user`. Primary «صوّت» / "Cast your vote".
- Closed: success tile + tick; «اعتمدت اللجنة عرض مركز وتين للقلب» / "The committee approved Wateen Heart Centre's offer"; chip success-soft «اكتمل التصويت» / "Voting closed"; Primary «اختر عرض وتين» / "Choose Wateen's offer".
- Votes card (B 2016:4787), 360 wide: Title «أصوات اللجنة» / "Committee votes"; desc «أرسلتها نورة القحطاني 6 رجب 1448». Member row py 10, gap 6: Avatar 40 + name Label 16 + role Caption + vote badge (Primary soft «وتين»; not voted = Secondary «ما صوّتت للحين» / "Not voted yet") + comment Caption muted.
- Reduced offer cards carry a primary-soft vote count badge «2 أصوات» / "1 vote".

### 4.10 Pay row + extras cap (B)
Payments card (B 2021:711): desc «المبلغ كله محجوز عندنا من يوم اخترتوا العرض.» / "The full amount has been held with us since you chose the offer."
- Pay row py 10, gap 12: text (Label sm + Caption sub) at start, Soft badge, amount at end (Label 16/28 Medium).
- «العربون 30%» / «يروح للمزود أول ما تحررونه» / Warning «ينتظر التحرير» / 2,670 ر.س. EN "Deposit 30%" / "Goes to the provider once you release it" / "Waiting for release" / "SAR 2,670".
- «الباقي 70%» / «يتحرر بعد ما تعتمدون الفاتورة النهائية» / Secondary «محجوز في نبضي» / 6,230. EN "The rest 70%" / "Held in Nabdi".
- Total row pt 12, Title «الإجمالي» 8,900 ر.س.
- Other badges: Success "Released"; Warning "On hold" («معلّق»); «مستحق عليكم» / "Due from you". (AR for Released: read from dispute-ar.png.)

Final invoice (B 2021:2756; frame 2021:2347 / EN 2023:6840): head Secondary badge «INV-RW-48217», title «الفاتورة النهائية».
- 62,400 «العرض المتفق عليه» / «جراحة التثبيت والتنويم 3 ليالي» (no badge)
- 1,800 Secondary «إضافة» «ليلة تنويم إضافية» / «وافقت عليها نورة 29 جمادى الآخرة»
- 950 Destructive soft «ما انطلبت موافقتكم» «دعامة ظهر طبية» / «أضافها المستشفى بدون طلب موافقة»
- Total «الإجمالي شامل الضريبة» 65,150 ر.س.

Extras cap: pt 8, gap 8. Row «سقف الإضافات 5%» (muted) / «2,750 من 3,120 ر.س» (Label sm). Custom bar h 6, muted track, primary fill, ratio 0.881. Note «الإضافات 4.4% من قيمة العرض، داخل السقف المتفق عليه.»

### 4.11 Timeline (case stages / execution / dispute steps) (B 2009:8754, 2021:2820)
- Step row gap 12. Rail 24 wide: dot 24 circle + 2px line (flex), gap 4. Text pt 2, pb 16; title Label sm, desc Caption muted.

| State | Dot | Line | Text |
|---|---|---|---|
| Done | primary fill + `tick-circle` 14 white | primary | normal |
| Current | primary-soft fill + 1px primary + `clock` 14 | border | normal |
| Future | card fill + 1px border | border | muted |

- Case stages: «انتشرت الحالة / تجمع العروض / تنفتح العروض / تختارون مزود / الدفع والتنفيذ».
- Case progress (EN 2023:3683): "You chose Al-Ruya's offer · We shared the beneficiary's details with the provider · The provider confirmed the date · Release the deposit (current) · Surgery · Final invoice and the rest".
- Dispute steps (side card): "You opened the dispute · The hospital replied · Nabdi review (current) · Decision".

### 4.12 Conversation thread (B 2021:3366 in dispute 2021:2940 / EN 2023:7675)
- Card gap 8; title «المحادثة» / "Conversation" (Title).
- Message: py 12, gap 8; Separators between messages.
  - Top row gap 8: person (Avatar 40 initials, primary-soft + gap 12 + name Label 16 over org Caption muted) at start, time Caption muted at end.
  - Bubble: full width, px 12 py 10, radius lg, Body sm foreground. bg muted for charity and provider; primary-soft for Nabdi staff.
- Messages: «نورة القحطاني» / «جمعية وصل الصحية» / «7 رجب · 10:12 ص» / «الدعامة ما انطلبت موافقتنا عليها قبل، وما كانت في العرض.»; «د. منصور الحربي» / «مستشفى رواء التخصصي» / «طلبها الجراح بعد العملية عشان ثبات الفقرات، ومرفق التقرير الطبي.»; «سلمان العمري» / «نبضي · حل النزاعات» / «استلمنا رد المستشفى. نراجع التقرير ونرجع لكم بقرار خلال 3 أيام عمل.»
- No composer inside the card; page actions (EN) Primary "Add a reply" + Outline "Download invoice".

### 4.13 Held-amount card (C 2012:1591 in Held tab 2012:1185 / EN 2013:4907)
- Card px 24 py 20, gap 12. Main column 736, three cards gap 16.
- Top row gap 12: icon tile 40 primary-soft `lock`; text title Label 16 «CH-0309 · تثبيت فقرات قطنية» + meta Caption «مستشفى رواء التخصصي · فاطمة الزهراني»; Soft badge at end (Warning «بانتظار اعتمادكم» / "Awaiting your approval"; Info "Booked"; Warning "Deposit due"; AR for the last two in held-ar.png).
- Released bar: custom h 6, muted track, primary fill from start, radius full, ratio paid/total (0 shows a 6px dot). Caption gap 6 «انصرف 18,720 من 62,400 ر.س» / "Paid out 18,720 of SAR 62,400".
- Info rows (py 10, Body sm 14/24): «المبلغ الكامل» / Full amount; «انصرف للمزود» / Paid to provider; «باقي محجوز» / Still held (value Label 16/28 primary); «الخطوة الجاية» / Next step.
- Actions: Outline sm 32 «افتح الحالة» / "Open case" with `arrow-left` (mirrors).
- Side card "How the hold works": 4 items, icon 18 (wallet-money, money, receipt-2, refresh), title Label sm, desc Caption; Separators. Info note (DS Alert, info tone) "Nabdi never pays out a riyal from the hold without your approval."

Stat card (DS Stat Card, C 2012:1492): 268 × 162, 4 per row gap 16, card + Shadow/sm, p 20, gap 8. Top: label Body sm muted + icon tile 36 primary-soft radius md icon 18. Value Heading 2 30/48. Caption muted. Held tab: «باقي محجوز في نبضي» 65,810 ر.س «من أصل 90,200 لـ 3 حالات»; Paid to providers; Needs your action 3; Spent in 1448.

### 4.14 Permission matrix (C 2016:1613 in Roles 2016:1260 / EN 2019:6586)
- Custom frame, not DS Table. Card 1px border, radius xl, px 24 py 8.
- Head row py 12: label column flex («الصلاحية» / "Permission", Label sm muted) at start; 5 role columns 112 wide, centred, Label sm foreground.
- Columns: «مدير الجمعية» Charity admin · «مسؤول الحالات» Case manager · «المسؤول المالي» Finance officer · «عضو اللجنة» Committee member · «مطّلع» Viewer.
- Group title row: pt 16 pb 4, Label 16/28 primary (Cases, Beneficiaries, Money, Charity), Separator below.
- Perm row py 12 (h 48): label Body sm foreground; cell = `tick-circle` 20 (success green) or `minus` 20 (muted) or note Caption muted («إذا عضو» / "If a member"; "Non-money"). Separators between rows.

| Permission | Admin | Case mgr | Finance | Committee | Viewer |
|---|---|---|---|---|---|
| Publish and edit a case | ✓ | ✓ | - | - | - |
| View and compare offers | ✓ | ✓ | ✓ | ✓ | ✓ |
| Send offers to the committee | ✓ | ✓ | - | - | - |
| Vote on offers | If a member | If a member | If a member | ✓ | - |
| Choose the provider | ✓ | ✓ | - | - | - |
| Add and edit beneficiaries | ✓ | ✓ | - | - | - |
| See the social assessment | ✓ | ✓ | - | - | - |
| Release deposits and payments | ✓ | - | ✓ | - | - |
| Approve invoices and extras | ✓ | - | ✓ | - | - |
| Open a dispute | ✓ | Non-money | ✓ | - | - |
| See payments and statements | ✓ | - | ✓ | - | ✓ |
| Invite users and change roles | ✓ | - | - | - | - |
| Edit charity details and bank account | ✓ | - | - | - | - |
| View and export reports | ✓ | - | ✓ | - | ✓ |

- Role cards above (5 per row, 211 wide, gap 16, p 16): tile 40 (crown-1, clipboard-text, wallet-money, security-user, eye), name Label 16, desc Caption muted, count Label sm primary ("1 user", "3 users"...). Info note "Committee member is an add-on role on top of any other role."
- Page primary "Invite a user" (user icon).

### 4.15 Charts (C Reports 2024:602 / EN 2027:1983)
All custom frames on chart-1 / chart-2. Period line Caption with `calendar-2` 16: "1 Muharram to 6 Rajab 1448 · 16 June to 15 December 2026". Tabs "1448 so far · 1447 · Custom period".

Vertical bars "Spending by month" (C 2024:1051, card 736 × 396):
- Desc "In thousands of SAR". Plot h 190, 4 grid lines 1px border at 0/57/113/170. Columns equal flex (~88), gap ~12.
- Bar 32 wide, radius 4 top only, chart-1. Current month (Rajab, partial) uses chart-2 and its value text is muted; others foreground.
- Value above bar Inter 12/16, gap 4. Axis labels Caption below (8 gap): Muh Saf Rab I Rab II Jum I Jum II Raj (AR Hijri month names). Values 48.2, 61.9, 55.3, 72.4, 64.1, 68.4, 42.4.
- Foot Caption "Rajab so far · highest month Rabi II, SAR 72,400".

Horizontal bars "Cases by specialty" (AR label example «القلب») (C 2024:1115):
- Row h 24, gap 12, rows gap 14: label Body sm 120 wide (start), track flex h 6 muted radius full with chart-1 fill from start, value Inter Medium 14 w 32 centred (end).
- Orthopaedics 6, Cardiology 4, Ophthalmology 4, Dentistry 3, Physiotherapy 3, Other specialties 3. Ratio = value / max.
- Foot "Orthopaedics was your most requested specialty."

Donut «كيف اخترتوا المزود» / "How you chose the provider" (C 2024:1092, card 360):
- 150 donut (ring ~24), chart-1 slice = Chosen directly 14, chart-2 = Through the committee 9. Centre «23» Inter SemiBold 24/32 over «حالة مكتملة» / "cases" Caption muted.
- Legend rows py 10, gap 8: dot 10 radius full, label Body sm flex, value Label sm («14 حالة»). Separator between.
- Foot «اللجنة تراجع الحالات فوق 50,000 ر.س.» / "The committee reviews cases above SAR 50,000."

Also on Reports: 4 Stat cards (Completed cases 23, Amount spent SAR 412,650, You saved SAR 96,400, Average time to choose 6 days); Top providers list (row 78: tile 40 `hospital`, Label 16 + Body sm "5 cases · SAR 168,400"); Ready-made reports list (row 82: tile 40, title Label 16 + desc, Outline sm «PDF» and «Excel» with download icons); Info note "Reports show beneficiary file numbers only, never their names."

### 4.16 Send-to-beneficiary block (C 2009:7724 / EN 2011:16847)
- DS Dialog: 512 wide (frame 536 with shadow), card bg, 1px border, radius xl, Shadow/lg, p 24, gap 20.
- Header gap 16: Title «أرسل لمحمد العنزي» / "Send to Mohammed Al-Anazi" over Body sm muted «نرسلها من نبضي باسم جمعيتكم.» / "We send it from Nabdi in your charity's name."; Close Icon Button 32 (`x` 16) at the end.
- Body gap 16:
  - Field: label Label sm «وش ترسل؟» / "What to send" + DS Select h 36 full width «الموعد وكود الحضور» / "Appointment and attendance code".
  - Message preview: muted bg, radius lg, px 16 py 12, gap 6; Caption muted «معاينة الرسالة» / "Message preview"; Body sm text «هلا محمد، موعد زراعة الأسنان يوم الأحد 13 رجب الساعة 10:30 الصبح في مركز ابتسامة نجد بحي النرجس. كود الحضور 4827، ورّه للاستقبال مع هويتك. جمعية وصل الصحية.»
  - «القنوات» / "Channels" (Label sm), then 5 DS Choice Rows (h 50, gap 12, checkbox 16 radius sm leads; label Label sm + desc Body sm muted, gap 2). Unavailable = opacity 50%, unchecked.

| Channel | AR | Desc | State |
|---|---|---|---|
| SMS | «رسالة SMS» | «05•• ••• 237» | checked |
| WhatsApp | «واتساب» | «القناة اللي يفضّلها» / "His preferred channel" | checked |
| Email | «إيميل» | «ما عنده إيميل مسجّل» / "No email on file" | disabled 50% |
| Printed copy | «نسخة مطبوعة» | «نطلع لكم PDF تسلّمونه له» / "We make a PDF for you to hand him" | unchecked |
| Nabdi app | «تطبيق نبضي» | «ما عنده حساب في التطبيق» / "He has no app account" | disabled 50% |

- Footer gap 8, at the end: Outline «إلغاء» / "Cancel", Primary «أرسل» / "Send" (primary at the far end; rightmost in AR).

---

## 5. DS gaps and surprises

Gaps (portal-local compositions, no DS component):
- 3-step and 5-step indicators (DS Booking Stepper is 5 steps only, not reusable as-is).
- Compare table and permission matrix are custom frames, not DS Table.
- Vertical timeline, dropzone, conversation thread, held-amount card, all three charts.
- Custom 6px bar (muted track) used for register docs, extras cap, held released bar, hbar chart; DS Progress (8px, primary-soft track) only on the countdown banner. Two progress styles coexist.

Surprises / inconsistencies:
- Rail has no count dots or badges in Figma (brief says dot badges).
- EN Sidebar component item 1 says "Dashboard"; EN frames say "Home".
- EN sidebar labels differ between files: file A "Team & roles" / "Settings"; file C "Team and roles" / "Charity details".
- User menu label: AR has name + role; EN has name only.
- Header component holds medical-DS default copy and a ⌘K Kbd; frames override copy.
- No header search at 768.
- Charity name wraps to 2 lines in the sidebar render though set to ellipsis.
- EN shell frames show no "Publish a case" CTA (AR does).
- Sealed-offer skeleton lines are static; pulse not specified.
- 5-step indicator uses short fixed dashes; 3-step uses flex lines.
- Nabdi staff bubble uses primary-soft; others muted.
- Matrix tick colour is success green, minus is muted.
- `ring` token not present in any mapped frame.

---

## 6. Screenshot index (`docs/figma/wave0/`, all downloads OK)

| Name | Node |
|---|---|
| sidebar-ar / sidebar-en | A 4:1930 / 4:3067 |
| rail-ar / rail-en | A 4:2433 / 4:3569 |
| header-ar / header-en | A 4:3829 / 4:3905 |
| shell-expanded-ar/en | A 8:54 / 11:2014 |
| shell-collapsed-ar/en | A 8:2202 / 11:2865 |
| shell-tooltip-ar/en | A 8:2610 / 11:3469 |
| shell-tablet-ar/en | A 8:2870 / 11:3934 |
| shell-tablet-overlay-ar/en | A 8:3131 / 11:4375 |
| shell-user-menu-ar/en | A 8:3623 / 11:5261 |
| signin-ar/en | A 16:4240 / 23:7897 |
| steps3-register-ar/en | A 16:5086 / 23:8334 |
| docs-register-ar/en | A 17:4972 / 23:9038 |
| steps3-publish1-ar/en | B 2009:5458 / 2013:14986 |
| dropzone-publish2-ar/en | B 2009:6185 / 2013:15674 |
| docrows-case-docs-ar/en | B 2009:8799 / 2013:19521 |
| countdown-summary-ar/en | B 2009:8287 / 2013:18771 |
| sealed-offers-ar/en | B 2017:22443 / 2019:30783 |
| offer-cards-ar/en | B 2015:2106 / 2019:7911 |
| compare-ar/en | B 2016:2413 / 2019:8731 |
| committee-vote-ar/en | B 2016:4359 / 2019:12049 |
| committee-closed-ar/en | B 2016:4798 / 2019:12738 |
| offer-detail-ar/en | B (offer detail) |
| stage-card-ar/en | B 2021:64 / 2023:3683 |
| stage-768-ar | B 2021:831 (EN 768 not captured) |
| invoice-ar/en | B 2021:2347 / 2023:6840 |
| dispute-ar/en | B 2021:2940 / 2023:7675 |
| held-ar/en | C 2012:1185 / 2013:4907 |
| roles-ar/en | C 2016:1260 / 2019:6586 |
| reports-ar/en | C 2024:602 / 2027:1983 |
| send-ar/en | C 2009:7724 / 2011:16847 |

Note: where only EN copy is quoted, take AR copy from the matching -ar.png or the frame.
Not captured: booked state B 2021:1437 / 2023:5505, beneficiary documents C 2007:3029, EN 768 stage card.
