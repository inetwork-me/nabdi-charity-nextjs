import { beforeEach, describe, expect, it } from 'vitest'

// A minimal browser: localStorage + addEventListener (the store only needs these). Set before the store loads.
const mem = new Map()
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  clear: () => mem.clear(),
}
globalThis.window = { localStorage: globalThis.localStorage, addEventListener() {} }
const { STORAGE_KEY, getState, write, reset, __resetForTests, seedState } = await import('@/lib/store/store')
const { setSidebarCollapsed, signOut, signIn, setAsRole } = await import('@/lib/store/actions')
const { currentUser } = await import('@/lib/domain/session')

beforeEach(() => {
  localStorage.clear()
  __resetForTests()
})

describe('store', () => {
  it('starts from the seed, signed in as Noura', () => {
    const s = getState()
    expect(s.session.signedIn).toBe(true)
    expect(currentUser(s).name.en).toBe('Noura Al-Qahtani')
  })
  it('a write survives a reload (localStorage)', () => {
    setSidebarCollapsed(true)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).prefs.sidebarCollapsed).toBe(true)
    __resetForTests() // simulate a reload: drop the in-memory copy
    expect(getState().prefs.sidebarCollapsed).toBe(true)
  })
  it('reset reseeds', () => {
    write((s) => void s.data.cases.pop())
    const n = seedState().data.cases.length
    expect(getState().data.cases.length).toBe(n - 1)
    reset()
    expect(getState().data.cases.length).toBe(n)
    expect(getState().prefs.sidebarCollapsed).toBe(false)
  })
  it('an older schema or broken JSON reseeds', () => {
    localStorage.setItem(STORAGE_KEY, '{nope')
    __resetForTests()
    expect(getState().data.cases.length).toBe(seedState().data.cases.length)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ schema: 0, data: {} }))
    __resetForTests()
    expect(getState().schema).toBe(1)
  })
  it('sign out / in and the ?as= role', () => {
    signOut()
    expect(getState().session.signedIn).toBe(false)
    signIn()
    expect(getState().session.signedIn).toBe(true)
    setAsRole('finance')
    expect(currentUser(getState()).role).toBe('finance')
    setAsRole(null)
    expect(currentUser(getState()).role).toBe('admin')
  })
})
