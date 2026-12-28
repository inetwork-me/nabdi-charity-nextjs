'use client'

// Team › Roles & permissions (C 2016:1260 · EN 2019:6586; map §3.2): 5 equal role cards (counts computed: base roles
// incl. paused + invited, committee = add-on holders) → Info Alert (committee is an add-on) → the read-only matrix.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { roleCounts } from '@/lib/domain/team'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { PermissionMatrix, RoleCards } from '@/components/portal/compositions/records'

export function RolesTab({ state }) {
  const t = useTranslations('team.rolesTab')
  const counts = React.useMemo(() => roleCounts(state), [state])
  return (
    <>
      <section aria-label={t('label')} data-tour="team-role-cards">
        <RoleCards counts={counts} />
      </section>
      <Alert variant="info" data-tour="team-addon">
        <AlertDescription>{t('addOn')}</AlertDescription>
      </Alert>
      <PermissionMatrix caption={t('matrixCaption')} />
    </>
  )
}
