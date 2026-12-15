// Sidebar / rail counts and tab badges, computed from the store (never the Figma numbers).
//   cases: active cases (My cases › Active) · offers: cases waiting for a decision · notifications: unread
import { caseTab, needsDecision } from './cases'

export function navCounts(state) {
  const { cases, notifications } = state.data
  return {
    cases: cases.filter((c) => caseTab(c) === 'active').length,
    offers: cases.filter(needsDecision).length,
    notifications: notifications.filter((n) => !n.read).length,
  }
}

/** Counts shown on tabs (Notifications › Unread). */
export const tabCounts = (state) => ({ notifications: state.data.notifications.filter((n) => !n.read).length })

export const hasUnread = (state) => state.data.notifications.some((n) => !n.read)
