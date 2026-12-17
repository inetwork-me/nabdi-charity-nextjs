'use client'

// useTourStart() → (tourId) => void, or null when the tours runner isn't mounted (Dashboard first-run checklist,
// Help «جولة سريعة», the tours card). A tour already running carries on where it is («كمّل»); any other starts from
// its first step. Tour ids: src/lib/domain/tours.js (e.g. 'add-beneficiary', 'publish-case', 'invite-user').
import * as React from 'react'
import { useTours } from './context'

export function useTourStart() {
  const tours = useTours()
  const start = React.useCallback(
    (id) => {
      if (!tours) return
      if (tours.active?.tour === id) tours.resume(id)
      else tours.start(id)
    },
    [tours],
  )
  return tours ? start : null
}
