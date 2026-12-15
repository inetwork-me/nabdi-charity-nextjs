import { describe, expect, it } from 'vitest'
import { placeholderFor } from '@/lib/id-fallback'

describe('404 id fallback', () => {
  it('maps unknown detail ids to the placeholder', () => {
    expect(placeholderFor('/ar/cases/CH-0400/')).toBe('/ar/cases/_/')
    expect(placeholderFor('/en/cases/CH-0400/compare/')).toBe('/en/cases/_/compare/')
    expect(placeholderFor('/ar/cases/CH-0400/offers/OF-9/')).toBe('/ar/cases/_/offers/_/')
    expect(placeholderFor('/ar/beneficiaries/B-0999/edit')).toBe('/ar/beneficiaries/_/edit/')
    expect(placeholderFor('/ar/team/users/U-77/')).toBe('/ar/team/users/_/')
  })
  it('keeps the base path', () => {
    expect(placeholderFor('/nabdi-charity-nextjs/ar/payments/invoices/INV-1/', '/nabdi-charity-nextjs')).toBe('/nabdi-charity-nextjs/ar/payments/invoices/_/')
  })
  it('real 404s and the placeholder itself stay 404', () => {
    expect(placeholderFor('/ar/nothing/')).toBeNull()
    expect(placeholderFor('/ar/cases/_/')).toBeNull()
    expect(placeholderFor('/fr/cases/CH-1/')).toBeNull()
    expect(placeholderFor('/ar/cases/a/b/c/')).toBeNull()
  })
})

import { isActive } from '@/components/portal/nav-config'
describe('nav active item', () => {
  it('offer pages under /cases highlight Pending offers', () => {
    expect(isActive('/cases/CH-0321/compare/', '/offers')).toBe(true)
    expect(isActive('/cases/CH-0321/compare/', '/cases')).toBe(false)
    expect(isActive('/cases/CH-0321/', '/cases')).toBe(true)
    expect(isActive('/cases/CH-0321/offers/OF-0321-ruya/', '/offers')).toBe(true)
    expect(isActive('/', '/')).toBe(true)
  })
})
