// Every-flow tours (V1.1): offers, ids 400–499. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-offers.json. Inventory: docs/tours-inventory/offers.md. Walker: tests/walker/samples/offers.mjs.

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {}

export const TOURS = []
