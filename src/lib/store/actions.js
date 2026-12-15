// Store actions shared by every module (Wave 1). Module waves add their own in src/lib/domain/<module>.js,
// always through write() so a reload keeps the change.
import { write, reset, logEvent } from './store'

export const setSidebarCollapsed = (collapsed) => write((s) => void (s.prefs.sidebarCollapsed = Boolean(collapsed)))

/** Demo sign-in (any credentials): the seeded charity with full data (brief §6g). */
export function signIn() {
  write((s) => {
    s.session.signedIn = true
    s.session.firstRun = false
    logEvent(s, { type: 'signIn' })
  })
}

export function signOut() {
  write((s) => {
    s.session.signedIn = false
    s.session.asRole = null
    logEvent(s, { type: 'signOut' })
  })
}

/** Dev-only ?as=<role> (brief §6h): null clears it. */
export const setAsRole = (as) => write((s) => void (s.session.asRole = as || null))

export { reset }
