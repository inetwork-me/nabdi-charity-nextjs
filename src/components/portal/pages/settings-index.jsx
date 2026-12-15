'use client'

import * as React from 'react'
import { useRouter } from '@/i18n/navigation'
import { StateSkeleton } from './states'

export function SettingsIndex() {
  const router = useRouter()
  React.useEffect(() => router.replace('/settings/info'), [router])
  return <StateSkeleton kind="settings" />
}
