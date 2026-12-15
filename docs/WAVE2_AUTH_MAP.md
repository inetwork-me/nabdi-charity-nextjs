# WAVE 2 · Auth & registration map (Figma file A `mqkEvch7scUonu6o3p8nV1`, page «Auth & registration» 4:2)

Read-only map for coding Wave 2. Source = Figma (get_metadata / get_design_context / get_screenshot / get_interaction_context, 2026-12-15) + the Figma `en-dict` text node 4:17 (exact AR→EN pairs used to build the EN frames) + DESIGN_LOG "Wave 1 Auth" / "Wave 1 choices" + brief §6g.
AR copy below is copied from the Figma text nodes character for character. EN copy = en-dict 4:17, corrected where the EN frames differ (marked **EN frame**).

## 0. Sources looked at

- Figma: page 4:2 metadata (all ids confirmed), design context of AR 1440 frames/bodies (Sign in 16:4240, Charity details 16:5086, Documents body 17:5106, Docs complete body 17:5758, Review body 17:6414, Under review body 18:7543, Approved body 18:7866, Forgot 19:7105, Verify 19:7428, New password 19:7760, Sign in error 20:8718, Documents empty 20:8406, Upload failed 20:8930, Request returned 20:9325, Upload dialog 21:9198, Saved alert 21:9351, Terms 21:9451, Toasts 21:9577 / 9600 / 9623 / 9652 / 9675), screenshots (Sign in loading 20:8209, AR tablet Sign in 16:4879, AR tablet Documents 17:5435, EN Sign in 23:7897, EN Charity details body 23:8355, EN Upload failed body 24:12503, EN Approved body 24:10238, EN Upload dialog 24:12976, EN Saved alert 24:13041), interactions of the whole page (200 links), en-dict 4:17.
- Disk: `scripts/auth-kit.js`, `docs/DESIGN_LOG.md` (lines 88–99, 241–245), `CODE_CHAT_CHARITY_PORTAL_V1_BUILD.md` §6g.
- Code: `src/components/ui/{button,input,input-otp,checkbox,alert,badge,progress,field,spinner,dialog,sonner}.jsx`, `src/components/nabdi/{password-input,phone-input,date-field,date-picker,file-upload,otp-field,stepper,responsive-dialog,notify,language-switch,choice-row,responsive-select,logo-tile}.jsx`, `src/components/portal/compositions/shared/{step-indicator,meter-bar}.jsx`, `src/components/portal/compositions/cases/documents.jsx`, `src/components/portal/icon-tile.jsx`, `src/components/portal/auth/auth-placeholder.jsx`, `src/components/icons.jsx` (icon presence), `src/app/[locale]/(auth)/{sign-in,register,register/status,forgot-password}/page.jsx`, `public/brand/*`.

## 1. Frame ids (confirmed with get_metadata)

| Screen | AR 1440 | AR 768 | EN 1440 | EN 768 | Body (AR 1440 / EN 1440) |
|---|---|---|---|---|---|
| Sign in | 16:4240 | 16:4879 | 23:7897 | 23:8132 | 16:4374 / 23:7918 |
| Register · Charity details | 16:5086 | 16:5725 | 23:8334 | 23:8695 | 16:5220 / 23:8355 |
| Register · Documents 3 of 4 | 17:4972 | 17:5435 | 23:9038 | 23:9363 | 17:5106 / 23:9059 |
| Documents complete 4 of 4 | 17:5737 | 17:6017 | 23:9656 | 23:9949 | 17:5758 / 23:9677 |
| Register · Review | 17:6280 | 17:6798 | 24:9220 | 24:9549 | 17:6414 / 24:9241 |
| Under review | 18:7409 | 18:8052 | 24:9851 | 24:10042 | 18:7543 / 24:9872 |
| Approved | 18:7732 | 18:8230 | 24:10217 | 24:10407 | 18:7866 / 24:10238 |
| Forgot password | 19:6971 | 19:7953 | 24:10585 | 24:11170 | 19:7105 / 24:10606 |
| Verify code | 19:7294 | 19:8123 | 24:10771 | 24:11334 | 19:7428 / 24:10792 |
| New password | 19:7626 | 19:8312 | 24:10972 | 24:11513 | 19:7760 / 24:10993 |

States (1440 only, section 20:8187): Sign in loading 20:8188 / EN 24:11698 · Documents empty 20:8385 / EN 24:11929 · Sign in error 20:8697 / EN 24:12248 · Upload failed 20:8909 / EN 24:12482 · Request returned 20:9191 / EN 24:12794.
Overlays (section 21:9087): Upload document 21:9198 / EN 24:12976 · Saved for later 21:9351 / EN 24:13041 · Terms 21:9451 / EN 24:13065 · Toasts AR 21:9577 saved / 21:9600 uploaded / 21:9623 sent / 21:9652 code / 21:9675 password; EN 24:13098 / 24:13125 / 24:13141 / 24:13157 / 24:13184.

## 2. Shared page frame (all auth screens)

No portal shell (no sidebar/header). Background `--background` (#f6f2fc).

### 1440 (desktop, ≥ 1024)
- Horizontal: **Brand panel** fixed **520 w**, full height, fill `--primary`, padding 56, column `justify-between`, gap 32 + **Form side** (flex-1, padding 40 top/bottom · 64 sides, gap 32, min-h 900).
- Brand panel sits at the **inline end** (AR: left; EN: right). Form side at the start.
- Brand panel top group (gap 20, aligned to the start):
  1. Nabdi logo **On dark**, 120 × 49 (`public/brand/nabdi-logo-mark-on-dark.svg`, UNSURE that the "mark" file is the full heart+pulse logo drawn here; ratio matches).
  2. Title Heading 1 (36/56 Bold) primary-foreground: «بوابة الجمعيات الخيرية» / "Charity Portal".
  3. Text Body lg (18/32): «اربطوا جمعيتكم بمستشفيات ومراكز معتمدة، وخلّوا تكلفة علاج مستفيديكم واضحة من أول عرض.» / "Connect your charity with approved hospitals and centres, and see the cost of each treatment clearly from the first offer."
  4. Points (column gap 16; each row icon 20 primary-foreground + Body 16/28 text, gap 12):
     - `shield-tick` «تنشرون حالة المستفيد بدون اسمه أو هويته» / "Publish a case without the patient’s name or ID"
     - `receipt-2` «تقارنون عروض مفصّلة بالبنود من مزودين معتمدين» / "Compare itemised offers from approved providers"
     - `wallet-money` «تدفعون على مراحل، والمبلغ محجوز في نبضي لين يتنفّذ العلاج» / "Pay in stages, with the amount held in Nabdi until treatment is done"
- Brand foot (bottom, Caption 12/20): «© 2026 نبضي · بوابة الجمعيات» / "© 2026 Nabdi · Charity Portal".
- Form side Top bar: only the **Language Switch** (DS `nabdi/language-switch.jsx` `LanguageSwitch`; AR shows "English", EN shows «العربية», `global` icon), aligned to the inline **end** of the form side (next to the brand panel). No logo on desktop (it is in the brand panel).
- Middle → Body column, gap 24, width **440** (Sign in, Forgot, Verify, New password), **720** (Register steps 1–3 + Documents states), **520** (Under review, Approved, Request returned). Simple forms + status pages are vertically centred; Register pages start at the top (body y = 0, page grows: Charity details frame 1506 h, Documents 1046 h, Review 977 h).

### 768 (tablet, < 1024)
- No brand panel. Form side full width, padding 32 top/bottom · 40 sides, min-h 1024.
- Top bar `justify-between`: **Nabdi logo On light 104 w** at the inline start (AR right / EN left) + Language Switch at the inline end.
- Body width **600**, same contents and copy as 1440 (centred vertically for short pages).
- Brand foot © line is not shown at 768.

## 3. Screens

Conventions: "→" = prototype link destination. Arabic button rows: primary rightmost. Field = DS `ui/field.jsx` (`Field` + `FieldLabel` Label sm 14 Medium + control + hint Caption 12 muted; Gregorian caption uses EN Caption Inter 12/16). Inputs are DS `Input` size default (h 36) at 1440 AND 768 (UNSURE whether code should use `xl` below md; Figma keeps default at 768). Cards = DS `Card`-style group: bg card, 1 px border, radius-xl (14), padding 20 × 24, gap 16 (Form/Group card with `Separator` between field rows — nabdi-form-groups rule).

### 3.1 Sign in (16:4240 / 16:4879 · EN 23:7897 / 23:8132)
Body 440, gap 24:
1. Title block (gap 8): Heading 2 (30/48 SemiBold) «أهلًا فيكم» / "Welcome back"; Body muted «سجّلوا دخولكم عشان تتابعون حالات جمعيتكم وعروضها.» / "Sign in to follow your charity’s cases and offers."
2. Card «Sign in form» (padding 24, gap 20):
   - Field «البريد الإلكتروني أو رقم الجوال» / "Email or mobile number" → `Input`, filled value `noura@wasl.org.sa` (filled, not placeholder).
   - Field «كلمة المرور» / "Password" → `nabdi/password-input.jsx` `PasswordInput` (eye icon at the inline end), filled `••••••••••`.
   - Remember row (`justify-between`): Checkbox row (DS `ChoiceRow` control=checkbox, **checked**) «خلّني مسجّل» / "Keep me signed in" at the start; Button **link sm** «نسيت كلمة المرور؟» / "Forgot password?" at the end → Forgot password.
   - Button default, full width «سجّل الدخول» / "Sign in" → Sign in loading state (20:8188), then (demo) seeded portal.
3. «New charity» box: bg `--primary-soft`, radius-xl, padding 16 × 24, gap 12, centred. Body sm centred «جمعيتكم جديدة على نبضي؟ سجّلوها وتوصلكم الموافقة خلال يوم عمل.» / "New to Nabdi? Register your charity and get approved within one working day."; Button **outline** full width, icon `add` «سجّلوا جمعيتكم» / "Register your charity" → Register · Charity details.

State · **Sign in loading** (20:8188, EN 24:11698): identical, primary button shows the DS Button `loading` (Spinner at the start, disabled, opacity 80): «سجّل الدخول» / "Sign in" with spinner. No link out of this frame (code: after the fake delay go to the seeded Dashboard).

State · **Sign in error** (20:8697, EN 24:12248): same page, plus at the top of the card an **Alert destructive** (`ui/alert.jsx` variant `destructive`, icon `info-circle`, title only): «البريد أو كلمة المرور غلط. باقي لكم 3 محاولات، وبعدها ينقفل الدخول 15 دقيقة.» / "Wrong email or password. You have 3 tries left before sign-in locks for 15 minutes." The **password** input is invalid (border destructive + destructive focus ring = `aria-invalid`); email field stays normal. Links: Forgot → Forgot password, Register → Charity details.

### 3.2 Register · Charity details — step 1 of 3 (16:5086 / 16:5725 · EN 23:8334 / 23:8695)
Body 720, gap 24:
1. Title block: «سجّلوا جمعيتكم» / "Register your charity"; subtitle «ثلاث خطوات، وبعدها نراجع طلبكم خلال يوم عمل ويوصلكم الرد برسالة.» / "Three steps. We review your request within one working day and send you the result by message."
2. Step indicator (`compositions/shared/step-indicator.jsx` `StepIndicator`, connector `line`, 3 steps): 1 «بيانات الجمعية» / "Charity details" (current) · 2 «المستندات» / "Documents" · 3 «المراجعة والإرسال» / **EN frame "Review"** (en-dict still says "Review & submit"; log: shortened because it clipped at 768). Markers 28, current = primary + number, pending = card + border + muted number, done = primary + `tick-circle` 16. At 768 all three labels are still visible in Figma (UNSURE vs. StepIndicator `compactLabels`, see Oddities).
3. Group «الجمعية» / "Charity" (Title 18/30):
   - Row: Field «اسم الجمعية» / "Charity name" → Input `جمعية وصل الصحية الخيرية` / "Wasl Health Charity" (full width).
   - Separator.
   - Row (2 cols): «رقم الترخيص» / "Licence number" → Input `4410`, hint «من المركز الوطني لتنمية القطاع غير الربحي» / "From the National Center for Non-Profit Sector" · «ينتهي الترخيص في» / "Licence expires on" → **DateField** (`nabdi/date-field.jsx`, Hijri, `calendar-1` icon at the end) value «12 رمضان 1449» / "12 Ramadan 1449", Gregorian caption under it `2 Feb 2028` (Inter caption, both languages).
   - Separator.
   - Row: «المدينة» / "City" → **Select** (`ResponsiveSelect` / `ui/select`, chevron `arrow-down-2`) value «الرياض» / "Riyadh" · «الرقم الضريبي» / "VAT number" → Input `300000000000003`, hint «15 رقم، يبدأ وينتهي بـ 3» / "15 digits, starts and ends with 3".
4. Group «المفوّض بالتواصل» / "Authorised contact", desc Body sm muted «هذا الشخص يصير مدير الجمعية في البوابة، ويقدر يضيف فريقه بعد الاعتماد.» / "This person becomes the charity admin in the portal and can add the team after approval."
   - Row: «الاسم الكامل» / "Full name" → `نورة القحطاني` / "Noura Al-Qahtani" · «المسمى الوظيفي» / "Job title" → `مديرة الجمعية` / "Charity director".
   - Separator. Row: «رقم الجوال» / "Mobile number" → `0551 234 876` (plain Input in Figma; code: `nabdi/phone-input.jsx` `PhoneInput`, UNSURE — Figma shows no +966 prefix) · «البريد الإلكتروني» / "Email" → `noura@wasl.org.sa`.
   - Separator. Row: «رقم الهوية الوطنية» / "National ID number" → `1087654321` (full width).
5. Group «بيانات الدخول» / "Sign-in details": Row «كلمة المرور» / "Password" → PasswordInput `••••••••••`, hint «8 أحرف على الأقل، فيها رقم وحرف» / "At least 8 characters, with a number and a letter" · «أكّد كلمة المرور» / "Confirm password" → PasswordInput `••••••••••`.
6. Terms row (`justify-between`): ChoiceRow checkbox (**checked**) «أوافق على شروط بوابة الجمعيات وسياسة الخصوصية» / "I agree to the Charity Portal terms and privacy policy" at the start; Button **link sm** «اقرأ الشروط» / "Read the terms" at the end → opens **Terms dialog** (overlay).
7. Actions: primary «كمّل» / "Continue" → Documents (3 of 4); outline «احفظ وكمّل بعدين» / "Save and continue later" → opens **Saved for later** alert. AR: `justify-between` (كمّل at the right edge, outline at the left edge). EN: both right-aligned, outline then primary.
8. Button link sm «عندكم حساب؟ سجّلوا دخولكم» / "Have an account? Sign in" → Sign in (sits at the inline **end**: AR left, EN right).

All values are **filled demo values** (no placeholders drawn on this screen). Checkboxes drawn checked.

### 3.3 Register · Documents — 3 of 4 (17:4972 / 17:5435 · EN 23:9038 / 23:9363)
1. Title «سجّلوا جمعيتكم» / "Register your charity"; subtitle «ارفعوا المستندات الأربعة، ونتحقّق منها مع الجهات الرسمية.» / "Upload the four documents and we will check them with the official bodies."
2. StepIndicator current = 2 (step 1 done with tick, connector 1→2 primary, 2→3 border).
3. Card «Required documents» (padding 20 × 24, gap 12) = `RequiredDocsHead` + `DocList` from `compositions/cases/documents.jsx`:
   - Head: Title «المستندات المطلوبة» / "Required documents" + count chip (warning-soft pill) «3 من 4» / "3 of 4".
   - Desc «ملف PDF أو صورة واضحة، وحجم كل ملف لين 10 ميجا.» / "PDF or a clear photo, up to 10 MB each."
   - MeterBar 6 px, 75 %.
   - Separator, then 4 DocRows (IconTile 40 `document-text`, name Label 16, meta Caption, Badge soft, sm button), separators between:
     1. «ترخيص الجمعية» / "Charity licence" — meta «ملف PDF · 1.2 ميجا · ساري لين 12 رمضان 1449» / "PDF · 1.2 MB · valid until 12 Ramadan 1449" — Badge success «مرفوع» / "Uploaded" — outline sm `refresh` «بدّل» / "Replace" → Upload dialog.
     2. «شهادة التسجيل الضريبي» / "VAT registration certificate" — «ملف PDF · 640 ك.ب» / "PDF · 640 KB" — «مرفوع» — «بدّل» → Upload dialog.
     3. «خطاب تفويض المسؤول» / "Authorisation letter" — «على ورق الجمعية، موقّع ومختوم من رئيس مجلس الإدارة» / "On charity letterhead, signed and stamped by the board chair" — Badge warning «ناقص» / "Missing" — **default (primary) sm** `document-upload` «ارفع» / "Upload" → Upload dialog. Tile warning tone.
     4. «الهوية الوطنية للمفوّض» / "Authorised person’s national ID" — «صورة JPG · 820 ك.ب» / "JPG · 820 KB" — «مرفوع» — «بدّل» → Upload dialog.
4. «Letter template» box (bg primary-soft, radius-xl, padding 16 × 20): title Label 16 «ما عندكم خطاب تفويض؟» / "No authorisation letter yet?", text Body sm muted «حمّلوا نموذج نبضي، اطبعوه على ورق الجمعية، ووقّعوه واختموه.» / "Download the Nabdi template, print it on your letterhead, then sign and stamp it."; outline sm `document-download` «حمّل النموذج» / "Download template" at the inline end (no prototype link; code: download a static template file / mock).
5. Actions: primary «كمّل» / "Continue" **Disabled** (opacity 50, no link) · outline «رجوع» / "Back" → Charity details. AR `justify-between`; EN right-aligned Back, Continue.
6. Hint under actions (Caption muted, text-align start in AR; EN right-aligned under the button per log): «ارفعوا خطاب التفويض عشان تكمّلون.» / "Upload the authorisation letter to continue."

### 3.4 Documents complete — 4 of 4 (17:5737 / 17:6017 · EN 23:9656 / 23:9949)
Same as 3.3 except: chip **success** «4 من 4» / "4 of 4"; MeterBar 100 %; letter row now Badge success «مرفوع», outline «بدّل» (→ Upload dialog), meta «ملف PDF · 310 ك.ب · موقّع ومختوم» / "PDF · 310 KB · signed and stamped", tile primary. **No** Letter template box, **no** hint. «كمّل» enabled → Review; «رجوع» → Documents (3 of 4 frame; code: back to step 2).

### 3.5 Register · Review — step 3 (17:6280 / 17:6798 · EN 24:9220 / 24:9549)
1. Title «سجّلوا جمعيتكم»; subtitle «راجعوا البيانات قبل الإرسال. تقدرون تعدّلون أي جزء.» / "Check the details before you submit. You can edit any part."
2. StepIndicator current = 3 (steps 1–2 done, both connectors primary).
3. Summary row (2 equal cards side by side, equal height — `self-stretch`). Each card: head = Title + outline sm `edit-2` «عدّل» / "Edit" (at the inline end); then label/value rows (label Body sm muted at the start, value Label sm at the end; Latin values in Inter) with Separators:
   - Card «الجمعية» / "Charity" (AR right card): «الاسم» / "Name" → «جمعية وصل الصحية الخيرية» · «رقم الترخيص» / "Licence number" → `4410` · «ينتهي الترخيص» / "Licence expires" → «12 رمضان 1449» · «المدينة» / "City" → «الرياض» · «الرقم الضريبي» / "VAT number" → `300000000000003`. «عدّل» → Charity details.
   - Card «المفوّض بالتواصل» / "Authorised contact": «الاسم» / "Name" → «نورة القحطاني» · «المسمى» / "Title" → «مديرة الجمعية» · «الجوال» / "Mobile" → `0551 234 876` · «البريد» / "Email" → `noura@wasl.org.sa` · «الهوية الوطنية» / "National ID" → `1087654321`. «عدّل» → Charity details.
   - Code: reuse a label/value row (`portal/summary-box.jsx` or Card + flex rows; Figma layer name "Money row").
4. Card «المستندات» / "Documents": head Title + success chip «4 من 4» + outline sm «عدّل» → Documents complete. Doc grid 2 × 2, each item `tick-circle` 16 (success) + Body sm name: «ترخيص الجمعية», «شهادة التسجيل الضريبي», «خطاب تفويض المسؤول», «الهوية الوطنية للمفوّض» (EN names as 3.3).
5. **Alert info** (`ui/alert.jsx` variant `info`, icon `info-circle`): «نراجع طلبكم خلال يوم عمل، ويوصلكم الرد برسالة نصية وإيميل. ما تقدرون تنشرون حالات قبل الاعتماد.» / "We review your request within one working day and send the result by SMS and email. You can’t publish cases before approval."
6. Declaration ChoiceRow checkbox (**checked**): «أقرّ إن كل البيانات والمستندات صحيحة ومحدّثة» / "I confirm all details and documents are correct and up to date".
7. Actions: primary with `send-2` icon «أرسل الطلب للاعتماد» / "Submit for approval" → Under review (+ toast «انرسل الطلب»); outline «رجوع» / "Back" → Documents complete.

### 3.6 Under review (18:7409 / 18:8052 · EN 24:9851 / 24:10042)
Body 520, centred, gap 24. **AFTER_TIMEOUT ~3 s → Approved** (dissolve 0.3 s).
1. Status tile 72 circle primary-soft, icon `search-status` 36 primary.
2. Title (centred) «طلبكم تحت المراجعة» / "Your request is under review"; subtitle «نتحقّق من بيانات جمعيتكم ومستنداتها. أول ما ينعتمد الطلب توصلكم رسالة نصية وإيميل، وتنفتح البوابة.» / "We are checking your charity’s details and documents. Once approved, you get an SMS and email and the portal opens."
3. Card «Review progress»: row «رقم الطلب» / "Request number" + `CR-1448-0418` (Inter Label 16); MeterBar 6 px at **60 %**; 4 step rows (name Label 16 + Caption meta, status icon at the inline start 20) with Separators:
   1. `tick-circle` success — «استلمنا الطلب» / "Request received" — «6 رجب 1448 · 10:42 ص» / "6 Rajab 1448 · 10:42 AM"
   2. `tick-circle` success — «راجعنا المستندات» / "Documents checked" — «4 من 4 مستندات سليمة» / "4 of 4 documents are valid"
   3. **Spinner** 20 (`ui/spinner.jsx`) — «نتحقّق من الترخيص مع المركز الوطني» / "Checking the licence with the National Center" — «عادةً ياخذ دقايق» / "Usually takes a few minutes"
   4. Pending dot (20 circle, border only), whole row muted — «اعتماد الجمعية» / "Charity approval" — «توصلكم رسالة نصية وإيميل» / "You get an SMS and email"
   - Code: `portal/compositions/money/timeline.jsx` / `portal/step-list.jsx` are candidates; neither has a spinner "in progress" state (GAP, see §6).
4. Caption centred muted: «تقدرون تقفلون الصفحة، طلبكم محفوظ ونكمّل عليه.» / "You can close this page. Your request is saved and we carry on."
No buttons. Only the Language Switch.

### 3.7 Approved (18:7732 / 18:8230 · EN 24:10217 / 24:10407)
1. Status tile 72 success-soft, `tick-circle` 36 success.
2. Title «اعتمدنا جمعيتكم، حيّاكم في نبضي» / **EN frame "Approved. Welcome to Nabdi"** (en-dict: "Your charity is approved. Welcome to Nabdi" — shortened to fit one line). Subtitle «جمعية وصل الصحية الخيرية صارت معتمدة. تقدرون الحين تضيفون مستفيديكم وتنشرون أول حالة.» / "Wasl Health Charity is now approved. You can add your beneficiaries and publish your first case."
3. Card «خطواتكم الجاية» / "Your next steps", 3 rows (IconTile 40 primary + Label 16 + Caption), Separators:
   - `profile-2-user` «أضيفوا أول مستفيد» / "Add your first beneficiary" — «بياناته تبقى عندكم، وما تنعرض للمزودين» / "Their details stay with you and are not shown to providers"
   - `clipboard-text` «انشروا أول حالة» / "Publish your first case" — «حدّدوا الإجراء والمدينة وآخر موعد للعروض» / "Set the procedure, city and offers deadline"
   - `security-user` «أضيفوا فريقكم ولجنتكم» / "Add your team and committee" — «كل واحد بدوره: مسؤول حالات، لجنة، مالية» / "Each with a role: case manager, committee, finance"
   - Rows are not links in Figma.
4. Button default full width «ادخلوا البوابة» / "Go to the portal" (no prototype link; brief §6g → Dashboard **first run**, empty charity, checklist 1 of 4).

### 3.8 Request returned (state, 20:9191 · EN 24:12794)
Body 520 centred:
1. Status tile 72 warning-soft, `danger` 36 warning.
2. Title «طلبكم يحتاج تعديل بسيط» / "Your request needs a small change"; subtitle «رجّعت إدارة نبضي الطلب بملاحظة واحدة. عدّلوها ونكمّل المراجعة على طول.» / "The Nabdi team returned your request with one note. Fix it and we carry on with the review."
3. Card «Return details» label/value rows + Separators: «رقم الطلب» / "Request number" `CR-1448-0418` · «المطلوب تعديله» / "To fix" «خطاب تفويض المسؤول» / "Authorisation letter" · «ملاحظة نبضي» / "Nabdi note" «الخطاب بدون ختم الجمعية» / "The letter has no charity stamp" · «رجّعناه في» / "Returned on" «6 رجب 1448 · 2:15 م» / "6 Rajab 1448 · 2:15 PM".
4. Button default full width, `edit-2` icon «عدّلوا المستند» / "Fix the document" → Register · Documents (3 of 4 frame).

### 3.9 Forgot password (19:6971 / 19:7953 · EN 24:10585 / 24:11170)
Body 440:
1. Title «نسيتوا كلمة المرور؟» / "Forgot your password?"; subtitle «اكتبوا البريد أو الجوال المسجّل، ونرسل لكم رمز تحقق.» / "Enter your registered email or mobile and we will send you a code."
2. Card (padding 24, gap 20): Field «البريد الإلكتروني أو رقم الجوال» / "Email or mobile number" → Input filled `0551 234 876`; Button default full «أرسل الرمز» / "Send the code" → Verify code (+ toast «أرسلنا الرمز»).
3. Button **outline** full width, icon `arrow-right` in AR (`arrow-left` in EN, log) «رجوع لتسجيل الدخول» / "Back to sign in" → Sign in.

### 3.10 Verify code (19:7294 / 19:8123 · EN 24:10771 / 24:11334)
1. Title «دخّلوا رمز التحقق» / "Enter the code"; subtitle «أرسلنا رمز من 6 أرقام لجوالكم اللي آخره 876.» / "We sent a 6-digit code to the mobile ending in 876."
2. Card (centred items, gap 20):
   - **OtpField** (`nabdi/otp-field.jsx`, 6 slots 44 × 48, always LTR) filled `4 8 2 9 1 6` (demo digits).
   - Resend row `justify-between`: Caption muted «تقدرون تطلبون رمز جديد بعد 0:45» / "You can ask for a new code in 0:45" at the start; link sm «غيّروا الرقم» / "Change number" at the end → Forgot password.
   - Button default full «تحقّق» / "Verify" → New password.
3. Outline full `arrow-right` (EN `arrow-left`) «رجوع» / "Back" → Forgot password.
- No "resend" button is drawn; only the countdown text (code: when 0:00 swap to a link «أرسل رمز جديد» — not in Figma, GAP/copy needed).

### 3.11 New password (19:7626 / 19:8312 · EN 24:10972 / 24:11513)
1. Title «اختاروا كلمة مرور جديدة» / "Choose a new password"; subtitle «استخدموها من الحين لتسجيل الدخول.» / "Use it to sign in from now on."
2. Card: «كلمة المرور الجديدة» / "New password" → PasswordInput `••••••••••`; «أكّدوا كلمة المرور» / "Confirm password" → PasswordInput `••••••••••`; Password rules (gap 6, each `tick-circle` 14 + Caption **success** colour, all 3 met): «8 أحرف أو أكثر» / "8 characters or more" · «فيها رقم واحد على الأقل» / "At least one number" · «فيها حرف واحد على الأقل» / "At least one letter"; Button default full «احفظ كلمة المرور» / "Save password" → Sign in (+ toast «تغيّرت كلمة المرور»).
- No unmet-rule look drawn (code: muted text + empty circle / no tick — UNSURE, not in Figma).

### 3.12 Documents empty — 0 of 4 (state 20:8385 · EN 24:11929)
As 3.3 but: chip warning «0 من 4» / "0 of 4"; MeterBar 0 % (empty track); all 4 rows Badge warning «ناقص» / "Missing", warning tiles, primary sm «ارفع» / "Upload" (→ Upload dialog), metas become requirement hints:
- ترخيص الجمعية: «ملف PDF واضح، ساري المفعول» / "A clear, valid PDF"
- شهادة التسجيل الضريبي: «من هيئة الزكاة والضريبة والجمارك» / "From ZATCA"
- خطاب تفويض المسؤول: «على ورق الجمعية، موقّع ومختوم من رئيس مجلس الإدارة»
- الهوية الوطنية للمفوّض: «صورة واضحة للوجهين» / "A clear photo of both sides"
Letter template box shown. «كمّل» disabled; hint «ارفعوا المستندات الأربعة عشان تكمّلون.» / "Upload all four documents to continue."

### 3.13 Upload failed — over 10 MB (state 20:8909 · EN 24:12482)
As 3.3 (3 of 4, 75 %) but the letter row: tile **destructive** tone, meta in **destructive** colour «الملف أكبر من 10 ميجا. صغّروه أو صوّروه PDF وجرّبوا مرة ثانية.» / "The file is over 10 MB. Make it smaller or save it as a PDF and try again.", Badge **destructive soft** «ما انرفع» / **EN frame "Not uploaded"** (not in en-dict), Button **default sm** `refresh` «جرّبوا مرة ثانية» / "Try again" → Upload dialog. Rest unchanged («كمّل» disabled, hint «ارفعوا خطاب التفويض عشان تكمّلون.»).

## 4. Overlays

### 4.1 Upload document dialog (21:9198 · EN 24:12976) — opened as OVERLAY from every «ارفع» / «بدّل» / «جرّبوا مرة ثانية»
DS `nabdi/responsive-dialog.jsx` (Dialog ≥ 768 / sheet below), width 512, padding 24, gap 20, radius-xl, shadow-lg.
- Header: Title 18 «ارفعوا خطاب تفويض المسؤول» / "Upload the authorisation letter"; desc «ملف PDF أو صورة واضحة، لين 10 ميجا.» / "A PDF or clear photo, up to 10 MB."; close icon button `nabdi-x` (32) at the inline end → close.
- Body (gap 16):
  - **Dropzone** (`compositions/cases/documents.jsx` `Dropzone`; muted bg, dashed border, radius-xl, padding 24): `document-upload` 28 primary, «اسحبوا الملف هنا أو اختاروه من جهازكم» / "Drag the file here or choose it from your device", outline sm «اختاروا ملف» / "Choose a file".
  - Selected file row: IconTile `document-text` + «خطاب التفويض.pdf» / "authorisation-letter.pdf" + Caption «310 ك.ب · جاهز للرفع» / "310 KB · ready to upload" + Badge success «جاهز» / **EN frame "Ready"** (en-dict says "Done").
  - Field «تاريخ الخطاب» / "Letter date" → DateField Hijri «5 رجب 1448» / "5 Rajab 1448" + Gregorian caption `14 Dec 2026`.
- Footer: outline «إلغاء» / "Cancel" → close; primary «ارفع» / "Upload" → Documents complete (4 of 4) + toast «انرفع الملف». Footer buttons grouped (gap 8) at the inline end; AR primary right of Cancel; EN Cancel, Upload.
- The dialog title is fixed to the letter; code must title it per document (GAP copy for the other 3: pattern «ارفعوا {اسم المستند}» — not drawn).

### 4.2 Saved for later (21:9351 · EN 24:13041) — Alert dialog, width 440, from «احفظ وكمّل بعدين»
DS `ui/alert-dialog.jsx` (or ResponsiveDialog without close X). Title «حفظنا طلبكم» / "We saved your request"; desc «أرسلنا رابط التكملة لجوالكم وإيميلكم، ويبقى الطلب محفوظ 30 يوم.» / "We sent a link to your mobile and email to continue. The request stays saved for 30 days."
Footer: outline «كمّلوا التسجيل» / "Keep registering" → close (stay on the step); primary «تمام، أكمّل بعدين» / "OK, continue later" → Sign in (+ toast «انحفظ الطلب», UNSURE which action triggers this toast — most likely the primary).

### 4.3 Terms dialog (21:9451 · EN 24:13065) — width 720, from «اقرأ الشروط»
ResponsiveDialog, close X `nabdi-x`. Title «شروط بوابة الجمعيات» / "Charity Portal terms"; desc «آخر تحديث: 1 رجب 1448» / "Last updated: 1 Rajab 1448". Body Body sm, gap 16, numbered paragraphs:
1. «1. تلتزم الجمعية بصحة البيانات والمستندات المرفوعة وتحديثها عند تغيّرها.» / "1. The charity keeps its details and documents correct and up to date."
2. «2. تُنشر الحالات بدون اسم المستفيد أو هويته، ولا يُكشف اسمه إلا للمزود الذي تختاره الجمعية.» / "2. Cases are published without the beneficiary’s name or ID; the name is shown only to the provider the charity chooses."
3. «3. تُدفع المبالغ عبر نبضي على مراحل، ويمكن حجزها في نبضي حتى تأكيد التنفيذ.» / "3. Payments go through Nabdi in stages and can be held in Nabdi until treatment is confirmed."
4. «4. أي إضافات على العرض تحتاج موافقة الجمعية، وبحد أقصى 5% من قيمته.» / "4. Any extras on an offer need the charity’s approval, up to 5% of its value."
5. «5. يحق للجمعية فتح اعتراض يوقف الدفعة الأخيرة لحين مراجعة فريق نبضي.» / "5. The charity may open a dispute, which pauses the final payment until the Nabdi team reviews it."
Footer: outline «إغلاق» / "Close" → close; primary «أوافق» / "I agree" → close (code: also tick the terms checkbox). Close X → close.

### 4.4 Toasts (DS Toast via `nabdi/notify.js`; 360 w; title Label sm + description Caption; icon wrap at the inline start)
| Toast | Tone / icon | AR title — body | EN title — body | Trigger |
|---|---|---|---|---|
| Request saved 21:9577 | success `tick-circle` | «انحفظ الطلب» — «تقدرون تكمّلون من الرابط اللي أرسلناه» | "Request saved" — "Continue from the link we sent you" | Save and continue later → «تمام، أكمّل بعدين» (UNSURE: or on open of the alert) |
| File uploaded 21:9600 | success | «انرفع الملف» — «خطاب تفويض المسؤول · 4 من 4» | "File uploaded" — "Authorisation letter · 4 of 4" | Upload dialog «ارفع» (body = doc name · count) |
| Request sent 21:9623 | success | «انرسل الطلب» — «نراجعه خلال يوم عمل» | "Request sent" — "We review it within one working day" | Review «أرسل الطلب للاعتماد» |
| Code sent 21:9652 | **info** `info-circle` | «أرسلنا الرمز» — «للجوال اللي آخره 876» | "Code sent" — "To the mobile ending in 876" | Forgot «أرسل الرمز» (and resend) |
| Password changed 21:9675 | success | «تغيّرت كلمة المرور» — «سجّلوا دخولكم بالكلمة الجديدة» | "Password changed" — "Sign in with the new password" | New password «احفظ كلمة المرور» |

Usage: `notify.success('انحفظ الطلب', { description: '…' })`, `notify.info(...)` for the code toast.

## 5. Sample data drawn (all are filled demo values, no placeholders drawn anywhere)
- Charity «جمعية وصل الصحية الخيرية» / "Wasl Health Charity"; licence `4410` (NCNP); licence expiry «12 رمضان 1449» = `2 Feb 2028`; city «الرياض» / "Riyadh"; VAT `300000000000003` (placeholder-style fictitious).
- Contact «نورة القحطاني» / "Noura Al-Qahtani", «مديرة الجمعية» / "Charity director", mobile `0551 234 876` (masked as «آخره 876»), `noura@wasl.org.sa`, national ID `1087654321`.
- Password `••••••••••` (10 dots) everywhere.
- Request `CR-1448-0418`; received «6 رجب 1448 · 10:42 ص»; returned «6 رجب 1448 · 2:15 م»; letter date «5 رجب 1448» = `14 Dec 2026`; terms updated «1 رجب 1448». Demo date Tue 6 Rajab 1448 / 15 Dec 2026.
- OTP `482916`; resend countdown `0:45`.
- Files: licence PDF 1.2 MB; VAT PDF 640 KB; letter PDF 310 KB «خطاب التفويض.pdf» / "authorisation-letter.pdf"; ID JPG 820 KB.

## 6. Validation / state rules visible
- Documents: 4 required (licence, VAT certificate, authorisation letter, national ID); PDF or photo; **≤ 10 MB** each (`DOC_MAX_BYTES = 10 MB` already in documents.jsx; note `nabdi/file-upload.jsx` FILE_MAX_BYTES = 5 MB — do not use that default). Count chip warning until 4/4, success at 4/4; MeterBar = done/4. «كمّل» **disabled until 4 of 4**, with the hint naming what is missing (one missing → names the doc; several → «ارفعوا المستندات الأربعة عشان تكمّلون.»).
- Over 10 MB → row error state (destructive tile + meta + badge «ما انرفع» + «جرّبوا مرة ثانية»).
- Sign in: wrong password → destructive alert «… باقي لكم 3 محاولات، وبعدها ينقفل الدخول 15 دقيقة.» + password invalid; the demo accepts any credentials (§6g), so the error state is reachable only by a demo trigger (UNSURE how — e.g. empty password).
- Register password hint: 8+ chars, a number and a letter. New password: the same 3 rules as a live checklist (all met = success tone).
- VAT: 15 digits, starts and ends with 3 (hint only; no error drawn).
- Terms checkbox and declaration checkbox drawn checked; no unchecked/blocked state drawn (code: primary disabled until checked — UNSURE, not in Figma).
- Under review: auto-advance after ~3 s to Approved; progress 60 %; step 3 spinner.
- Request returned reason: «الخطاب بدون ختم الجمعية» on «خطاب تفويض المسؤول».
- Save and continue later: link sent to mobile + email, kept **30 days**.
- OTP: 6 digits, resend after 0:45, «آخره 876» masking.

## 7. Flow (prototype links, AR = EN mirrored; Language Switch on every frame → same frame in the other language)
- Sign in → «سجّل الدخول» → Sign in loading → (code) seeded Dashboard.
- Sign in → «نسيت كلمة المرور؟» → Forgot password → «أرسل الرمز» → Verify code (+ code toast) → «تحقّق» → New password → «احفظ كلمة المرور» → Sign in (+ password toast).
  - Forgot «رجوع لتسجيل الدخول» → Sign in. Verify «غيّروا الرقم» → Forgot. Verify «رجوع» → Forgot.
- Sign in → «سجّلوا جمعيتكم» → Charity details.
  - «اقرأ الشروط» → Terms dialog (Close / X / «أوافق» → close).
  - «احفظ وكمّل بعدين» → Saved alert: «كمّلوا التسجيل» → close; «تمام، أكمّل بعدين» → Sign in (+ saved toast).
  - «عندكم حساب؟ سجّلوا دخولكم» → Sign in.
  - «كمّل» → Documents (3 of 4).
- Documents (3/4): «بدّل» ×3 / «ارفع» → Upload dialog → «ارفع» → Documents complete (+ uploaded toast); «إلغاء» / X → close. «رجوع» → Charity details. «كمّل» disabled (no link).
- Documents complete: «بدّل» ×4 → Upload dialog; «رجوع» → Documents; «كمّل» → Review.
- Review: «عدّل» (charity / contact) → Charity details; «عدّل» documents → Documents complete; «رجوع» → Documents complete; «أرسل الطلب للاعتماد» → Under review (+ sent toast).
- Under review → (after 3 s) → Approved → «ادخلوا البوابة» → Dashboard first run (code; no Figma link).
- Documents empty: 4 × «ارفع» → Upload dialog. Upload failed: «جرّبوا مرة ثانية» → Upload dialog.
- Request returned: «عدّلوا المستند» → Documents (3 of 4).
- Sign in error: «نسيت كلمة المرور؟» → Forgot; «سجّلوا جمعيتكم» → Charity details.
- Existing routes: `app/[locale]/(auth)/sign-in`, `register`, `register/status`, `forgot-password` (all currently `AuthPlaceholder`). Suggested mapping: register steps 1–3 = one route with step state (or `?step=`), `register/status` = Under review / Approved / Returned, forgot-password = 3 steps in one route.

## 8. GAPS vs DS (code)
1. **Auth layout** (brand panel 520 + form side + tablet logo bar) — no component; build `portal/auth/auth-layout.jsx` from tokens. Logo: `public/brand/nabdi-logo-mark-on-dark.svg` (desktop) / `…-on-light.svg` (tablet 104 w).
2. **DocRow error state** — `documents.jsx` DOC_STATE has uploaded / anonymised / missing / internal only; needs `failed` (destructive tile, destructive meta, Badge destructive soft «ما انرفع» / "Not uploaded", default sm `refresh` «جرّبوا مرة ثانية» / "Try again"). Also «missing» action icon is `document-upload` (matches) and «uploaded» = outline `refresh` «بدّل» (matches).
3. **Review-progress step list** with done / in-progress (Spinner) / pending (empty dot, muted row) — `Timeline` / `StepList` lack an in-progress spinner state (check before building).
4. **Label/value summary row** ("Money row": muted label start, value end) — use `SummaryBox` lines or a small composition; Summary cards need an «عدّل» head action.
5. **Status tile 72** circle (primary-soft / success-soft / warning-soft with 36 icon) — IconTile is 40 square; needs size 72 + round (or a local composition).
6. **Count chip** pill (warning-soft / success-soft, rounded-full, 10 × 4) — `RequiredDocsHead` already draws it (check it renders a pill, not a Badge).
7. **Password rules checklist** (tick-circle 14 + caption success) — no DS component.
8. **Resend code** link after 0:45 — not drawn; copy missing.
9. **Upload dialog title per document** — only the letter version drawn.
10. `nabdi-loader-circle` icon not in `icons.jsx` — use `ui/spinner.jsx` (Spinner) instead (fine).
11. `nabdi/file-upload.jsx` defaults to 5 MB; auth needs 10 MB (`documents.jsx` `DOC_MAX_BYTES`).
12. DateField display: Figma shows «12 رمضان 1449» (day + month name + year, no «هـ» suffix, no weekday) with a Gregorian caption line under the field; check DateField `display` options ('short' numeric vs 'long' with weekday) — neither may match exactly (UNSURE).

## 9. Oddities / AR-EN differences
- Step 3 label: AR «المراجعة والإرسال» but EN frames "Review" (en-dict "Review & submit"). Use "Review" in EN.
- Approved title EN frame "Approved. Welcome to Nabdi" ≠ en-dict "Your charity is approved. Welcome to Nabdi". Use the frame.
- Upload dialog badge: EN frame "Ready", en-dict «جاهز» → "Done". Use "Ready". «ما انرفع» → "Not uploaded" is only in the EN frame.
- Wizard action rows: AR = `justify-between` (primary at the right edge, outline at the left edge); EN = both buttons right-aligned (Secondary then Primary) per log fix. Dialog footers: buttons grouped at the inline end in both (AR: Cancel left of Upload).
- Back icons: AR `arrow-right`, EN `arrow-left` (directional icon mirrors).
- «عندكم حساب؟ سجّلوا دخولكم» and the Documents hint sit at the inline **end** in AR (left) — unusual for RTL; EN puts them at the right (end) too. UNSURE whether intentional; log says EN hint is "right-aligned under the button".
- At 768 the StepIndicator in Figma shows **all three** labels (AR tablet Documents frame), while `StepIndicator` has `compactLabels` "only current label below 1024". The EN label was shortened precisely so it fits at 768 → keep `compactLabels={false}`.
- Under review body (815 h) is taller than the 900 frame's middle at 1440 (body y = −32.5 in metadata): page must scroll/grow; no clipping intended.
- Terms dialog copy is formal Fusha (تلتزم، تُنشر، يُكشف) unlike the Saudi conversational tone elsewhere — legal text, keep as drawn.
- «تمام، أكمّل بعدين» uses singular «أكمّل» while the rest of the page uses plural «كمّلوا» — keep as drawn.
- Saved alert: the outline button «كمّلوا التسجيل» closes (stays), the primary «تمام، أكمّل بعدين» leaves to Sign in — primary = leave.
- Sign in error alert uses icon `info-circle` (DS alias circle-alert), not `danger`.
- Register mobile drawn as a plain Input `0551 234 876` (no country prefix); Forgot field also accepts the mobile in local format.
- Sign in loading frame has no outgoing link; Approved «ادخلوا البوابة» has no link (target in brief §6g).
- Desktop Language Switch has no logo next to it; tablet top bar = logo (start) + switch (end).
- Gregorian captions under date fields are always Inter EN format (`2 Feb 2028`, `14 Dec 2026`) in both languages.
