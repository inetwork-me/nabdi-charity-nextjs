# General: every flow and its tour (V1.1)

Dashboard «الرئيسية», /notifications, /help, and the app-wide shell (sidebar, header search, language, account menu,
bell). Help tours use module help; the rest module shell. The five app-wide tours are `shell: true` («جولات عامة»).

| Flow | Page / where | Roles | Tour | Notes |
| --- | --- | --- | --- | --- |
| Greeting, four figures, a figure opens its list | / | everyone | `dashboard-stats` (900) | new |
| «انشر حالة» from home | / | publishCase roles | `dashboard-publish` (901) | new; the form = core `publish-case` |
| «أضف مستفيد» from home | / | addBeneficiary roles | `dashboard-add-beneficiary` (902) | new; the form = core `add-beneficiary` |
| «يحتاج قراركم»: open an invoice to review | / | everyone | `dashboard-todo` (903) | new |
| «يحتاج قراركم»: renew an expiring document | / → /settings/documents | admin | `dashboard-renew` (904) | new |
| «يحتاج قراركم»: vote, release a deposit | / | committee, finance | covered by core `committee-vote`, `pay-deposit` | the row is the same link |
| «المواعيد الجاية» → case | / | followExecution roles | `dashboard-appointments` (905) | new |
| «حالاتكم المفتوحة», «كل الحالات» | / | everyone | `dashboard-open-cases` (906) | new |
| «الصرف في …», «افتح التقارير» | / | reports roles | `dashboard-spend` (907) | new |
| Notification tabs | /notifications | everyone | `notifications-tabs` (910) | new |
| Open a notification (turns read) | /notifications | everyone | `notifications-open` (911) | new |
| «علّم الكل كمقروء» | /notifications | everyone | `notifications-mark-read` (912) | new |
| A row's own action («راجعها») | /notifications | approveExtra roles | `notifications-action` (913) | new |
| «تفضيلات التنبيهات» → settings | /notifications | everyone | `notifications-prefs` (914) | new |
| Search help, read an article, contact | /help | everyone | `help` (core 25) | core |
| Browse a topic, «ارجع للأكثر قراءة» | /help | everyone | `help-topic` (920) | new |
| No results → «تواصلوا معنا» | /help | everyone | `help-no-results` (921) | new |
| Message support about a case (topic, case, message) | /help dialog | everyone | `help-contact-case` (922) | new |
| Tours card, «كل الجولات», «جولة سريعة» | /help | everyone | `help-tours` (923) | new; opening a tour from it starts that tour, so it is explained |
| Sidebar: sections, collapse / expand | every page | everyone | `shell-nav` (950) | new; collapse is ≥ 1024 only |
| Header search → result | every page | everyone | `shell-search` (951) | new |
| Language switch and back | every page | everyone | `shell-language` (952) | new |
| Account menu: profile, settings, quick tour, log out | every page | everyone | `shell-account` (953) | new; log out explained, never pressed |
| Bell → notifications | every page | everyone | `shell-bell` (954) | new |

Before: 1 tour. After: 25.
