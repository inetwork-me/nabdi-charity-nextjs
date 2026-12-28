'use client'

// Payments tab (map §3.1, C 2012:71 / 768 2012:3041 · EN 2013:3437 / 2013:7530). Filter bar (search · types · statuses ·
// «مسح الفلاتر», result «8 عمليات · آخر 30 يوم») → stats → table ≥1024 / row cards below. Rows = paymentRows (bills.js):
// last 30 days, newest first. Whole row / card → Payment detail dialog; ⋯ menu «افتح الحالة» · «نزّل الإيصال» (out).
// Below 1024 the filters sit behind the filter icon button (Bottom Sheet with the Selects + Clear), as Figma 768.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { DataTable } from '@/components/nabdi/data-table'
import { FilterBar } from '@/components/nabdi/filter-bar'
import { ResponsiveMenu } from '@/components/nabdi/responsive-dialog'
import { RowMenuTrigger } from '@/components/portal/row-menu-trigger'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { IconTile } from '@/components/portal/icon-tile'
import { PAY_STATUS } from '@/components/portal/compositions/money'
import { PAYMENT_WINDOW_DAYS, TX_KINDS, TX_STATUSES, paymentRows, receiptFor } from '@/lib/domain/bills'
import { useReceiptDownload } from '../files/receipts'
import { AmountCell, CardLine, MetaLine, NoRows, useFmt, useTxTitle } from './shared'

const ALL = 'all'
export const EMPTY_PAY_FILTERS = { q: '', type: ALL, status: ALL }

function TxStatus({ status, className }) {
  const t = useTranslations('portal.money.status')
  return (
    <Badge variant={PAY_STATUS[status] ?? 'secondary'} tone="soft" className={className}>
      {t(status)}
    </Badge>
  )
}

function RowMenu({ row, title, onReceipt }) {
  const t = useTranslations('payments.list.menu')
  const router = useRouter()
  const label = t('trigger', { id: row.id })
  const items = [
    { key: 'case', icon: 'clipboard-text', label: t('openCase'), tour: 'pay-menu-case', onSelect: () => router.push(`/cases/${encodeURIComponent(row.caseId)}?tab=payment`) },
    row.direction === 'toProvider' && row.status === 'paidOut' && { key: 'receipt', icon: 'document-download', label: t('downloadReceipt'), tour: 'pay-menu-receipt', onSelect: () => onReceipt(row) },
  ].filter(Boolean)
  return (
    <ResponsiveMenu
      title={`‏${row.id} · ${title}`}
      showLabel
      contentClassName="min-w-56"
      items={items}
      trigger={<RowMenuTrigger label={label} data-tour="pay-row-more" />}
    />
  )
}

function TxCards({ rows, onOpen, title, renderMenu }) {
  const t = useTranslations('payments.list')
  const tm = useTranslations('portal.money.direction')
  const { day, pick } = useFmt()
  return (
    <ul className="flex flex-col gap-3 lg:hidden" aria-label={t('caption', { days: PAYMENT_WINDOW_DAYS })}>
      {rows.map((r) => (
        <li key={r.id} data-row={r.id}>
          <Card className="relative gap-3 p-4 hover:bg-muted/50 md:p-4">
            <div className="flex items-start gap-3">
              <IconTile icon={r.direction === 'toNabdi' ? 'wallet-money' : 'money'} />
              <div className="flex min-w-0 flex-1 flex-col">
                <button
                  type="button"
                  onClick={() => onOpen(r)}
                  className="truncate text-start type-label text-foreground outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
                >
                  {title(r)}
                </button>
                <MetaLine parts={[day(r.at)]} id={r.id} />
              </div>
              <TxStatus status={r.status} className="mt-1 shrink-0" />
              {/* Wave 8 (links audit 7.8): the ⋯ on the cards too, so «افتح الحالة» is reachable below 1024. */}
              <div className="relative z-10 -my-1 -me-2 shrink-0">{renderMenu(r)}</div>
            </div>
            <Separator />
            <div className="flex flex-col gap-2">
              <CardLine label={t('columns.provider')}>{pick(r.provider?.name)}</CardLine>
              <CardLine label={t('columns.direction')}>{tm(r.direction)}</CardLine>
              <CardLine label={t('columns.amount')}>
                <AmountCell amount={r.amount} />
              </CardLine>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  )
}

/** The Payments tab body (filter bar + stats slot + rows). stats = the stats row node; onOpen(row) → detail dialog. */
export function PaymentsTab({ state, filters, setFilters, stats, onOpen }) {
  const t = useTranslations('payments.list')
  const tk = useTranslations('payments.kinds')
  const ts = useTranslations('portal.money.status')
  const tm = useTranslations('portal.money.direction')
  const { day, pick } = useFmt()
  const title = useTxTitle()
  const downloadReceipt = useReceiptDownload()
  const rows = React.useMemo(() => paymentRows(state, { type: filters.type, status: filters.status, q: filters.q }), [state, filters])
  const filtered = Boolean(filters.q.trim()) || filters.type !== ALL || filters.status !== ALL
  const reset = () => setFilters(EMPTY_PAY_FILTERS)
  const onReceipt = (row) => {
    const rc = receiptFor(state, row.tx)
    if (rc) downloadReceipt(rc.id)
  }

  const columns = React.useMemo(
    () => [
      {
        key: 'tx',
        header: t('columns.transaction'),
        cell: (r) => (
          <span className="flex min-w-0 flex-col">
            <span className="truncate type-label-sm text-foreground">{title(r)}</span>
            <MetaLine parts={[day(r.at)]} id={r.id} />
          </span>
        ),
      },
      { key: 'provider', header: t('columns.provider'), width: 220, className: 'type-body-sm', cell: (r) => pick(r.provider?.name) },
      { key: 'direction', header: t('columns.direction'), width: 160, className: 'type-body-sm', cell: (r) => tm(r.direction) },
      { key: 'status', header: t('columns.status'), width: 150, cell: (r) => <TxStatus status={r.status} /> },
      { key: 'amount', header: t('columns.amount'), width: 120, cell: (r) => <AmountCell amount={r.amount} className="type-price" /> },
    ],
    [t, tm, title, day, pick],
  )

  const typeOptions = [{ value: ALL, label: t('filters.allTypes') }, ...TX_KINDS.map((k) => ({ value: k, label: tk(k) }))]
  const statusOptions = [{ value: ALL, label: t('filters.allStatuses') }, ...TX_STATUSES.map((k) => ({ value: k, label: ts(k) }))]

  return (
    <>
      <FilterBar
        breakpoint="lg"
        compactChipsOnly
        search={{ value: filters.q, onChange: (e) => setFilters((f) => ({ ...f, q: e.target.value })), placeholder: t('filters.search'), shortcut: 'hint' }}
        controls={[
          <div key="type" data-tour="pay-filter-type">
            <ResponsiveSelect
              value={filters.type}
              onValueChange={(v) => setFilters((f) => ({ ...f, type: v }))}
              options={typeOptions}
              aria-label={t('filters.type')}
              title={t('filters.type')}
              className="w-full"
            />
          </div>,
          <div key="status" data-tour="pay-filter-status">
            <ResponsiveSelect
              value={filters.status}
              onValueChange={(v) => setFilters((f) => ({ ...f, status: v }))}
              options={statusOptions}
              aria-label={t('filters.status')}
              title={t('filters.status')}
              className="w-full"
            />
          </div>,
        ]}
        slotClassNames={['w-[180px]', 'w-[170px]']}
        onReset={reset}
        resetDisabled={!filtered}
        labels={{ reset: t('filters.reset') }}
        activeCount={(filters.type !== ALL ? 1 : 0) + (filters.status !== ALL ? 1 : 0)}
        results={t('filters.results', { count: rows.length, days: PAYMENT_WINDOW_DAYS })}
      />
      {stats}
      {rows.length === 0 ? (
        <NoRows
          icon="wallet-money"
          title={filtered ? t('empty.filteredTitle') : t('empty.windowTitle', { days: PAYMENT_WINDOW_DAYS })}
          body={filtered ? t('empty.filteredBody') : t('empty.windowBody')}
          onReset={filtered ? reset : undefined}
          resetLabel={t('filters.reset')}
        />
      ) : (
        <>
          <DataTable
            className="max-lg:hidden"
            columns={columns}
            rows={rows}
            onRowClick={onOpen}
            rowLabel={(r) => `${title(r)} · ${r.id}`}
            rowActions={(r) => <RowMenu row={r} title={title(r)} onReceipt={onReceipt} />}
            actionsHeader={t('columns.actions')}
            caption={t('caption', { days: PAYMENT_WINDOW_DAYS })}
            cellClassName="h-15"
          />
          <TxCards rows={rows} onOpen={onOpen} title={title} renderMenu={(r) => <RowMenu row={r} title={title(r)} onReceipt={onReceipt} />} />
        </>
      )}
    </>
  )
}
