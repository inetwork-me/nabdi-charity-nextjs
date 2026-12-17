// Wave 7 · Notifications & Help (WAVE7_NOTIFICATIONS_HELP_MAP §3, §5, §7, §8): groups / time / tabs, every
// notification's link, the live "still needs action" check, roles, mark read, the runtime notices' wording, help
// search / topics, contact support tickets.
import { beforeEach, describe, expect, it } from 'vitest'

const mem = new Map()
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  clear: () => mem.clear(),
}
globalThis.window = { localStorage: globalThis.localStorage, addEventListener() {} }
const { getState, write, __resetForTests } = await import('@/lib/store/store')
const N = await import('@/lib/domain/notifications')
const NA = await import('@/lib/domain/notification-actions')
const H = await import('@/lib/domain/help')
const HA = await import('@/lib/domain/help-actions')
const PA = await import('@/lib/domain/payment-actions')
const X = await import('@/lib/domain/offer-actions')

beforeEach(() => {
  localStorage.clear()
  __resetForTests()
})
const note = (id) => getState().data.notifications.find((n) => n.id === id)
const byAction = (a) => getState().data.notifications.find((n) => n.action === a)
const asRole = (role) => write((s) => void (s.session.asRole = role))

describe('groups, time, tabs (seed, pre-choice)', () => {
  it('groups Today · Yesterday · This week (3 Rajab = Saturday of last week stays in "this week")', () => {
    const g = N.groupNotifications(getState().data.notifications)
    expect(g.map((x) => [x.key, x.items.map((n) => n.id)])).toEqual([
      ['today', ['N-0107', 'N-0106']],
      ['yesterday', ['N-0104']],
      ['week', ['N-0101', 'N-0099']],
    ])
  })
  it('older than 7 days → «أقدم»', () => {
    expect(N.noteGroup({ at: '2026-12-08T10:00:00+03:00' })).toBe('older')
    expect(N.noteGroup({ at: '2026-12-09T10:00:00+03:00' })).toBe('week')
  })
  it('spoken Saudi clock today / yesterday, Hijri day before', () => {
    expect(N.noteTime(note('N-0107'), 'ar')).toBe('9:55 الصبح')
    expect(N.noteTime(note('N-0104'), 'ar')).toBe('4:10 العصر')
    expect(N.noteTime(note('N-0104'), 'en')).toBe('4:10 PM')
    expect(N.noteTime(note('N-0101'), 'ar')).toBe('4 رجب')
    expect(N.noteTime(note('N-0099'), 'en')).toBe('3 Rajab')
  })
  it('tabs: unread 3, needs action = vote · review · renew (open items only)', () => {
    const s = getState()
    expect(N.unreadCount(s)).toBe(3)
    expect(N.notesForTab(s, 'unread').map((n) => n.id)).toEqual(['N-0107', 'N-0106', 'N-0104'])
    expect(N.notesForTab(s, 'action').map((n) => n.id)).toEqual(['N-0107', 'N-0106', 'N-0099'])
    expect(N.notesForTab(s, 'all')).toHaveLength(5)
  })
})

describe('links: every notification goes to its item', () => {
  it('seed rows', () => {
    const s = getState()
    const href = (id) => N.notificationHref(s, note(id))
    expect(href('N-0107')).toBe('/cases/CH-0322/committee')
    expect(href('N-0106')).toBe('/cases/CH-0309?tab=payment')
    expect(href('N-0104')).toBe('/team/users/U-08')
    expect(href('N-0101')).toBe('/cases/CH-0312?tab=payment')
    expect(href('N-0099')).toBe('/settings/documents?renew=authLetter')
  })
  it('runtime rows: chosen / date confirmed → the case Payment tab; payouts with an invoice → the invoice', () => {
    X.chooseOffer('CH-0321', 'OF-0321-ruya')
    let s = getState()
    const chosen = s.data.notifications.find((n) => n.kind === 'chosen')
    expect(N.notificationHref(s, chosen)).toBe('/cases/CH-0321?tab=payment')
    expect(N.notificationHref(s, byAction('release'))).toBe('/cases/CH-0321?tab=payment')
    PA.approveInvoice('CH-0309', { confirmed: true })
    s = getState()
    const paid = s.data.notifications.find((n) => n.kind === 'payment' && n.caseId === 'CH-0309')
    expect(N.notificationHref(s, paid)).toBe('/payments/invoices/INV-RW-1448-0912')
  })
})

describe('live action state', () => {
  it('release: open until the deposit is released', () => {
    X.chooseOffer('CH-0321', 'OF-0321-ruya')
    expect(N.isOpen(getState(), byAction('release'))).toBe(true)
    expect(N.unreadCount(getState())).toBe(4)
    PA.releaseDeposit('CH-0321')
    expect(N.isOpen(getState(), byAction('release'))).toBe(false)
    const paid = getState().data.notifications[0]
    expect(paid).toMatchObject({ kind: 'payment', read: true, caseId: 'CH-0321' })
    expect(paid.title.ar).toBe('انصرف عربون CH-0321')
  })
  it('review: open until the invoice is approved', () => {
    expect(N.isOpen(getState(), note('N-0106'))).toBe(true)
    PA.approveInvoice('CH-0309', { confirmed: true })
    expect(N.isOpen(getState(), note('N-0106'))).toBe(false)
  })
  it('vote: open until the signed-in member votes', () => {
    expect(N.isOpen(getState(), note('N-0107'))).toBe(true)
    X.castVote('CH-0322', 'OF-0322-sama')
    expect(N.isOpen(getState(), note('N-0107'))).toBe(false)
  })
  it('renew: open while the letter expires within 60 days; renewed → done', () => {
    expect(N.isOpen(getState(), note('N-0099'))).toBe(true)
    write((s) => void (s.data.charity.documents.find((d) => d.key === 'authLetter').expires = '2027-12-01'))
    expect(N.isOpen(getState(), note('N-0099'))).toBe(false)
  })
  it('roles: a viewer sees every action disabled; finance can review but not vote or renew', () => {
    asRole('viewer')
    for (const id of ['N-0107', 'N-0106', 'N-0099']) expect(N.actionState(getState(), note(id)).allowed).toBe(false)
    asRole('finance')
    expect(N.actionState(getState(), note('N-0106')).allowed).toBe(true)
    expect(N.actionState(getState(), note('N-0107')).allowed).toBe(false)
    expect(N.actionState(getState(), note('N-0099')).allowed).toBe(false)
    asRole(null)
    for (const id of ['N-0107', 'N-0106', 'N-0099']) expect(N.actionState(getState(), note(id)).allowed).toBe(true)
  })
})

describe('mark read', () => {
  it('one row, then all (logged); nothing to do → none', () => {
    expect(NA.markRead('N-0107')).toEqual({ ok: true })
    expect(note('N-0107').read).toBe(true)
    expect(NA.markRead('N-0107')).toEqual({ ok: false, reason: 'alreadyRead' })
    expect(NA.markAllRead()).toEqual({ ok: true, count: 2 })
    expect(N.unreadCount(getState())).toBe(0)
    expect(getState().log[0]).toMatchObject({ type: 'notificationsRead', count: 2 })
    expect(NA.markAllRead()).toEqual({ ok: false, reason: 'none' })
  })
})

describe('runtime notification wording (drawn)', () => {
  it('date confirmed: «12 رجب 8:00 الصبح. اصرفوا العربون 2,670 قبل 9 رجب.»', () => {
    X.chooseOffer('CH-0321', 'OF-0321-ruya')
    const n = byAction('release')
    expect(n.body.ar).toBe('12 رجب 8:00 الصبح. اصرفوا العربون 2,670 قبل 9 رجب.')
    expect(n.body.en).toBe('12 Rajab, 8:00 AM. Release the SAR 2,670 deposit by 9 Rajab.')
    expect(n.kind).toBe('dateConfirmed')
  })
  it('committee result after the deciding vote', () => {
    X.castVote('CH-0322', 'OF-0322-wateen')
    const n = getState().data.notifications[0]
    expect(n.kind).toBe('decision')
    expect(n.title.ar).toMatch(/^اعتمدت اللجنة عرض .+ لـ CH-0322$/)
    expect(N.notificationHref(getState(), n)).toBe('/cases/CH-0322?tab=offers')
  })
})

describe('help', () => {
  it('6 topics with 2 articles each, 5 most read in the drawn order', () => {
    expect(H.HELP_TOPICS.map((t) => H.topicCount(t.key))).toEqual([2, 2, 2, 2, 2, 2])
    expect(H.mostRead().map((a) => a.title.ar)).toEqual([
      'كيف يشتغل الحجز في نبضي؟',
      'ليش العروض مغلقة لين الموعد؟',
      'متى يشوف المزود اسم المستفيد؟',
      'وش أسوي لو الفاتورة فيها إضافة ما وافقنا عليها؟',
      'كيف أدعو عضو جديد للجنة؟',
    ])
    expect(H.articlesFor('hold').map((a) => a.id)).toEqual(['hold', 'unapproved-extra'])
  })
  it('search covers titles + text, folds Arabic letters, every word must match', () => {
    expect(H.searchArticles('الحجز', 'ar')[0].id).toBe('hold')
    expect(H.searchArticles('العربون', 'ar').map((a) => a.id)).toContain('hold') // body only
    expect(H.searchArticles('اضافة', 'ar').map((a) => a.id)).toContain('unapproved-extra') // إضافة folded
    expect(H.searchArticles('OTP zzz', 'en')).toEqual([])
    expect(H.searchArticles('deposit', 'en').map((a) => a.id)).toContain('hold')
    expect(H.searchArticles('  ', 'ar')).toEqual([])
  })
  it('contact support: SUP-48-1192 then counting up, logged; needs a topic and a message', () => {
    expect(HA.sendSupport({ topic: 'billing', caseId: 'CH-0309', message: '  ' })).toEqual({ ok: false, reason: 'empty' })
    expect(HA.sendSupport({ topic: 'nope', message: 'x' })).toEqual({ ok: false, reason: 'badTopic' })
    expect(HA.sendSupport({ topic: 'billing', caseId: 'CH-0309', message: 'الفاتورة فيها دعامة ظهر' })).toEqual({ ok: true, id: 'SUP-48-1192' })
    expect(HA.sendSupport({ topic: 'other', message: 'سؤال' })).toEqual({ ok: true, id: 'SUP-48-1193' })
    expect(getState().data.supportTickets.map((t) => t.id)).toEqual(['SUP-48-1193', 'SUP-48-1192'])
    expect(getState().log.find((e) => e.type === 'supportTicket')).toMatchObject({ ticketId: 'SUP-48-1193', by: 'U-01' })
    expect(H.supportCases(getState()).some((c) => c.status === 'draft' || c.status === 'cancelled')).toBe(false)
  })
  it('«أفادني» is logged', () => {
    expect(HA.markHelpful('hold')).toEqual({ ok: true })
    expect(getState().log[0]).toMatchObject({ type: 'helpArticleHelpful', articleId: 'hold' })
  })
})
