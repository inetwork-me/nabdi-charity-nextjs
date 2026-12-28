# Beneficiaries: every flow and its tour (V1.1)

Roles come from `src/lib/domain/roles.js` (+ the pages' own checks). Every role opens the Beneficiaries pages (no module
is hidden by role). `editBeneficiaries` (add, edit, archive, restore, add a document) and `socialAssessment` (social
card, internal notes, internal documents) = admin + case manager; `exportBeneficiaries` and `sendToBeneficiary` = admin
+ case manager. Finance and viewers read the list and profiles with masked numbers; their write buttons stay visible,
disabled, with «ما عندك صلاحية لهالإجراء.». Browsing tours are `flow: null` (everyone); changing tours use the
addBeneficiary flow (admin, case manager), sending uses sendToBeneficiary. No tour here is `read`: the read
walk-throughs a viewer would get are the browsing tours themselves.

| Flow | Page / where | Roles | Tour | Notes |
|---|---|---|---|---|
| Tabs «الكل» · «لهم حالات نشطة» · «مؤرشفون» | /beneficiaries page top | everyone | beneficiary-tabs | |
| «أضف مستفيد» (page primary; 768 round add) | /beneficiaries | admin, case manager | add-beneficiary (core) | |
| «صدّر» (page export, CSV of the tab + filters) | /beneficiaries | admin, case manager (exportBeneficiaries) | beneficiary-export | Below 1024 it sits in the ⋯ menu (the runner points there). |
| Search «دوّر بالاسم أو رقم الملف» | /beneficiaries | everyone | beneficiary-find, beneficiary-profile | National-ID digits match only for roles that see the full ID. |
| Filters «المدينة» · «الوضع» | /beneficiaries | everyone | beneficiary-find | Below 1024 they sit in the Filters sheet (optional steps open / close it). |
| «مسح الفلاتر» (bar, sheet, No results card) | /beneficiaries | everyone | beneficiary-find | Named in the last step; one press, nothing more to learn. |
| 4 stats cards | /beneficiaries | everyone | none | Read-only numbers, same on every tab. |
| Pager | /beneficiaries | everyone | none | Plain paging (10 a page). |
| Row / card → profile | /beneficiaries | everyone | beneficiary-profile, beneficiary-tabs | |
| Row ⋯ «افتح الملف» | /beneficiaries | everyone | beneficiary-profile | Same as pressing the row. |
| Row ⋯ «عدّل البيانات» | /beneficiaries | admin, case manager | beneficiary-edit | Same page as the profile's «عدّل البيانات». |
| Row ⋯ «أرسل له/لها» | /beneficiaries | admin, case manager (+ a current case with an appointment) | beneficiary-send | Same dialog as the profile's «أرسل له». |
| Row ⋯ «أرشف الملف» | /beneficiaries | admin, case manager | beneficiary-archive | Same dialog as the profile's «أرشف الملف». |
| Row ⋯ «رجّع الملف» (archived row) | /beneficiaries?tab=archived | admin, case manager | beneficiary-restore | |
| Module Empty «أضف مستفيد» (no file at all) | /beneficiaries | admin, case manager | none | Demo-only state: the demo data always has files. |
| Add form: personal · contact · address · social · consent · «احفظ المستفيد» | /beneficiaries/new | admin, case manager | add-beneficiary (core) | |
| Add / edit form «إلغاء» | /beneficiaries/new, /:id/edit | admin, case manager | none | Goes back without saving. |
| Form errors (save with mistakes → errors under the fields, red Alert) | /beneficiaries/new, /:id/edit | admin, case manager | none | Not a task: shows when a save fails. |
| Date of birth (Hijri Date Field + shared picker) | /beneficiaries/new, /:id/edit | admin, case manager | add-beneficiary (core) | The core tour's «باقي البيانات» step. |
| City → district, address, social assessment (income, household, insurance) | /beneficiaries/:id/edit | admin, case manager | beneficiary-edit | City, district and income walked; household / insurance are the same field kinds. |
| «احفظ التعديلات» | /beneficiaries/:id/edit | admin, case manager | beneficiary-edit | |
| Profile head (status, eligibility, archived note) | /beneficiaries/:id | everyone | beneficiary-tabs, beneficiary-edit | |
| Tabs «البيانات» · «الحالات» · «المستندات» | /beneficiaries/:id | everyone | beneficiary-profile | |
| Personal · Contact cards (masked numbers) | /beneficiaries/:id | everyone | beneficiary-profile | |
| Social assessment card, internal notes | /beneficiaries/:id | admin, case manager | none | Read-only cards; hidden for finance / viewer, so the everyone-tour doesn't point at them. |
| Current case card → the case | /beneficiaries/:id | everyone | beneficiary-profile | |
| Cases tab rows → the case | /beneficiaries/:id?tab=cases | everyone | beneficiary-profile | Old (history-only) rows have no page. |
| «أرسل له/لها» (page primary) → Send block → «أرسل» | /beneficiaries/:id | admin, case manager | beneficiary-send | Blocked with a reason when there is no current case / appointment. Printed copy = a PDF download. |
| «عدّل البيانات» (page secondary) | /beneficiaries/:id | admin, case manager | beneficiary-edit | |
| «أرشف الملف» (page export) → reason → confirm | /beneficiaries/:id | admin, case manager | beneficiary-archive | |
| «رجّع الملف» (page export of an archived file) | /beneficiaries/:id | admin, case manager | beneficiary-restore | Same restore as the row ⋯; the tour uses the list. |
| Documents «شوف» (a generated PDF copy) | /beneficiaries/:id?tab=documents | everyone (internal docs: admin, case manager) | beneficiary-profile | |
| «أضف مستند» → file → «مين يشوفه؟» → «أضف المستند» | /beneficiaries/:id?tab=documents | admin, case manager | beneficiary-add-document | «للمزود بعد الإخفاء» needs a current case. |
| Not found (unknown id) | /beneficiaries/:id | everyone | none | Error state, not a task. |

Before: 1 tour (add-beneficiary). After: 10 (add-beneficiary + 9 new: beneficiary-find, beneficiary-tabs,
beneficiary-export, beneficiary-profile, beneficiary-edit, beneficiary-send, beneficiary-archive, beneficiary-restore,
beneficiary-add-document).
