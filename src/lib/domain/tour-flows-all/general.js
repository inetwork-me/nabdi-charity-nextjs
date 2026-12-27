// Every-flow tours (V1.1): general, ids 900–999. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-general.json. Inventory: docs/tours-inventory/general.md. Walker: tests/walker/samples/general.mjs.

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {}

export const TOURS = []
