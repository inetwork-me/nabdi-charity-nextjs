// Every-flow tours (V1.1): money, ids 500–599. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-money.json. Inventory: docs/tours-inventory/money.md. Walker: tests/walker/samples/money.mjs.

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {}

export const TOURS = []
