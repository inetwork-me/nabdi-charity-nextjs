'use client'

// Transient Payment-tab UI state shared by the tab body (builder A) and the page actions + dialogs (builder B).
// Not stored: a reload clears it. Nothing here is money; the store holds every amount.
//   releaseFailed(caseId)       the last Release deposit failed (bank) → the tab body shows the Destructive alert
//   requestDialog(caseId, name) the tab body asks the page-top owner to open a dialog ('release' from «جرّبوا مرة ثانية»,
//                               'message', 'approve', 'dispute', 'reply') — usePaymentDialogRequest picks it up
//   isReleaseSim()              dev `?sim=releaseFail` (read at click time, so no useSearchParams outside Suspense)
import * as React from 'react'

let ui = { failed: {}, request: null }
const subs = new Set()
const set = (next) => {
  ui = { ...ui, ...next }
  subs.forEach((fn) => fn())
}
const subscribe = (fn) => {
  subs.add(fn)
  return () => subs.delete(fn)
}
const snap = () => ui
const serverSnap = () => ui

export const setReleaseFailed = (caseId, failed) => set({ failed: { ...ui.failed, [caseId]: Boolean(failed) } })
export const requestDialog = (caseId, name) => set({ request: { caseId, name, n: (ui.request?.n ?? 0) + 1 } })
export const clearDialogRequest = () => set({ request: null })

export function useReleaseFailed(caseId) {
  const s = React.useSyncExternalStore(subscribe, snap, serverSnap)
  return Boolean(caseId && s.failed[caseId])
}

/** Calls open(name) whenever the tab body requests a dialog for this case. */
export function usePaymentDialogRequest(caseId, open) {
  const s = React.useSyncExternalStore(subscribe, snap, serverSnap)
  const req = s.request
  React.useEffect(() => {
    if (req && req.caseId === caseId) {
      open(req.name)
      clearDialogRequest()
    }
  }, [req, caseId, open])
}

export const isReleaseSim = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('sim') === 'releaseFail'
