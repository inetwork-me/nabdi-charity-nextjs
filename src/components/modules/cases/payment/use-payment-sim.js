'use client'

// Dev-only simulation switches for the Payment tab (no UI, like `?as=`; WAVE5_PAYMENTS_MAP §3.6, §6):
//   ?sim=releaseFail  read at click time by payment-ui.js isReleaseSim() (Release deposit fails; nothing is written).
//   ?sim=treatment    A booked case moves on: attended → treatment done → report → final invoice (status `invoice`).
// Read inside the Suspense boundary the case page already puts around the tab (useSearchParams).
import * as React from 'react'
import { useSearchParams } from 'next/navigation'
import { simulateTreatment } from '@/lib/domain/payment-actions'

export function usePaymentSim(c) {
  const sim = useSearchParams()?.get('sim') ?? null
  const id = c?.id
  const booked = c?.status === 'booked'
  React.useEffect(() => {
    if (sim === 'treatment' && booked && id) simulateTreatment(id)
  }, [sim, booked, id])
}
