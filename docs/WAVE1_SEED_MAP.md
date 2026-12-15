# Wave 1 seed map: every demo record drawn in Figma

Read-only map for `src/data/seed/*.json`. **All data is fictional demo data.**

**Sources**
- The design kits that drew the frames: `D:\INetwork\Nabdi\Charity Portal\scripts\*-kit.js`. They hold the AR + EN pairs exactly as built.
- Checked against live Figma screenshots:
  - Dashboard A 28:5616 (post-patch);
  - CH-0321 deposit B 2021:64;
  - Committee vote B 2016:4359;
  - Settings › Documents C 2016:3952;
  - Notifications C 2016:5871;
  - plus the Wave 0 shots in `docs/figma/wave0/`.
- Kit data and Figma matched everywhere I checked, except the in-place Dashboard patch (CH-0324 row + first stat). That patch is applied below.
- Where the EN copy differs from a literal translation (shortened for fixed table cells), the EN given here is the EN frame's copy.

**Conventions**
- Amounts are in SAR with 2 decimals; store them as halalas.
- Hijri dates use Umm al-Qura. Gregorian dates were computed with `Intl … islamic-umalqura`:
  - Rajab 1448: day d = 2026-12-(9+d), so 1 Rajab = 2026-12-10 and 6 Rajab = 2026-12-15 (DEMO_TODAY, Tue).
  - Jumada II 1448 (29 days): day d = 2026-11-(10+d).
  - Jumada I 1448 (30 days): day d = 2026-10-(11+d).
- "—" means the field isn't drawn.
- **post-choice** marks values that Figma shows only after Al-Ruya is chosen for CH-0321 (brief §6a). The seed starts **before** that moment.

---

## 1. Charity

### 1a. Profile (Settings › Info C 2016:3516, Documents 2016:3952, Bank 2016:4351, Auth review A 17:6280)
| Field | AR | EN | Notes |
|---|---|---|---|
| Name | جمعية وصل الصحية | Wasl Health Charity | Sidebar tile icon `lovely`, city line «الرياض» / Riyadh |
| City · district | الرياض · الملقا | Riyadh · Al-Malqa | |
| NCNP licence | 4410 | 4410 | Expires 12 رمضان 1449 / 12 Ramadan 1449 = **2028-02-08** |
| VAT no. | 300000000000003 | same | VAT certificate: «بدون انتهاء» / no expiry |
| Accredited on Nabdi since | 14 شوال 1446 · 12 أبريل 2025 | 14 Shawwal 1446 · 12 April 2025 | 2025-04-12. Status «معتمدة في نبضي» / "Approved on Nabdi". Next review «مع تجديد الترخيص» / "With the licence renewal" |
| Email | info@wasl.org.sa | same | |
| Phone | 011 455 2380 | same | |
| Website | wasl.org.sa | same | |
| Logo | — | — | «يطلع على الإيصالات والكشوف · PNG مربّع لين 2 ميجا» / "Shown on receipts and statements · square PNG up to 2 MB" |
| Main contact | نورة القحطاني · مديرة الجمعية · ‪05•• ••• 876‬ | Noura Al-Qahtani · Charity admin · 05•• ••• 876 | Unmasked in register: 0551 234 876, noura@wasl.org.sa, national ID 1087654321 |
| Bank | مصرف الراجحي | Al Rajhi Bank | IBAN masked ‪SA44 8000 •••• •••• 3961‬. Account name = charity name. Verified 14 شوال 1446 (2025-04-12). Badge «موثّق» / Verified |
| Nabdi hold account | البنك الأهلي · ‪SA03 1000 •••• 0457‬ | SNB · SA03 1000 •••• 0457 | Method «تحويل بنكي لحساب نبضي» / "Bank transfer to Nabdi". Reference = case number, e.g. CH-0321. Arrives within «يوم عمل» / "1 working day" |
| Change-bank dialog sample | البنك الأهلي السعودي · SA03 1000 0000 4821 9007 1135 | Saudi National Bank · same | Form sample only (dialog 2016:9004). OTP is sent to ‪05•• ••• 876‬, resend 0:42 |
| Register request | CR-1448-0418 | same | Received 6 Rajab 1448 10:42 AM (Under review 18:7409) |

### 1b. Documents (Settings › Documents)
| Doc | AR | EN | Meta | Status |
|---|---|---|---|---|
| licence | ترخيص المركز الوطني للقطاع غير الربحي | National Center non-profit licence | رقم 4410 · ينتهي 12 رمضان 1449 / No. 4410 · expires 12 Ramadan 1449 | ساري / Valid |
| vat | شهادة التسجيل في الضريبة | VAT registration certificate | 300000000000003 · بدون انتهاء / no expiry | ساري / Valid |
| authLetter | خطاب التفويض | Authorisation letter | ينتهي 30 رجب 1448 · بعد 24 يوم / Expires 30 Rajab 1448 · in 24 days (2027-01-08) | ينتهي قريب / Expiring soon (Warning) → «جدّد» / Renew |
| authId | هوية المفوّض | Authorised person’s ID | نورة القحطاني · تنتهي 1452 / Noura Al-Qahtani · expires 1452 | ساري / Valid |

- Page alert: «خطاب التفويض ينتهي 30 رجب. جدّدوه قبلها عشان ما يتوقف نشر الحالات.» / "The authorisation letter expires on 30 Rajab. Renew it before then so publishing doesn’t stop."
- Renew dialog: the new letter expires 30 رجب 1449 / 30 Rajab 1449 · 28 ديسمبر 2027.

### 1c. Case policy (C 2016:4689)
| Setting | Value AR | Value EN |
|---|---|---|
| Hold by default | on: «احجزوا المبلغ في نبضي أول ما نختار عرض» | "Hold the amount in Nabdi as soon as we choose an offer" (per case override) |
| Default deposit | 30% | 30% |
| Offer window | 7 أيام | 7 days |
| Neutral summary | on | on |
| Committee threshold | الحالات اللي فوق 50,000 ر.س · تروح للجنة · القرار بالأغلبية 3 من 4 | Cases above SAR 50,000 · majority 3 of 4 (edit in Committee) |
| Extras cap | 5% من قيمة العرض · ثابت من نبضي | 5% of the offer · set by Nabdi (fixed) |
| Anonymisation | on, locked: «إلزامي، ما يتغيّر» | on, locked: "Required, can’t be changed" |

### 1d. Committee rule (Team › Committee 2016:1883, dialog 2016:8756)
| Field | Value |
|---|---|
| Threshold | Cases with offers above SAR 50,000.00 |
| Decision | Majority, 3 of 4 |
| Voting window | 48 hours from sending |
| Votes incomplete | «يرجع القرار لمديرة الجمعية» / "The charity admin decides" |

### 1e. Notification preferences defaults (Noura's own, C 2016:5057)
Columns: portal · email · SMS.

| Event AR | Event EN | Portal | Email | SMS |
|---|---|---|---|---|
| وصلت عروض لحالة | Offers arrived for a case | ✓ | ✓ | – |
| حالة تحتاج قراركم | A case needs your decision | ✓ | ✓ | ✓ |
| تصويت اللجنة مفتوح | Committee vote open | ✓ | ✓ | ✓ |
| المزود أكّد الموعد | Provider confirmed the date | ✓ | ✓ | – |
| فاتورة أو إضافة تنتظر اعتمادكم | Invoice or extra awaiting approval | ✓ | ✓ | ✓ |
| انصرفت دفعة | A payment was made | ✓ | – | – |
| مستند الجمعية قرب ينتهي | A charity document is expiring | ✓ | ✓ | – |
| كشف الحساب الشهري | Monthly statement | – | ✓ | – |

- Quiet hours: «ما نرسل SMS · من 10 الليل لين 7 الصبح» / "No SMS · From 10 PM to 7 AM". Urgent alerts still show in the portal.
- Notifications page side card: «داخل البوابة وإيميل · لكل التنبيهات» / "Portal and email · For all notifications"; «SMS للعاجل بس · قرارات وتصويت وفواتير» / "SMS for urgent only · Decisions, votes and invoices".
- Monthly statement email: «أول يوم من كل شهر · لسارة المطيري (المالية) ونورة القحطاني» / "On the 1st of each month · To Sarah Al-Mutairi (finance) and Noura Al-Qahtani".

### 1f. Support (Help C 2016:7032)
| Field | AR | EN |
|---|---|---|
| Team | فريق دعم الجمعيات | Charity support team |
| Hours | الأحد للخميس · 8 الصبح لين 5 العصر | Sun to Thu · 8 AM to 5 PM |
| Phone | ‪9200 33418‬ | 9200 33418 |
| Replies within | ساعتين بالدوام | 2 working hours |
| Status alert | كل خدمات البوابة شغّالة | All portal services are running |

Contact support (prefilled, 2016:9430):
- Topic «الدفعات والفواتير» / "Payments and invoices"; Case: CH-0309.
- Message: «الفاتورة النهائية فيها دعامة ظهر 950 ر.س ما وافقنا عليها قبل. وش الخطوة الصح؟» / "The final invoice has a SAR 950 back brace we didn’t approve. What’s the right next step?"

---

## 2. Users (Team › Users C 2016:139 / 768 2016:2323; ids from team-kit)
| id | Name AR / EN | Initials | Role (base) | Committee add-on | Status | Email | Mobile | Last sign-in AR / EN |
|---|---|---|---|---|---|---|---|---|
| U-01 | نورة القحطاني / Noura Al-Qahtani | نق / NQ | admin «مديرة الجمعية» | yes | active «نشط» | noura@wasl.org.sa | ‪05•• ••• 876‬ (0551 234 876) | الحين / Now |
| U-02 | أمل الغامدي / Amal Al-Ghamdi | أغ / AG | case manager «مسؤولة حالات» | no | active | amal@wasl.org.sa | ‪05•• ••• 618‬ | اليوم 9:40 الصبح / Today 9:40 AM |
| U-03 | فهد العتيبي / Fahad Al-Otaibi | فع / FO | case manager «مسؤول حالات» | yes | active | fahad@wasl.org.sa | — | أمس 6:20 المغرب / Yesterday 6:20 PM |
| U-04 | سارة المطيري / Sarah Al-Mutairi | سم / SM | finance «مسؤولة مالية» | yes | active | sarah@wasl.org.sa | — | اليوم 8:15 الصبح / Today 8:15 AM |
| U-05 | عبدالرحمن الشهري / Abdulrahman Al-Shehri | عش / AS | **none drawn**: role cell reads «عضو اللجنة» / Committee member | yes | active | abdulrahman@wasl.org.sa | — | 3 رجب 1448 |
| U-06 | ماجد الحربي / Majed Al-Harbi | مح / MH | case manager «مسؤول حالات» | no | active | majed@wasl.org.sa | — | 2 رجب 1448 |
| U-07 | ريم السبيعي / Reem Al-Subaie | رس / RS | viewer «مطّلعة» | no | paused «موقوف» | reem@wasl.org.sa | — | 20 جمادى الآخرة 1448 |
| U-08 | خالد الدوسري / Khalid Al-Dosari | خد / KD | finance «مسؤول مالي» | no | invite pending «بانتظار القبول» | khalid@wasl.org.sa | — | ما دخل للحين / Not signed in yet. Invited 5 رجب; reminder sent yesterday 4:10 PM |

**Team stats** (drawn):
- users 8 · «7 نشطين · 1 موقوف» / "7 active · 1 paused";
- pending invitations 1 (Khalid · sent 5 Rajab);
- committee members 4 · majority 3 of 4;
- two-step verification 7 of 8.

**Role cards** (counts as drawn):

| Role | AR | EN | Users |
|---|---|---|---|
| admin | مدير الجمعية | Charity admin | 1 |
| case manager | مسؤول الحالات | Case manager | 3 |
| finance | المسؤول المالي | Finance officer | 2 |
| committee | عضو اللجنة | Committee member | 4 |
| viewer | مطّلع | Viewer | 1 |

**Permission matrix** (columns: admin, case manager, finance, committee, viewer):

| Group | Ability AR | Ability EN | admin | case mgr | finance | committee | viewer |
|---|---|---|---|---|---|---|---|
| Cases | ينشر حالة ويعدّلها | Publish and edit a case | ✓ | ✓ | – | – | – |
| Cases | يشوف العروض ويقارنها | View and compare offers | ✓ | ✓ | ✓ | ✓ | ✓ |
| Cases | يرسل العروض للجنة | Send offers to the committee | ✓ | ✓ | – | – | – |
| Cases | يصوّت على العروض | Vote on offers | If a member | If a member | If a member | ✓ | – |
| Cases | يختار المزود | Choose the provider | ✓ | ✓ | – | – | – |
| Beneficiaries | يضيف مستفيد ويعدّله | Add and edit beneficiaries | ✓ | ✓ | – | – | – |
| Beneficiaries | يشوف التقييم الاجتماعي | See the social assessment | ✓ | ✓ | – | – | – |
| Money | يصرف العربون والدفعات | Release deposits and payments | ✓ | – | ✓ | – | – |
| Money | يعتمد الفاتورة والإضافات | Approve invoices and extras | ✓ | – | ✓ | – | – |
| Money | يفتح نزاع | Open a dispute | ✓ | Non-money | ✓ | – | – |
| Money | يشوف المدفوعات والكشوف | See payments and statements | ✓ | – | ✓ | – | ✓ |
| Charity | يدعو مستخدمين ويغيّر أدوارهم | Invite users and change roles | ✓ | – | – | – | – |
| Charity | يعدّل بيانات الجمعية والحساب البنكي | Edit charity details and bank account | ✓ | – | – | – | – |
| Charity | يشوف التقارير ويصدّرها | View and export reports | ✓ | – | ✓ | – | ✓ |

**User detail, Amal (2016:3120)**
- Joined 3 محرم 1447 (2025-06-28). Mobile ‪05•• ••• 618‬. Last sign-in «اليوم 9:40 الصبح · الرياض». Two-step verification on, by SMS.
- Recent activity:
  - Sent CH-0322 offers to the committee, 6 Rajab 9:52 AM;
  - Added a note to Mohammed Al-Anazi’s file, 4 Rajab 2:15 PM;
  - Added beneficiary Abdulaziz Al-Shehri, 3 Rajab 11:05 AM;
  - Published case CH-0318, 1 Rajab 10:20 AM.

**Invite dialog sample** (not a seeded user): Lama Al-Zahrani «لمى الزهراني», lama@wasl.org.sa, 0554 219 730, Case manager, committee unchecked. The link works for 7 days.

---

## 3. Beneficiaries (C 2006:5918 All · 2006:6669 Active · 2006:7346 Archived)
Totals as drawn:
- all **46** («6 جدد هالشهر» / "6 new this month");
- with active cases **5** (3 awaiting offers · 2 in treatment);
- treatment completed **21** (since the start of 1448);
- archived **9**.

Only 11 rows are drawn. The other 35 are **not drawn**: generate them, or compute the stats from what you seed and report the difference.

Status badges:
- حالة نشطة / Active case (Primary);
- في التنفيذ / In treatment (Info);
- بدون حالة / No open case (Secondary);
- مؤرشف / Archived (Secondary).

| id | Name AR / EN | Ini | Age · sex | City · district AR / EN | Cases (list cell) AR / EN | Last update / archived | Status | Archive reason |
|---|---|---|---|---|---|---|---|---|
| B-0142 | سعد الدوسري / Saad Al-Dosari | سد/SD | 64 · m | الرياض · السويدي / Riyadh · Al-Suwaidi | CH-0318 · العروض مغلقة / offers sealed | 1 رجب 1448 | Active case | — |
| B-0151 | هيلة العتيبي / Haila Al-Otaibi | هع/HO | 58 · f | الرياض · النسيم / Riyadh · Al-Naseem | CH-0321 · عروض تنتظركم / offers waiting (EN table: «CH-0321 · 3 offers») | 5 رجب 1448 | Active case | — |
| B-0155 | عبدالعزيز الشهري / Abdulaziz Al-Shehri | عش/AS | 52 · m | الرياض · بدر / Riyadh · Badr | CH-0322 · عند اللجنة / at committee | 6 رجب 1448 | Active case | — |
| B-0117 | فاطمة الزهراني / Fatimah Al-Zahrani | فز/FZ | 47 · f | الخرج · الخالدية / Al-Kharj · Al-Khalidiyah | CH-0309 · الفاتورة النهائية / final invoice | 2 رجب 1448 | In treatment | — |
| B-0128 | محمد العنزي / Mohammed Al-Anazi | مع/MA | 39 · m | الرياض · الشفا / Riyadh · Al-Shifa | CH-0312 · محجوز 13 رجب / booked 13 Rajab | 4 رجب 1448 | In treatment | — |
| B-0096 | نوال الحربي / Nawal Al-Harbi | نح/NH | 44 · f | الرياض · العزيزية / Riyadh · Al-Aziziyah | حالة مكتملة / 1 completed case (CH-0295) | 23 جمادى الآخرة 1448 | No open case | — |
| B-0102 | ريان المالكي / Rayan Al-Malki | رم/RM | 9 · m · وليّه عبدالله / guardian Abdullah | الرياض · الملز / Riyadh · Al-Malaz | 1 completed (CH-0270) | 17 جمادى الأولى 1448 | No open case | — |
| B-0089 | منيرة الشمري / Munirah Al-Shammari | مش/MS | 71 · f | الدرعية · العمارية / Diriyah · Al-Ammariyah | 1 completed (CH-0279) | 30 جمادى الأولى 1448 | No open case | — |
| B-0074 | خالد السبيعي / Khalid Al-Subaie | خس/KS | 36 · m | — | 1 completed (CH-0288) | archived 20 جمادى الآخرة 1448 | Archived | صار عنده تأمين / Now has insurance |
| B-0061 | سلطان القرني / Sultan Al-Qarni | سق/SQ | 55 · m | — | حالتين مكتملة / 2 completed cases (ids not drawn) | archived 3 جمادى الأولى 1448 | Archived | انتقل خارج منطقة الجمعية / Moved outside the charity’s area (EN table «Moved out of the area») |
| B-0048 | لطيفة الدوسري / Latifah Al-Dosari | لد/LD | 62 · f | — | ما عندها حالات / No cases | archived 12 ربيع الآخر 1448 | Archived | طلبت إيقاف الدعم / Asked to stop support |

- **Case beneficiaries without a drawn B-id:** عبدالله القرني / Abdullah Al-Qarni (CH-0324) and سلطان الحربي / Sultan Al-Harbi (CH-0283).
- **Contacts:**
  - Haila's mobile is drawn masked as ‪05•• ••• 412‬ (CH-0321 Summary).
  - Haila's notification channels: SMS + WhatsApp (CH-0321 Payment).
- **Ages** are Hijri ages: B-0128 was born 9 Shawwal 1408, so he is 39 at 6 Rajab 1448.

### 3a. B-0128 Mohammed Al-Anazi, full profile (2007:2056 Details, 2007:2629 Cases, 2007:3029 Documents, Edit 2007:4632)

**Head**
- Meta: «39 سنة · ذكر · الرياض · الشفا · B-0128» / "B-0128 · 39 · male · Riyadh · Al-Shifa".
- Badges: في التنفيذ / In treatment; «مؤهل لين 30 رمضان 1448» / "Eligible until 30 Ramadan 1448" (see Conflicts).

**Personal details**

| Field | AR | EN |
|---|---|---|
| Full name (edit form) | محمد سعد العنزي | Mohammed Saad Al-Anazi |
| National ID | ‪1•••••••437‬ masked; edit form shows 1087421437 | same |
| DOB | 9 شوال 1408 · 39 سنة | 9 Shawwal 1408 · 39 years |
| Gregorian | 24 مايو 1988 | 24 May 1988 |
| Sex | ذكر | Male |
| Nationality | سعودي | Saudi |
| Marital status | متزوج · 3 أطفال | Married · 3 children |

**Contact**

| Field | AR | EN |
|---|---|---|
| Mobile | ‪05•• ••• 237‬ masked; edit form shows 0559 214 237 | same |
| WhatsApp | نفس رقم الجوال | Same as mobile |
| Email | ما عنده | None |
| Prefers | واتساب ثم SMS | WhatsApp, then SMS |
| Alternative contact | زوجته نورة · ‪05•• ••• 902‬ (edit: 0551 330 902) | His wife Noura · 05•• ••• 902 |
| National address | RSFA 3127 · الرياض | RSFA 3127 · Riyadh |

**Social assessment** (Internal: «للجمعية بس، ما يوصل لأي مزود.» / "For the charity only. Never shared with providers.")

| Field | AR | EN |
|---|---|---|
| Monthly household income | 3,800 ر.س | SAR 3,800.00 |
| Household size | 5 | 5 |
| Health insurance | ما عنده / ما عنده تأمين | None / No insurance |
| Last assessment | 14 جمادى الأولى 1448 · أمل الغامدي | 14 Jumada I 1448 (2026-10-25) · Amal Al-Ghamdi |

**Side cards**
- Current case: CH-0312 · Dental implants (4 implants) · «محجوز 13 رجب 1448 · مركز ابتسامة نجد» / "Booked 13 Rajab 1448 · Najd Smile".
- Internal note (Amal Al-Ghamdi · 4 Rajab 1448): «يخاف من التخدير، طلب يكون معه زوجته يوم الزراعة. نسّقنا مع المركز.» / "He’s anxious about anaesthesia and asked for his wife to be with him on the day. We arranged it with the centre."

**Cases tab**

| Case | Title | Provider · status | Badge |
|---|---|---|---|
| CH-0312 | زراعة أسنان (4 غرسات) / Dental implants (4 implants) | Najd Smile · booked 13 Rajab 1448 | In treatment |
| CH-0236 | علاج عصب وتلبيسة / Root canal and crown | Najd Smile · completed 8 Safar 1448 (2026-07-22) | Completed. Amount not drawn; 21,250 − 18,900 = 2,350.00 by derivation |

- Total spent on him: «21,250 ر.س · من 1447 لين الحين» / "SAR 21,250 · Since 1447".
- 2 cases (1 in treatment · 1 completed). First case «2 ذو الحجة 1447» (2026-05-19).

**Documents tab**

| Doc AR / EN | Meta | Visibility |
|---|---|---|
| الهوية الوطنية / National ID | PDF · 3 Rajab 1447 (2025-12-23) | Internal |
| التقييم الاجتماعي / Social assessment | PDF · 14 Jumada I 1448 | Internal |
| تعريف بالراتب / Salary certificate | Image · 14 Jumada I 1448 | Internal (assumed; drawn with the same internal treatment) |
| تقرير الأسنان والأشعة المقطعية / Dental report and CT scan | — | للمزود بعد الإخفاء / Shared, anonymised |

**Send-to-beneficiary sample (2009:7724)**
- What to send: الموعد وكود الحضور / "Appointment and attendance code" (code **4827**).
- Channels:
  - SMS ✓;
  - WhatsApp ✓ («القناة اللي يفضّلها» / "His preferred channel");
  - Email disabled («ما عنده إيميل مسجّل» / "No email on file");
  - Printed copy ✓ («نطلع لكم PDF تسلّمونه له»);
  - Nabdi app disabled («ما عنده حساب في التطبيق» / "He has no app account").
- Preview: «هلا محمد، موعد زراعة الأسنان يوم الأحد 13 رجب الساعة 10:30 الصبح في مركز ابتسامة نجد بحي النرجس. كود الحضور 4827، ورّه للاستقبال مع هويتك. جمعية وصل الصحية.» (EN in bene-kit; see Conflicts for «الأحد»).

**Add-form sample** (2007:3907; not a seeded beneficiary)
- عائشة محمد البقمي / Aishah Mohammed Al-Buqami, ID 1094523318.
- DOB 2 محرم 1395 · 16 Jan 1975 · 53, female, mobile 0553 718 044, SMS.
- Alternative contact: ابنها تركي / her son Turki · 0507 266 190.
- Riyadh · العريجاء / Al-Uraija, address RAUA 7742.
- Income 2,900, household 4, no insurance.
- The errors state shows ID «10874» and an empty mobile.

---

## 4. Cases

Columns:
- Tab = My cases tab (A Active · P In progress · C Completed · D Drafts & cancelled).
- Seed status = the state at DEMO_TODAY, **pre-choice**.

| id | Title AR | Title EN | Specialty AR / EN | City | Beneficiary | Seed status | Tab | Deadline | Budget | Published | Offers | Chosen provider · total | Key dates |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| CH-0318 | استبدال مفصل الركبة الكامل (wizard: «… (اليسرى)») | Total knee replacement | جراحة العظام / Orthopaedics | Riyadh | B-0142 | receiving offers, sealed (4) | A | 10 رجب 1448 (2026-12-19) | 48,000.00 | 1 Rajab 1448 by Noura 1:15 PM (Amal's activity says she published it 10:20 AM) | 4 sealed | — | Opens 10 Rajab; «باقي 4 أيام» |
| CH-0321 | عملية الماء الأبيض (العين اليمنى) | Cataract surgery (right eye) | طب العيون / Ophthalmology | Riyadh | B-0151 | **waiting decision** (3 opened) | A | 5 رجب 1448 | 9,500.00 | — | 3 opened 5 Rajab | post-choice: Al-Ruya 8,900.00 | post-choice: appointment 12 Rajab 8:00 AM (2026-12-21) |
| CH-0322 | قسطرة قلبية تشخيصية (Team/Dashboard: «قسطرة القلب التشخيصية») | Diagnostic cardiac catheterisation | أمراض القلب / Cardiology | Riyadh | B-0155 | with committee | A | 3 رجب 1448 | 14,000.00 | — | 2 | — (post-vote: Wateen approved) | Sent to the committee 6 Rajab; voting ends 8 Rajab |
| CH-0309 | تثبيت فقرات قطنية | Lumbar spinal fusion | جراحة المخ والأعصاب / Neurosurgery | — | B-0117 | invoice to approve | P | — | — | — | — | Rawa Specialist Hospital 62,400.00 (committee) | Chosen 20 Jumada II; surgery 28 Jumada II (2026-12-08); discharged 1 Rajab; invoice 2 Rajab |
| CH-0312 | زراعة أسنان (4 غرسات) | Dental implants (4 implants) | طب الأسنان / Dentistry | — | B-0128 | booked, deposit paid | P | — | — | — | — | Najd Smile Dental Centre 18,900.00 | Chosen 2 Rajab; check-up + CT 4 Rajab; implants 13 Rajab 10:30 AM (2026-12-22); check 20 Rajab; crowns in ~3 months |
| CH-0295 | استئصال المرارة بالمنظار | Laparoscopic gallbladder removal | الجراحة العامة / General surgery | — | B-0096 | completed | C | — | — | — | — | Rawa 16,540.00 | Held 2 Jumada II; deposit 9 Jumada II; surgery 16 Jumada II; invoice 21 Jumada II; approved 22; completed / paid 23 Jumada II (2026-12-03) |
| CH-0288 | إصلاح الفتق الإربي | Inguinal hernia repair | الجراحة العامة / General surgery | — | B-0074 | completed | C | — | — | — | — | Sama Medical Hospital 11,800.00 | Completed 15 Jumada II (2026-11-25); invoice 14 Jumada II |
| CH-0279 | علاج طبيعي بعد جلطة (12 جلسة) | Post-stroke physiotherapy (12 sessions) | العلاج الطبيعي / Physiotherapy | — | B-0089 | completed | C | — | — | — | — | Haraka Physiotherapy Centre 4,800.00 | Completed 30 Jumada I (2026-11-10) |
| CH-0270 | استئصال اللوزتين واللحمية | Tonsil and adenoid removal | الأنف والأذن والحنجرة / ENT | — | B-0102 | completed | C | — | — | — | — | Sama 7,350.00 | Completed 17 Jumada I (2026-10-28) |
| CH-0324 | تنظير القولون التشخيصي | Diagnostic colonoscopy | الجهاز الهضمي / Gastroenterology | Riyadh | Abdullah Al-Qarni (no B-id) | draft | D | — | — («—») | — | — | — | Last updated 5 Rajab 1448 |
| CH-0290 | عملية الماء الأبيض (العين اليسرى) | Cataract surgery (left eye) | طب العيون / Ophthalmology | — | B-0151 | cancelled («تكفّلت فيها جهة ثانية» / "Covered by another body") | D | — | 9,000.00 | — | — | — | Updated 21 Jumada II 1448 |
| CH-0283 | سماعات طبية للأذنين | Hearing aids (both ears) | السمعيات / Audiology | Riyadh | Sultan Al-Harbi (no B-id) | closed, no offers | D | — | 12,000.00 | — | 0 | — | Updated 10 Jumada II 1448 |
| CH-0274 | تغيير مفصل الورك | Hip replacement | — | — | — | republished after the committee declined the offers (Team › Committee only) | — | — | — | — | — | — | Committee decision 9 Jumada I (3 of 4). Current status not drawn |
| CH-0236 | علاج عصب وتلبيسة | Root canal and crown | (dental) | — | B-0128 | completed (profile only) | — | — | — | — | — | Najd Smile · 2,350.00 (derived) | Completed 8 Safar 1448 |

**List status badges** (AR / EN / tone):

| Case | Badge |
|---|---|
| CH-0318 | 4 عروض مغلقة / 4 sealed offers / Info (icon lock) |
| CH-0321 | 3 عروض تنتظركم / 3 offers waiting / Warning |
| CH-0322 | عند اللجنة / With committee / Primary |
| CH-0309 | بانتظار تأكيدكم / Awaiting your confirmation / Warning |
| CH-0312 | محجوز · دُفع العربون / Booked · deposit paid / Info |
| Completed rows | مكتملة / Completed / Success |
| CH-0324 | مسودة / Draft / Secondary |
| CH-0290 | ملغاة / Cancelled / Destructive |
| CH-0283 | انتهت بدون عروض / Closed with no offers / Warning |

**Meta line format:**
- Active and drafts: `CH-id · specialty · city`.
- In progress and completed: `CH-id · specialty · beneficiary name`.
- CH-0290: `CH-id · specialty · reason`.

**Cases list stats** (drawn; compute instead):
- active 3 («آخر حالة انتشرت 1 رجب» / "Last published 1 Rajab");
- offers to decide 5 (across 2 cases);
- in progress 2 (1 awaiting your confirmation);
- held in Nabdi 81,300 (for 2 cases in progress).

### 4a. CH-0318 detail (Summary 2009:8287, Documents & log 2009:8799, Offers sealed 2017:22114)

**Publish details**
- Wizard procedure «استبدال مفصل الركبة الكامل (اليسرى)» / "Total knee replacement (left)". Priority options: normal (within a month) / urgent (within a week).
- Description: «يعاني من خشونة متقدمة في الركبة اليسرى، ويحتاج استبدال كامل للمفصل مع تنويم وعلاج طبيعي بعد العملية.» / "Advanced osteoarthritis in the left knee. Needs a full joint replacement with a hospital stay and physiotherapy after surgery."
- Deadline 10 Rajab 1448 · 19 Dec 2026. Budget 48,000 (for you only).
- Age 64, male.
- Diagnosis: «خشونة متقدمة في الركبة اليسرى (الدرجة الرابعة) مع تشوّه بسيط. جرّب العلاج الدوائي والطبيعي 8 شهور بدون تحسّن.» / "Advanced left knee osteoarthritis (grade 4) with mild deformity. 8 months of medication and physiotherapy without improvement."
- Chronic conditions: سكري النوع الثاني، ضغط الدم / Type 2 diabetes, high blood pressure.
- Hold in Nabdi on. Deposit «30% بعد الاختيار». Committee optional (below 50,000).

**Documents**

| File | Meta | Visibility |
|---|---|---|
| تقرير-العظام.pdf / orthopaedic-report.pdf | PDF · 2 pages · 1.1 MB | Anonymised, shared with providers |
| أشعة-الركبة.jpg / knee-x-ray.jpg | JPG · 2.4 MB | Anonymised, shared |
| هوية المستفيد / Beneficiary ID | JPG | Internal |
| دراسة الحالة الاجتماعية / Social assessment | PDF | Internal |

**Case log (newest first)**

| Time | Event AR | Event EN |
|---|---|---|
| 6 Rajab 9:10 AM | وصل عرض رابع (مغلق) | A fourth offer arrived (sealed) |
| 5 Rajab 4:32 PM | وصل عرض ثالث (مغلق) | A third offer arrived (sealed) |
| 3 Rajab 11:05 AM | وصل أول عرضين (مغلقة) | The first two offers arrived (sealed) |
| 2 Rajab 8:40 AM | أرسلنا الحالة لـ 9 مزودين في الرياض | We sent the case to 9 providers in Riyadh |
| 1 Rajab 1:15 PM | نورة القحطاني نشرت الحالة | Noura Al-Qahtani published the case |
| 1 Rajab 1:12 PM | فحصنا الملفات وأخفينا البيانات الشخصية | We checked the files and hid personal data |

**Sealed offers**: 4 lock cards, «مغلق» / "Sealed". Arrival times:
- 3 رجب · 11:05 ص;
- 3 رجب · 11:40 ص;
- 5 رجب · 4:32 م;
- 6 رجب · 9:10 ص.

---

## 5. Offers
Proposed ids: `OF-<case>-<k>`.

### 5a. CH-0321 (3 opened 5 Rajab; budget 9,500.00) — Offers 2015:2106, Compare 2016:2413, Detail 2015:3202
| Field | OF-0321-ruya | OF-0321-baseera | OF-0321-nahar |
|---|---|---|---|
| Provider AR / EN | مستشفى عيون الرؤية التخصصي / Al-Ruya Eye Specialist Hospital (short عيون الرؤية / Al-Ruya) | مركز بصيرة لطب العيون / Baseera Eye Centre (بصيرة) | مستشفى النهار العام / Al-Nahar General Hospital (النهار) |
| Rating · reviews | 4.8 · 212 | 4.6 · 148 | 4.2 · 96 |
| Location | الرياض · 8 كم من المستفيدة / Riyadh · 8 km from the beneficiary | Riyadh · 14 km | Riyadh · 5 km |
| Total incl. VAT | 8,900.00 | 9,350.00 | 7,950.00 |
| Deposit 30% / rest | 2,670.00 / 6,230.00 | 2,805.00 / 6,545.00 | 2,385.00 / 5,565.00 |
| Earliest date | 12 رجب 1448 (2026-12-21) | 9 رجب 1448 (2026-12-18) | 20 رجب 1448 (2026-12-29) |
| Items: Surgeon fee «أتعاب الجراح» | 3,200.00 | 3,000.00 | 2,800.00 |
| Operation and theatre «العملية وغرفة العمليات» | 2,100.00 | 2,300.00 | 2,250.00 |
| Lens «العدسة» | 2,400.00 | 2,900.00 | 1,500.00 |
| Pre-op tests «الفحوصات قبل العملية» | 600.00 | 550.00 | 800.00 |
| Follow-up «المتابعة» | 600.00 | 600.00 | 600.00 |
| Lens type | ممتازة أحادية البؤرة / Premium monofocal | توريك تصحّح الاستجماتيزم / Toric, corrects astigmatism | أساسية أحادية البؤرة / Standard monofocal |
| Follow-ups | 3 زيارات / 3 visits | زيارتين / 2 visits | زيارة وحدة / 1 visit |
| Stay | يوم واحد بدون تنويم / Day surgery | same | same |
| Extras cap | 5% · لين 445 ر.س / up to SAR 445 | up to 467 | up to 397 |
| Valid | لين 5 شعبان 1448 / Until 5 Shaban 1448 (2027-01-13) | until 28 Rajab 1448 (2027-01-06) | until 20 Shaban 1448 (2027-01-28) |
| Includes | يشمل الجراح والعملية والعدسة والفحوصات و3 زيارات متابعة. / Includes surgeon, operation, lens, tests and 3 follow-up visits. | … عدسة توريك … وزيارتين متابعة / … toric lens … 2 follow-up visits | … وزيارة متابعة وحدة / … 1 follow-up visit |
| Note | نجري العملية بالموجات فوق الصوتية، والمستفيدة ترجع بيتها نفس اليوم. / We use phacoemulsification, and she goes home the same day. | عدسة التوريك تقلّل حاجتها للنظارة، لأن التقرير فيه استجماتيزم بسيط. / The toric lens reduces her need for glasses, as the report shows mild astigmatism. | الزيارات الزيادة بعد الأولى بـ 200 ر.س للزيارة. / Extra visits after the first are SAR 200 each. |
| Compare tags | — | الأعلى / Highest (price); الأقرب / Soonest (date) | الأقل / Lowest (price) |

**Item sums** (each equals its total):
- Al-Ruya: 3,200 + 2,100 + 2,400 + 600 + 600 = 8,900.
- Baseera: 9,350.
- Al-Nahar: 7,950.

**Al-Ruya detail only**
- Included:
  - الجراح والتخدير وغرفة العمليات / Surgeon, anaesthesia and theatre;
  - عدسة ممتازة أحادية البؤرة / Premium monofocal lens;
  - الفحوصات قبل العملية و3 زيارات متابعة / Pre-op tests and 3 follow-up visits.
- Not included:
  - النظارة بعد العملية / Glasses after surgery;
  - أي علاج خارج سقف الإضافات 445 ر.س / Any treatment beyond the SAR 445 extras cap.
- Provider card: on Nabdi since 1446; «2 مكتملة» cases with your charity.

**Neutral Nabdi summary** («ملخص نبضي · بدون توصية» / "Nabdi summary · No recommendation"):
1. «الأقل سعر مستشفى النهار بـ 7,950 ر.س، والأعلى مركز بصيرة بـ 9,350 ر.س. الفرق 1,400 ر.س.» / "Lowest price: Al-Nahar at SAR 7,950. Highest: Baseera at SAR 9,350. SAR 1,400 apart."
2. «أقرب موعد عند بصيرة 9 رجب، وأبعد موعد عند النهار 20 رجب.» / "Earliest date: Baseera on 9 Rajab. Latest: Al-Nahar on 20 Rajab."
3. «العدسة تختلف: …» / "Lenses differ: Baseera toric (corrects astigmatism), Al-Ruya premium, Al-Nahar standard."
4. «المتابعة: الرؤية 3 زيارات، بصيرة زيارتين، النهار زيارة وحدة.» / "Follow-up: Al-Ruya 3 visits, Baseera 2, Al-Nahar 1."
5. «كل العروض داخل ميزانيتكم التقديرية 9,500 ر.س.» / "All offers are within your estimated budget of SAR 9,500."

Footer: «نبضي ما ترشّح عرض. نلخّص الفروقات بس، والقرار لكم.»

**Pending offers group card (CH-0321):** prices «من 7,950 إلى 9,350 ر.س», earliest 9 رجب 1448, offers opened 5 رجب 1448.

**Post-choice (Al-Ruya)**, from Payment B 2021:64:

| Step | Detail |
|---|---|
| Chosen | 6 رجب 1448 · نورة القحطاني |
| Details shared | الاسم والجوال ورقم الهوية · 6 رجب |
| Provider confirmed the date | 7 رجب; surgery 12 رجب 1448، 8:00 ص |
| Now | «حرّروا العربون · قبل 9 رجب عشان ما ينلغي الحجز» |
| Next | Surgery 12 Rajab → final invoice |

Payment rows:

| Row | Amount | Badge |
|---|---|---|
| Deposit 30% | 2,670.00 | ينتظر التحرير / Waiting for release |
| Rest 70% | 6,230.00 | محجوز في نبضي / Held in Nabdi |
| Total | 8,900.00 | — |

Provider card:
- Location: الرياض · حي الملقا / Riyadh · Al-Malqa.
- Phone: 011 482 9100.
- Coordinator: ريم الزهراني / Reem Al-Zahrani.

Appointment card:
- Date: 12 Rajab 1448 · 8:00 AM / 21 Dec 2026.
- Beneficiary: هيلة العتيبي.
- Arrive: «قبلها بساعتين» / "2 hours before".
- Note: «بلغنا هيلة بالموعد برسالة SMS وواتساب.»

### 5b. CH-0322 (committee) — 2016:4359
| Field | OF-0322-wateen | OF-0322-sama |
|---|---|---|
| Provider | مركز وتين للقلب / Wateen Heart Centre | مستشفى سما الطبي / Sama Medical Hospital |
| Rating | 4.7 · 180 | 4.4 · 131 |
| Total | 13,200.00 | 12,400.00 |
| Deposit / rest | 3,960.00 / 9,240.00 | 3,720.00 / 8,680.00 |
| Earliest date | 9 Rajab 1448 | 15 Rajab 1448 |
| Stay | ليلة تنويم بعد القسطرة / One night after the procedure | بدون تنويم / No overnight stay |
| Votes (seed) | 2 | 1 |
| Items, lens, validity, note | — | — |

**Nabdi summary**
1. «سما أقل بـ 800 ر.س (12,400 مقابل 13,200).»
2. «وتين أقرب بـ 6 أيام (9 رجب مقابل 15 رجب).»
3. «وتين فيها ليلة تنويم بعد القسطرة، وسما بدون تنويم.»

### 5c. CH-0309 and CH-0312 (chosen; Offers › Chosen 2015:1060)
| Case | Provider | Offer | Chosen on | Note |
|---|---|---|---|---|
| CH-0312 | Najd Smile Dental Centre | 18,900.00 | 2 رجب 1448 | — |
| CH-0309 | Rawa Specialist Hospital | 62,400.00 | 20 جمادى الآخرة 1448 | «اعتمدته اللجنة 4 من 4» / "committee 4 of 4" |

- CH-0309 agreed offer line: «جراحة التثبيت والتنويم 3 ليالي» / "Fusion surgery and a 3-night stay" 62,400.00.
- No itemised lines are drawn for CH-0309 or CH-0312.

---

## 6. Committee
**Members:** Noura (U-01), Fahad (U-03), Sarah (U-04), Abdulrahman (U-05). Majority 3 of 4, 48 h window.

Votes cast so far (Team › Committee 2016:1883):

| Member | Cases voted on |
|---|---|
| Noura | 9 |
| Fahad | 9 |
| Sarah | 8 |
| Abdulrahman | 7 |

**CH-0322 vote** (B 2016:4359, the seed moment = before Noura's vote)
- Sent by Noura Al-Qahtani on 6 Rajab 1448. Voting until 8 Rajab 1448.
- Banner: «القرار بالأغلبية: 3 من 4 أصوات. صوّت 3، وباقي صوتك.»

| Member (as drawn on the vote page) | Role line | Vote | Comment AR / EN |
|---|---|---|---|
| فهد العتيبي / Fahad Al-Otaibi | عضو اللجنة | Wateen | وتين أقرب موعد، والفرق 800 ر.س بس. / Wateen is sooner, and only SAR 800 more. |
| سارة المطيري / Sarah Al-Mutairi | المسؤولة المالية | Sama | سما أرخص بـ 800 ر.س، وموعدها مناسب. / Sama is SAR 800 cheaper and the date works. |
| عبدالرحمن **الغامدي** / Abdulrahman **Al-Ghamdi** (see Conflicts) | عضو اللجنة | Wateen | المستفيد يحتاج متابعة ليلة بعد القسطرة. / He needs an overnight watch after the procedure. |
| نورة القحطاني (أنتِ) / Noura Al-Qahtani (you) | مديرة الجمعية | ما صوّتت للحين / Not voted yet | Vote dialog sample: Wateen, «وتين أقرب، والليلة بعد القسطرة أأمن له.» / "Wateen is sooner, and the night after is safer for him." |

- **Post-vote** (2016:4798): «اكتمل التصويت · صوّت 3 من 4 … اعتمدت اللجنة عرض مركز وتين للقلب · 3 من 4 أصوات. تقدرون تختارون العرض الحين.»
- **Recent committee decisions** (Team › Committee):

| Case | Title | Line | Badge |
|---|---|---|---|
| CH-0322 | قسطرة القلب التشخيصية | التصويت مفتوح لين 8 رجب · صوّت **2** من 4 | مفتوح / Open (Info) |
| CH-0309 | تثبيت فقرات قطنية | اعتمدت عرض رواء 62,400 ر.س · **3 من 4** · **22** جمادى الآخرة | معتمد / Approved |
| CH-0274 | تغيير مفصل الورك / Hip replacement | ما ناسبت العروض وأعيد النشر · 3 من 4 · 9 جمادى الأولى (2026-10-20) | أعيد النشر / Republished |

---

## 7. Money

### 7a. Payments tab (C 2012:71). Filter result «8 عمليات · آخر 30 يوم»
Directions: IN = «من حسابكم لنبضي» / "From you to Nabdi"; OUT = «من الحجز للمزود» / "From hold to provider".

| Ref | Title AR / EN | Date | Provider (as drawn) | Direction | Amount | Status |
|---|---|---|---|---|---|---|
| TR-48-2213 | تمويل حجز CH-0321 / Hold funding CH-0321 | 5 رجب 1448 | مركز الرؤية للعيون / Al-Ruya Eye Centre | IN | 8,900.00 | وصل / Received. **post-choice** |
| RL-48-0871 | عربون CH-0312 / Deposit CH-0312 | 4 رجب 1448 | مركز ابتسامة نجد | OUT | 5,670.00 | انصرف / Paid out |
| CH-0309-EXT | إضافات CH-0309 / Extras CH-0309 | 2 رجب 1448 | مستشفى رواء التخصصي | IN | 2,750.00 | بانتظار التحويل / Awaiting transfer (Warning) |
| RL-48-0846 | عربون CH-0309 / Deposit CH-0309 | 29 جمادى الآخرة 1448 | Rawa | OUT | 18,720.00 | Paid out |
| TR-48-2187 | تمويل حجز CH-0312 / Hold funding CH-0312 | 28 جمادى الآخرة 1448 | Najd Smile | IN | 18,900.00 | Received |
| TR-48-2164 | تمويل حجز CH-0309 / Hold funding CH-0309 | 24 جمادى الآخرة 1448 | Rawa | IN | 62,400.00 | Received |
| RL-48-0832 | الدفعة النهائية CH-0295 / Final payment CH-0295 | 23 جمادى الآخرة 1448 | Rawa | OUT | 11,578.00 | Paid out |
| RL-48-0815 | الدفعة النهائية CH-0288 / Final payment CH-0288 | 15 جمادى الآخرة 1448 | مستشفى سما الطبي | OUT | 8,260.00 | Paid out |

**Payment detail dialog sample** (2012:6086): Deposit CH-0312.

| Field | AR | EN |
|---|---|---|
| Description | دفعة من الحجز في نبضي لمركز ابتسامة نجد. | A payment from the hold in Nabdi to Najd Smile Dental Centre. |
| Amount | 5,670 | 5,670.00 |
| From | الحجز في نبضي · CH-0312 | Nabdi hold · CH-0312 |
| To | مركز ابتسامة نجد · ‪SA03 •••• 4471‬ | Najd Smile Dental Centre · SA03 •••• 4471 |
| Date | 4 رجب 1448 · 11:20 الصبح | 4 Rajab 1448 · 11:20 AM |
| Reference | RL-48-0871 | same |
| Approved by | نورة القحطاني | Noura Al-Qahtani |

**Stats** (all **post-choice**):
- still held **65,810.00** («من أصل 90,200 لـ 3 حالات»);
- paid to providers 44,228.00 (4 payments · last 30 days) = 5,670 + 18,720 + 11,578 + 8,260;
- needs your action 3 («فاتورة · عربون · تحويل إضافات»);
- spent in 1448 412,650.00 on 23 cases.

### 7b. Held tab (2012:1185, **post-choice**)
| Case | Title | Meta | Badge | Full | Paid out | Still held | Next step |
|---|---|---|---|---|---|---|---|
| CH-0309 | تثبيت فقرات قطنية | مستشفى رواء التخصصي · فاطمة الزهراني | بانتظار اعتمادكم / Awaiting your approval | 62,400.00 | 18,720.00 | 43,680.00 | تعتمدون الفاتورة النهائية، مرسلة 2 رجب |
| CH-0312 | زراعة أسنان (4 غرسات) | مركز ابتسامة نجد · محمد العنزي | محجوز / Booked | 18,900.00 | 5,670.00 | 13,230.00 | الزراعة 13 رجب 1448 · 10:30 الصبح |
| CH-0321 | عملية الماء الأبيض | مركز الرؤية للعيون · هيلة العتيبي | بانتظار العربون / Deposit due | 8,900.00 | 0.00 | 8,900.00 | تصرفون العربون 2,670 قبل 9 رجب |

Pre-choice seed: CH-0309 43,680.00 + CH-0312 13,230.00 = **56,910.00 still held** of 81,300.00 funded.

### 7c. Invoices & receipts tab (2012:1775). «7 مستندات»
| Id | Title AR / EN | Kind | Provider | Date | Amount | Status |
|---|---|---|---|---|---|---|
| INV-RW-1448-0912 | فاتورة نهائية · CH-0309 | Tax invoice | Rawa | 2 رجب 1448 | 65,150.00 | بانتظار اعتمادكم / Awaiting your approval |
| RC-NJ-1448-0233 | إيصال عربون · CH-0312 | Nabdi receipt | Najd Smile | 4 رجب 1448 | 5,670.00 | مدفوعة / Paid |
| RC-RW-1448-0901 | إيصال عربون · CH-0309 | Nabdi receipt | Rawa | 29 جمادى الآخرة 1448 | 18,720.00 | Paid |
| INV-RW-1448-0874 | فاتورة نهائية · CH-0295 | Tax invoice | Rawa | 21 جمادى الآخرة 1448 | 16,540.00 | Paid |
| INV-SM-1448-0412 | فاتورة نهائية · CH-0288 | Tax invoice | Sama | 14 جمادى الآخرة 1448 | 11,800.00 | Paid |
| INV-HR-1448-0157 | فاتورة نهائية · CH-0279 | Tax invoice | Haraka | 30 جمادى الأولى 1448 | 4,800.00 | Paid |
| INV-SM-1448-0388 | فاتورة نهائية · CH-0270 | Tax invoice | Sama | 17 جمادى الأولى 1448 | 7,350.00 | Paid |

### 7d. Invoice INV-RW-1448-0874 detail (2012:4275)

**Header**

| Field | AR | EN |
|---|---|---|
| Issuer | مستشفى رواء التخصصي · الرياض · الرقم الضريبي 310987654300003 | Rawa Specialist Hospital · Riyadh · VAT no. 310987654300003 |
| Type | فاتورة ضريبية نهائية | Final tax invoice |
| Issued | 21 جمادى الآخرة 1448 · 1 ديسمبر 2026 | 21 Jumada II 1448 · 1 December 2026 |
| Billed to | جمعية وصل الصحية · 300000000000003 | Wasl Health Charity · 300000000000003 |
| Case | CH-0295 | CH-0295 |
| Beneficiary | نوال الحربي · B-0096 | Nawal Al-Harbi · B-0096 |
| Status | مدفوعة | Paid |

**Lines**

| Item AR | Item EN | Amount |
|---|---|---|
| أجر العملية والجراح | Surgery and surgeon fee | 6,800.00 |
| غرفة العمليات والتخدير | Operating room and anaesthesia | 4,200.00 |
| تنويم ليلة وحدة | One night’s stay | 1,450.00 |
| تحاليل وأشعة قبل العملية | Pre-op tests and imaging | 1,182.61 |
| أدوية ومستلزمات | Medicines and supplies | 750.00 |
| Subtotal | | **14,382.61** |
| VAT 15% | | **2,157.39** |
| Total | | **16,540.00** |

Note: «نفس بنود العرض اللي اخترتوه، بدون إضافات.» / "The same items as the offer you chose, with no extras."

**Payment trail**

| Step | Date | Amount |
|---|---|---|
| Amount held in Nabdi | 2 Jumada II 1448 | 16,540.00 |
| Deposit paid | 9 Jumada II | 4,962.00 |
| Surgery | 16 Jumada II, discharged next day | — |
| Invoice approved (Noura) | 22 Jumada II | — |
| Rest paid out | 23 Jumada II | 11,578.00 |

**Receipts**
- Deposit receipt: PDF · 9 Jumada II 1448 · paid.
- Final receipt: PDF · 23 Jumada II 1448.

**Actions**
- نزّل الفاتورة / Download invoice.
- أرسلها للمالية / Send to finance (Sarah).
- اطبع / Print.

### 7e. CH-0309 final invoice, extras, dispute (B 2021:2347 / 2940 / 3515)

**Seed state: invoice to approve.** Invoice badge INV-RW-48217 (see Conflicts).

| Line | Sub | Amount | Tag |
|---|---|---|---|
| جراحة التثبيت والتنويم 3 ليالي / Fusion surgery and a 3-night stay | العرض المتفق عليه / Agreed offer | 62,400.00 | — |
| ليلة تنويم إضافية / Extra night’s stay | وافقت عليها نورة 29 جمادى الآخرة / Approved by Noura on 29 Jumada II | 1,800.00 | إضافة / Extra |
| دعامة ظهر طبية / Medical back brace | أضافها المستشفى بدون طلب موافقة / Added by the hospital without an approval request | 950.00 | ما انطلبت موافقتكم / Not pre-approved |
| Total incl. VAT | | **65,150.00** | |

**Extras cap**
- «2,750 من 3,120 ر.س», bar 0.881.
- «الإضافات 4.4% من قيمة العرض، داخل السقف المتفق عليه.» / "Extras are 4.4% of the offer, within the agreed cap."

**Pay rows (seed)**

| Row | Sub | Amount | Badge |
|---|---|---|---|
| Deposit 30% | انحرر 22 جمادى الآخرة 1448 | 18,720.00 | Released |
| Rest 70% | نحرره أول ما تعتمدون الفاتورة | 43,680.00 | Held in Nabdi |
| Extras | تحوّلونها لحساب نبضي | 2,750.00 | مطلوب منكم / Due from you |

Banner: «الفاتورة النهائية تنتظر اعتمادكم · تمت العملية 28 جمادى الآخرة وطلعت فاطمة 1 رجب …», «وصلت 2 رجب».

**Timeline**
- chosen 20 Jumada II · committee 4 of 4;
- date confirmed + deposit released;
- surgery 28 Jumada II;
- extra night approved 29 Jumada II · 1,800;
- Fatimah went home 1 Rajab;
- now: approve the final invoice (arrived 2 Rajab 1448).

**Provider card**
- Rawa: 4.6 · 301, الرياض · حي الصحافة / Riyadh · Al-Sahafa, 011 506 3300.
- Surgeon: د. منصور الحربي / Dr Mansour Al-Harbi.

**Dispute DP-0047** (alternate branch)

| Field | Value |
|---|---|
| Item | Medical back brace |
| Amount on hold | 950.00 |
| Reason | «إضافة ما انطلبت موافقتنا عليها» / "Extra added without our approval" |
| Opened by | Noura · 7 Rajab 1448 |
| Nabdi contact | سلمان العمري · حل النزاعات / Salman Al-Omari · Disputes |
| Status | تحت المراجعة / Under review |

Pay rows in the dispute branch:

| Row | Date | Amount | Badge |
|---|---|---|---|
| Deposit | 22 Jumada II | 18,720.00 | Released |
| The rest and the extra night | 7 Rajab | 45,480.00 | Released |
| Back brace | until the dispute is decided | 950.00 | موقوف / On hold |

Thread:

| # | Who | When | Message AR | Message EN |
|---|---|---|---|---|
| 1 | Noura (نق), Wasl Health Charity | 7 Rajab 10:12 AM | الدعامة ما انطلبت موافقتنا عليها قبل، وما كانت في العرض. | The brace wasn’t sent to us for approval, and it wasn’t in the offer. |
| 2 | د. منصور الحربي (مح), Rawa | 7 Rajab 1:40 PM | طلبها الجراح بعد العملية عشان ثبات الفقرات، ومرفق التقرير الطبي. | The surgeon prescribed it after surgery to stabilise the spine; the medical report is attached. |
| 3 | سلمان العمري (سع / SO), نبضي · حل النزاعات | 7 Rajab 3:05 PM | استلمنا رد المستشفى. نراجع التقرير ونرجع لكم بقرار خلال 3 أيام عمل. | We have the hospital’s reply. We’ll review the report and come back with a decision within 3 working days. |

Steps: opened ✓ · hospital replied ✓ · Nabdi review (now, within 3 working days) · decision (SMS + email).

**Completed branch**
- «اعتمدتوا الفاتورة 7 رجب، وحررنا الباقي لمستشفى رواء. المجموع 65,150 ر.س.»
- Pay rows: deposit 18,720 (22 Jumada II), rest 43,680 (7 Rajab), extras 2,750 («وصلت حوالتكم 7 رجب 1448»), all released. Total 65,150.00.
- Documents:
  - تقرير الخروج / Discharge report (PDF · 1 Rajab);
  - الفاتورة INV-RW-48217 (PDF · 2 Rajab);
  - إيصال تحويل الإضافات / Extras transfer receipt (PDF · 7 Rajab).

### 7f. CH-0312 booked (B 2021:1437)

| Row | Sub | Amount | Badge |
|---|---|---|---|
| Deposit 30% | حرّرته نورة القحطاني 4 رجب 1448 | 5,670.00 | Released |
| Rest 70% | — | 13,230.00 | Held in Nabdi |

- Banner: «الزراعة 13 رجب 1448 · 10:30 ص», «بعد 7 أيام» / "In 7 days".
- Provider: Najd Smile, 4.7 · 164, الرياض · حي النرجس / Riyadh · Al-Narjis, 011 230 7781, Dr Faisal Al-Qarni «د. فيصل القرني».
- Beneficiary card: «يعرف اسمه: ابتسامة نجد بس» / "Name shown to: Najd Smile only". Reminder «قبل الموعد بيوم برسالة SMS وواتساب».

### 7g. Statements tab (2012:2484)

| Statement AR | Statement EN | Detail | Badge |
|---|---|---|---|
| كشف رجب 1448 | Rajab 1448 statement | 1 Rajab to today, updated daily | للحين / So far (Info) |
| كشف جمادى الآخرة 1448 | Jumada II 1448 statement | 14 transactions | جاهز / Ready |
| كشف جمادى الأولى 1448 | Jumada I 1448 statement | 9 transactions | Ready |
| كشف ربيع الآخر 1448 | Rabi II 1448 statement | 11 transactions | Ready |
| كشف ربيع الأول 1448 | Rabi I 1448 statement | 7 transactions | Ready |

- Export dialog default: from 1 Jumada II 1448 «22 نوفمبر 2026» (wrong, see Conflicts) to 6 Rajab 1448 · 15 Dec 2026.
- Include: payments, held amounts, invoices and receipts. Format: PDF or Excel.

---

## 8. Providers (all fictional)
| Id (proposed) | Name AR / EN | Short / alt name in other frames | Rating · reviews | City · district | Phone | Contact person | On Nabdi since | Cases with Wasl |
|---|---|---|---|---|---|---|---|---|
| P-RUYA | مستشفى عيون الرؤية التخصصي / Al-Ruya Eye Specialist Hospital | عيون الرؤية / Al-Ruya; **مركز الرؤية للعيون / Al-Ruya Eye Centre** (bills, dashboard, notifications, reports) | 4.8 · 212 | Riyadh · Al-Malqa | 011 482 9100 | Coordinator Reem Al-Zahrani | 1446 | detail: 2 completed; Reports 1448: 4 cases · 52,800; 1447: 5 · 63,900 |
| P-BASEERA | مركز بصيرة لطب العيون / Baseera Eye Centre | بصيرة | 4.6 · 148 | Riyadh | — | — | — | — |
| P-NAHAR | مستشفى النهار العام / Al-Nahar General Hospital | النهار | 4.2 · 96 | Riyadh | — | — | — | — |
| P-WATEEN | مركز وتين للقلب / Wateen Heart Centre | وتين | 4.7 · 180 | — | — | — | — | — |
| P-SAMA | مستشفى سما الطبي / Sama Medical Hospital | سما | 4.4 · 131 | — | — | — | — | Reports 1448: 4 · 96,200; 1447: 6 · 131,500 |
| P-RAWA | مستشفى رواء التخصصي / Rawa Specialist Hospital | رواء | 4.6 · 301 | Riyadh · Al-Sahafa | 011 506 3300 | Surgeon Dr Mansour Al-Harbi | — | 1448: 5 · 168,400; 1447: 7 · 214,300. VAT 310987654300003 |
| P-NAJD | مركز ابتسامة نجد لطب الأسنان / Najd Smile Dental Centre | مركز ابتسامة نجد | 4.7 · 164 | Riyadh · Al-Narjis | 011 230 7781 | Dentist Dr Faisal Al-Qarni | — | 1448: 3 · 31,900; 1447: 5 · 48,200. IBAN masked SA03 •••• 4471 |
| P-HARAKA | مركز حركة للعلاج الطبيعي / Haraka Physiotherapy Centre | EN short «Haraka Physio Centre» in fixed cells | — | — | — | — | — | 1448: 3 · 18,600; 1447: 4 · 27,400 |

- **Nabdi people:** Salman Al-Omari «سلمان العمري» (disputes).
- **CH-0318:** sent to 9 providers in Riyadh. The 4 sealed bidders are hidden (not drawn).

---

## 9. Notifications (C 2016:5871)
Unread = **4** (dots on the 3 Today items + Khalid).

| Group | Icon | Title AR / EN | Body AR / EN | Time | Unread | Action → target |
|---|---|---|---|---|---|---|
| Today | security-user | اللجنة تنتظر صوتك على CH-0322 / The committee needs your vote on CH-0322 | صوّت فهد وسارة، والتصويت يقفل 8 رجب. / Fahad and Sarah voted. Voting closes on 8 Rajab. | 9:55 الصبح | ✓ | صوّت / Vote → /cases/CH-0322/committee |
| Today | receipt-2 (warning) | فاتورة CH-0309 النهائية تنتظر اعتمادكم / CH-0309’s final invoice needs your approval | 65,150 ر.س شامل إضافات 2,750. / SAR 65,150 including SAR 2,750 extras. | 8:30 الصبح | ✓ | راجعها / Review → CH-0309 Payment tab |
| Today | calendar-tick | مركز الرؤية أكّد موعد CH-0321 / Al-Ruya confirmed the CH-0321 date | 12 رجب 8:00 الصبح. اصرفوا العربون 2,670 قبل 9 رجب. | 8:05 الصبح | ✓ | اصرف العربون / Release deposit → CH-0321 Payment. **post-choice** |
| Yesterday | user-add | خالد الدوسري ما قبل الدعوة للحين / Khalid Al-Dosari hasn’t accepted the invite yet | أرسلنا له تذكير على إيميله. / We sent him a reminder by email. | 4:10 العصر | ✓ | — (→ Team users) |
| Yesterday | tick-circle (success) | اخترتوا عرض مركز الرؤية لـ CH-0321 / You chose Al-Ruya’s offer for CH-0321 | حوّلتوا 8,900 ر.س للحجز في نبضي. / You moved SAR 8,900 into the Nabdi hold. | 11:40 الصبح | – | — **post-choice** |
| This week | money (success) | انصرف عربون CH-0312 / CH-0312 deposit paid | 5,670 ر.س لمركز ابتسامة نجد. | 4 رجب | – | — |
| This week | document-text (warning) | خطاب التفويض ينتهي 30 رجب / Authorisation letter expires on 30 Rajab | جدّدوه من بيانات الجمعية. / Renew it in Charity settings. | 3 رجب | – | جدّد / Renew → /settings/documents |

Tabs: الكل / All · تحتاج إجراء / Needs action · غير مقروءة / Unread. «علّم الكل كمقروء» / "Mark all as read" → Empty.

---

## 10. Reports (C 2024:602 / 2024:1332)
| Metric | 1448 so far | 1447 |
|---|---|---|
| Period line | من 1 محرم إلى 6 رجب 1448 · 16 يونيو إلى 15 ديسمبر 2026 | من 1 محرم إلى 29 ذو الحجة 1447 · 26 يونيو 2025 إلى 15 يونيو 2026 |
| Completed cases | 23 (for 21 beneficiaries) | 31 (for 28) |
| Amount spent | 412,650.00 (incl. 9,870 approved extras) | 538,900.00 (incl. 12,450) |
| Saved | 96,400.00 · 19% below the highest offer | 121,300.00 · 18% |
| Avg time to choose | 6 days | 7 days |
| Monthly (k SAR) | Muh 48.2 · Saf 61.9 · Rab I 55.3 · Rab II 72.4 · Jum I 64.1 · Jum II 68.35 (bar label 68.4) · Raj 42.4 (so far, lighter bar) | Muh 38.5 · Saf 41.2 · Rab I 44.8 · Rab II 39.6 · Jum I 47.3 · Jum II 52.1 · Raj 45.9 · Sha 49.4 · Ram 58.7 · Shw 36.2 · Dhq 42.6 · Dhh 42.6 (sum 538.9 ✓) |
| Month footer | رجب حتى الآن · أعلى شهر ربيع الآخر 72,400 ر.س | أعلى شهر رمضان 58,700 ر.س |
| Chosen directly vs committee | 14 vs 9 (donut centre 23) | 19 vs 12 (31) |
| Specialties | Ortho 6 · Cardio 4 · Eye 4 · Dental 3 · Physio 3 · Other 3 | 8 · 6 · 5 · 5 · 4 · 3 |
| Top providers | Rawa 5 · 168,400; Sama 4 · 96,200; Al-Ruya 4 · 52,800; Najd Smile 3 · 31,900; Haraka 3 · 18,600 | Rawa 7 · 214,300; Sama 6 · 131,500; Al-Ruya 5 · 63,900; Najd 5 · 48,200; Haraka 4 · 27,400 |

**Ready-made reports**

| Report AR | Report EN | Description |
|---|---|---|
| تقرير الصرف | Spending report | Every payment and receipt in the period, with approved extras. |
| الحالات والمستفيدون | Cases and beneficiaries | File numbers only, no names. |
| أداء المزودين | Provider performance | Cases, amounts and on-time rate for each provider. |
| قرارات اللجنة | Committee decisions | Every vote, its decision and time. |

**Dialogs**
- Export: default Spending report, 1 Muharram 1448 (16 June 2026) → 6 Rajab 1448, PDF/Excel, «أرسل نسخة لإيميل المسؤولة المالية».
- Custom period sample: 1 Ramadan 1446 (1 Mar 2025) → 10 Shawwal 1446 (8 Apr 2025) → Empty state (before joining on 14 Shawwal 1446).

---

## 11. Dashboard (A 28:5616 / EN 29:5405, after the in-place patch)
Greeting «مساء الخير، نورة» / "Good evening, Noura" · «الثلاثاء 6 رجب 1448 · 15 ديسمبر 2026».

### Stats
| # | Label AR / EN | Value | Sub | Moment |
|---|---|---|---|---|
| 1 | تستقبل عروض / Receiving offers | 1 | CH-0318 · تنفتح 10 رجب / opens 10 Rajab | patched; any moment |
| 2 | عند اللجنة / With the committee | 1 | CH-0322 · يقفل التصويت 8 رجب | pre-vote |
| 3 | في التنفيذ / In treatment | 2 | أقرب موعد 12 رجب / Next appointment 12 Rajab | **post-choice** (12 Rajab = CH-0321) |
| 4 | محجوز في نبضي / Held in Nabdi | 65,810.00 | لـ 3 حالات / For 3 cases | **post-choice** |

### «يحتاج قراركم» (badge 4)
| # | Item | Sub | Meta | Action | Moment |
|---|---|---|---|---|---|
| 1 | Vote CH-0322 | «فهد وسارة صوّتوا. التصويت يقفل 8 رجب.» | باقي يومين / 2 days left | صوّت / Vote | — |
| 2 | Approve CH-0309 invoice | «65,150 ر.س ومنها 2,750 إضافات.» | وصلت اليوم 8:30 الصبح | راجع / Review | — |
| 3 | Al-Ruya confirmed CH-0321 | «اصرفوا العربون 2,670 ر.س قبل 9 رجب.» | الموعد 12 رجب 8:00 الصبح | اصرف العربون / Release deposit | **post-choice** |
| 4 | Authorisation letter expires 30 Rajab | «جدّدوه عشان ما يوقف نشر الحالات.» | باقي 24 يوم | جدّد / Renew | — |

### Upcoming appointments
| Date | Case | Provider · time | Moment |
|---|---|---|---|
| 12 Rajab | CH-0321 · Cataract surgery | مركز الرؤية للعيون · 8:00 الصبح · الاثنين 21 ديسمبر | **post-choice** |
| 13 Rajab | CH-0312 · Dental implants (4 implants) | مركز ابتسامة نجد · 10:30 الصبح · الثلاثاء 22 ديسمبر | — |

### Open cases
| Case | Line | Badge (tone) | Moment |
|---|---|---|---|
| CH-0318 | العروض مغلقة لين 10 رجب · 4 عروض وصلت | تستقبل عروض (Info) | — |
| CH-0324 · تنظير القولون التشخيصي / Diagnostic colonoscopy | مسودة · آخر تعديل 5 رجب | مسودة / Draft (Secondary) | patched |
| CH-0322 | صوّت **2** من 4 · يقفل 8 رجب | عند اللجنة (Warning) | — |
| CH-0321 | مركز الرؤية للعيون · الموعد 12 رجب | العربون ينتظر الصرف / Deposit to release (Warning) | **post-choice** |
| CH-0312 | مركز ابتسامة نجد · الموعد 13 رجب | محجوز / Booked (Success) | — |
| CH-0309 | مستشفى رواء التخصصي · الفاتورة وصلت | الفاتورة النهائية (Warning) | — |

- Spending mini chart: «412,650 ر.س على 23 حالة · بالألف ريال», same monthly bars → «افتح التقارير».
- First run (28:6816) checklist 1 of 4:
  1. approved today (6 Rajab 1448);
  2. invite team;
  3. add beneficiary;
  4. publish first case.
- "How Nabdi works" 3 steps.

---

## 12. Help (C 2016:7032)
**Topics (6)**

| Icon | Topic AR | Topic EN | Articles |
|---|---|---|---|
| clipboard-text | نشر حالة | Publishing a case | 6 |
| ticket-discount | العروض والاختيار | Offers and choosing | 5 |
| wallet-money | الحجز والدفعات | Hold and payments | 7 |
| shield-tick | المستفيدين والخصوصية | Beneficiaries and privacy | 4 |
| profile-2-user | الفريق والصلاحيات | Team and roles | 3 |
| lock | حسابكم والأمان | Your account and security | 4 |

**Most read** (read time AR / EN)

| Article AR | Article EN | Read time |
|---|---|---|
| كيف يشتغل الحجز في نبضي؟ | How does the Nabdi hold work? | قراءة 3 دقايق / 3 min |
| ليش العروض مغلقة لين الموعد؟ | Why are offers sealed until the deadline? | قراءة دقيقتين / 2 min |
| متى يشوف المزود اسم المستفيد؟ | When does the provider see the beneficiary’s name? | 2 min (drawn with the same style; EN dict) |
| وش أسوي لو الفاتورة فيها إضافة ما وافقنا عليها؟ | What if the invoice has an extra we didn’t approve? | قراءة 4 دقايق / 4 min |
| كيف أدعو عضو جديد للجنة؟ | How do I add a committee member? | قراءة دقيقة / 1 min |

Article sheet (2016:9332), «كيف يشتغل الحجز في نبضي؟», «قراءة 3 دقايق · آخر تحديث 1 رجب 1448». Sections:
1. «أول ما تختارون عرض» / "When you choose an offer";
2. «العربون» / "The deposit";
3. «بعد العلاج» / "After treatment".

The full copy is in team-kit (artDlg).

---

## Conflicts (Figma vs Figma; report the computed value, don't patch Figma)

### Money and counts
1. **Held 81,300 vs 65,810.**
   - Cases list stat «محجوز في نبضي 81,300 · لحالتين في التنفيذ» (B 2008:3172) predates CH-0321.
   - Payments & bills (C 2012:71) and the Dashboard (A 28:5616) show 65,810.00 still held of 90,200 (post-choice).
   - The pre-choice seed computes **56,910.00 still held** of 81,300 funded. 81,300 is the *funded* figure, not *still held*.
2. **«اخترتوا هالشهر 2 · بمجموع 81,300»** (Pending offers stat, B 2014:57) counts CH-0309, chosen 20 Jumada II, which is last month. «عند اللجنة 2» while only CH-0322 is with the committee.

### Dates and order of events
3. **CH-0321 choice date.**
   - Case Payment timeline (B 2021:64): chosen 6 Rajab, provider confirmed **7 Rajab** (after DEMO_TODAY).
   - Notifications (C 2016:5871): chosen **yesterday (5 Rajab) 11:40**; confirmation today 8:05.
   - Payments: hold funding TR-48-2213 dated **5 Rajab**.
   - Proposal for the post-choice script: chosen + funded at the demo's "now", confirmation logged immediately after.
4. **CH-0309 dates.**
   - Chosen 20 Jumada II (Offers Chosen, case timeline).
   - Committee approval «22 جمادى الآخرة» (Team › Committee).
   - Deposit released **22 Jumada II** (case Payment) vs payment RL-48-0846 + receipt RC-RW-1448-0901 dated **29 Jumada II**.
   - Hold funding TR-48-2164 dated **24 Jumada II** comes after the 22 Jumada II deposit release.
5. **CH-0312 hold funding** TR-48-2187 is dated 28 Jumada II, before the offer was chosen (2 Rajab, Offers › Chosen).
6. **CH-0309 dispute and completed branches** are dated 7 Rajab, after DEMO_TODAY (6 Rajab). The same applies to the CH-0321 «أكد المزود الموعد · 7 رجب». Use the demo clock + offsets.
7. **Weekday.** The send-to-beneficiary preview (C 2009:7724) says «يوم **الأحد** 13 رجب». 13 Rajab 1448 is **Tuesday 22 Dec 2026**, which is what the Dashboard says.
8. **Export statement dialog** (C 2012:6202): «1 جمادى الآخرة 1448 · 22 نوفمبر 2026». Umm al-Qura gives **11 Nov 2026**.
9. **B-0128 «مؤهل لين 30 رمضان 1448».** Ramadan 1448 has 29 days in Umm al-Qura; 1 Shawwal = 2027-03-09.
10. **Gregorian next to Hijri.**
    - «24 May 1988 · 39 years»: 39 is the Hijri age; the Gregorian age is 38.
    - 9 Shawwal 1408 = 25 May 1988 by ICU (24 May = 8 Shawwal).
    - 2 Muharram 1395 = 15 Jan 1975 by ICU (the Add sample shows 16 Jan).
    - Pre-1420 dates are approximate in ICU, so treat this as minor.

### Committee
11. **CH-0322 votes.**
    - The vote page (B 2016:4359) shows **3 of 4 voted** (Fahad Wateen, Sarah Sama, Abdulrahman Wateen; "yours is left").
    - Notifications, Dashboard and Team › Committee say **«صوّت فهد وسارة» / 2 of 4**.
    - The Pending offers list card says «3 من 4 · باقي صوتك».
    - Pick one. With 3 cast, Noura's vote makes 4. With 2 cast, Noura's Wateen vote makes the 3-of-4 majority, which matches «اعتمدت اللجنة … 3 من 4 أصوات».
12. **Third committee member's surname.** «عبدالرحمن **الغامدي** / Al-Ghamdi, initials عغ/AG» on the vote page (offers-kit) vs «عبدالرحمن **الشهري** / Al-Shehri, عش/AS» in Team (users, committee, U-05).
13. **CH-0309 committee result.** «4 من 4» (Offers › Chosen, case timeline) vs «3 من 4 · 22 جمادى الآخرة» (Team › Committee recent decisions).
14. **Who sent CH-0322 to the committee.** Vote page «أرسلتها نورة القحطاني 6 رجب 1448» vs Amal's activity «أرسلت عروض CH-0322 للجنة · 6 رجب 9:52».
15. **U-05 Abdulrahman** has no base role (role cell «عضو اللجنة»). Every other committee member has the committee as an add-on to a role, so the brief's "committee = add-on" leaves him role-less. The role-card counts (admin 1, case 3, finance 2, viewer 1 = 7) confirm he has no base role.

### Team
16. **Team stats** «7 نشطين · 1 موقوف» while the table has 6 active + 1 paused + 1 invite pending (Khalid). «التحقق بخطوتين 7 من 8 · كل الحسابات النشطة» is also inconsistent with 6 active.

### Identifiers and names
17. **CH-0309 invoice number.** INV-RW-48217 (case Payment tab, B 2021:2347 / 3515) vs **INV-RW-1448-0912** (Invoices list, C 2012:1775).
18. **Al-Ruya name.** «مستشفى عيون الرؤية التخصصي / Al-Ruya Eye Specialist Hospital» (Offers, case Payment) vs «مركز الرؤية للعيون / Al-Ruya Eye Centre» (Payments & bills, Held, Dashboard, Notifications, Reports). Pick one provider name.
19. **CH-0322 title.** «قسطرة **قلبية** تشخيصية» (Cases, Offers) vs «قسطرة **القلب** التشخيصية» (Team › Committee, Dashboard). EN is the same.

### Provider history
20. **Al-Ruya history.** Offer detail «حالات مع جمعيتكم: 2 مكتملة» vs Reports 1448 «4 حالات · 52,800» (+5 in 1447).

### Gaps
21. **CH-0324.** The Dashboard was patched to a draft, but the kit's pre-patch Dashboard data still had «منظار الجهاز الهضمي · 3 عروض مفتوحة». The live frames are correct; ignore the kit copy.
22. **Beneficiary totals** (46 / 5 / 21 / 9) and **Reports totals** (23 cases 1448, 31 cases 1447, per-provider counts) are aggregates. Only 11 beneficiaries and 13 cases are drawn. CH-0274 (hip replacement, republished) and Sultan Al-Qarni's 2 completed cases have no other data.
23. **Archived beneficiaries.** Khalid Al-Subaie (B-0074) has CH-0288 completed 15 Jumada II and was archived 20 Jumada II. That's consistent, noted only because the Cases › Completed meta shows his name.
