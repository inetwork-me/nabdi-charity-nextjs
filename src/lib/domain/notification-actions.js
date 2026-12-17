// Notification actions (Wave 7, map §8 "Read"). Browser only, through write(). Opening a row or pressing its action
// marks it read; «علّم الكل كمقروء» marks every row read (the sidebar count and the bell dot follow, counts.js).
import { getState, write, logEvent } from '@/lib/store/store'

/** Mark one notification read. No write when it already is. → { ok } | { ok: false, reason: 'notFound' | 'alreadyRead' } */
export function markRead(id) {
  const n = getState().data.notifications.find((x) => x.id === id)
  if (!n) return { ok: false, reason: 'notFound' }
  if (n.read) return { ok: false, reason: 'alreadyRead' }
  write((s) => {
    const x = s.data.notifications.find((y) => y.id === id)
    if (x) x.read = true
  })
  return { ok: true }
}

/** Mark every notification read. → { ok, count } | { ok: false, reason: 'none' } */
export function markAllRead() {
  const count = getState().data.notifications.filter((n) => !n.read).length
  if (!count) return { ok: false, reason: 'none' }
  write((s) => {
    for (const n of s.data.notifications) n.read = true
    logEvent(s, { type: 'notificationsRead', count })
  })
  return { ok: true, count }
}
