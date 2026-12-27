// Every-flow tours (V1.1): reports, ids 600–699. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-reports.json. Inventory: docs/tours-inventory/reports.md. Walker: tests/walker/samples/reports.mjs.

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {}

export const TOURS = []
