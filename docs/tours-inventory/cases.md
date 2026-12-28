# Cases: every flow and its tour (V1.1)

Roles come from `src/lib/domain/roles.js` (+ the pages' own checks). Every role opens My cases and a case page.
`publishCase` (publish, edit, extend, cancel, copy, drafts, add a document) = admin + case manager; the others see those
buttons disabled with «ما عندك صلاحية لهالإجراء.» (row ⋯ items show the reason under the label). Browsing tours are
`flow: null` (everyone); changing tours use the publishCase flow. The Offers tab (+ compare / committee pages) belongs to
the offers group and the Payment & execution tab to the money group: not listed here.

| Flow | Page / where | Roles | Tour | Notes |
|---|---|---|---|---|
| Tabs «نشطة» · «في التنفيذ» · «مكتملة» · «مسودات وملغاة» | /cases page top | everyone | cases-tabs | |
| «انشر حالة» (page primary) | /cases | admin, case manager | publish-case (core) | |
| «صدّر» (page export, CSV of the tab + filters) | /cases | everyone | cases-export | No ability on the list export. Below 1024 in the ⋯ menu. |
| Search «دوّر برقم الحالة أو الإجراء» | /cases | everyone | cases-filters | |
| Filters «التخصص» · «الوضع» | /cases | everyone | cases-filters | Status options follow the tab. Below 1024 in the Filters sheet. |
| «مسح الفلاتر» (bar, sheet, No rows card) | /cases | everyone | cases-filters | Named in the last step. |
| 4 stats cards | /cases | everyone | none | Read-only numbers. |
| Row / card → the case (Summary / Offers / Payment / the wizard for a draft) | /cases | everyone | cases-tabs, case-resume-draft, follow-execution (core) | |
| Row ⋯ «شوف الحالة» | /cases | everyone | cases-tabs | Same as pressing the row. |
| Row ⋯ «عدّل الحالة» | /cases (receiving, draft) | admin, case manager | edit-case (core) | Same wizard as the case page's «عدّل الحالة». |
| Row ⋯ «مدّد الموعد» | /cases (receiving) | admin, case manager | edit-case (core) | Same dialog as the case page. |
| Row ⋯ «انسخها كحالة جديدة» | /cases (not drafts) | admin, case manager | case-copy | |
| Row ⋯ «ألغِ الحالة» → confirm | /cases | admin, case manager | case-cancel | A real cancel (the core tour keeps the case). |
| Module Empty «انشر حالة» (no case at all) | /cases | admin, case manager | none | Demo-only state. |
| Wizard step 1: beneficiary, specialty, city, procedure, deadline, budget | /cases/new | admin, case manager | publish-case (core), case-save-draft | |
| Wizard step 1: description | /cases/new | admin, case manager | edit-case (core) | |
| Wizard step 1: priority | /cases/new | admin, case manager | case-wizard-options | |
| Wizard step 2: report files (Dropzone) | /cases/new?step=2 | admin, case manager | publish-case (core), case-copy, case-resume-draft | |
| Wizard step 2: «لقينا بيانات شخصية في الملف» → «اخفها وكمّل» / «ارفع ملف ثاني» | /cases/new?step=2 | admin, case manager | case-personal-data | «ارفع ملف ثاني» is named in the step (it drops the file). |
| Wizard step 2: «شوف» on a picked file (opens the local file) | /cases/new?step=2 | admin, case manager | none | Opens a new browser tab with the user's own file (leaves the app). |
| Wizard step 2: age, sex, diagnosis | /cases/new?step=2 | admin, case manager | publish-case (core), case-copy, case-resume-draft | |
| Wizard step 2: chronic conditions | /cases/new?step=2 | admin, case manager | case-wizard-options | |
| Wizard step 2: declaration (ticked by default) | /cases/new?step=2 | admin, case manager | none | Drawn ticked; nothing to do unless unticked. |
| Wizard step 3: hold in Nabdi, consent | /cases/new?step=3 | admin, case manager | publish-case (core) | |
| Wizard step 3: deposit, payment method, committee | /cases/new?step=3 | admin, case manager | case-wizard-options | Committee is ticked and locked above the charity's limit (optional step). |
| Wizard step 3: review «عدّل» (back to step 1) | /cases/new?step=3 | admin, case manager | none | Same as «رجوع» to step 1. |
| Wizard «رجوع» | /cases/new?step=2,3 | admin, case manager | none | Plain back. |
| Wizard «احفظ كمسودة» (any step) | /cases/new | admin, case manager | case-save-draft | |
| Wizard «انشر الحالة» / «احفظ التعديلات» | /cases/new?step=3 | admin, case manager | publish-case, edit-case (core), case-copy, case-resume-draft, case-wizard-options, case-personal-data | |
| Resume a draft (Drafts tab row → the wizard with its id) | /cases?tab=drafts | admin, case manager | case-resume-draft | |
| Case page «عدّل الحالة» · «مدّد الموعد» · «ألغِ الحالة» (keep) | /cases/:id | admin, case manager | edit-case (core) | |
| Summary: sealed banner, details, what providers see, beneficiary, payment, stages | /cases/:id | everyone | case-summary | |
| Summary › beneficiary → their file | /cases/:id | everyone | case-summary | |
| Tab «المستندات والسجل»: documents + case log | /cases/:id?tab=documents | everyone | case-documents-log | |
| «أضف مستند» → file → shared / internal → «أضف المستند» | /cases/:id?tab=documents | admin, case manager | case-add-document | A shared PDF goes through «لقينا بيانات شخصية» (case-personal-data). Hidden on cancelled / completed / no-offers cases. |
| Tab «العروض» (sealed / opened offers) | /cases/:id?tab=offers | — | offers group | Not this group. |
| Tab «الدفع والتنفيذ» | /cases/:id?tab=payment | — | money group, follow-execution (core) | Not this group. |
| Not found (unknown id) | /cases/:id | everyone | none | Error state, not a task. |

Before: 4 tours in this area (publish-case, edit-case, follow-execution; add-beneficiary is on the beneficiaries page).
After: 15 (the 3 core case tours + 12 new: cases-tabs, cases-filters, cases-export, case-summary, case-documents-log,
case-add-document, case-cancel, case-copy, case-save-draft, case-resume-draft, case-wizard-options, case-personal-data).
