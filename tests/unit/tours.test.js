import { beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

// Guided tours (Wave 8, brief §6h, docs/WAVE8_TOURS_MAP.md): registry shape, copy, anchors, roles, tokens, progress.
const mem = new Map()
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  clear: () => mem.clear(),
}
globalThis.window = { localStorage: globalThis.localStorage, addEventListener() {} }
const { getState, write, reset, __resetForTests } = await import('@/lib/store/store')
const { setAsRole } = await import('@/lib/store/actions')
const { currentUser } = await import('@/lib/domain/session')
const { FLOWS, FLOW_BY_KEY, roleOverride } = await import('@/lib/domain/roles')
const T = await import('@/lib/domain/tours')
const A = await import('@/lib/domain/tour-actions')
const AUTH = await import('@/lib/domain/auth')
const X = await import('@/lib/domain/offer-actions')
const L = await import('@/components/portal/tours/logic')

const ROOT = path.resolve(import.meta.dirname, '../..')
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'))
// + the V1.1 every-flow copy parts (tours/all-<group>.json, one per tour-flows-all group).
const PARTS = ['cases', 'money', 'admin', ...Object.keys(T.MORE_GROUPS).map((g) => `all-${g}`)]
const copyOf = (loc) => ({ ...readJson(`messages/${loc}/tours.json`), ...PARTS.reduce((o, p) => ({ ...o, ...readJson(`messages/${loc}/tours/${p}.json`) }), {}) })
const srcText = (() => {
  const out = []
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) walk(p)
      else if (/\.(jsx?|mjs)$/.test(e.name) && !p.includes(`${path.sep}tours${path.sep}`)) out.push(fs.readFileSync(p, 'utf8'))
    }
  }
  walk(path.join(ROOT, 'src'))
  return out.join('\n')
})()

const as = (role) => {
  const base = currentUser(getState())
  return { ...base, ...roleOverride(role) }
}

beforeEach(() => {
  localStorage.clear()
  __resetForTests()
})

describe('tour registry', () => {
  it('has 25 core tours, one per flow, ids 1–25 in flow order', () => {
    const core = T.TOURS.filter(T.isCoreTour)
    expect(core).toHaveLength(25)
    expect(core.map((t) => t.id)).toEqual(FLOWS.map((f) => f.n))
    expect(core.map((t) => t.flow)).toEqual(FLOWS.map((f) => f.key))
  })
  it('V1.1 every-flow tours: ids inside their group range, unique ids and keys, flow / ability / read / shell valid', () => {
    expect(new Set(T.TOURS.map((t) => t.id)).size).toBe(T.TOURS.length)
    expect(new Set(T.TOUR_KEYS).size).toBe(T.TOURS.length)
    const base = { account: 100, beneficiaries: 200, cases: 300, offers: 400, money: 500, reports: 600, team: 700, settings: 800, general: 900 }
    const ROLE_KEYS = ['admin', 'caseManager', 'finance', 'viewer', 'committee']
    for (const [group, list] of Object.entries(T.MORE_GROUPS)) {
      for (const t of list) {
        expect(t.id >= base[group] && t.id < base[group] + 100, `${t.key} id ${t.id} in ${group}`).toBe(true)
        if (t.flow !== null) expect(FLOW_BY_KEY[t.flow], `${t.key} flow ${t.flow}`).toBeTruthy()
        expect(T.TOUR_MODULES, `${t.key} module`).toContain(t.module)
        expect(t.steps.length, `${t.key} steps`).toBeGreaterThanOrEqual(2)
        expect(t.pages?.length, `${t.key} pages`).toBeTruthy()
        for (const r of t.read ?? []) expect(ROLE_KEYS, `${t.key} read ${r}`).toContain(r)
        if (t.shell) expect(group, `${t.key} shell`).toBe('general')
      }
    }
  })
  it('every tour is well formed', () => {
    for (const t of T.TOURS) expect(L.tourProblems(t), t.key).toEqual([])
  })
  it('the Dashboard checklist ids exist (D3)', () => {
    for (const k of ['invite-user', 'add-beneficiary', 'publish-case']) expect(T.TOUR_BY_KEY[k]).toBeTruthy()
  })
  it('every target id is anchored in src', () => {
    const ids = new Set()
    for (const t of T.TOURS) for (const s of t.steps) if (s.target && !L.isRawTarget(s.target)) ids.add(s.target)
    const generated = (id) => {
      if (id.startsWith('page-')) return true
      if (id.startsWith('tab-')) return srcText.includes(`value: '${id.slice(4)}'`)
      if (id.startsWith('field-')) return srcText.includes(`'${id.slice(6)}'`) || srcText.includes(`"${id.slice(6)}"`) || srcText.includes(id)
      return false
    }
    // Owned by the Dashboard builder (first-run checklist), optional in the register tour.
    const external = ['firstrun-checklist']
    const missing = [...ids].filter((id) => !external.includes(id) && !generated(id) && !srcText.includes(`"${id}"`) && !srcText.includes(`'${id}'`))
    expect(missing).toEqual([])
  })
})

describe('tour copy', () => {
  for (const loc of ['ar', 'en']) {
    const c = copyOf(loc)
    it(`${loc}: every tour and step has copy`, () => {
      for (const t of T.TOURS) {
        const m = c[t.key]
        expect(m?.title, t.key).toBeTruthy()
        expect(m?.summary, t.key).toBeTruthy()
        expect(m?.done, t.key).toBeTruthy()
        for (const s of t.steps) {
          expect(m.steps?.[s.key]?.title, `${t.key}.${s.key}`).toBeTruthy()
          expect(m.steps?.[s.key]?.text, `${t.key}.${s.key}`).toBeTruthy()
        }
      }
      expect(c.ui.restore).toBeTruthy()
      expect(c.card.title).toBeTruthy()
    })
  }
  it('Arabic copy: no formal «تم» / «يرجى»', () => {
    const text = JSON.stringify(copyOf('ar'))
    expect(text).not.toMatch(/(^|[\s«"])تم([\s»".،]|$)/)
    expect(text).not.toMatch(/يرجى/)
  })
})

describe('who sees a tour', () => {
  it('lists tours by role (FLOWS) with read / partial scopes', () => {
    expect(T.tourAccess(as('viewer'), 'read-offers')).toBe('read')
    expect(T.tourAccess(as('viewer'), 'payments')).toBe('read')
    expect(T.tourAccess(as('finance'), 'payments')).toBe('full')
    expect(T.tourAccess(as('finance'), 'add-beneficiary')).toBe('none')
    expect(T.tourAccess(as('finance'), 'bank-policy')).toBe('read')
    expect(T.tourAccess(as('caseManager'), 'dispute')).toBe('nonMoney')
    expect(T.tourAccess(as('viewer'), 'notification-prefs')).toBe('own')
    expect(T.tourAccess(as('admin'), 'vote')).toBe('none') // ?as=admin drops the add-on
    expect(T.tourAccess(as('committee'), 'vote')).toBe('full')
    expect(T.tourAccess(as('admin'), 'register')).toBe('full') // D1
    expect(T.tourAccess(as('caseManager'), 'register')).toBe('none')
  })
  it('role-limited users get only their steps', () => {
    const pay = T.TOUR_BY_KEY.payments
    expect(T.stepsFor(pay, as('viewer')).map((s) => s.key)).not.toContain('export')
    expect(T.stepsFor(pay, as('finance')).map((s) => s.key)).toContain('export')
    const bank = T.TOUR_BY_KEY['bank-policy']
    expect(T.stepsFor(bank, as('finance')).map((s) => s.key)).toEqual(['bank', 'policy', 'readOnly'])
    const review = T.TOUR_BY_KEY['review-report']
    expect(T.stepsFor(review, as('caseManager')).map((s) => s.key)).toContain('tell')
    expect(T.stepsFor(review, as('admin')).map((s) => s.key)).toContain('confirm')
  })
  it('role badges', () => {
    expect(T.tourRoles('read-offers')).toEqual([{ role: 'all', scope: null }, { role: 'viewer', scope: 'read' }])
    expect(T.tourRoles('register').map((r) => r.role)).toEqual(['admin', 'public'])
    expect(T.tourRoles('dispute').find((r) => r.role === 'caseManager').scope).toBe('nonMoney')
    const badges = L.roleBadges(T.tourRoles('read-offers'), { labels: { all: 'الكل', viewer: 'مطّلع' }, scopeWord: () => 'قراءة' })
    expect(badges.map((b) => b.label)).toEqual(['الكل', 'مطّلع · قراءة'])
  })
  it('suggests 4 tours per role, all runnable', () => {
    for (const r of ['admin', 'caseManager', 'finance', 'viewer', 'committee']) {
      const list = T.suggestedFor(as(r))
      expect(list).toHaveLength(4)
      for (const t of list) expect(T.tourAccess(as(r), t)).not.toBe('none')
    }
    expect(T.suggestedFor(as('committee'))[0].key).toBe('vote')
  })
})

describe('tokens on the seed', () => {
  it('resolves the seed cases (map §1.5)', () => {
    const s = getState()
    const { tokens, facts } = T.tourTokens(s, currentUser(s))
    expect(tokens).toMatchObject({
      sealedCase: 'CH-0318',
      editableCase: 'CH-0318',
      decidingCase: 'CH-0321',
      chooseCase: 'CH-0321',
      votingCase: 'CH-0322',
      depositCase: null,
      bookedCase: 'CH-0312',
      extrasCase: 'CH-0309',
      finalCase: 'CH-0309',
      teamUser: 'U-02',
    })
    expect(facts).toMatchObject({ chooseViaCommittee: false, finalSim: false, disputeOpen: false })
  })
  it('plans tokens into routes and targets; a missing row is noRow', () => {
    const s = getState()
    const ctx = T.tourTokens(s, currentUser(s))
    const vote = T.planTour(T.TOUR_BY_KEY.vote, currentUser(s), ctx)
    expect(vote[0]).toMatchObject({ route: '/offers?tab=committee', target: '[data-row="CH-0322"]', path: '/cases/CH-0322/committee' })
    const dep = T.planTour(T.TOUR_BY_KEY['pay-deposit'], currentUser(s), ctx)
    expect(dep[0].noRow).toBe(true)
    expect(dep[0].route).toBeNull()
    const choose = T.planTour(T.TOUR_BY_KEY['choose-provider'], currentUser(s), ctx)
    expect(choose.map((x) => x.key)).toEqual(['offers', 'reveal', 'choose', 'payment'])
  })
})

describe('state-dependent tours (review fixes)', () => {
  const plan = (key) => {
    const s = getState()
    const user = currentUser(s)
    return T.planTour(T.TOUR_BY_KEY[key], user, T.tourTokens(s, user))
  }
  const keys = (key) => plan(key).map((x) => x.key)
  it('T20 invite-user: the full run on the seed (teamUser = U-02)', () => {
    expect(T.tourTokens(getState()).facts.teamUser).toBe(true)
    expect(keys('invite-user')).toEqual(['invite', 'who', 'email', 'mobile', 'role', 'gender', 'committee', 'send', 'user', 'changeRole', 'pickRole', 'save', 'pause', 'confirm', 'restore'])
    expect(plan('invite-user').some((x) => x.noRow)).toBe(false)
  })
  it('T20 invite-user: a fresh charity (only the admin) ends after the invite is sent', () => {
    AUTH.enterFreshPortal()
    const { tokens, facts } = T.tourTokens(getState())
    expect(tokens.teamUser).toBeNull()
    expect(facts.teamUser).toBe(false)
    expect(keys('invite-user')).toEqual(['invite', 'who', 'email', 'mobile', 'role', 'gender', 'committee', 'send'])
    expect(plan('invite-user').some((x) => x.noRow)).toBe(false)
  })
  it('T20 invite-user: an invited (not active) user does not count', () => {
    AUTH.enterFreshPortal()
    write((s) => void s.data.users.push({ id: 'U-99', name: { ar: 'س', en: 'S' }, role: 'finance', status: 'invited' }))
    expect(keys('invite-user')).toEqual(['invite', 'who', 'email', 'mobile', 'role', 'gender', 'committee', 'send'])
  })
  it('T6 read-offers: the seed uses the Waiting tab and the deciding case', () => {
    expect(T.TOUR_BY_KEY['read-offers'].seed).toBe(true)
    const p = plan('read-offers')
    expect(p.map((x) => x.key)).not.toContain('listCommittee')
    expect(p.find((x) => x.key === 'list')).toMatchObject({ route: '/offers', target: '[data-row="CH-0321"]' })
    expect(p.find((x) => x.key === 'summary').route).toBe('/cases/CH-0321?tab=offers')
  })
  it('T6 read-offers: after CH-0321 is chosen it routes to the Committee tab (CH-0322)', () => {
    X.chooseOffer('CH-0321', 'OF-0321-ruya')
    expect(T.tourTokens(getState()).facts.openViaCommittee).toBe(true)
    const p = plan('read-offers')
    expect(p.map((x) => x.key)).not.toContain('list')
    expect(p.find((x) => x.key === 'listCommittee')).toMatchObject({ route: '/offers?tab=committee', target: '[data-row="CH-0322"]' })
    expect(p.find((x) => x.key === 'details').path).toBe('/cases/CH-0322/offers/*')
    expect(p.some((x) => x.noRow)).toBe(false)
  })
  it('T6 read-offers: no open case at all → noRow (seed restore offered)', () => {
    write((s) => void (s.data.cases = s.data.cases.filter((c) => !['deciding', 'committee'].includes(c.status))))
    expect(plan('read-offers').find((x) => x.key === 'list').noRow).toBe(true)
  })
  it('T7 compare-offers: seed presses «قارن العروض» on CH-0321', () => {
    expect(T.TOUR_BY_KEY['compare-offers'].seed).toBe(true)
    const p = plan('compare-offers')
    expect(p[0]).toMatchObject({ key: 'compare', route: '/offers', path: '/cases/CH-0321/compare' })
    expect(p[1]).toMatchObject({ key: 'summary', route: '/cases/CH-0321/compare' })
  })
  it('T7 compare-offers: falls back to the committee case and opens its compare page', () => {
    X.chooseOffer('CH-0321', 'OF-0321-ruya')
    const p = plan('compare-offers')
    expect(p.map((x) => x.key)).toEqual(['summary', 'table', 'actions'])
    expect(p[0]).toMatchObject({ route: '/cases/CH-0322/compare', target: 'nabdi-summary' })
    expect(p.some((x) => x.noRow)).toBe(false)
  })
  it('T19 reports: targets the stable current-year tab, not a hard-coded year', () => {
    expect(T.TOUR_BY_KEY.reports.steps[0].target).toBe('tab-current')
    expect(srcText).toContain("tour: 'tab-current'")
  })
})

describe('progress (store)', () => {
  it('start → step → done, kept per user + ?as= view and across reset', () => {
    const res = A.startTour('help')
    expect(res.ok).toBe(true)
    expect(T.activeTour(getState())).toMatchObject({ tour: 'help', step: 0 })
    A.stepTour('help', 3)
    expect(T.activeTour(getState()).step).toBe(3)
    A.endTour('help', 'done')
    expect(T.activeTour(getState())).toBeNull()
    expect(T.tourProgress(getState()).done.help).toBeTruthy()
    reset()
    expect(T.tourProgress(getState()).done.help).toBeTruthy()
    setAsRole('finance')
    expect(T.tourProgress(getState()).done.help).toBeUndefined() // another view, its own progress
  })
  it('refuses a tour the role can’t run', () => {
    setAsRole('viewer')
    expect(A.startTour('add-beneficiary')).toEqual({ ok: false, reason: 'role' })
  })
  it('D4 restoreDemo reseeds, keeps the ?as= view and progress', () => {
    setAsRole('finance')
    A.endTour('payments', 'done')
    write((s) => void (s.data.cases = []))
    A.restoreDemo()
    expect(getState().session.asRole).toBe('finance')
    expect(getState().data.cases.length).toBeGreaterThan(0)
    expect(T.tourProgress(getState()).done.payments).toBeTruthy()
  })
  it('D2 quick tour = the first suggested tour not done', () => {
    const first = T.suggestedFor(currentUser(getState()))[0].key
    expect(T.quickTourFor(getState())).toBe(first)
    A.endTour(first, 'done')
    expect(T.quickTourFor(getState())).not.toBe(first)
  })
})

describe('runner logic', () => {
  it('matchRoute: query pairs and * prefixes', () => {
    expect(L.matchRoute('/cases/CH-0321', '?tab=offers&x=1', '/cases/CH-0321?tab=offers')).toBe(true)
    expect(L.matchRoute('/cases/CH-0321', '', '/cases/CH-0321?tab=offers')).toBe(false)
    expect(L.matchRoute('/cases/CH-0330', '', '/cases/CH-*')).toBe(true)
    expect(L.matchRoute('/cases/new', '', '/cases/CH-*')).toBe(false)
    expect(L.matchRoute('/payments/invoices/INV-1', '', '/payments/invoices/*')).toBe(true)
  })
  it('the ⋯ menu stands in for folded page actions below 1024', () => {
    expect(L.targetSelectors('page-secondary')).toContain('[data-tour="page-more"]')
    expect(L.targetSelectors('page-export')).toContain('[data-tour="page-more"]')
  })
})
