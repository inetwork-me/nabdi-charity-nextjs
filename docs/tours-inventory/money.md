# Money: every flow and its tour (V1.1)

Roles from `roles.js` FLOWS + abilities: /payments and the invoice page need `seePayments` (admin, finance, viewer; a case
manager or a committee-only member gets the no-access state). Export statement = `exportPayments`, Send to finance =
`sendToFinance` (admin, finance). Case Payment tab: everyone can read it (`followExecution`); the actions are per ability
(release / approve = admin + finance, send to beneficiary = admin + case manager, message provider = admin + case manager
+ finance, open dispute = admin + finance, reply = admin + finance + case manager). Role-only actions stay visible but
disabled with the role tooltip.

| Flow | Page / where | Roles | Tour | Notes |
|---|---|---|---|---|
| Read the 4 stats (held · paid · needs action · spent in the year) | /payments (every tab) | admin, finance, viewer | payments (core) | |
| Search payments by case / reference | /payments › Payments | admin, finance, viewer | payments-search | |
| Filter by type / status, «مسح الفلاتر» | /payments › Payments | admin, finance, viewer | payments-search | below 1024 the filters sit in a sheet (optional steps open it and «اعرض النتائج») |
| Open a payment (detail dialog), close | /payments › Payments | admin, finance, viewer | payments (core) | |
| Detail dialog › «نزّل الإيصال» | /payments › Payments | admin, finance, viewer | payment-receipt | payouts to a provider only |
| Detail dialog of an extras transfer you owe (IBAN + reference) | /payments › Payments | admin, finance, viewer | payment-transfer | read, then «سكّر» |
| Row ⋯ › «افتح الحالة» | /payments › Payments | admin, finance, viewer | payment-open-case | → /cases/:id?tab=payment |
| Row ⋯ › «نزّل الإيصال» | /payments › Payments | admin, finance, viewer | payment-receipt-row | payouts only |
| Empty list / filtered Empty › «مسح الفلاتر» | /payments › Payments | admin, finance, viewer | none | same button as payments-search's reset |
| Tab «المبالغ المحجوزة» | /payments?tab=held | admin, finance, viewer | held-amounts, payments (core) | |
| Held card per case (full / paid / held / next step) | /payments?tab=held | admin, finance, viewer | held-amounts | read |
| «كيف يشتغل الحجز؟» side card | /payments?tab=held | admin, finance, viewer | held-amounts | read |
| Held card › «افتح الحالة» | /payments?tab=held | admin, finance, viewer | held-amounts | |
| Tab «الفواتير والإيصالات» | /payments?tab=invoices | admin, finance, viewer | invoices-search, payments (core) | |
| Search invoices by invoice / case | /payments?tab=invoices | admin, finance, viewer | invoices-search | |
| Filter by provider / status, «مسح الفلاتر» | /payments?tab=invoices | admin, finance, viewer | invoices-search | sheet below 1024 |
| Open an invoice (row) | /payments?tab=invoices | admin, finance, viewer | invoice-detail, payments (core) | |
| Row ⋯ › «افتح» | /payments?tab=invoices | admin, finance, viewer | none | same as pressing the row (invoice-detail) |
| Row ⋯ › «نزّل» | /payments?tab=invoices | admin, finance, viewer | invoice-row-download | |
| Row ⋯ › «افتح الحالة» | /payments?tab=invoices | admin, finance, viewer | invoice-row-case | |
| Tab «الكشوف» | /payments?tab=statements | admin, finance, viewer | statements-monthly, statements-request | |
| Monthly statement › «نزّل» | /payments?tab=statements | admin, finance, viewer | statements-monthly | the viewer may download (seePayments) |
| «يوصلكم كل شهر» card | /payments?tab=statements | admin, finance, viewer | statements-monthly | read |
| «اطلب كشف» › Export dialog (dates, includes, PDF / Excel) | /payments?tab=statements | admin, finance (viewer reads) | statements-request | viewer: the disabled button, read walk-through |
| Page action «صدّر كشف» › Export dialog | /payments | admin, finance (viewer: disabled) | payments (core) | same dialog as statements-request |
| Read an invoice (provider, details, items, trail) | /payments/invoices/:id | admin, finance, viewer | invoice-detail | |
| «اطبع» (print copy in a new tab) | /payments/invoices/:id | admin, finance, viewer | invoice-files | below 1024 in ⋯ |
| «نزّل الفاتورة» | /payments/invoices/:id | admin, finance, viewer | invoice-files | |
| «أرسلها للمالية» | /payments/invoices/:id | admin, finance (viewer reads) | invoice-send-finance | below 1024 in ⋯ |
| «إيصالات من نبضي» › «نزّل» | /payments/invoices/:id | admin, finance, viewer | invoice-receipts | |
| Case link in «بيانات الفاتورة» | /payments/invoices/:id | admin, finance, viewer | invoice-case-link | |
| Beneficiary link in «بيانات الفاتورة» | /payments/invoices/:id | admin, finance | none | leaves the module (beneficiary profile, beneficiaries tours); the viewer can't open profiles |
| Invoice awaiting approval › Info alert «افتح الحالة» | /payments/invoices/:id | admin, finance, viewer | invoice-awaiting | |
| Breadcrumb back to «الفواتير والإيصالات» | /payments/invoices/:id | admin, finance, viewer | none | shell navigation (general tours) |
| Read a Nabdi receipt (RC-…) + «نزّل الإيصال» | /payments/invoices/:id | admin, finance, viewer | receipt-detail | |
| No access state (case manager, committee-only) | /payments | caseManager, committee | none | not listed for them |
| Payment tab: stage, money, timeline (follow a case) | /cases/:id?tab=payment | everyone | follow-execution (core) | |
| awaitingDeposit › «حرّر العربون» | /cases/:id?tab=payment | admin, finance | pay-deposit (core) | |
| awaitingDeposit › «راسل المزود» · «أرسل للمستفيد» | /cases/:id?tab=payment | per ability | none | no seed case awaits a deposit; same dialogs as on a booked case (message-provider, send-to-beneficiary) |
| Release failed › «جرّبوا مرة ثانية» | /cases/:id?tab=payment | admin, finance | none | dev-only `?sim=releaseFail` |
| booked › «أرسل للمستفيد» (item + channels) | /cases/:id?tab=payment | admin, caseManager | send-to-beneficiary (core) | |
| booked › «راسل المزود» (subject + message) | /cases/:id?tab=payment | admin, caseManager, finance (viewer reads) | message-provider | |
| booked › provider card, beneficiary card + attendance code | /cases/:id?tab=payment | everyone | case-booked-contacts | read |
| booked › treatment plan timeline | /cases/:id?tab=payment | everyone | follow-execution (core) | |
| booked › simulate treatment | /cases/:id?tab=payment&sim=treatment | admin, finance | pay-final (core) | dev switch the core tour uses when no invoice exists |
| invoice › final invoice lines, extras cap | /cases/:id?tab=payment | admin, finance | approve-extra (core) | |
| invoice › «اعتمد الفاتورة» | /cases/:id?tab=payment | admin, finance | pay-final (core) | |
| invoice › «نزّل الفاتورة» | /cases/:id?tab=payment | everyone | case-invoice-download | below 1024 in ⋯ |
| invoice › documents «عرض» (discharge report, invoice) | /cases/:id?tab=payment | admin, caseManager | review-report (core) | |
| invoice › «افتح اعتراض» (items, reason, note) | /cases/:id?tab=payment | admin, finance | dispute (core), dispute-follow | |
| dispute › card, thread, dispute steps, what stays held | /cases/:id?tab=payment | admin, finance, caseManager (viewer reads) | dispute-follow | a case manager without an open dispute gets the explained steps |
| dispute › «أضف رد» | /cases/:id?tab=payment | admin, finance, caseManager | dispute (core) | the case manager's non-money part |
| dispute › «نزّل الفاتورة» | /cases/:id?tab=payment | everyone | dispute-follow | |
| completed › stage, invoice, payments, documents «عرض» | /cases/:id?tab=payment | everyone | case-completed | |
| completed › «نزّل تقرير الحالة» | /cases/:id?tab=payment | everyone | case-completed | |
| Not a payment status (draft, receiving…) › Empty | /cases/:id?tab=payment | everyone | none | nothing to do |

Before: 8 tours (core: pay-deposit, send-to-beneficiary, follow-execution, approve-extra, review-report, pay-final,
dispute, payments). After: 31 (8 core + 23 new).
