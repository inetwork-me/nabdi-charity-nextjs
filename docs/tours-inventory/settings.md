# Settings: every flow and its tour (V1.1)

Pages: /settings/info, /settings/documents, /settings/bank, /settings/policy, /settings/notifications. Editing the
charity is the admin's (editCharity); bank and policy are the admin's, finance reads them; everyone sets their own
notification preferences.

| Flow | Page / where | Roles | Tour | Notes |
| --- | --- | --- | --- | --- |
| Move between the five sections | Settings nav (Select below 1024) | everyone | `settings-sections` (800) | new |
| Edit charity info and save (name, contacts) | /settings/info | admin | `charity-profile` (core 22) | core (also renews a document) |
| City and district, save | /settings/info | admin | `settings-address` (801) | new |
| Change a field, «إلغاء» brings the saved value back | /settings/info | admin | `settings-discard` (802) | new |
| «غيّر الشعار»: drop a PNG, «احفظ الشعار» | /settings/info dialog | admin | `settings-logo` (803) | new |
| Documents list, «شوف», accreditation status | /settings/documents | everyone | `settings-documents` (804) | new |
| Renew a document (file + new expiry) | /settings/documents | admin | `charity-profile` (core 22) | core; also `dashboard-renew` (904) |
| Bank account, how you pay, «غيّر الحساب» explained | /settings/bank | everyone | `settings-bank-read` (805) | new |
| Change the bank account (IBAN, certificate, code) | /settings/bank dialog | admin | `bank-policy` (core 23) | core |
| Offer window and neutral summary, save | /settings/policy | admin (finance reads) | `settings-policy-offers` (806) | new |
| Hold and deposit, extras cap | /settings/policy | admin (finance reads) | `settings-policy-hold` (807) | new |
| Committee line → «عدّلها من اللجنة» | /settings/policy → /team?tab=committee | admin, finance | `settings-policy-committee` (808) | new |
| Notification channels per event, save | /settings/notifications | everyone | `notification-prefs` (core 24) | core |
| Quiet hours, save | /settings/notifications | everyone | `settings-quiet-hours` (809) | new |
| Toggle an alert and cancel | /settings/notifications | everyone | `settings-prefs-cancel` (810) | new |

Before: 3 tours. After: 14.
