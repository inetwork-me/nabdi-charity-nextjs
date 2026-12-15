'use client'

// CONTRACT (Wave 3): the case dialogs used by the list row menu and the case detail page top.
// Owner: the detail builder (replaces these stubs). Callers rely only on these props:
//   <ExtendDialog caseId open onOpenChange onDone? />   — B 2011:7072; on success: store write + «تمدّد الموعد» toast, onDone()
//   <CancelCaseDialog caseId open onOpenChange onDone? /> — B 2011:7217; on confirm: store write + «انلغت الحالة» toast, onDone()
export function ExtendDialog() {
  return null
}

export function CancelCaseDialog() {
  return null
}
