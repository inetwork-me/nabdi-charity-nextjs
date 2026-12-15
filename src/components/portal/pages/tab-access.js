// Role gating for page-top actions, tabs and Empty actions (brief §6h). spec = a routes.js action / tab
// ({ ability?, ctx? }): no ability = everyone. Role-only actions stay visible and disabled with a tooltip.
import { can } from '@/lib/domain/roles'

/** user undefined/null (store not ready) = not gated. */
export function allowed(user, spec) {
  if (!user || !spec?.ability) return true
  return can(user, spec.ability, spec.ctx)
}

/** The module's tabs the user can open (a tab without `ability` always shows). */
export function tabsFor(mod, user) {
  return (mod?.tabs ?? []).filter((tab) => allowed(user, tab))
}
