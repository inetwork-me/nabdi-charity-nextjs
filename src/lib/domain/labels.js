// Record names for { param } crumbs (WAVE1_PAGETOP_MAP): beneficiary / user → their name, offer → «عرض <provider>»
// (a sealed offer has no provider yet → its id), case / invoice → the id as drawn.
import { pick } from '@/lib/format'
import { findBeneficiary, findOffer, findProvider, findUser } from './records'

export function crumbLabels(state, path, params, locale, t) {
  const out = {}
  if (path.startsWith('/beneficiaries/:id')) {
    const b = findBeneficiary(state, params.id)
    if (b) out.id = pick(b.name, locale)
  }
  if (path === '/team/users/:id') {
    const u = findUser(state, params.id)
    if (u) out.id = pick(u.name, locale)
  }
  if (path === '/cases/:id/offers/:offerId') {
    const o = findOffer(state, params.offerId)
    const p = o?.providerId && findProvider(state, o.providerId)
    if (p) out.offerId = t('offers.crumbs.offer', { provider: pick(p.short ?? p.name, locale) })
  }
  return out
}
