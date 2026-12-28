'use client'

// Row ⋯ menu (B 2011:7956 / EN I2013:13981): DropdownMenu ≥768, Bottom Sheet below (ResponsiveMenu), min-w 224, align end.
// Label «‏CH-0318 · <short title>». Items by status: View (always) · Edit (canEdit) · Extend (canExtend) · Copy as new
// (not on drafts) · separator · Cancel (canCancel, destructive). Items a status can't use are left out (not disabled).
// Role: everything but View needs `publishCase`; a viewer sees them disabled with the reason under the label (the
// page-top ⋯ menu pattern — disabled menu items get no hover, so the reason can't be a tooltip there).
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { SimpleTooltip } from '@/components/ui/tooltip'
import { ResponsiveMenu } from '@/components/nabdi/responsive-dialog'
import { canCancel, canEdit, canExtend } from '@/lib/domain/cases'

function Trigger({ label, ...props }) {
  return (
    <SimpleTooltip label={label}>
      <Button variant="ghost" size="icon-sm" aria-label={label} data-tour="case-row-menu" {...props}>
        <Icon name="more" size={16} />
      </Button>
    </SimpleTooltip>
  )
}

function Reason({ label, reason }) {
  return (
    <span className="flex flex-col">
      <span>{label}</span>
      <span className="type-caption text-muted-foreground">{reason}</span>
    </span>
  )
}

/** row = list row (id, shortTitle, case). allowed / reason = publishCase ability. onExtend / onCancel(id) open the dialogs. */
export function CaseRowMenu({ row, allowed, reason, onExtend, onCancel }) {
  const t = useTranslations('cases.list.menu')
  const router = useRouter()
  const c = row.case
  const id = encodeURIComponent(c.id)
  const gated = (item) =>
    allowed ? item : { ...item, label: <Reason label={item.label} reason={reason} />, variant: undefined, disabled: true, onSelect: undefined }
  const items = [
    { key: 'view', tour: 'case-row-view', icon: 'eye', label: t('view'), onSelect: () => router.push(`/cases/${id}`) },
    canEdit(c) && gated({ key: 'edit', tour: 'case-row-edit', icon: 'edit-2', label: t('edit'), onSelect: () => router.push(`/cases/new?id=${id}`) }),
    canExtend(c) && gated({ key: 'extend', tour: 'case-row-extend', icon: 'calendar-tick', label: t('extend'), onSelect: () => onExtend(c.id) }),
    c.status !== 'draft' && gated({ key: 'copy', tour: 'case-row-copy', icon: 'copy', label: t('copy'), onSelect: () => router.push(`/cases/new?copy=${id}`) }),
    canCancel(c) && gated({ key: 'cancel', tour: 'case-row-cancel', icon: 'close-circle', label: t('cancel'), variant: 'destructive', separatorBefore: true, onSelect: () => onCancel(c.id) }),
  ].filter(Boolean)
  return (
    <ResponsiveMenu
      title={t('label', { id: c.id, title: row.shortTitle })}
      showLabel
      contentClassName="min-w-56"
      trigger={<Trigger label={t('trigger', { id: c.id })} />}
      items={items}
    />
  )
}
