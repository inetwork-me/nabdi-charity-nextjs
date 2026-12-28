# Reports: every flow and its tour (V1.1)

Roles: `reports` = admin, finance, viewer (a case manager or a committee-only member gets the no-access state).

| Flow | Page / where | Roles | Tour | Notes |
|---|---|---|---|---|
| Tab «1448 حتى الآن» (this year so far) | /reports | admin, finance, viewer | reports (core), reports-previous-year | |
| Tab «1447» (previous year) | /reports?period=1447 | admin, finance, viewer | reports-previous-year | the year follows the demo clock (token reportPrevYear) |
| Tab «فترة مخصّصة» › Custom period dialog › «اعرض التقرير» | /reports | admin, finance, viewer | reports (core) | |
| Period line | /reports | admin, finance, viewer | reports-read | |
| «غيّروا الفترة» on a custom period | /reports?period=custom | admin, finance, viewer | reports-change-period | |
| Read the 4 stats | /reports | admin, finance, viewer | reports-read, reports-previous-year | |
| Spending by month + How you chose (charts) | /reports | admin, finance, viewer | reports (core), reports-read | |
| Cases by specialty + Top providers | /reports | admin, finance, viewer | reports-read | |
| Privacy note | /reports | admin, finance, viewer | reports-read | |
| Ready-made reports › PDF / Excel (4 rows) | /reports | admin, finance, viewer | reports-ready | the tour presses the first row's PDF and Excel; the other rows work the same |
| «صدّر التقرير» › Export dialog with the defaults | /reports | admin, finance, viewer | reports (core) | |
| Export dialog: report, dates, format, email copy | /reports | admin, finance, viewer | reports-export-options | the copy checkbox is disabled (with a reason) when there is no active finance user |
| Empty period (before joining / nothing paid) › «غيّروا الفترة» | /reports?period=custom&from=&to= | admin, finance, viewer | reports-empty | the tour opens a 2020 range directly |
| Error state › «جرّبوا مرة ثانية» | /reports | admin, finance, viewer | none | dev-only `?state=error` |
| No access state (case manager, committee-only) | /reports | caseManager, committee | none | not listed for them |

Before: 1 tour (core: reports). After: 7 (1 core + 6 new).
