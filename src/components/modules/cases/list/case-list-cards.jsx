'use client'

// 768 case cards (map §3.1, B 2009:1112 …): below 1024 the list is cards, not a table (DataTable only switches below
// 768 — map §9 gap 1, so this list renders below lg and the DataTable from lg up).
// Card (CaseCard, padding 16, gap 12): title (Label, fills) · status Badge soft · ⋯; meta Caption muted; Separator;
// 3 lines (gap 8) = icon 16 muted + label Caption muted (fills) + value Label sm at the end. Whole card → the row's link.
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Icon } from '@/components/icons'
import { Separator } from '@/components/ui/separator'
import { CaseCard } from '@/components/portal/compositions/cases'
import { TAB_COLUMNS } from './list-model'
import { CaseMeta, CaseAmount, CaseStatusBadge } from './case-cells'

function Line({ icon, label, children }) {
  return (
    <div className="flex items-center gap-2">
      <Icon name={icon} size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate type-caption text-muted-foreground">{label}</span>
      <span className="shrink-0 text-end type-label-sm text-foreground">{children}</span>
    </div>
  )
}

export function CaseListCards({ rows, tab, renderMenu, className }) {
  const t = useTranslations('cases')
  const cols = TAB_COLUMNS[tab] ?? TAB_COLUMNS.active
  return (
    <ul className={className} aria-label={t(`tabs.${tab === 'in-progress' ? 'inProgress' : tab}`)}>
      {rows.map((r) => (
        <li key={r.id} data-row={r.id}>
          <CaseCard className="relative gap-3 p-4 hover:bg-muted/50 md:p-4">
            <div className="flex items-start gap-2">
              <Link
                href={r.href}
                className="min-w-0 flex-1 pt-1 type-label text-foreground no-underline outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
              >
                {r.title}
              </Link>
              <CaseStatusBadge badge={r.badge} className="mt-1 shrink-0" />
              <div className="relative z-10 -my-1 -me-2 shrink-0">{renderMenu(r)}</div>
            </div>
            <CaseMeta row={r} />
            <Separator />
            <div className="flex flex-col gap-2">
              <Line icon={cols.who === 'provider' ? 'hospital' : 'profile-2-user'} label={t(`list.columns.${cols.who}`)}>
                {r.who || t('dash')}
              </Line>
              <Line icon="calendar" label={t(`list.columns.${cols.date}`)}>
                {r.date ?? t('dash')}
              </Line>
              <Line icon="wallet-money" label={t(`list.columns.${cols.amount}`)}>
                <CaseAmount amount={r.amount} className="type-label-sm" />
              </Line>
            </div>
          </CaseCard>
        </li>
      ))}
    </ul>
  )
}

