'use client'

// Row ⋯ menu (not drawn, map §9.6): DropdownMenu ≥768, Bottom Sheet below (ResponsiveMenu), label = the name.
// Items: Open · Edit details · Send to him/her · (separator) Archive file (destructive) — or Restore file on an archived
// row. Edit / Archive / Restore need `editBeneficiaries`, Send `sendToBeneficiary` (+ a current case with an
// appointment); a blocked item stays visible, disabled, with the reason under its label (page-top ⋯ pattern).
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { SimpleTooltip } from '@/components/ui/tooltip'
import { ResponsiveMenu } from '@/components/nabdi/responsive-dialog'

function Trigger({ label, ...props }) {
  return (
    <SimpleTooltip label={label}>
      <Button variant="ghost" size="icon-sm" aria-label={label} className="max-lg:size-11" data-tour="ben-row-menu" {...props}>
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

/**
 * row = { b, name, gender, archived, sendReason }. can = { edit: bool, send: bool }. forbidden = role reason text.
 * onSend / onArchive / onRestore (id).
 */
export function BeneficiaryRowMenu({ row, can, forbidden, onSend, onArchive, onRestore }) {
  const t = useTranslations('beneficiaries.menu')
  const router = useRouter()
  const id = encodeURIComponent(row.b.id)
  const block = (item, reason) => (reason ? { ...item, label: <Reason label={item.label} reason={reason} />, variant: undefined, disabled: true, onSelect: undefined } : item)
  const editReason = can.edit ? null : forbidden
  const sendReason = can.send ? row.sendReason : forbidden
  const items = [
    { key: 'open', tour: 'ben-row-open', icon: 'eye', label: t('open'), onSelect: () => router.push(`/beneficiaries/${id}`) },
    block({ key: 'edit', tour: 'ben-row-edit', icon: 'edit-2', label: t('edit'), onSelect: () => router.push(`/beneficiaries/${id}/edit`) }, editReason),
    block({ key: 'send', tour: 'ben-row-send', icon: 'send-2', label: t('send', { gender: row.gender }), onSelect: () => onSend(row.b.id) }, sendReason),
    row.archived
      ? block({ key: 'restore', tour: 'ben-row-restore', icon: 'undo', label: t('restore'), separatorBefore: true, onSelect: () => onRestore(row.b.id) }, editReason)
      : block({ key: 'archive', tour: 'ben-row-archive', icon: 'archive-tick', label: t('archive'), variant: 'destructive', separatorBefore: true, onSelect: () => onArchive(row.b.id) }, editReason),
  ]
  return <ResponsiveMenu title={row.name} showLabel contentClassName="min-w-56" trigger={<Trigger label={t('trigger', { name: row.name })} />} items={items} />
}
