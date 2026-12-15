'use client'

// Puts the real URL back after the 404 id fallback opened a `_` placeholder page (src/lib/id-fallback.js).
// Next keeps usePathname in step with history.replaceState, so the page then reads the real ids from the pathname.
import * as React from 'react'
import { RESTORE_KEY, PLACEHOLDER } from '@/lib/id-fallback'

export function RestorePath() {
  React.useLayoutEffect(() => {
    const saved = sessionStorage.getItem(RESTORE_KEY)
    if (!saved) return
    sessionStorage.removeItem(RESTORE_KEY)
    if (window.location.pathname.split('/').includes(PLACEHOLDER)) window.history.replaceState(window.history.state, '', saved)
  }, [])
  return null
}
