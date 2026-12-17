'use client'

// Users row ⋯ menu (not drawn, map §9 proposal): DropdownMenu ≥768, Bottom Sheet below. Items: Open account · Change
// role · then by status: active → Pause account (destructive) · paused → Restore account · invited → Resend invite +
// Cancel invite (destructive). Team changes need `manageTeam`; a blocked item stays visible, disabled, with the
// reason under its label (yourself: «ما تقدر توقف حسابك…»; the last active admin / a committee member the committee
// can't spare: the same refusal copy as pauseUser; others: «يسويها مدير الجمعية بس.»).
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { userStatus } from '@/lib/domain/team'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { SimpleTooltip } from '@/components/ui/tooltip'
import { ResponsiveMenu } from '@/components/nabdi/responsive-dialog'

const PAUSE_REFUSALS = ['self', 'lastAdmin', 'committeeTooSmall']
const pauseReasonOf = (t, key) => (PAUSE_REFUSALS.includes(key) ? t(`refusal.${key}`) : null)

function Reason({ label, reason }) {
  return (
    <span className="flex flex-col">
      <span>{label}</span>
      <span className="type-caption text-muted-foreground">{reason}</span>
    </span>
  )
}

/**
 * row = { user, name }. can = manageTeam. selfId = the signed-in user. pauseBlock = pauseRefusal() for this row
 * ('self' | 'lastAdmin' | 'committeeTooSmall' | …). on = { role, pause, restore, resend, cancel }(id).
 */
export function UserRowMenu({ row, can, selfId, pauseBlock = null, on }) {
  const t = useTranslations('team')
  const router = useRouter()
  const u = row.user
  const st = userStatus(u)
  const roleReason = can ? null : t('adminOnly')
  const block = (item, reason) => (reason ? { ...item, label: <Reason label={item.label} reason={reason} />, variant: undefined, disabled: true, onSelect: undefined } : item)
  const items = [
    { key: 'open', icon: 'eye', label: t('menu.open'), onSelect: () => router.push(`/team/users/${encodeURIComponent(u.id)}`) },
    block({ key: 'role', icon: 'profile-tick', label: t('menu.changeRole'), onSelect: () => on.role(u.id) }, roleReason),
  ]
  if (st === 'active')
    items.push(block({ key: 'pause', icon: 'minus-cirlce', label: t('menu.pause'), variant: 'destructive', separatorBefore: true, onSelect: () => on.pause(u.id) }, roleReason ?? pauseReasonOf(t, u.id === selfId ? 'self' : pauseBlock)))
  if (st === 'paused') items.push(block({ key: 'restore', icon: 'refresh', label: t('menu.restore'), separatorBefore: true, onSelect: () => on.restore(u.id) }, roleReason))
  if (st === 'invited') {
    items.push(block({ key: 'resend', icon: 'send-2', label: t('menu.resend'), separatorBefore: true, onSelect: () => on.resend(u.id) }, roleReason))
    items.push(block({ key: 'cancel', icon: 'close-circle', label: t('menu.cancel'), variant: 'destructive', onSelect: () => on.cancel(u.id) }, roleReason))
  }
  const label = t('menu.trigger', { name: row.name })
  return (
    <ResponsiveMenu
      title={row.name}
      showLabel
      contentClassName="min-w-56"
      items={items}
      trigger={
        <SimpleTooltip label={label}>
          <Button variant="ghost" size="icon-sm" aria-label={label} className="max-lg:size-11">
            <Icon name="more" size={16} />
          </Button>
        </SimpleTooltip>
      }
    />
  )
}
