// Every-flow tours (V1.1): beneficiaries, ids 200–299. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-beneficiaries.json. Inventory: docs/tours-inventory/beneficiaries.md. Walker: tests/walker/samples/beneficiaries.mjs.

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {}

export const TOURS = []
