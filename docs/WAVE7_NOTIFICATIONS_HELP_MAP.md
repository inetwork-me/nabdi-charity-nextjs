# WAVE 7 · Notifications & Help map (Figma file C `ILMw6edxq16ccii1aKF5tt`, page «Team & settings» 2004:5)

Read-only map for coding `/notifications?tab=all|action|unread` and `/help`: 2 pages, 1 state, 2 dialogs and 2 toasts, AR + EN, plus the header bell. Made 2026-12-17. Nothing was changed in Figma or in code. Team and Settings are in another map.
AR copy = live Figma text (read-only plugin dump of every frame's visible TEXT nodes and instance texts). EN copy = the live EN frames. Where the seed / docs and the frame differ, the **frame** wins and the difference is listed in §7 / §11.

## 0. Sources looked at

- Figma C: read-only `use_figma` dumps of section «Notifications & help» 2016:5870 (5 AR + 5 EN frames + 10 captions): full structure + component variants of AR 1440 / 768 / Empty / Help 1440 / Help 768; flat text of every EN frame; unread-dot opacity per row, icon-tile token fills, title font, card radius/padding; sidebar active item + counts on each frame; header bell dot visibility. Overlays section 2016:8175: Article 2016:9332 / EN 2019:16925, Contact support 2016:9430 / EN 2019:16959, all 10 AR toasts (to pick ours) + EN read / sent / read 768. Captions 2016:6310 / 6702 / 7031 / 7440 / 7799 / 9366 / 9522 / 9739. `get_interaction_context` of 2016:5870 (**86 links**) + reactions of the 2 dialogs and 3 toasts each language (**18**).
- Figma A `mqkEvch7scUonu6o3p8nV1` page Shell 0:1: every «Notifications» / «Bell» node in the 12 shell frames (8:54 … 11:5261) — **no bell dropdown / popover drawn, no reaction on the bell anywhere** (A or C).
- Disk: `CODE_CHAT_CHARITY_PORTAL_V1_BUILD.md` §5c, §5d, §6a, §6e, §6h, §6i, §7, §8 (Wave 7 done-when); `docs/DESIGN_LOG.md` (sidebar spec line 18, pages table line 32, flows 24–25, Wave 7 AR/EN entries lines 200–213, «Wave 7 choices» line 269, shell choices line 240); `docs/WAVE1_SEED_MAP.md` §1e, §1f, §9, §12, Conflicts 3, 11, 18; `docs/WAVE6_PAYMENTS_BILLS_MAP.md` (format).
- Code: `src/data/seed/{notifications,users,providers,offers,h,index}.js`, `src/lib/domain/{counts,payment-actions,offer-actions,roles,records}.js`, `src/lib/{format,focus-param}.js`, `src/hooks/use-focus-param.js`, `src/components/portal/pages/{routes.js,module-page.jsx,states.jsx,route-top.jsx}`, `src/components/portal/{nav-config.js,portal-header.jsx,user-menu.jsx,page-top.jsx}`, `src/components/portal/app-shell/app-shell.jsx`, `src/components/portal/boot/shell-root.jsx`, `src/components/nabdi/dashboard-header.jsx`, `src/app/[locale]/(app)/{notifications,help}/page.jsx` (both `<ModulePage />` placeholders), `messages/{ar,en}/{notifications,help}.json`. Reference only: Provider Portal `src/components/portal/{notifications/notifications-view.jsx, help/help-view.jsx, help/article-sheet.jsx, help/support-*.jsx}` (a port base, different design).

## 1. Frame ids (confirmed on page 2004:5)

| Screen | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Notifications › All | 2016:5871 (h 1240) | 2016:6311 (h 1462) | 2019:13481 | 2019:14172 (h 1374) |
| Notifications › Unread, Empty «all caught up» | 2016:6703 | — | 2019:14744 | — |
| Help | 2016:7032 (h 1240) | 2016:7441 (h 1570) | 2019:15305 | 2019:15972 (h 1482) |

Overlays (section 2016:8175): Help article (Dialog **720** w) 2016:9332 / EN 2019:16925 · Contact support (Dialog 512) 2016:9430 / EN 2019:16959.
Toasts (360 w) for this wave: **read** 2016:9716 / EN 2019:17144 · **read · 768** 2017:5104 / EN 2019:17176 · **sent** 2016:9738 / EN 2019:17160. (The other 7 toasts — invited, role, paused, rule, saved, doc, bank — belong to Team / Settings.)
**10 page frames + 4 overlay frames + 6 toasts.** All ids match brief §5c and the design log.

## 2. Shared layout + page actions

- **Shell:** sidebar group «الجمعية» item «الإشعارات» / "Notifications" **Active** on the 3 Notifications frames, «المساعدة» / "Help" Active on Help. Counts drawn: My cases 3 · Pending offers 2 · Notifications 4 on All and Help; **Empty drops the Notifications count** (0 unread) and keeps 3 · 2. 768 = Rail (no counts drawn).
- **Header bell:** Ghost square Icon Button `notification` + «Unread dot»; the dot is **visible on every frame, Empty included** (§11). Not wired in Figma; no dropdown exists in A or C → code keeps the bell as a **link to `/notifications`** (`dashboard-header.jsx`: `data-tour="notifications-bell"`, aria «الإشعارات · فيه إشعارات جديدة») with the dot from `hasUnread`. ✓ already built.
- **Breadcrumb:** «الرئيسية › الإشعارات» / "Home › Notifications"; «الرئيسية › المساعدة» / "Home › Help".
- **Page actions:**

| View | 1440 | 768 | Prototype |
|---|---|---|---|
| Notifications All | Tabs (Segmented) at the start «الكل · تحتاج إجراء · غير مقروءة» / "All · Needs action · Unread" (All active); Primary `tick-square` «علّم الكل كمقروء» / "Mark all as read" at the end | round Primary icon-only `tick-square` | → read toast → (1440) Empty after 2 s; (768) toast closes |
| Notifications Empty | tabs only (**Unread active**), **no action** | — | Tab «الكل» → All |
| Help | **no tabs**, actions-only row: Primary `headphone` «تواصلوا معنا» / "Contact us" | round Primary icon-only `headphone` | → Contact support dialog |

  `routes.js` ✓: `/notifications` NOTE_TABS + primary `actions.markAllRead` icon `tick-square`; `/help` primary `actions.contact` icon `headphone`; MODULES `notifications.empty = { icon: 'notification', noAction: true }`. Code must also **hide «علّم الكل كمقروء» when nothing is unread** (Empty drops it).
- **Tabs:** no count badges drawn (matches the `routes.js` note; `counts.tabCounts` exists but must not render a badge).
- **Body 1440:** content padding 32, gap 24; Body row = Main 736 (start) + Side 360 (end), gap 24. Cards: radius 14, padding 20, fill `card`, stroke `border`. 768 = one column 656: Notifications → the 3 day cards, then the preferences card, then «عدّل التفضيلات»; Help → search, topics 2 × 3, Most read, Support card, status Alert.

## 3. Screens

Conventions: AR read right→left; code uses logical order. Latin digits; case ids / amounts / phone LTR (`<bdi>`). Rows with an id inside Arabic: the titles start with Arabic, so no RLM needed; the phone is drawn with an LTR embed «‪9200 33418‬» (U+202A…U+202C).

### 3.1 Notifications › All (2016:5871 / 768 2016:6311 · EN 2019:13481 / 2019:14172)

**Day cards** (Card head = lone title on the start side, list of rows with Separators between rows): «اليوم» / "Today" · «أمس» / "Yesterday" · «هالأسبوع» / "This week".

**Row anatomy** (logical start → end): Icon tile 40 (radius 10, soft fill by tone, icon 20) · Text (title Medium `foreground` / body / time) · action Button **Outline sm** (only on rows with an action) · Unread dot 8 (`primary`; **read rows keep the 8 px slot at opacity 0**). Row padding 14 top/bottom, gap 12, height 104. **Read and unread rows look the same except the dot** (same Medium title, no row tint — unlike the Provider Portal).

| # | Group | Icon · tile | Title AR / EN | Body AR / EN | Time AR / EN | Unread | Action AR / EN |
|---|---|---|---|---|---|---|---|
| 1 | Today | `security-user` · primary-soft | اللجنة تنتظر صوتك على CH-0322 / The committee needs your vote on CH-0322 | صوّت فهد وسارة، والتصويت يقفل 8 رجب. / Fahad and Sarah voted. Voting closes on 8 Rajab. | 9:55 الصبح / 9:55 AM | ● | صوّت / Vote |
| 2 | Today | `receipt-2` · warning-soft | فاتورة CH-0309 النهائية تنتظر اعتمادكم / CH-0309’s final invoice needs your approval | 65,150 ر.س شامل إضافات 2,750. / SAR 65,150 including SAR 2,750 extras. | 8:30 الصبح / 8:30 AM | ● | راجعها / Review |
| 3 | Today | `calendar-tick` · primary-soft | مركز الرؤية أكّد موعد CH-0321 / Al-Ruya confirmed the CH-0321 date | 12 رجب 8:00 الصبح. اصرفوا العربون 2,670 قبل 9 رجب. / 12 Rajab, 8:00 AM. Release the SAR 2,670 deposit by 9 Rajab. | 8:05 الصبح / 8:05 AM | ● | اصرف العربون / Release deposit |
| 4 | Yesterday | `user-add` · primary-soft | خالد الدوسري ما قبل الدعوة للحين / Khalid Al-Dosari hasn’t accepted the invite yet | أرسلنا له تذكير على إيميله. / We sent him a reminder by email. | 4:10 العصر / 4:10 PM | ● | — |
| 5 | Yesterday | `tick-circle` · success-soft | اخترتوا عرض مركز الرؤية لـ CH-0321 / You chose Al-Ruya’s offer for CH-0321 | حوّلتوا 8,900 ر.س للحجز في نبضي. / You moved SAR 8,900 into the Nabdi hold. | 11:40 الصبح / 11:40 AM | – | — |
| 6 | This week | `money` · success-soft | انصرف عربون CH-0312 / CH-0312 deposit paid | 5,670 ر.س لمركز ابتسامة نجد. / SAR 5,670 to Najd Smile Dental Centre. | 4 رجب / 4 Rajab | – | — |
| 7 | This week | `document-text` · warning-soft | خطاب التفويض ينتهي 30 رجب / Authorisation letter expires on 30 Rajab | جدّدوه من بيانات الجمعية. / Renew it in Charity settings. | 3 رجب / 3 Rajab | – | جدّد / Renew |

- Time line: Today / Yesterday rows show the **time** in Saudi day-part words («9:55 الصبح», «4:10 العصر»); older rows show the **Hijri day without year** («4 رجب» / "4 Rajab").
- AR money in bodies: «65,150 ر.س» full form but «إضافات 2,750» and «العربون 2,670» drawn without «ر.س»; EN always "SAR x".
- AR row 6 «لمركز ابتسامة نجد» (short name) vs EN "Najd Smile Dental Centre" (full name), same as the Payments map.

**Side card «تفضيلات التنبيهات» / "Notification preferences"** (1440 end column; 768 under the list), 2 items with Separator, icon at the start (no tile):
| Icon | Title AR / EN | Desc AR / EN |
|---|---|---|
| `notification` | داخل البوابة وإيميل / Portal and email | لكل التنبيهات / For all notifications |
| `sms` | SMS للعاجل بس / SMS for urgent only | قرارات وتصويت وفواتير / Decisions, votes and invoices |
Under it: Outline (default) `setting-2` «عدّل التفضيلات» / "Edit preferences" → Settings › Notifications.

### 3.2 Notifications › Unread, Empty (2016:6703 · EN 2019:14744) — 1440 only
Tabs row: tabs only, **«غير مقروءة» active**, no action. One card (fill card, border) with DS Empty: icon `notification` · «ما عندكم شي جديد» / "You’re all caught up" · «قريتوا كل التنبيهات. نبلغكم أول ما يوصل عرض أو قرار يحتاجكم.» / "You’ve read every notification. We’ll tell you as soon as an offer or decision needs you." **No CTA.** No side card. ✓ already in `messages/*/notifications.json` (`empty.*`).

### 3.3 Help (2016:7032 / 768 2016:7441 · EN 2019:15305 / 2019:15972)

1. **Search field** (Field label + Input with `search-normal-1` icon, full width): label «وش تبي تعرف؟» / "What do you want to know?"; placeholder «دوّروا في مقالات المساعدة» / "Search help articles".
2. **Topics** — 6 equal Cards (radius 14, padding 16, fill card, border, content aligned start): Icon tile 40 primary-soft + title + count. 1440 = 3 × 2, 768 = 2 × 3. Logical order (both sizes):

| # | Icon | Topic AR | Topic EN | Count AR / EN |
|---|---|---|---|---|
| 1 | `clipboard-text` | نشر حالة | Publishing a case | 6 مقالات / 6 articles |
| 2 | `ticket-discount` | العروض والاختيار | Offers and choosing | 5 مقالات / 5 articles |
| 3 | `wallet-money` | الحجز والدفعات | Hold and payments | 7 مقالات / 7 articles |
| 4 | `shield-tick` | المستفيدين والخصوصية | Beneficiaries and privacy | 4 مقالات / 4 articles |
| 5 | `profile-2-user` | الفريق والصلاحيات | Team and roles | 3 مقالات / 3 articles |
| 6 | `lock` | حسابكم والأمان | Your account and security | 4 مقالات / 4 articles |
   Total drawn 29 articles. Topic cards are **not wired** (§9).
3. **«الأكثر قراءة» / "Most read"** (Main 736): link rows (Icon tile `document-text` primary-soft · title + read time · chevron `arrow-left-2` at the end in AR / `arrow-right-2` EN), Separators:

| # | Title AR | Title EN | Read time AR / EN | Topic (proposal) |
|---|---|---|---|---|
| 1 | كيف يشتغل الحجز في نبضي؟ | How does the Nabdi hold work? | قراءة 3 دقايق / 3 min read | Hold and payments |
| 2 | ليش العروض مغلقة لين الموعد؟ | Why are offers sealed until the deadline? | قراءة دقيقتين / 2 min read | Offers and choosing |
| 3 | متى يشوف المزود اسم المستفيد؟ | When does the provider see the beneficiary’s name? | قراءة دقيقتين / 2 min read | Beneficiaries and privacy |
| 4 | وش أسوي لو الفاتورة فيها إضافة ما وافقنا عليها؟ | What if **an** invoice has an extra we didn’t approve? | قراءة 4 دقايق / 4 min read | Hold and payments |
| 5 | كيف أدعو عضو جديد للجنة؟ | How do I **invite a new** committee member? | قراءة دقيقة / 1 min read | Team and roles |
   (EN frame text wins over the layer names / seed map: "What if an invoice…", "How do I invite a new committee member?".)
4. **Side · «فريق دعم الجمعيات» / "Charity support team"** (label start / value end, Separators):
   - «الأوقات» / "Hours": «الأحد للخميس · 8 الصبح لين 5 العصر» / "Sun to Thu · 8 AM to 5 PM"
   - «الهاتف» / "Phone": «‪9200 33418‬» / "9200 33418" (plain text, not a link)
   - «يرد خلال» / "Replies within": «ساعتين بالدوام» / "2 working hours"
   - Outline (default) `message-text` «أرسلوا رسالة» / "Send a message" → Contact support dialog.
5. **Status Alert** (Success, `tick-circle`, title only): «كل خدمات البوابة شغّالة» / "All portal services are running".

**Tours:** nothing drawn on Help (no guided-tours card, no «جولة سريعة»). Brief §6h puts the entry points here (Wave 8) → see §10.

## 4. States

- **Notifications Empty** — §3.2. Drawn for **Unread** only; reached in the prototype after «علّم الكل كمقروء». Code: the Unread tab with 0 rows → this Empty; **All with 0 rows** (new charity) → same Empty (proposal); **Needs action with 0 rows** → not drawn, proposal same Empty with «ما فيه شي يحتاج إجراء منكم» / "Nothing needs your action" (UNSURE, new copy for the user to check).
- **Loading:** not drawn for either page → `routes.js` skeletons `rows` (Notifications) / `cards` (Help) ✓.
- **Error:** not drawn → brief §6i shared Error (+ «جرّبوا مرة ثانية»). Help is static content (no error proposed).
- **Help search no results:** not drawn → proposal: DS Empty inside the Most read card «ما لقينا مقالة بهالكلمة» / "No articles match that" + Outline «تواصلوا معنا» → Contact dialog (UNSURE, new copy).

## 5. Overlays

### 5.1 Help article (2016:9332 / EN 2019:16925) — Dialog, **720 w** (brief §6e says "a sheet"; Figma = centred dialog)
Header: Close Ghost square sm (`nabdi-x`); title «كيف يشتغل الحجز في نبضي؟» / "How does the Nabdi hold work?"; desc «قراءة 3 دقايق · آخر تحديث 1 رجب 1448» / "3 min read · updated 1 Rajab 1448".
Body (3 heading + paragraph pairs):
1. «أول ما تختارون عرض» / "When you choose an offer" — «تحوّلون قيمة العرض كاملة لحساب نبضي برقم الحالة. المبلغ يبقى محجوز باسم حالتكم، وما ينصرف لأحد بدون موافقتكم.» / "You transfer the full offer amount to Nabdi’s account with the case number. It stays held for your case and is never paid out without your approval."
2. «العربون» / "The deposit" — «لما يأكد المزود الموعد، تصرفون العربون (30% افتراضياً). لو ألغى المزود قبل العلاج يرجع لكم كامل.» / "When the provider confirms the date, you release the deposit (30% by default). If the provider cancels before treatment, it comes back in full."
3. «بعد العلاج» / "After treatment" — «المزود يرفع الفاتورة النهائية والتقرير، وأنتم تعتمدونها فينصرف الباقي. أي إضافة لازم توافقون عليها قبل، وسقفها 5%.» / "The provider uploads the final invoice and report. Once you approve, the rest is paid. Any extra needs your approval first, capped at 5%."
Footer: Outline «سكّر» / "Close" · Primary «أفادني» / "This helped" — **both just close** (no toast, no feedback state drawn).
Only this one article has content; all 5 Most-read rows open it in the prototype.

### 5.2 Contact support (2016:9430 / EN 2019:16959) — Dialog 512
Header: Close; «تواصلوا مع الدعم» / "Contact support"; «نرد عليكم خلال ساعتين بالدوام.» / "We reply within 2 working hours."
Fields (DS Select / Select / Textarea, all Filled as drawn):
- «الموضوع» / "Topic": Select value «الدفعات والفواتير» / "Payments and invoices" (options not drawn).
- «الحالة (اختياري)» / "Case (optional)": Select value «‏CH-0309 · تثبيت فقرات قطنية» (with RLM) / "CH-0309 · Lumbar spinal fusion".
- «رسالتكم» / "Your message": Textarea «الفاتورة النهائية فيها دعامة ظهر 950 ر.س ما وافقنا عليها قبل. وش الخطوة الصح؟» / "The final invoice has a SAR 950 back brace we didn’t approve. What’s the right next step?"
Footer: Outline «إلغاء» / "Cancel" · Primary «أرسل» / "Send" → SWAP to the **sent** toast.
Proposals (UNSURE): Topic options = the 6 Help topics, with «الدفعات والفواتير» as an extra/renamed payments topic (drawn name ≠ topic «الحجز والدفعات»); Case options = the charity's open cases («‏{id} · {title}») + «بدون حالة»; prefill = empty by default, prefilled only from context (`/help?support=1&case=CH-0309&topic=payments`, e.g. from a dispute or the Error state); Send disabled until message non-empty; ticket id `SUP-48-{nnnn}` incremented in the store (seed next = 1192), logged with `logEvent`.

## 6. Toasts (`nabdi/notify.js`)

| Toast | Tone / icon | AR title · body | EN title · body | Timing / after |
|---|---|---|---|---|
| read (1440) 2016:9716 | **Info** `info-circle` | «علّمنا الكل كمقروء» · «ما بقى عندكم تنبيهات جديدة.» | "All marked as read" · "No new notifications left." | AFTER 2 s → **navigate to Empty** (Unread tab) |
| read · 768 2017:5104 | Info | same | same | AFTER 2 s → close (768 stays on All) |
| sent 2016:9738 | Success `tick-circle` | «وصلت رسالتكم» · «رقم التذكرة SUP-48-1192، نرد خلال ساعتين.» | "Message received" · "Ticket SUP-48-1192. We’ll reply within 2 hours." | close |

Code: after Mark all read, **stay on the current tab** (All shows the same rows with no dots; Unread shows the Empty) — the 1440 prototype jump to Empty is a prototype shortcut (UNSURE; alternative: route to `?tab=unread`). The ticket id in «sent» is computed (`<bdi>`). No formal «تم» ✓.

## 7. Data drawn vs seed (demo today Tue 6 Rajab 1448 / 15 Dec 2026, 16:30)

"Pre" = seed as loaded (CH-0321 not chosen). "Post" = after the demo chooses Al-Ruya at DEMO_NOW (`chooseOffer` → `addNotification` «اخترتوا…» **read: true**, then `applyDateConfirmation` → «… أكّد موعد CH-0321», unread, action `release`). Ids: next = N-0108 (chosen), N-0109 (date confirmed).

| Item | Figma | Pre (computed) | Post (computed) | Match |
|---|---|---|---|---|
| Rows | 7 | 5 (N-0107, N-0106, N-0104, N-0101, N-0099) | 7 | Post ✓ count |
| Unread (sidebar / Unread tab) | 4 | **3** (N-0107, N-0106, N-0104) | **4** (+ N-0109) | Post ✓ (`navCounts`) |
| Needs action | (no count drawn) | 3 (vote, review, renew) | 4 (+ release) | — |
| Group Today | vote 9:55 · invoice 8:30 · Al-Ruya 8:05 | vote 9:55 · invoice 8:30 | **N-0109 4:30 PM · N-0108 4:30 PM** · vote · invoice | Order/time differ: the choice happens at DEMO_NOW, so both CH-0321 items are «اليوم 4:30 العصر» (Conflict 3). Figma has «You chose» **yesterday 11:40** |
| Group Yesterday | Khalid 4:10 PM · You chose 11:40 AM | Khalid (`ht(RAJAB,5,'16:10')`) ✓ | Khalid only | see above |
| Group This week | 4 Rajab · 3 Rajab | ✓ | ✓ | **3 Rajab = Sat 12 Dec** = previous week if weeks start Sunday (brief §6a) → "This week" must mean "the last 7 days" (§8) |
| Al-Ruya title AR | «مركز الرؤية أكّد موعد CH-0321» | — | code `${short.ar} أكّد موعد` → «**عيون الرؤية** أكّد موعد CH-0321» | **Mismatch** (Conflict 18, provider name) |
| Al-Ruya body AR | «12 رجب 8:00 الصبح. اصرفوا العربون 2,670 قبل 9 رجب.» | — | «**الموعد** 12 رجب 8:00 **ص**. اصرفوا العربون 2,670 **ر.س** قبل 9 رجب.» | **Mismatch**: extra «الموعد », «ص» vs «الصبح», «ر.س» added |
| Al-Ruya body EN | "12 Rajab, 8:00 AM. Release the SAR 2,670 deposit by 9 Rajab." | — | "**The date is** 12 Rajab, 8:00 AM. Release the SAR 2,670 deposit by 9 Rajab." | **Mismatch** (drop "The date is ") |
| Chosen title AR | «اخترتوا عرض مركز الرؤية لـ CH-0321» | — | «اخترتوا عرض **عيون الرؤية** لـ CH-0321» | **Mismatch** (name) · body ✓ «حوّلتوا 8,900 ر.س للحجز في نبضي.» · EN ✓ |
| Vote body | «صوّت فهد وسارة، والتصويت يقفل 8 رجب.» (9:55) | static seed text; seed `votes` has **3** votes (Fahad 10:30, Sarah 11:15, Abdulrahman 13:40) — all **after** the 9:55 notification | — | **Mismatch** (Conflict 11). Either compute the body from votes cast before `at`, or keep the text (it was true at 9:55 only if the vote times move) |
| Vote closes «8 رجب» | 8 Rajab | CH-0322 `committee.closesAt` = 8 Rajab 09:52 (sent 6 Rajab 09:52, 48 h) ✓ | — | ✓ (compute from case) |
| Invoice body | «65,150 ر.س شامل إضافات 2,750.» | seed text ✓; invoice INV-RW-1448-0912 65,150 ✓, extras 1,800 + 950 = 2,750 ✓ | — | ✓ (runtime invoice notices from `simulateTreatment` use a different body «{total} من {short}.») |
| Khalid | invite pending, reminder 5 Rajab 16:10 | U-08 `remindedAt` ✓ | — | ✓ |
| CH-0312 deposit paid | 5,670 · 4 Rajab | RL-48-0871 5,670 at 4 Rajab 11:20 ✓; N-0101 time 11:20 ✓ | — | ✓ |
| Authorisation letter | expires 30 Rajab | Settings seed (doc ends 30 Rajab 1448) ✓ | — | ✓ |
| Time format | «9:55 الصبح» / «4:10 العصر» | `formatTime('ar')` → «9:55 ص» / «4:10 م» | — | **Gap**: no Saudi day-part formatter (§10) |
| Prefs side card | «داخل البوابة وإيميل · لكل التنبيهات» / «SMS للعاجل بس · قرارات وتصويت وفواتير» | prefs matrix (WAVE1_SEED_MAP §1e) has **no store data yet**; matrix: «انصرفت دفعة» = portal only, «كشف الحساب الشهري» = email only, SMS on decisions / votes / invoices ✓ | — | Card is a summary, not exact («لكل التنبيهات» isn't true for 2 events) → keep the drawn copy as a static summary, or compute (UNSURE) |
| Help support data | Sun–Thu 8–5 · 9200 33418 · 2 working hours | no seed (copy only, WAVE1_SEED_MAP §1f) | — | messages, not data |
| Ticket | SUP-48-1192 | nothing in the store | — | add a counter (seed next 1192) |

### 7.1 Every notification type and where its action / row must link (brief done-when "notification actions link to their items")

| Source | Icon · tone | Title pattern AR / EN | `action` → button AR / EN | `href` now | Required link | Needs action while… |
|---|---|---|---|---|---|---|
| seed N-0107 | security-user · primary | اللجنة تنتظر صوتك على {case} / The committee needs your vote on {case} | `vote` → صوّت / Vote | `/cases/CH-0322/committee` | ✓ same | user is a committee member, hasn't voted, voting open |
| seed N-0106 | receipt-2 · warning | فاتورة {case} النهائية تنتظر اعتمادكم / {case}’s final invoice needs your approval | `review` → راجعها / Review | `/cases/CH-0309?tab=payment` | ✓ same | invoice `awaitingApproval` |
| seed N-0104 | user-add · primary | {name} ما قبل الدعوة للحين / {name} hasn’t accepted the invite yet | — | `/team` | **`/team/users/U-08`** (route exists; Team map decides) or `/team` | — |
| seed N-0101 | money · success | انصرف عربون {case} / {case} deposit paid | — | **none** (caseId only) | `/cases/CH-0312?tab=payment` (or `/payments?focus=RL-48-0871`) | — |
| seed N-0099 | document-text · warning | خطاب التفويض ينتهي 30 رجب / Authorisation letter expires on 30 Rajab | `renew` → جدّد / Renew | `/settings/documents` | ✓ (Figma → Documents 2016:3952; proposal `?renew=<docId>` opens the Renew dialog, UNSURE) | document still expiring (not renewed) |
| `offer-actions.chooseOffer` (N-0108) | tick-circle · success, **read: true** | اخترتوا عرض {short} لـ {case} / You chose {short}’s offer for {case} | — | **none** (caseId only) | `/cases/{case}?tab=payment` | — |
| `payment-actions.applyDateConfirmation` (via chooseOffer / `confirmDate` / `confirmDueDates`) (N-0109) | calendar-tick · primary | {short} أكّد موعد {case} / {short} confirmed the {case} date | `release` → اصرف العربون / Release deposit | `/cases/{case}?tab=payment` | ✓ | case `awaitingDeposit` with `dateConfirmedAt` |
| `payment-actions.simulateTreatment` | receipt-2 · warning | فاتورة {case} النهائية تنتظر اعتمادكم / {case}’s final invoice needs your approval; body «{total} من {short}.» / "{total} from {short}." | `review` → راجعها / Review | `/cases/{case}?tab=payment` | ✓ | invoice `awaitingApproval` |

Action → button label map (messages, not in `notifications.json` yet): `vote` «صوّت» / "Vote" · `review` «راجعها» / "Review" · `release` «اصرف العربون» / "Release deposit" · `renew` «جدّد» / "Renew".
**No notifications are created today for:** `releaseDeposit`, `approveInvoice` (final paid), `openDispute` / dispute reply, `castVote` / committee result («اعتمدت اللجنة…»), `sendToCommittee` (vote open for the members), `noneSuit`, `openDueOffers` (offers arrived), team invite / role / pause, document renew. The prefs matrix (§1e) names 8 event kinds: offers arrived · case needs decision · committee vote open · provider confirmed date · invoice or extra awaiting approval · a payment was made · charity document expiring · monthly statement. Proposal: add a `kind` to every notification (maps to the pref row) and create at least «انصرف عربون {case}» on `releaseDeposit` (read: true, own action, like N-0101) and «انصرفت الدفعة النهائية لـ {case}» on `approveInvoice` (UNSURE, new copy).

## 8. Business rules + roles

- **Grouping:** «اليوم» = same day as DEMO_TODAY · «أمس» = the day before · «هالأسبوع» = the 5 days before that (last 7 days incl. today) · older → not drawn; proposal «أقدم» / "Earlier" (new copy, UNSURE). Newest first; ties by id desc. Empty groups are hidden.
- **Time:** today / yesterday → time with Saudi day part; older → «{d} {month}» Hijri, no year (add the year only if not 1448, proposal).
- **Tabs:** All = every row; Needs action = rows whose action is **still open** (live check per §7.1, not just `action` present) — read or not; Unread = `!read`. `?tab=all|action|unread` (first = bare path).
- **Read:** pressing a row's action or opening its link marks it read (proposal; not drawn). «علّم الكل كمقروء» marks all the user's rows read → info toast; hidden when 0 unread. The sidebar count and the bell dot follow (`navCounts`, `hasUnread`).
- **Done items:** when the item behind an action is done (voted, approved, released, renewed) the button disappears and the row leaves Needs action; the row still links to its item (proposal).
- **Row link:** the title is the row link (stretched) to `href` (or the derived case link), separate from the action button (2 tab stops). Not drawn; brief §5d requires the actions.
- **Preferences** live in Settings › Notifications (flow 24: own for every role, charity-wide admin); the side card only summarises + links.
- **Help:** search filters article titles (client-side) across all topics; topics open their article list; articles open in the article dialog; Contact support creates a mocked ticket; support hours / phone are static.

### Roles
| Action | Who | Note |
|---|---|---|
| See Notifications, Mark all read, Edit preferences link | all | flow 24 «all (own)» |
| Vote button | `vote` (committee add-on) | others: the notification shouldn't exist for them (proposal: notifications carry `forAbility`, list filtered per user), else disabled with the role tooltip |
| Review / Release deposit | `approveInvoices` / `releasePayments` (admin, finance) | case manager + viewer: disabled with tooltip («يسويها: …»), row link still opens the case |
| Renew | `charityProfile` (admin) | others disabled with tooltip |
| Help, articles, Contact support | `help` = all (flow 25) | ✓ EXTRA_ABILITIES |

The seed has **one shared notification list** for the charity; per-user notifications (Fahad sees «صوّت»? Noura only) are not modelled → proposal filter by `forAbility` (UNSURE).

## 9. Prototype flow (104 links: section 86 + overlays 18; EN mirrors AR; Language Switch on all 10 page frames each way)

- Notifications All 1440: «علّم الكل كمقروء» → read toast → (2 s) Empty; «غير مقروءة» tab → Empty; «جدّد» → Settings Documents 2016:3952; «عدّل التفضيلات» → Settings Notifications 2016:5057; sidebar Team / Settings / Help → their frames.
- Notifications All 768: round primary → read-768 toast (closes, stays); «جدّد» → Documents 1440 (no 768 frame); «عدّل التفضيلات» → Settings Notifications 1440; rail Team / Settings / Help → their 768 frames (Settings → Info 768 2016:5499).
- Empty: «الكل» tab → All; sidebar Team / Notifications / Settings / Help.
- Help 1440 + 768: «تواصلوا معنا» (+ round) and «أرسلوا رسالة» → Contact dialog; all 5 Most-read rows → the one Article dialog.
- Dialogs: Close / «سكّر» / «أفادني» / «إلغاء» → close; «أرسل» → SWAP to sent toast. Toasts AFTER 2 s.
- **Not wired** (code must): note actions **«صوّت» / «راجعها» / «اصرف العربون»** (brief §5d) → §7.1 links; the rows themselves; tab «تحتاج إجراء» (never wired) and «الكل»/«غير مقروءة» at 768; the **header bell** (→ `/notifications`, built); **Help topic cards** (design log "Not wired"); Help search; article content for the other 4 rows; support phone; the 768 «جدّد» should go to `/settings/documents` (one route for both sizes).

## 10. Gaps vs DS / code

1. Both routes are `<ModulePage />` placeholders → new `src/components/modules/notifications/` (view + row) and `src/components/modules/help/` (view, article dialog, contact dialog) + `src/lib/domain/notifications.js` (`groupNotifications`, `noteAction(state, n)` live check, `noteHref`, `markRead`, `markAllRead`) + `help-content.js` (topics + articles AR/EN). The Provider Portal `notifications-view.jsx` / `help-view.jsx` / `article-sheet.jsx` / `support-provider.jsx` are a usable port base but differ in design (row tint, Not me, chips, tours card, sheet) — follow Figma C.
2. **Saudi time formatter missing:** `formatTime('ar')` gives «9:55 ص»; Figma «9:55 الصبح», «4:10 العصر» (seed map also uses «6:20 المغرب»). Proposal `formatTimeSaudi` (الصبح < 12:00 · الظهر 12–15 · العصر 15–18 · المغرب 18–19:30 · الليل after; UNSURE bands) — used also by Team last sign-in.
3. **Runtime notification copy** differs from Figma (§7): drop «الموعد » / "The date is ", drop «ر.س» before the deposit amount in AR, use the day-part time, and the provider name (Conflict 18: «مركز الرؤية» vs `short.ar` «عيون الرؤية»).
4. **Missing hrefs:** N-0101 and the `chooseOffer` notice have no `href` → derive `/cases/{caseId}?tab=payment` when `caseId` is set; N-0104 → `/team/users/U-08`.
5. **`useFocusParam` exists but is unused** — use it for the targets that are lists (`/payments?focus=…`, `/settings/documents?renew=…`, `/team/users/…`).
6. Messages missing: `notifications.json` lacks group titles (اليوم / أمس / هالأسبوع / proposal أقدم), action labels (صوّت · راجعها · اصرف العربون · جدّد), prefs card (title, 2 items, «عدّل التفضيلات»), read toast; `help.json` lacks everything but title + «تواصلوا معنا»: search label/placeholder, 6 topics + counts, «الأكثر قراءة», 5 article titles + read times, support card (title, 3 rows, «أرسلوا رسالة»), status alert, article dialog (desc pattern, 3 sections, «سكّر», «أفادني»), contact dialog (title, desc, 3 labels, «إلغاء», «أرسل»), sent toast.
7. **Article content:** only «كيف يشتغل الحجز في نبضي؟» is written. The 4 other Most-read articles and the 29 topic articles have no titles or text → decision: write the 5 Most-read articles (Saudi tone, AR + EN, report for the user to check) and show topic lists from them, or also write the 29 (UNSURE; the drawn counts 6/5/7/4/3/4 would then be computed).
8. **Article container:** Figma Dialog 720 (centred) vs brief "articles in a sheet" → follow Figma: `ui/dialog` already has `size="lg"` = 720 ✓. Below 768 → Bottom Sheet (ResponsiveDialog) per brief §5d.
9. **Contact support:** Select options (topic, case) not drawn; ticket store + id counter needed; topic name «الدفعات والفواتير» isn't one of the 6 Help topics.
10. **Tours entry points (Wave 8):** brief §6h says Help › guided-tours card + «جولة سريعة» in Help; **neither is drawn** in Help 2016:7032 / 7441. Proposal (Wave 8): an Outline `video`/`play-circle` «جولة سريعة» page action before «تواصلوا معنا», and a «جولات مرشدة» card (role-filtered tours, role badges) between Topics and Most read, copied from the Provider Portal tours card. `data-tour="notifications-bell"` and `user-menu-help` anchors already exist.
11. Prefs side card: needs Settings › Notifications prefs in the store (none yet; owned by the Settings map) if computed.
12. Per-user notifications not modelled (§8 Roles).
13. Help search no-results + Needs-action empty + older group label: not drawn (new copy flagged UNSURE above).
14. Notifications tab Unread count badge: `tabCounts` exists; Figma draws no badge → don't render.

## 11. Oddities / AR-EN differences / UNSURE

- **Bell unread dot stays on the Empty frame** (0 unread, sidebar count gone) → code follows `hasUnread` (dot off).
- 1440 read toast jumps to the **Unread Empty**, the 768 read toast just closes → code: stay on the current tab.
- «هالأسبوع» holds 3 Rajab (Saturday of the previous week) → "last 7 days" rule.
- Vote notice says 2 voters at 9:55 while the seed has 3 votes later that day (Conflict 11).
- CH-0321 choice «yesterday 11:40» + confirmation «today 8:05» vs the demo's both-at-DEMO_NOW (Conflict 3).
- Al-Ruya «مركز الرؤية» vs `short.ar` «عيون الرؤية» (Conflict 18); Najd short AR vs full EN in row 6.
- AR amounts in note bodies drop «ر.س» on the second amount («شامل إضافات 2,750», «العربون 2,670»); EN always "SAR".
- Read and unread rows differ only by the dot (title stays Medium).
- «تحتاج إجراء» tab never wired; no Needs-action state drawn.
- The prefs card «داخل البوابة وإيميل · لكل التنبيهات» overstates the matrix (2 events aren't portal + email).
- Help article = Dialog 720, not a sheet; «أفادني» just closes (no thanks state / toast).
- EN Most-read titles differ from layer names ("an invoice", "invite a new committee member"); AR row 5 «كيف أدعو عضو جديد للجنة؟» is first person singular while the rest of the page is plural «تواصلوا / دوّروا» (as drawn).
- Search label «وش تبي تعرف؟» (singular) vs placeholder «دوّروا…» (plural), as drawn.
- Contact topic «الدفعات والفواتير» vs Help topic «الحجز والدفعات».
- The 768 «جدّد» and «عدّل التفضيلات» go to 1440 Settings frames (no 768 Documents / Notifications prefs frames).
- Support phone «9200 33418» is plain text; a `tel:` link is a proposal.
- No bell dropdown anywhere (A or C): the bell is a link, as built.
