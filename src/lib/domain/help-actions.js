// Help actions (Wave 7, map §5.1–§5.2). Browser only, through write(); both are mocked (logged, nothing is sent).
//   sendSupport → a ticket SUP-48-1192, 1193, … in data.supportTickets (created on first use) + the demo log.
//   markHelpful → «أفادني» on an article, logged.
import { getState, write, logEvent } from '@/lib/store/store'
import { DEMO_NOW } from '@/lib/clock'
import { CONTACT_TOPICS, articleById, nextTicketId } from './help'

/**
 * Contact support. input { topic, caseId?, message }.
 * → { ok, id } | { ok: false, reason: 'badTopic' | 'empty' | 'noCase' }
 */
export function sendSupport({ topic, caseId = null, message = '' } = {}) {
  if (!CONTACT_TOPICS.includes(topic)) return { ok: false, reason: 'badTopic' }
  const text = String(message ?? '').trim()
  if (!text) return { ok: false, reason: 'empty' }
  if (caseId && !getState().data.cases.some((c) => c.id === caseId)) return { ok: false, reason: 'noCase' }
  let id
  write((s) => {
    id = nextTicketId(s)
    s.data.supportTickets = [{ id, topic, caseId: caseId || null, message: text, by: s.session.userId, at: DEMO_NOW, status: 'open' }, ...(s.data.supportTickets ?? [])]
    logEvent(s, { type: 'supportTicket', ticketId: id, topic, caseId: caseId || null })
  })
  return { ok: true, id }
}

/** «أفادني» → logged. → { ok } | { ok: false, reason: 'notFound' } */
export function markHelpful(articleId) {
  if (!articleById(articleId)) return { ok: false, reason: 'notFound' }
  write((s) => void logEvent(s, { type: 'helpArticleHelpful', articleId }))
  return { ok: true }
}
