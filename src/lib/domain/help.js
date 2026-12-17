// Help (Wave 7, WAVE7_NOTIFICATIONS_HELP_MAP §3.3, §5, §8). Pure. Topics + articles come from src/data/seed/help.js
// (static content, not in the store). Search covers titles + section headings + bodies in the current language
// (Arabic folded: no tashkeel/tatweel, أ إ آ → ا, ة → ه, ى → ي), every word must match. Topic counts are computed.
// Contact support: topic = the 6 Help topics + «الدفعات والفواتير» (drawn) + «شي ثاني»; case = optional, the charity's
// cases that aren't drafts or cancelled; ticket ids SUP-48-1192 and up.
import { helpArticles, helpTopics } from '@/data/seed/help'
import { pick } from '@/lib/format'

export const HELP_TOPICS = helpTopics
export const HELP_ARTICLES = helpArticles
export const TOPIC_KEYS = helpTopics.map((t) => t.key)

/** Contact topics in the Select's order: the payments-billing topic sits after «الحجز والدفعات». */
export const CONTACT_TOPICS = ['publishing', 'offers', 'hold', 'billing', 'beneficiaries', 'team', 'account', 'other']

export const TICKET_FLOOR = 1191 // the first ticket is SUP-48-1192 (Figma sent toast)

export const articleById = (id) => helpArticles.find((a) => a.id === id) ?? null
export const topicByKey = (key) => helpTopics.find((t) => t.key === key) ?? null

/** The 5 «الأكثر قراءة» rows, drawn order. */
export const mostRead = () => helpArticles.filter((a) => a.mostRead).sort((a, b) => a.mostRead - b.mostRead)

/** A topic's articles (Most-read ones first, then the rest in file order). */
export const articlesFor = (topic) =>
  helpArticles.filter((a) => a.topic === topic).sort((a, b) => (a.mostRead ?? 99) - (b.mostRead ?? 99))

export const topicCount = (topic) => helpArticles.filter((a) => a.topic === topic).length

/** Fold text for matching (case, Arabic letter variants, diacritics). */
export function foldText(s) {
  return String(s ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ًͯ-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[’'`«»“”"؟?.,،!:؛()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const haystack = (a, locale) => foldText([pick(a.title, locale), ...a.sections.flatMap((x) => [pick(x.heading, locale), pick(x.body, locale)])].join(' '))

/** Articles whose title or text holds every word of the query (titles that match rank first). '' → []. */
export function searchArticles(query, locale = 'ar') {
  const words = foldText(query).split(' ').filter(Boolean)
  if (!words.length) return []
  const hits = helpArticles.filter((a) => {
    const text = haystack(a, locale)
    return words.every((w) => text.includes(w))
  })
  const inTitle = (a) => words.every((w) => foldText(pick(a.title, locale)).includes(w))
  return hits.sort((a, b) => Number(inTitle(b)) - Number(inTitle(a)))
}

/** The cases a support message can be about (not drafts / cancelled), newest id first. */
export function supportCases(state) {
  return state.data.cases.filter((c) => !['draft', 'cancelled'].includes(c.status)).sort((a, b) => String(b.id).localeCompare(String(a.id)))
}

/** The next ticket id: SUP-48-1192, then counting up. */
export function nextTicketId(state) {
  const max = Math.max(TICKET_FLOOR, ...(state.data.supportTickets ?? []).map((t) => Number(/^SUP-48-(\d+)$/.exec(t.id)?.[1] ?? 0)))
  return `SUP-48-${max + 1}`
}
