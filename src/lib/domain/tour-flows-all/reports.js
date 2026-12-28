// Every-flow tours (V1.1): reports, ids 600–699. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-reports.json. Inventory: docs/tours-inventory/reports.md. Walker: tests/walker/samples/reports.mjs.
// The core reports tour (year → charts → custom period → export) stays in tours.js.
import { reportPeriods } from '../reports'

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {
  // The previous Hijri year's tab value (follows the demo clock: 1447 in the seed).
  reportPrevYear: () => reportPeriods().previous.value,
}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {}

const S = (key, advanceOn, rest = {}) => ({ key, advanceOn, ...rest })
const DIALOG_OK = '[role=dialog] [data-tour="dialog-confirm"]'
// A range long before the charity joined Nabdi: the report has nothing to show.
const EMPTY_RANGE = '/reports?period=custom&from=2020-01-01&to=2020-02-01'

export const TOURS = [
  {
    id: 600,
    key: 'reports-previous-year',
    flow: 'reports',
    module: 'reports',
    ability: 'reports',
    pages: ['/reports'],
    steps: [
      S('tab', 'route', { route: '/reports', target: 'tab-previous', path: '/reports?period=:reportPrevYear' }),
      S('stats', 'manual', { target: 'report-stats' }),
      S('charts', 'manual', { target: 'report-charts' }),
      S('back', 'click', { target: 'tab-current' }),
    ],
  },
  {
    id: 601,
    key: 'reports-read',
    flow: 'reports',
    module: 'reports',
    ability: 'reports',
    pages: ['/reports'],
    // Read only: every card of the report, top to bottom.
    steps: [
      S('period', 'manual', { route: '/reports', target: '[data-testid="report-period"]' }),
      S('stats', 'manual', { target: 'report-stats' }),
      S('charts', 'manual', { target: 'report-charts' }),
      S('specialty', 'manual', { target: 'report-specialty' }),
      S('privacy', 'manual', { target: 'report-privacy' }),
    ],
  },
  {
    id: 602,
    key: 'reports-ready',
    flow: 'reports',
    module: 'reports',
    ability: 'reports',
    pages: ['/reports'],
    steps: [
      S('list', 'manual', { route: '/reports', target: 'ready-reports' }),
      S('pdf', 'click', { target: 'ready-pdf' }),
      S('excel', 'click', { target: 'ready-excel' }),
    ],
  },
  {
    id: 603,
    key: 'reports-export-options',
    flow: 'reports',
    module: 'reports',
    ability: 'reports',
    pages: ['/reports'],
    // «صدّر التقرير» with another report and Excel (the core reports tour exports the default).
    steps: [
      S('open', 'click', { route: '/reports', target: 'page-primary' }),
      S('report', 'input', { target: 'export-report' }),
      S('format', 'input', { target: 'export-format' }),
      S('copy', 'manual', { target: 'export-copy' }),
      S('export', 'gone', { target: 'dialog-confirm' }),
    ],
  },
  {
    id: 604,
    key: 'reports-change-period',
    flow: 'reports',
    module: 'reports',
    ability: 'reports',
    pages: ['/reports'],
    // On a custom period, «غيّروا الفترة» picks new dates without going back to the tabs.
    steps: [
      S('line', 'manual', { route: '/reports?period=custom', target: '[data-testid="report-period"]' }),
      S('change', 'open', { target: 'report-change-period', selector: DIALOG_OK }),
      S('show', 'gone', { target: 'dialog-confirm' }),
      S('stats', 'manual', { target: 'report-stats' }),
    ],
  },
  {
    id: 605,
    key: 'reports-empty',
    flow: 'reports',
    module: 'reports',
    ability: 'reports',
    pages: ['/reports'],
    // What a period with nothing in it looks like, and the way out.
    steps: [
      S('empty', 'manual', { route: EMPTY_RANGE, target: '[data-testid="report-empty"]' }),
      S('change', 'open', { target: 'report-empty-change', selector: DIALOG_OK }),
      S('close', 'click', { target: 'dialog-cancel' }),
      S('year', 'click', { target: 'tab-current' }),
      S('stats', 'manual', { target: 'report-stats' }),
    ],
  },
]
