# WAVE 7 (part 1) · Team & roles + Settings map (Figma file C `ILMw6edxq16ccii1aKF5tt`, page «Team & settings» 2004:5)

Read-only map for coding `/team?tab=users|roles|committee`, `/team/users/[id]` and `/settings/[section]` (info · documents · bank · policy · notifications): 5 Team frames + 6 Settings frames (AR + EN), 7 dialogs and 7 toasts. Made 2026-12-17. Nothing was changed in Figma or in code. Notifications and Help (same page) are mapped separately.
AR copy = live Figma text (read-only plugin dump of every frame's visible TEXT nodes and instance texts, shell excluded). EN copy = the live EN frames. The kit (`scripts/team-kit.js`) was not used as a source; the **frame** wins.

## 0. Sources looked at

- Figma: read-only `use_figma` dumps of page 2004:5 (frame inventory of the 4 sections); full structure + component variants of every AR frame in scope (Users 1440 + 768, Roles, Committee, User Amal, Settings Info 1440 + 768, Documents, Bank, Policy, Notifications, 7 dialogs, 9 toasts); flat text of every EN twin; fills / strokes / radius / padding of Settings groups, Settings nav + SubNav items (active vs idle), Users table, member rows, role cards; sidebar item states + counts on Users, User Amal, Settings Info; `get_interaction_context` of sections Team & roles 2016:138 (**80** links), Charity settings 2016:3515 (**110**), Overlays 2016:8175 (**72**, of which 54 are Team/Settings dialogs + toasts).
- Disk: `CODE_CHAT_CHARITY_PORTAL_V1_BUILD.md` §5a, §5b, §5c, §5d, §6a, §6b, §6c, §6e, §6h, §7; `docs/DESIGN_LOG.md` (Flow → roles rows 20–24, Wave 7 AR + EN entries, "Wave 7 choices"); `charity-portal-web/docs/WAVE1_SEED_MAP.md` §1a–1e, §2, Conflicts 11–16, 19; `docs/WAVE6_PAYMENTS_BILLS_MAP.md` (format).
- Code: `src/data/seed/{users,charity,cases,offers,providers,beneficiaries,index}.js`, `src/lib/domain/{roles,money,cases,offers,payments}.js`, `src/lib/{format,dates,clock}.js`, `src/lib/store/{store,actions}.js`, `src/components/portal/compositions/records/{charity-permissions.js,permission-matrix.jsx,index.js}`, `compositions/cases/documents.jsx`, `compositions/money/timeline.jsx`, `compositions/shared/form-group.jsx`, `src/components/portal/{section-nav,list-row,icon-tile,step-list,action-row,permissions-matrix}.jsx`, `src/components/portal/pages/{routes.js,states.jsx,settings-index.jsx}`, `src/components/portal/nav-config.js`, `src/app/[locale]/(app)/{team,settings}/**` (all `<ModulePage />` placeholders except `/settings` → `/settings/info`), `src/data/static-ids.js` (`userParams` = all 8 users + placeholder ✓), `messages/{ar,en}/{team,settings}.json`, `design-sync.json`.

## 1. Frame ids (confirmed on page 2004:5)

| Screen | AR 1440 | AR 768 | EN 1440 | EN 768 |
|---|---|---|---|---|
| Team · Users | 2016:139 (h 1240) | 2016:2323 (h 1985) | 2019:5116 | 2019:8132 (h 1857) |
| Team · Roles & permissions | 2016:1260 (h 1913) | — | 2019:6586 (h 1853) | — |
| Team · Committee | 2016:1883 | — | 2019:7451 | — |
| User detail · Amal Al-Ghamdi (U-02) | 2016:3120 | — | 2019:9027 | — |
| Settings · Info | 2016:3516 (h 1272) | 2016:5499 (h 1346) | 2019:9680 (h 1240) | 2019:12930 (h 1286) |
| Settings · Documents | 2016:3952 | — | 2019:10353 | — |
| Settings · Bank | 2016:4351 | — | 2019:11010 | — |
| Settings · Policy | 2016:4689 | — | 2019:11604 | — |
| Settings · Notification prefs | 2016:5057 | — | 2019:12232 | — |

Sections: Team & roles 2016:138 · Charity settings 2016:3515 · Overlays 2016:8175 (shared with Notifications/Help).

Overlays in scope (AR / EN):
| Overlay | AR | EN | Size |
|---|---|---|---|
| Invite user | 2016:8372 | 2019:16516 | 512 (Dialog default) |
| Change role (Amal) | 2016:8516 | 2019:16592 | 512 |
| Pause account (Amal) | 2016:8674 | 2019:16668 | 440 (Alert Dialog, no close X) |
| Committee rule | 2016:8756 | 2019:16696 | 512 |
| Renew document (authorisation letter) | 2016:8886 | 2019:16762 | 512 |
| Change bank | 2016:9004 | 2019:16814 | 512 |
| Bank OTP | 2016:9156 | 2019:16882 | 400 (Dialog sm) |

Toasts (360 w) in scope: invited 2016:9556 / EN 2019:17010 · role 2016:9578 / 2019:17037 · paused 2016:9606 / 2019:17053 · rule 2016:9628 / 2019:17080 · saved 2016:9650 / 2019:17096 · doc 2016:9672 / 2019:17112 · bank 2016:9694 / 2019:17128.
**Not in scope** (confirmed by wiring): read 2016:9716 (+ 768 2017:5104) / EN 2019:17144 (+ 2019:17176) = Notifications «mark all read»; sent 2016:9738 / EN 2019:17160 = Help «contact support». Article 2016:9332 and Contact support 2016:9430 = Help.

**22 frames** (11 AR + 11 EN) + 7 + 7 dialogs + 7 + 7 toasts. All ids match brief §5c and the design log.

## 2. Shared layout notes

- **Shell:** Team frames: sidebar item «الفريق والصلاحيات» / "Team & roles" **Active**. Settings frames: «بيانات الجمعية» / "Settings" **Active**. Counts drawn on all: My cases 3 · Pending offers 2 · Notifications 4 (compute).
- **Breadcrumb (Portal Header):**
  - Team lists: «الرئيسية › الفريق والصلاحيات» / EN "Home › **Team and roles**" (brief §5c: use «Team & roles» everywhere → `team.json` title ✓).
  - User detail: «الرئيسية › الفريق والصلاحيات › أمل الغامدي» / "Home › Team and roles › Amal Al-Ghamdi" → `crumbs: [{ param: 'id' }]` + page `crumbLabel` = user name.
  - Settings: «الرئيسية › بيانات الجمعية › {section}» / "Home › **Charity details** › {section}" (EN sidebar says **"Settings"** in `nav-config.js`; EN crumb + `settings.json` title say "Charity details" — keep as drawn, flag).
  - 768 header: crumbs + Language Switch + avatar, no search (as the other modules).
- **Tabs** (Team only; Segmented default): «المستخدمون · الأدوار والصلاحيات · اللجنة» / "Users · Roles & permissions · Committee". Matches `TEAM_TABS` + `team.json` ✓.
- **Page actions per view:**

| View | 1440 | 768 | Prototype |
|---|---|---|---|
| Team (all 3 tabs) | Primary `user-add` «ادعُ مستخدم» / "Invite a user" | round Primary icon-only `user-add` (Users 768 only) | → Invite dialog |
| User detail | AR right→left: Primary `profile-tick` «غيّر الدور» · Outline `minus-cirlce` «أوقف الحساب». EN: Pause account · Change role (primary last) | not drawn | Change role → Role dialog; Pause → Pause alert |
| Settings (all sections) | **none** on the tabs row (no tabs, no actions row). Info / Policy / Notifications have an **end-of-form** row: Primary «احفظ التغييرات» / "Save changes" + Outline «إلغاء» / "Cancel" (AR primary rightmost) | same, full width 656 | Save → saved toast; Cancel not wired |
| Documents / Bank | in-card actions only (Renew / View / Change account) | — | — |

  `routes.js` already has these: `/team` primary `actions.invite` `user-add` ability `manageTeam` ✓; `/team/users/:id` secondary `actions.pause` `minus-cirlce` + primary `actions.changeRole` `profile-tick`, ability `manageTeam` ✓; settings without actions ✓.
- **Body (1440):** content padding 32, gap 24. Team Users: Tabs row → Filter bar → Stats row (4 Stat Cards) → Users table card. Roles: Tabs row → 5 role cards → Info Alert → matrix card. Committee + User detail: two columns **Main 736 + Side 360** (gap 24; Main at the start). Settings: **Settings nav 248** (card, at the start) + **Settings content 848** (gap 24); content = stacked Form/Group cards (gap 16).
- **768:** Team Users = one column 656: Filter Bar Mobile, stats 2 × 2, user cards. Settings 768 = **Section Select** («القسم» / "Section") above the form instead of the side nav (only Info is drawn at 768).
- **Containers (tokens):** Form/Group cards and Card · … = `card` fill + `border` stroke, radius 14, padding 20 × 24, gap 16 (Group) / 8 (Card). Users table card radius 10, no padding. Role cards radius 14, padding 16, gap 8. Member rows padding 10 top/bottom, gap 12.
- **Settings nav** = card (radius 14, padding 8, gap 2) of 5 custom "SubNav" rows (radius 8, padding 10 × 12, gap 10, icon + Label Medium): active = `accent` fill + `primary` text; idle = no fill + `foreground`. Items + icons: «معلومات الجمعية» `building-3` · «المستندات والاعتماد» `document-text` · «الحساب البنكي والدفع» `wallet-money` · «سياسة الحالات» `setting-4` · «الإشعارات» `notification`. EN: Charity info · Documents & accreditation · Bank account & payment · Case policy · Notifications (= `settings.json` ✓). → reuse `src/components/portal/section-nav.jsx` (`SectionNav`: card of DS Sidebar Items ≥1024, «القسم» Select below 1024 — exactly this pattern).

## 3. Screens

Conventions: AR read right→left; code uses logical order. Latin digits; emails, IDs, VAT, IBAN, phones LTR (`<bdi>`); masked numbers use an LTR embed (Figma draws `‪05•• ••• 618‬` with U+202A…U+202C); strings starting with an id carry an RLM («‏CH-0322 · …», «‏300000000000003 · …»).
**Time-of-day words** (new): «الحين» / "Now"; «اليوم 9:40 الصبح» / "Today 9:40 AM"; «أمس 6:20 المغرب» / "Yesterday 6:20 PM"; «4 رجب · 2:15 العصر» / "4 Rajab · 2:15 PM"; older = date only «3 رجب 1448»; never = «ما دخل للحين» / "Not signed in yet". `formatTime` gives «9:40 ص» → a Saudi day-part helper is needed (§10).

### 3.1 Users tab (2016:139 / 768 2016:2323 · EN 2019:5116 / 2019:8132)

Filter bar (DS Filter Bar Desktop): Input Group Search «دوّر بالاسم أو الإيميل» / "Search by name or email" (⌘K) · Select «كل الأدوار» / "All roles" (layer «Clinic») · Select «كل الأوضاع» / "All statuses" · Outline `refresh` «مسح الفلاتر» / "Clear filters". Result «8 مستخدمين» / "8 users". 768: Filter Bar Mobile = Outline square `filter` icon button + search, no count, no clear.

Stats (Stat Card, Trend Neutral; AR right→left = start→end):
| Stat | Icon | Label AR / EN | Value | Caption AR / EN |
|---|---|---|---|---|
| Users | `profile-2-user` | المستخدمون / Users | 8 | «7 نشطين · 1 موقوف» / "7 active · 1 paused" |
| Pending invitations | `user-add` | دعوات معلّقة / Pending invitations | 1 | «خالد الدوسري · أرسلناها 5 رجب» / "Khalid Al-Dosari · sent 5 Rajab" |
| Committee members | `security-user` | أعضاء اللجنة / Committee members | 4 | «القرار بالأغلبية · 3 من 4» / "Majority decision · 3 of 4" |
| Two-step verification | `shield-tick` | التحقق بخطوتين / Two-step verification | «7 من 8» / "7 of 8" | «كل الحسابات النشطة» / "All active accounts" |
768: row 1 Users + Pending, row 2 Committee + Two-step.

Table (DS Table Row Header + Row, in a card): columns AR right→left «المستخدم · الدور · آخر دخول · الوضع» / EN "User | Role | Last sign-in | Status" + unlabelled **Actions** column with Ghost square sm `more` Icon Button (not wired). Widths 570 · 200 · 170 · 130 · 48. User cell = Avatar sm (Initials) + name (Label) + email (Caption). Status = Soft Badge.

| id | Name AR / EN | Initials | Email | Role cell AR / EN | Last sign-in AR / EN | Status AR / EN (Badge) |
|---|---|---|---|---|---|---|
| U-01 | نورة القحطاني / Noura Al-Qahtani | نق / NQ | noura@wasl.org.sa | مديرة الجمعية · لجنة / Charity admin · committee | الحين / Now | نشط / Active (Success) |
| U-02 | أمل الغامدي / Amal Al-Ghamdi | أغ / AG | amal@wasl.org.sa | مسؤولة حالات / Case manager | اليوم 9:40 الصبح / Today 9:40 AM | نشط (Success) |
| U-03 | فهد العتيبي / Fahad Al-Otaibi | فع / FO | fahad@wasl.org.sa | مسؤول حالات · لجنة / Case manager · committee | أمس 6:20 المغرب / Yesterday 6:20 PM | نشط |
| U-04 | سارة المطيري / Sarah Al-Mutairi | سم / SM | sarah@wasl.org.sa | مسؤولة مالية · لجنة / Finance officer · committee | اليوم 8:15 الصبح / Today 8:15 AM | نشط |
| U-05 | عبدالرحمن الشهري / Abdulrahman Al-Shehri | عش / AS | abdulrahman@wasl.org.sa | عضو اللجنة / Committee member | 3 رجب 1448 / 3 Rajab 1448 | نشط |
| U-06 | ماجد الحربي / Majed Al-Harbi | مح / MH | majed@wasl.org.sa | مسؤول حالات / Case manager | 2 رجب 1448 / 2 Rajab 1448 | نشط |
| U-07 | ريم السبيعي / Reem Al-Subaie | رس / RS | reem@wasl.org.sa | مطّلعة / Viewer | 20 جمادى الآخرة 1448 / 20 Jumada II 1448 | موقوف / Paused (**Secondary**) |
| U-08 | خالد الدوسري / Khalid Al-Dosari | خد / KD | khalid@wasl.org.sa | مسؤول مالي / Finance officer | ما دخل للحين / Not signed in yet | بانتظار القبول / Invite pending (Warning) |

Role cell = `user.title` (gendered AR) + « · لجنة» / " · committee" when the committee add-on sits on a base role; a committee-only user shows «عضو اللجنة». Rows are in seed order (U-01…U-08), not sorted by name.
**Badge «نشط» is masculine on every row** (also Noura/Amal/Sarah); the User detail uses «نشطة» for Amal → list = neutral «نشط», detail = gendered (as drawn).

**768 (user cards):** one Card per user (gap 12): top = Avatar default + name + email + Badge at the end; Separator; 2 lines label/value «الدور» / "Role" and «آخر دخول» / "Last sign-in". No ⋯ on cards. Card U-02 → Amal detail.

### 3.2 Roles & permissions tab (2016:1260 · EN 2019:6586) — no filter, no stats

- **Role cards** (5 equal cards in one row, 211 each; icon tile 40 + title + desc + count; AR right→left = admin first): = `CHARITY_ROLES` word for word ✓ (AR + EN) incl. icons `crown-1` · `clipboard-text` · `wallet-money` · `security-user` · `eye`. Counts «1 مستخدم / 3 مستخدمين / 2 مستخدمين / 4 مستخدمين / 1 مستخدم» / "1 user / 3 users / 2 users / 4 users / 1 user". (AR plural with 2 = «2 مستخدمين», as drawn.)
- **Info Alert** `info-circle`: «عضو اللجنة دور إضافي، ينضاف فوق أي دور ثاني.» / "Committee member is an add-on role on top of any other role."
- **Matrix** (custom card, see `permission-matrix.jsx` header comment): head «الصلاحية» / "Permission" + 5 role columns 112 (EN header "Committee member" wraps). 4 groups الحالات / المستفيدون / المال / الجمعية (Cases / Beneficiaries / Money / Charity), 14 rows: **identical to `CHARITY_PERMISSION_GROUPS`** (labels AR + EN and every cell checked: ticks `tick-circle`, `minus`, «إذا عضو» / "If a member", «غير مالي» / "Non-money") ✓. Read-only (no editing drawn).
- → reuse `RoleCards` + `PermissionMatrix` from `compositions/records` as is; only the counts are new (compute per role, committee = add-on count).

### 3.3 Committee tab (2016:1883 · EN 2019:7451)

Main (736):
- **Card «قاعدة اللجنة» / "Committee rule"**, head action Outline sm `edit-2` «عدّل القاعدة» / "Edit rule" → Committee rule dialog. Info rows (label start / value end, Separators):
  | Label AR / EN | Value AR / EN |
  |---|---|
  | تروح للجنة / Goes to the committee | الحالات اللي عروضها فوق 50,000 ر.س / Cases with offers above SAR 50,000 |
  | القرار / Decision | بالأغلبية · 3 من 4 / By majority · 3 of 4 |
  | مدة التصويت / Voting window | 48 ساعة من الإرسال / 48 hours from sending |
  | لو ما اكتمل التصويت / If voting isn’t complete | يرجع القرار لمديرة الجمعية / The charity admin decides |
- **Card «آخر قرارات اللجنة» / "Recent committee decisions"**: rows = icon tile `security-user` + title + meta + Soft Badge at the end:
  | Case | Title AR / EN | Meta AR / EN | Badge |
  |---|---|---|---|
  | CH-0322 | ‏CH-0322 · قسطرة القلب التشخيصية / CH-0322 · Diagnostic cardiac catheterisation | التصويت مفتوح لين 8 رجب · صوّت 2 من 4 / Voting open until 8 Rajab · 2 of 4 voted | مفتوح / Open (Info) |
  | CH-0309 | ‏CH-0309 · تثبيت فقرات قطنية / Lumbar spinal fusion | اعتمدت عرض رواء 62,400 ر.س · 3 من 4 · 22 جمادى الآخرة / Approved Rawa’s SAR 62,400 offer · 3 of 4 · 22 Jumada II | معتمد / Approved (Success) |
  | CH-0274 | ‏CH-0274 · تغيير مفصل الورك / Hip replacement | ما ناسبت العروض وأعيد النشر · 3 من 4 · 9 جمادى الأولى / Offers declined and republished · 3 of 4 · 9 Jumada I | أعيد النشر / Republished (Secondary) |
  Rows not wired → code: row → `/cases/[id]/committee` (open) or `/cases/[id]?tab=summary` (closed).

Side (360):
- **Card «الأعضاء» / "Members"**, head action Outline sm `add` «أضف عضو» / "Add member" (→ **Invite** dialog in the prototype). Rows (Avatar default + name + meta; Separators):
  | Member | Meta AR / EN |
  |---|---|
  | نورة القحطاني | مديرة الجمعية · صوّتت على 9 حالات / Charity admin · Voted on 9 cases |
  | فهد العتيبي | مسؤول حالات · صوّت على 9 حالات / Case manager · Voted on 9 cases |
  | سارة المطيري | مسؤولة مالية · صوّتت على 8 حالات / Finance officer · Voted on 8 cases |
  | عبدالرحمن الشهري | عضو اللجنة · صوّت على 7 حالات / Committee member · Voted on 7 cases |
  Verb agrees with gender (`user.gender`); role = `user.title` (not `committeeTitle`).
- **Info Alert**: «العضو يشوف العروض بدون اسم المستفيد لين تختارون المزود.» / "Members see offers without the beneficiary’s name until you choose the provider."

### 3.4 User detail · Amal Al-Ghamdi (2016:3120 · EN 2019:9027)

Actions-only row (§2). **Profile head** card: Avatar default «أغ» + name «أمل الغامدي» (title) + «انضمت 3 محرم 1447 · amal@wasl.org.sa» / "Joined 3 Muharram 1447 · amal@wasl.org.sa" + badges at the end: Soft Success «نشطة» / "Active" · Soft **Primary** «مسؤولة حالات» / "Case manager".
Main 736:
- **Card «الحساب» / "Account"** info rows: «الإيميل» Email amal@wasl.org.sa · «الجوال» Mobile ‪05•• ••• 618‬ · «آخر دخول» Last sign-in «اليوم 9:40 الصبح · الرياض» / "Today 9:40 AM · Riyadh" · «التحقق بخطوتين» Two-step verification «مفعّل · رسالة SMS» / "On · SMS" · «الدور» Role «مسؤولة حالات» / "Case manager".
- **Card «وش تقدر تسوي» / "What she can do"** (icon tile 40 + title + sub, Separators):
  | Icon | Title AR / EN | Sub AR / EN |
  |---|---|---|
  | `clipboard-text` | تنشر الحالات وتعدّلها / Publishes and edits cases | ومنها تمديد الموعد وإلغاء الحالة / Including extending the deadline and cancelling a case |
  | `profile-2-user` | تضيف المستفيدين وتعدّلهم / Adds and edits beneficiaries | وتشوف التقييم الاجتماعي / Also sees the social assessment |
  | `task` | تختار المزود / Chooses the provider | بعد موافقة اللجنة للحالات الكبيرة / After committee approval for large cases |
  | `danger` | تفتح نزاع غير مالي / Opens a non-financial dispute | النزاعات المالية للمالية والمدير / Financial disputes go to finance and the admin |
  This is the **case-manager ability summary, gendered (f)**. Other roles/genders are not drawn → code needs one list per role (from the matrix rows), AR verbs per gender (UNSURE copy; proposals in §10).
Side 360: **«آخر نشاط» / "Recent activity"** (Timeline, all done `tick-circle`):
| Title AR / EN | Meta AR / EN |
|---|---|
| أرسلت عروض CH-0322 للجنة / Sent CH-0322 offers to the committee | 6 رجب 1448 · 9:52 الصبح / 6 Rajab 1448 · 9:52 AM |
| أضافت ملاحظة لملف محمد العنزي / Added a note to Mohammed Al-Anazi’s file | 4 رجب · 2:15 العصر / 4 Rajab · 2:15 PM |
| أضافت المستفيد عبدالعزيز الشهري / Added beneficiary Abdulaziz Al-Shehri | 3 رجب · 11:05 الصبح / 3 Rajab · 11:05 AM |
| نشرت الحالة CH-0318 / Published case CH-0318 | 1 رجب · 10:20 الصبح / 1 Rajab · 10:20 AM |
(First item keeps the year, the rest drop it — as drawn.)

### 3.5 Settings › Info (2016:3516 / 768 2016:5499 · EN 2019:9680 / 2019:12930)

Form/Group cards (title Label 16, Separators between field rows; fields = Label + DS control, all State=Filled):
- **«بيانات الجمعية» / "Charity details"**: «اسم الجمعية» / "Charity name" Input «جمعية وصل الصحية» · row [«رقم الترخيص» / "Licence number" Input 4410 | «ينتهي الترخيص» / "Licence expires" **Date Field** (Hijri, Short) «12 رمضان 1449» + caption «8 فبراير 2028» / "8 February 2028"] · row [«المدينة» / "City" Select «الرياض» / Riyadh | «الحي» / "District" Select «الملقا» / Al-Malqa] · «الرقم الضريبي» / "VAT number" Input 300000000000003.
- **«الشعار» / "Logo"**: icon tile `lovely` + «شعار الجمعية» / "Charity logo" + «يطلع على الإيصالات والكشوف · PNG مربّع لين 2 ميجا» / "Shown on receipts and statements · square PNG up to 2 MB" + Outline sm `gallery` «غيّر الشعار» / "Change logo" (not wired).
- **«التواصل» / "Contact"**: row [«إيميل الجمعية» / "Charity email" info@wasl.org.sa | «الهاتف» / "Phone" 011 455 2380] · «الموقع» / "Website" wasl.org.sa.
- **«جهة الاتصال الأساسية» / "Main contact"** + desc «نبضي يتواصل معها عن الاعتماد والمستندات.» / "Nabdi contacts her about accreditation and documents." + person row Avatar «نق» + «نورة القحطاني» + «مديرة الجمعية · ‪05•• ••• 876‬» / "Charity admin · 05•• ••• 876" (read-only).
- End row: Outline «إلغاء» / Cancel · Primary «احفظ التغييرات» / Save changes → saved toast.
768: Section Select «القسم» = «معلومات الجمعية», then the same groups one column (field rows stay 2-up at 295).

### 3.6 Settings › Documents (2016:3952 · EN 2019:10353)

- **Warning Alert** `danger`: «خطاب التفويض ينتهي 30 رجب. جدّدوه قبلها عشان ما يتوقف نشر الحالات.» / "The authorisation letter expires on 30 Rajab. Renew it before then so publishing doesn’t stop."
- **Card «مستندات الاعتماد» / "Accreditation documents"** — doc rows (icon tile `document-text` + title + meta + Soft badge + button at the end):
  | Doc | Title AR / EN | Meta AR / EN | Badge | Button |
  |---|---|---|---|---|
  | licence | ترخيص المركز الوطني للقطاع غير الربحي / National Center non-profit licence | رقم 4410 · ينتهي 12 رمضان 1449 / No. 4410 · expires 12 Ramadan 1449 | ساري / Valid (Success) | Outline sm `eye` «شوف» / View |
  | vat | شهادة التسجيل في الضريبة / VAT registration certificate | ‏300000000000003 · بدون انتهاء / 300000000000003 · no expiry | ساري | «شوف» |
  | authLetter | خطاب التفويض / Authorisation letter | ينتهي 30 رجب 1448 · بعد 24 يوم / Expires 30 Rajab 1448 · in 24 days | ينتهي قريب / Expiring soon (Warning) | **Primary** sm `refresh` «جدّد» / Renew → Renew dialog |
  | authId | هوية المفوّض / Authorised person’s ID | نورة القحطاني · تنتهي 1452 / Noura Al-Qahtani · expires 1452 | ساري | «شوف» |
- **Card «حالة الاعتماد» / "Accreditation status"**: «الحالة» Status «معتمدة في نبضي» / "Approved on Nabdi" · «من» Since «14 شوال 1446 · 12 أبريل 2025» / "14 Shawwal 1446 · 12 April 2025" · «المراجعة الجاية» Next review «مع تجديد الترخيص» / "With the licence renewal".
- No save row. → `DocRow` / `DocsCardHead` in `compositions/cases/documents.jsx` fit (check its badge/action slots).

### 3.7 Settings › Bank (2016:4351 · EN 2019:11010)

- **Card «الحساب البنكي للجمعية» / "Charity bank account"**: head end = Soft Success «موثّق» / Verified + Outline sm `edit-2` «غيّر الحساب» / "Change account" → Change bank dialog. Desc «هنا ترجع المبالغ لو ألغى مزود أو انتهت حالة بدون صرف.» / "Refunds come back here if a provider cancels or a case ends without payment." Rows: «البنك» Bank «مصرف الراجحي» / Al Rajhi Bank · «الآيبان» IBAN ‪SA44 8000 •••• •••• 3961‬ · «اسم الحساب» Account name «جمعية وصل الصحية» · «تحققنا منه» / "Verified on" «14 شوال 1446 · 12 أبريل 2025».
- **Card «كيف تدفعون» / "How you pay"**: «الطريقة» Method «تحويل بنكي لحساب نبضي» / "Bank transfer to Nabdi" · «حساب نبضي» Nabdi account «البنك الأهلي · ‪SA03 1000 •••• 0457‬» / "SNB · SA03 1000 •••• 0457" · «المرجع» Reference «رقم الحالة، مثل CH-0321» / "The case number, e.g. CH-0321" · «يوصلنا خلال» Arrives within «يوم عمل» / "1 working day". Read-only (Nabdi's account can't be changed).
- **Info Alert**: «تغيير الحساب يحتاج رمز تحقق يوصل لجوال مديرة الجمعية.» / "Changing the account needs a code sent to the charity admin’s mobile."

### 3.8 Settings › Case policy (2016:4689 · EN 2019:11604)

- **«الحجز والعربون» / "Hold and deposit"**: Choice Row Switch (on) «احجزوا المبلغ في نبضي أول ما نختار عرض» + «تقدرون تغيّرونه لكل حالة» / "Hold the amount in Nabdi as soon as we choose an offer" + "You can change it per case" · Field «نسبة العربون الافتراضية» / "Default deposit" Select «30%» + help «ينصرف للمزود بعد ما يأكد الموعد» / "Paid to the provider once the date is confirmed".
- **«العروض» / "Offers"**: «مدة استقبال العروض» / "Offer window" Select «7 أيام» / "7 days" · Choice Row Switch (on) «أبي ملخص نبضي المحايد مع كل مقارنة» + «ما فيه توصية، أرقام بس» / "Show Nabdi’s neutral summary with every comparison" + "No recommendation, just figures".
- **«اللجنة» / "Committee"**: text «الحالات اللي فوق 50,000 ر.س» + «تروح للجنة · القرار بالأغلبية 3 من 4» / "Cases above SAR 50,000" + "Go to the committee · majority 3 of 4" + Outline sm `arrow-left` «عدّلها من اللجنة» / "Edit in Committee" → Committee tab.
- **«الإضافات والخصوصية» / "Extras and privacy"**: info row «سقف الإضافات» / "Extras cap" «5% من قيمة العرض · ثابت من نبضي» / "5% of the offer · set by Nabdi" · Choice Row Switch (on) «نخفي اسم المستفيد وبياناته من التقارير قبل ما توصل للمزودين» + «إلزامي، ما يتغيّر» / "We hide the beneficiary’s name and details from reports before providers see them" + "Required, can’t be changed". **Drawn with Switch State=Default** (not Disabled) → code: `disabled` + `checked` (locked) as the copy says.
- End row Cancel / Save changes → saved toast.

### 3.9 Settings › Notification prefs (2016:5057 · EN 2019:12232)

- **Info Alert**: «هذي تنبيهاتك أنتِ. تنبيهات الجمعية العامة تضبطها المديرة.» / "These are your own notifications. Charity-wide ones are set by the admin." (AR addressed to a woman: «أنتِ», «المديرة»).
- **Matrix card** (custom, like the permission matrix: label column + 3 centred columns 112): head «التنبيه» / "Notification" · «داخل البوابة» / "In portal" · «إيميل» / "Email" · «SMS». Cells = **Switch sm**. Rows (portal / email / SMS) = WAVE1_SEED_MAP §1e ✓:
  | Event AR | Event EN | Portal | Email | SMS |
  |---|---|---|---|---|
  | وصلت عروض لحالة | Offers arrived for a case | on | on | off |
  | حالة تحتاج قراركم | A case needs your decision | on | on | on |
  | تصويت اللجنة مفتوح | Committee vote open | on | on | on |
  | المزود أكّد الموعد | Provider confirmed the date | on | on | off |
  | فاتورة أو إضافة تنتظر اعتمادكم | Invoice or extra awaiting approval | on | on | on |
  | انصرفت دفعة | A payment was made | on | off | off |
  | مستند الجمعية قرب ينتهي | A charity document is expiring | on | on | off |
  | كشف الحساب الشهري | Monthly statement | **off** | on | off |
- **«أوقات الهدوء» / "Quiet hours"**: Field «ما نرسل SMS» / "No SMS" Select «من 10 الليل لين 7 الصبح» / "From 10 PM to 7 AM" + help «التنبيهات العاجلة توصل داخل البوابة على طول» / "Urgent alerts still show in the portal right away".
- End row Cancel / Save changes → saved toast.

## 4. States

None drawn for Team or Settings (no Loading / Empty / Error frames on page 2004:5 for these modules).
- **Loading:** `MODULES.team.skeleton = 'table7'` (fits Users; Roles/Committee could use `cards`); `settings` skeleton = 3 Form cards ✓ (`states.jsx`). Settings has no list → no Empty.
- **Filter with no results** (Users): not drawn → reuse the shared "no results" pattern (Cases/Beneficiaries).
- **Error:** brief §6i → shared Alert/Empty + «جرّبوا مرة ثانية».
- **Not drawn, needed:** user detail of a paused user (restore action), of the pending invite (resend / cancel invite), of yourself (no pause); a committee-only user (U-05) in Change role; document "under review" after Renew; bank "pending verification" after change; disabled (role) states of every admin-only control.

## 5. Overlays

### 5.1 Invite user (2016:8372 / EN 2019:16516) — Dialog default 512
Header: Close Ghost sm `nabdi-x`; title «ادعُ مستخدم» / "Invite a user"; desc «نرسل له رابط دخول على إيميله، يصلح 7 أيام.» / "We email a sign-in link that works for 7 days."
Fields: «الاسم» / "Name" Input «لمى الزهراني» / "Lama Al-Zahrani" · «الإيميل» / "Email" Input lama@wasl.org.sa · «الجوال» / "Mobile" Input «0554 219 730» + help «للتحقق بخطوتين» / "For two-step verification" · «الدور» / "Role" Select «مسؤولة حالات» / "Case manager" · Choice Row **Checkbox** (unchecked) «عضو في اللجنة» + «يصوّت على الحالات فوق 50,000 ر.س» / "Committee member" + "Votes on cases above SAR 50,000".
Footer: Outline «إلغاء» / Cancel · Primary «أرسل الدعوة» / "Send invite" → invited toast.
DS: mobile should be the DS Phone input (`nabdi/phone-input.jsx`, Input Group Phone) — Figma draws a plain Input (flag). The 50,000 in the help text must come from `charity.committee.threshold`.

### 5.2 Change role (2016:8516 / EN 2019:16592) — Dialog default 512
Title «غيّر دور أمل الغامدي» / "Change Amal Al-Ghamdi’s role"; desc «يتغيّر اللي تقدر تسويه على طول.» / "What she can do changes right away."
4 Choice Row **Radio** (role label + role desc = `CHARITY_ROLES` minus committee; Amal = «مسؤول الحالات» selected) + Choice Row **Checkbox** «عضو في اللجنة» + «دور إضافي فوق دورها» / "Committee member" + "An add-on to her role" (unchecked).
Footer: Cancel · Primary «احفظ الدور» / "Save role" → role toast.

### 5.3 Pause account (2016:8674 / EN 2019:16668) — Alert Dialog 440
Title «توقفون حساب أمل الغامدي؟» / "Pause Amal Al-Ghamdi’s account?"; desc «ما تقدر تدخل البوابة لين ترجعونه. حالاتها ومستفيدينها يبقون مثل ما هم.» / "She can’t sign in until you restore it. Her cases and beneficiaries stay as they are."
Footer: Outline «لا، خلّه» / "No, keep it" · **Destructive** «أوقف الحساب» / "Pause account" → paused toast.

### 5.4 Committee rule (2016:8756 / EN 2019:16696) — Dialog default 512
Title «عدّلوا قاعدة اللجنة» / "Edit the committee rule"; desc «تنطبق على الحالات اللي تنرسل بعد الحفظ.» / "Applies to cases sent after you save."
Fields: «تروح للجنة الحالات اللي عروضها فوق» / "Send to the committee when offers are above" Input «50,000 ر.س» / "SAR 50,000" (→ use `nabdi/currency-input.jsx`, Input Group Currency) · «القرار» / "Decision" Select «بالأغلبية · 3 من 4» / "By majority · 3 of 4" · «مدة التصويت» / "Voting window" Select «48 ساعة» / "48 hours" · «لو ما اكتمل التصويت» / "If voting isn’t complete" Select «تقرر مديرة الجمعية» / "The charity admin decides".
Footer: Cancel · Primary «احفظ القاعدة» / "Save rule" → rule toast.
Select options not drawn (proposals §10).

### 5.5 Renew document (2016:8886 / EN 2019:16762) — Dialog default 512
Title «جدّدوا خطاب التفويض» / "Renew the authorisation letter"; desc «نراجعه خلال يوم عمل، والقديم يبقى ساري لين ننتهي.» / "We review it within a working day. The old one stays valid until then."
**Dropzone** (`document-upload`) «اسحبوا الملفات هنا أو اختاروها من جهازكم» / "Drag files here or choose them from your device" + Outline sm «اختاروا ملف» / "Choose a file" + «ملف PDF أو صورة · لين 10 ميجا للملف» / "PDF or image · up to 10 MB each" (→ `Dropzone` in `compositions/cases/documents.jsx`, `DOC_TYPES`/`DOC_MAX_BYTES` ✓) · «ينتهي الخطاب الجديد» / "New letter expires" Date Field Hijri «30 رجب 1449» + «28 ديسمبر 2027» / "28 December 2027".
Footer: Cancel · Primary «ارفع الخطاب» / "Upload letter" → doc toast. Drawn without a chosen file (Primary enabled) → code: disable until a file + date (UNSURE).

### 5.6 Change bank (2016:9004 / EN 2019:16814) — Dialog default 512
Title «غيّروا الحساب البنكي» / "Change the bank account"; desc «لازم يكون باسم الجمعية نفسها.» / "It must be in the charity’s own name."
Fields: «البنك» / "Bank" Select «البنك الأهلي السعودي» / "Saudi National Bank" · «الآيبان» / "IBAN" Input «SA03 1000 0000 4821 9007 1135» · «اسم الحساب» / "Account name" Input «جمعية وصل الصحية» / "Wasl Health Charity" · Info Alert «نرسل رمز تحقق لجوال مديرة الجمعية ‪05•• ••• 876‬» / "We send a code to the admin’s mobile 05•• ••• 876".
Footer: Cancel · Primary «أرسل الرمز» / "Send code" → **SWAP to OTP dialog**.

### 5.7 Bank OTP (2016:9156 / EN 2019:16882) — Dialog 400
Title «اكتبوا رمز التحقق» / "Enter the verification code"; desc «أرسلناه لجوال نورة القحطاني.» / "We sent it to Noura Al-Qahtani’s mobile."
Input OTP (6 slots, Filled «482916») · caption «ما وصلك؟ نعيد الإرسال بعد 0:42» / "Didn’t get it? Resend in 0:42".
Footer: Outline «رجوع» / "Back" (→ SWAP back to Change bank) · Primary «أكّد التغيير» / "Confirm change" → bank toast. → `nabdi/otp-field.jsx` (used by forgot-password, resend timer there is 0:45).

## 6. Toasts (`nabdi/notify.js`)

| Toast | Tone / icon | AR title · body | EN title · body |
|---|---|---|---|
| invited | Success `tick-circle` | «أرسلنا الدعوة للمى» · «يصلح الرابط 7 أيام.» | "Invite sent to Lama" · "The link works for 7 days." |
| role | Success | «تغيّر دور أمل» · «صلاحياتها الجديدة تشتغل الحين.» | "Amal’s role changed" · "Her new permissions apply now." |
| paused | **Info** `info-circle` | «انوقف حساب أمل» · «ترجعونه من نفس الصفحة أي وقت.» | "Amal’s account paused" · "Restore it from the same page any time." |
| rule | Success | «انحفظت قاعدة اللجنة» · «تنطبق على الحالات الجاية.» | "Committee rule saved" · "It applies to upcoming cases." |
| saved | Success | «انحفظت التغييرات» · «بيانات الجمعية محدّثة.» | "Changes saved" · "Your charity details are up to date." |
| doc | Success | «وصلنا الخطاب» · «نراجعه خلال يوم عمل ونبلغكم.» | "We got the letter" · "We’ll review it within a working day and let you know." |
| bank | Success | «تغيّر الحساب البنكي» · «المبالغ المرتجعة توصل للحساب الجديد.» | "Bank account changed" · "Refunds now go to the new account." |

All AFTER_DELAY → close. Names are first names from the record (invited = invitee, role/paused = the user; gendered bodies «صلاحياتها» → «صلاحياته» for men). **saved** is wired from Info, Policy **and** Notification prefs (body «بيانات الجمعية محدّثة.» on all three — odd for prefs, see §11). No formal «تم» ✓.

## 7. Data drawn vs seed (demo today Tue 6 Rajab 1448 / 15 Dec 2026, 16:30)

| Item | Figma | Seed / computed | Match |
|---|---|---|---|
| Users count / result | 8 · «8 مستخدمين» | 8 users | ✓ |
| Users caption | «7 نشطين · 1 موقوف» | 6 `active` + 1 `paused` + 1 `invited` | **Mismatch** (Conflict 16) → compute «6 نشطين · 1 موقوف» (+ invite counted in its own stat) |
| Pending invitations | 1 · «خالد الدوسري · أرسلناها 5 رجب» | U-08 `invited`, `invitedOn` 5 Rajab ✓ | ✓ |
| Committee members / rule | 4 · 3 of 4 | `charity.committee` memberIds 4, majority 3 ✓; `users.filter(committee)` = U-01, U-03, U-04, U-05 ✓ | ✓ |
| Two-step | «7 من 8 · كل الحسابات النشطة» | `twoStep` true for 7 (incl. paused Reem), Khalid false | count ✓; caption loose (Reem paused) |
| Rows (name, email, initials, title, status) | as §3.1 | `users.js` ✓ all 8 (titles gendered ✓, U-05 role null ✓) | ✓ |
| Last sign-in | Now · Today 9:40 · Yesterday 6:20 PM · Today 8:15 · 3 Rajab · 2 Rajab · 20 Jum II · never | `lastSignIn` 6 Rajab 16:30 (= DEMO_NOW → «الحين») · 6 Rajab 09:40 · 5 Rajab 18:20 · 6 Rajab 08:15 · 3 Rajab 12:00 · 2 Rajab 12:00 · 20 Jum II 12:00 · null | ✓ (rule: same minute = now; today; yesterday; else date) |
| Role card counts | 1 · 3 · 2 · 4 · 1 | admin U-01 · caseManager U-02/03/06 · finance U-04/**U-08 (invited)** · committee 4 · viewer U-07 (paused) | ✓ (counts include paused + invited) |
| Members «صوّتت على 9 / 9 / 8 / 7 حالات» | per member | **no source** (only CH-0322 votes in seed) | **Aggregate** → seed `votedCount` per member (or show computed history; UNSURE) |
| Committee rule card | 50,000 · 3 of 4 · 48 h · admin decides | `charity.committee` threshold 5,000,000 halalas · majority 3 · members 4 · hours 48 ✓; no field for "if incomplete" | add `onIncomplete: 'admin'` |
| CH-0322 decision | «لين 8 رجب · صوّت 2 من 4» | `committee.closesAt` 8 Rajab 09:52 ✓; seed **3 votes** (U-03, U-04, U-05; Noura left) | **Mismatch** → computed «صوّت 3 من 4» (vote page B shows 3 of 4 too) |
| CH-0322 title | «قسطرة **القلب** التشخيصية» | seed «قسطرة **قلبية** تشخيصية» | Conflict 19 → seed title |
| CH-0309 decision | «اعتمدت عرض رواء 62,400 ر.س · **3 من 4** · **22** جمادى الآخرة» | `committeeDecision` {approved, **4 of 4**}, no date; `chosenOn` **20** Jum II | **Mismatch** (Conflict 13) + date 22 is **after** the choice on 20 → add `on: h(JUM2, 20)` (or 19) and keep 4 of 4 / or align to 3 of 4 (decide) |
| CH-0274 decision | «ما ناسبت العروض وأعيد النشر · 3 من 4 · 9 جمادى الأولى» | `committeeDecision` {declined, votes 3, on 9 Jum I}, status `republished` ✓ (no `of` → use members 4) | ✓ |
| Rawa short name | «رواء» / "Rawa’s" | `P-RAWA.short` ✓ | ✓ |
| Amal joined | 3 محرم 1447 | `joinedOn` h(1,3,1447) = 2025-06-28 ✓ | ✓ |
| Amal mobile / 2-step | ‪05•• ••• 618‬ · «مفعّل · رسالة SMS» | `mobileMasked` ✓ · `twoStep: true` (no method field) | add `twoStepVia: 'sms'` (or constant) |
| Amal last sign-in city | «· الرياض» | no field | add `lastSignInCity` (or charity city) |
| Amal activity 1 | sent CH-0322 to committee 6 Rajab 9:52 | `CH-0322.committee.sentBy` = **U-01** at 09:52 | **Mismatch** (Conflict 14) |
| Amal activity 2 | note on Mohammed Al-Anazi 4 Rajab 2:15 PM | `B-0128.note` by U-02, on 4 Rajab (date only) ✓ | time missing |
| Amal activity 3 | added Abdulaziz Al-Shehri 3 Rajab 11:05 | `B-0155.addedOn` 3 Rajab ✓, no `addedBy`/time | partial |
| Amal activity 4 | published CH-0318 1 Rajab 10:20 | `CH-0318.publishedBy` = **U-01**, `publishedAt` 1 Rajab **13:15** | **Mismatch** |
| → activity source | 4 items | store `log` entries have **no user** (`logEvent` = `{ at, type, …}`) | seed a per-user activity list (fixed demo items) + add `by` to `logEvent` for new actions |
| Charity info | name, licence 4410, 12 Ramadan 1449 (8 Feb 2028), Riyadh / Al-Malqa, VAT, email, phone, website, contact Noura | `charity.js` ✓ all | ✓ |
| Contact mobile masked | ‪05•• ••• 876‬ | U-01 `mobile` '0551 234 876' (unmasked) | mask with `maskMobile` (records index) |
| Documents | licence / vat / authLetter (30 Rajab 1448, in 24 days) / authId (Noura, 1452) | `charity.documents` ✓; 6 Rajab → 30 Rajab = 24 days ✓; no status/file fields | ✓ (status computed: ≤ 30 days → Expiring soon, UNSURE threshold) |
| Accredited since | 14 Shawwal 1446 · 12 April 2025 | `accreditedOn` ✓ (2025-04-12) | ✓ |
| Bank | Al Rajhi · SA44 8000 •••• •••• 3961 · verified 14 Shawwal 1446 | `charity.bank` ✓ (no account-name field → charity name) | ✓ |
| Nabdi account | البنك الأهلي · SA03 1000 •••• 0457 | `charity.nabdiHold` ✓ | ✓ |
| Change-bank sample | SNB · SA03 1000 0000 4821 9007 1135 | form sample only (not seeded) ✓ | — |
| Renew sample date | 30 Rajab 1449 = 28 Dec 2027 | Umm al-Qura ✓ | ✓ |
| Policy | hold on · 30% · 7 days · summary on · cap 5% fixed · anonymise locked | `charity.policy` ✓ | ✓ |
| Notification prefs | §3.9 matrix + quiet hours 22–07 | **not in the store** (WAVE1_SEED_MAP §1e only) | add `prefs.notifications[userId]` + `quietHours` to seed |
| Sidebar counts | 3 · 2 · 4 | compute | — |

## 8. Business rules visible

- **Roles:** one base role (admin · case manager · finance · viewer) + optional **committee add-on**; committee-only member allowed (U-05, no base role — Conflict 15). Changing a role applies immediately.
- **Invite:** name, email, mobile (for 2-step), role, committee add-on; email link valid **7 days**; the invitee shows as «بانتظار القبول» until they sign in.
- **Pause:** the user can't sign in; their cases and beneficiaries stay; restore from the same page.
- **Committee rule:** offers above a threshold (50,000 SAR) go to the committee; majority 3 of 4; 48 h window from sending; incomplete votes → the admin decides; changes apply to cases **sent after saving** (never retroactive). Members never see the beneficiary's name before the provider is chosen.
- **Documents:** expiry warning + Renew; the old letter stays valid until Nabdi reviews the new one (1 working day). Expired authorisation letter = publishing stops (alert copy) — not enforced anywhere yet.
- **Bank:** account in the charity's own name; refunds go here; change needs a 6-digit OTP to the **admin's** mobile; Nabdi's hold account is shown read-only; reference = case number; arrives within 1 working day.
- **Case policy:** hold by default (per-case override in Publish), default deposit 30% (used by `caseDepositPct` when a case has none), offer window 7 days (`emptyCaseForm` deadline), neutral summary on, extras cap 5% **fixed**, anonymisation **locked on**. Committee threshold edited only in Team › Committee.
- **Notification prefs:** per user (own); 8 events × portal / email / SMS; SMS quiet hours (urgent still in portal). Charity-wide prefs belong to the admin (not drawn).

### Roles (flows 20 «Invite / change role / pause» admin · 21 «Committee rule» admin · 22 «Charity profile + documents renewal» admin · 23 «Bank account + case policy» admin (finance read) · 24 «Notification preferences» all (own) · admin (charity-wide))

| Action | Ability (roles.js) | Who | Note |
|---|---|---|---|
| See Team (users, roles, committee, user detail) | — (none today) | all (read) — proposal | not stated; the matrix is public info. UNSURE: viewer/finance may only see Users |
| Invite / change role / pause / restore / resend invite | `manageTeam` (matrix) | admin | already on the route actions ✓; disabled + tooltip for others |
| Add committee member | `manageTeam` | admin | |
| Edit committee rule | `committeeRule` (EXTRA) | admin | |
| Edit charity info / logo, renew documents | `editCharity` (matrix) | admin | others: read-only fields (DS Input disabled) |
| Change bank account | `editCharity` | admin | the OTP goes to the **admin's** mobile, so the actor must be admin anyway |
| See bank + policy | — | admin, finance (read) — proposal; case manager / viewer: read too (UNSURE) or hide those sections | flow 23 says only "finance read" |
| Save case policy | `casePolicy` (EXTRA) | admin | |
| Own notification prefs | `ownNotificationPrefs` (EXTRA) | all | |
| Charity-wide prefs | `charityNotificationPrefs` (EXTRA) | admin | no UI drawn |

Guards (proposal): you can't pause or demote yourself; there must always be ≥ 1 active admin; at least `majority` committee members must remain (removing below 3 blocks the rule) — UNSURE, not drawn.

## 9. Flow (prototype links in scope: Team 80 + Settings 110 + Overlays 54 = **244**; AR and EN mirror each other; Language Switch on every full frame each way)

- **Team tabs:** each tab frame → the other two (1440 only).
- «ادعُ مستخدم» (1440 on all 3 tabs + 768 round) → Invite; Committee «أضف عضو» → **Invite**; «عدّل القاعدة» → Committee rule.
- Users row **U-02 only** (1440 + 768 card) → User Amal.
- User Amal: «غيّر الدور» → Change role; «أوقف الحساب» → Pause; sidebar «الفريق والصلاحيات» → Users.
- **Settings sub-nav:** each section → the other four (1440). Info / Policy / Notifications «احفظ التغييرات» → saved toast (also 768 Info). Documents «جدّد» → Renew. Bank «غيّر الحساب» → Change bank. Policy «عدّلها من اللجنة» → Team › Committee.
- Sidebar on every frame: Team & roles / Notifications / Settings / Help → their frames (1440 → 1440, 768 → 768).
- Dialogs: Close / Cancel / «لا، خلّه» → CLOSE_OVERLAY; primaries → SWAP to their toast; Change bank «أرسل الرمز» → SWAP OTP; OTP «رجوع» → SWAP Change bank; OTP «أكّد التغيير» → SWAP bank toast. Toasts AFTER_DELAY → close.
- **Not wired** (code must): user rows/cards other than Amal → `/team/users/[id]`; table ⋯ row menus; 768 filter button; Users filters; Committee decision rows → the case; member rows → user detail; Settings 768 Section Select (and 768 for the 4 other sections); Settings «إلغاء»; «غيّر الشعار»; documents «شوف»; the user-detail breadcrumb «الفريق والصلاحيات» (only the Language Switch is wired in the header; the log's "re-linked" refers to the sidebar label); Roles/Committee/User detail at 768 (same content, one column).
- Proposed ⋯ menu (users): «افتح» · «غيّر الدور» · «أوقف الحساب» (or «رجّع الحساب» when paused; «أعد إرسال الدعوة» · «ألغِ الدعوة» when invited).

## 10. Gaps vs DS / code

1. All routes are `<ModulePage />` placeholders → new `src/components/modules/team/` (list with 3 tabs, user detail, 4 dialogs) and `src/components/modules/settings/` (5 sections + 3 dialogs) + `src/lib/domain/team.js` (`teamStats`, `roleCounts`, `userRow`, `lastSignInLabel`, `committeeDecisions`, `abilitiesFor(user)`) + `src/lib/domain/team-actions.js` / `settings-actions.js` (`inviteUser`, `changeRole`, `pauseUser`, `restoreUser`, `saveCommitteeRule`, `saveCharityInfo`, `renewDocument`, `changeBank` (2-step with OTP), `savePolicy`, `saveNotificationPrefs`), each `logEvent` + toast.
2. **Committee rule isn't read by the domain:** `committeeRequired` / `needsCommittee` use the constant `COMMITTEE_THRESHOLD`, `defaultVotingDeadline` uses `COMMITTEE_HOURS`, `committeeOutcome` defaults members 4. Only `offers.js` reads `charity.committee.majority`. Saving the rule must flow → make them read `state.data.charity.committee` (threshold, majority, members, hours) — shared plumbing (main chat). Same for `policy.neutralSummary` (unused: the Compare page always shows the summary) and `policy.extrasCapPct` (read in payment-tab only; `EXTRAS_CAP_PCT` elsewhere — it's fixed, so fine).
3. **Store gaps:** notification prefs + quiet hours per user; `charity.committee.onIncomplete`; per-member `votedCount` (or history); per-user activity (seed list + `by` on `logEvent`); user `twoStepVia`, `lastSignInCity`; document `status` / `file` / pending renewal; bank `pending` state; invite fields `mobile`.
4. **Day-part time helper** missing: Figma uses «الصبح / العصر / المغرب» (+ «الليل» in quiet hours) and «الحين / اليوم / أمس»; `formatTime` returns «9:40 ص». Add `formatClock(iso, locale)` + `lastSeenLabel(iso, now)` in `src/lib/format.js` (proposal: 05–11:59 الصبح, 12–14:59 الظهر, 15–17:59 العصر, 18–19:59 المغرب, 20–04:59 الليل; 2:15 PM = «العصر» in Figma → boundary 14:00 for العصر, UNSURE).
5. **Messages:** `team.json` / `settings.json` hold only titles, tabs and 3 actions → add every string in §3–§6 (AR + EN) — main chat.
6. **"What she can do" list** exists only for a case manager (f). Need per-role lists + AR gender forms; proposal = derive from `CHARITY_PERMISSION_GROUPS` rows the user can do, with a short AR verb per row per gender (UNSURE copy, list for review).
7. **Settings nav:** Figma draws custom SubNav rows (accent fill, primary text) — `SectionNav` uses DS Sidebar Item (Active = accent/primary in the DS too); reuse `SectionNav` (it already swaps to the «القسم» Select below 1024 and routes with `href`).
8. **Notification prefs matrix** = custom card like the permission matrix, cells = Switch sm → reuse the `permission-matrix.jsx` layout (label column + 112 centred columns, sticky label + sideways scroll below 1024) with Switch cells; no composition exists yet.
9. **Invite mobile** drawn as a plain Input → use DS Phone input (`nabdi/phone-input.jsx`); **committee threshold** drawn as a plain Input «50,000 ر.س» → use `nabdi/currency-input.jsx`. Flag both to design (rule 6).
10. **Select options not drawn:** Invite/role Select (4 base roles; label gender? Figma shows «مسؤولة حالات» for Lama — invite has no gender field → use the neutral role labels «مسؤول الحالات» from `CHARITY_ROLES`, UNSURE); Users filters (roles: the 4 + «عضو اللجنة»; statuses: نشط · موقوف · بانتظار القبول); decision (proposal «بالأغلبية · 3 من 4» · «بالإجماع · 4 من 4»); window («24 ساعة» · «48 ساعة» · «72 ساعة»); if incomplete («تقرر مديرة الجمعية» · «نمدد التصويت 24 ساعة»); deposit `DEPOSIT_OPTIONS` 20/30/40/50 % ✓; offer window (proposal 3 · 5 · 7 · 10 · 14 أيام); quiet hours (proposal «من 10 الليل لين 7 الصبح» · «من 11 الليل لين 6 الصبح» · «بدون أوقات هدوء»); banks (text-only list, rule 11); city/district.
11. **OTP:** demo accepts any 6 digits (or only 482916, UNSURE); resend countdown 0:42 here vs 0:45 in auth — reuse `OtpField` with a `seconds` prop.
12. **Documents «شوف»** → open a generated placeholder PDF (`documentPdf`, `withBase()`), or a Sheet (UNSURE); after Renew the row needs a state («نراجعه» Info badge) — not drawn.
13. **Change logo** → `nabdi/file-upload.jsx` / `photo-tile.jsx` (PNG ≤ 2 MB, square) — not drawn beyond the button; rule 11 (no logos) only concerns brand/payment logos, the charity's own logo is allowed (printed docs keep the hospital identity in payments; here the charity logo goes on receipts/statements).
14. **Pause → Restore / Invite pending** detail variants and actions not drawn (`routes.js` actions are static: pause + change role) → route actions need a per-record override (paused → «رجّع الحساب» / "Restore account"; invited → «أعد إرسال الدعوة» / "Resend invite"), proposal copy UNSURE.
15. **Loading skeleton:** `team` = `table7` (Users fits: stats + 7 rows?) — the Users frame has 4 stat cards above the table → use `finance`-like (stats + table) kind; Roles/Committee/Settings have no drawn loading.
16. 768 only drawn for Users and Settings Info → Roles (5 cards → 2-up grid + matrix scroll), Committee + User detail (Main then Side), other Settings sections = one column under the Section Select.

## 11. Oddities / AR-EN differences / UNSURE

- **Users caption «7 نشطين · 1 موقوف»** while the rows show 6 active + 1 paused + 1 invited (Conflict 16); «كل الحسابات النشطة» for 7 of 8 counts the paused Reem.
- **DESIGN_LOG "Wave 7 choices" says «Majed finance»**; Figma (and seed) draw Majed as **case manager** and Khalid as finance (role cards: case 3, finance 2). Figma wins — the log line is wrong.
- **CH-0322 «صوّت 2 من 4»** vs seed 3 votes and the vote page (Conflict 11). **CH-0309 «3 من 4 · 22 جمادى الآخرة»** vs «4 من 4» on Offers › Chosen and the choice on 20 Jum II (Conflict 13; the date is after the choice). **CH-0322 title** «القلب التشخيصية» (Conflict 19). **Amal sent CH-0322** vs Noura on the vote page (Conflict 14). **Amal published CH-0318 at 10:20** vs seed Noura 13:15 (new).
- Committee card «يرجع القرار لمديرة الجمعية» vs dialog option «تقرر مديرة الجمعية» (same value, two phrasings; EN both "The charity admin decides"). Both feminine «مديرة» because Noura is the admin — compute from the admin's gender.
- «أضف عضو» opens the **Invite** dialog (a new user) — adding an existing user to the committee would rather be the Change role checkbox; proposal: a small picker of active users without the add-on, else invite (UNSURE).
- Invite Role Select shows the **gendered title** «مسؤولة حالات» (EN "Case manager"); invite has no gender field.
- Badge «نشط» masculine in the list for women; detail «نشطة».
- Matrix and role copy = `charity-permissions.js` word for word (AR + EN) ✓; role card counts read «2 مستخدمين» (AR dual not used).
- Notification prefs alert addresses a woman («أنتِ»; «المديرة») — compute from the signed-in user's gender (for an admin the second sentence is odd: she *is* the admin; UNSURE whether admin sees a charity-wide toggle instead).
- The **saved** toast body «بيانات الجمعية محدّثة.» / "Your charity details are up to date." is reused for Policy and Notification prefs saves (wired so). Keep, or propose «سياسة الحالات محدّثة.» / «تنبيهاتك محدّثة.» (UNSURE).
- Gregorian under Hijri is written with **AR month names** («8 فبراير 2028», «28 ديسمبر 2027», «12 أبريل 2025») and EN long months ("8 February 2028") — brief §6a says Latin-only short («8 Feb 2028»). Same oddity as Payments (`GregorianCaption localized` covers the Figma form).
- Anonymise Switch drawn **enabled** (State=Default) although «إلزامي، ما يتغيّر» → code: disabled + checked.
- EN Policy committee line "Go to the committee · majority 3 of 4" (imperative-ish) vs AR «تروح للجنة · القرار بالأغلبية 3 من 4»; EN Bank reference "The case number, e.g. CH-0321".
- EN breadcrumb **"Team and roles"** (use «Team & roles», brief §5c) and EN Settings crumb **"Charity details"** while the EN sidebar says **"Settings"** (`nav-config.js`).
- Settings Info AR 1440 frame is 1272 high vs EN 1240 (content height only).
- Users table column layer names are DS leftovers («Col / Patient», «Col / Doctor», filter «Clinic») — ignore.
- Amal activity meta: first item has the year («6 رجب 1448 · 9:52 الصبح»), the rest not.
- OTP resend 0:42 (auth 0:45); OTP dialog is 400 wide (DS Dialog sm).
- Renew dialog Primary «ارفع الخطاب» enabled with no file chosen (as drawn).
