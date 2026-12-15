// The signed-in user (with the dev ?as= override applied) and their abilities, read from the store.
import { useStore } from '@/lib/store/use-store'
import { can, roleOverride, rolesFor, ROLE_LABELS } from './roles'

export function currentUser(state) {
  const base = state.data.users?.find((u) => u.id === state.session.userId) ?? null
  const o = roleOverride(state.session.asRole)
  return base && o ? { ...base, ...o } : base
}

export const useCurrentUser = () => useStore(currentUser)

/**
 * { allowed, reason } for an ability; reason = the tooltip for a disabled control (t = next-intl translator for
 * 'common'). Role-only actions stay visible and disabled with that tooltip (brief §6h).
 */
export function useCan(ability, ctx) {
  const user = useCurrentUser()
  const allowed = can(user, ability, ctx)
  return { allowed, roles: allowed ? [] : rolesFor(ability) }
}

export { ROLE_LABELS }
