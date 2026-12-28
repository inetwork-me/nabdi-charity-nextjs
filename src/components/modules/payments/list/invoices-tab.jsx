'use client'

// Invoices & receipts tab (map §3.3, C 2012:1775 / EN 2013:5728). Filter bar (search · providers · statuses · clear,
// result «7 مستندات») → stats → table ≥1024 / cards below. Rows = documents (bills.js): providers' tax invoices + Nabdi
// deposit receipts, newest first. Whole row / card → /payments/invoices/[id]; ⋯ «افتح» · «نزّل» · «افتح الحالة».
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { Link, useRouter } from '@/i18n/navigation'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { DataTable } from '@/components/nabdi/data-table'
import { FilterBar } from '@/components/nabdi/filter-bar'
import { ResponsiveMenu } from '@/components/nabdi/responsive-dialog'
import { RowMenuTrigger } from '@/components/portal/row-menu-trigger'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { IconTile } from '@/components/portal/icon-tile'
import { PayStatusBadge } from '@/components/portal/compositions/money'
import { DOC_STATUSES, documentProviders, documents } from '@/lib/domain/bills'
import { useInvoiceDownload } from '../files/receipts'
import { AmountCell, CardLine, MetaLine, NoRows, useDocTitle, useFmt } from './shared'

const ALL = 'all'
export const EMPTY_DOC_FILTERS = { q: '', provider: ALL, status: ALL }
const docHref = (d) => `/payments/invoices/${encodeURIComponent(d.id)}`

function useDocMeta() {
  const t = useTranslations('payments.docs.meta')
  return (d) => t(d.kind === 'receipt' ? 'receipt' : 'taxInvoice')
}

function DocMenu({ doc, title, onDownload }) {
  const t = useTranslations('payments.docs.menu')
  const router = useRouter()
  const label = t('trigger', { id: doc.id })
  const items = [
    { key: 'open', icon: 'eye', label: t('open'), tour: 'doc-menu-open', onSelect: () => router.push(docHref(doc)) },
    { key: 'download', icon: 'document-download', label: t('download'), tour: 'doc-menu-download', onSelect: () => onDownload(doc.id) },
    { key: 'case', icon: 'clipboard-text', label: t('openCase'), tour: 'doc-menu-case', onSelect: () => router.push(`/cases/${encodeURIComponent(doc.caseId)}?tab=payment`) },
  ]
  return (
    <ResponsiveMenu
      title={`‏${doc.id} · ${title}`}
      showLabel
      contentClassName="min-w-56"
      items={items}
      trigger={<RowMenuTrigger label={label} data-tour="doc-row-more" />}
    />
  )
}

function DocCards({ rows, title, meta, renderMenu }) {
  const t = useTranslations('payments.docs')
  const { day, pick } = useFmt()
  return (
    <ul className="flex flex-col gap-3 lg:hidden" aria-label={t('caption')}>
      {rows.map((d) => (
        <li key={d.id} data-row={d.id}>
          <Card className="relative gap-3 p-4 hover:bg-muted/50 md:p-4">
            <div className="flex items-start gap-3">
              <IconTile icon={d.kind === 'receipt' ? 'receipt-2' : 'document-text'} />
              <div className="flex min-w-0 flex-1 flex-col">
                <Link
                  href={docHref(d)}
                  className="truncate type-label text-foreground no-underline outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
                >
                  {title(d)}
                </Link>
                <MetaLine parts={[meta(d)]} id={d.id} />
              </div>
              <PayStatusBadge status={d.status} />
              <div className="relative z-10 -my-1 -me-2 shrink-0">{renderMenu(d)}</div>
            </div>
            <Separator />
            <div className="flex flex-col gap-2">
              <CardLine label={t('columns.provider')}>{pick(d.provider?.name)}</CardLine>
              <CardLine label={t('columns.date')}>{day(d.issuedOn)}</CardLine>
              <CardLine label={t('columns.amount')}>
                <AmountCell amount={d.amount} />
              </CardLine>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  )
}

export function InvoicesTab({ state, filters, setFilters, stats }) {
  const t = useTranslations('payments.docs')
  const ts = useTranslations('portal.money.status')
  const { day, pick } = useFmt()
  const title = useDocTitle()
  const meta = useDocMeta()
  const download = useInvoiceDownload()
  const providers = React.useMemo(() => documentProviders(state), [state])
  const provider = providers.some((p) => p.id === filters.provider) ? filters.provider : ALL
  const rows = React.useMemo(() => documents(state, { provider, status: filters.status, q: filters.q }), [state, provider, filters.status, filters.q])
  const filtered = Boolean(filters.q.trim()) || provider !== ALL || filters.status !== ALL
  const reset = () => setFilters(EMPTY_DOC_FILTERS)
  const renderMenu = (d) => <DocMenu doc={d} title={title(d)} onDownload={download} />

  const columns = React.useMemo(
    () => [
      {
        key: 'doc',
        header: t('columns.document'),
        cell: (d) => (
          <span className="flex min-w-0 flex-col">
            <span className="truncate type-label-sm text-foreground">{title(d)}</span>
            <MetaLine parts={[meta(d)]} id={d.id} />
          </span>
        ),
      },
      { key: 'provider', header: t('columns.provider'), width: 220, className: 'type-body-sm', cell: (d) => pick(d.provider?.name) },
      { key: 'date', header: t('columns.date'), width: 170, className: 'type-body-sm', cell: (d) => day(d.issuedOn) },
      { key: 'status', header: t('columns.status'), width: 150, cell: (d) => <PayStatusBadge status={d.status} /> },
      { key: 'amount', header: t('columns.amount'), width: 120, cell: (d) => <AmountCell amount={d.amount} className="type-price" /> },
    ],
    [t, title, meta, day, pick],
  )

  const providerOptions = [{ value: ALL, label: t('filters.allProviders') }, ...providers.map((p) => ({ value: p.id, label: pick(p.name) }))]
  const statusOptions = [{ value: ALL, label: t('filters.allStatuses') }, ...DOC_STATUSES.map((k) => ({ value: k, label: ts(k) }))]

  return (
    <>
      <FilterBar
        breakpoint="lg"
        compactChipsOnly
        search={{ value: filters.q, onChange: (e) => setFilters((f) => ({ ...f, q: e.target.value })), placeholder: t('filters.search'), shortcut: 'hint' }}
        controls={[
          <div key="provider" data-tour="doc-filter-provider">
            <ResponsiveSelect
              value={provider}
              onValueChange={(v) => setFilters((f) => ({ ...f, provider: v }))}
              options={providerOptions}
              aria-label={t('filters.provider')}
              title={t('filters.provider')}
              className="w-full"
            />
          </div>,
          <div key="status" data-tour="doc-filter-status">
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
        slotClassNames={['w-[200px]', 'w-[170px]']}
        onReset={reset}
        resetDisabled={!filtered}
        labels={{ reset: t('filters.reset') }}
        activeCount={(provider !== ALL ? 1 : 0) + (filters.status !== ALL ? 1 : 0)}
        results={t('filters.results', { count: rows.length })}
      />
      {stats}
      {rows.length === 0 ? (
        <NoRows
          icon="receipt-2"
          title={filtered ? t('empty.filteredTitle') : t('empty.title')}
          body={filtered ? t('empty.filteredBody') : t('empty.body')}
          onReset={filtered ? reset : undefined}
          resetLabel={t('filters.reset')}
        />
      ) : (
        <>
          <DataTable
            className="max-lg:hidden"
            columns={columns}
            rows={rows}
            rowHref={docHref}
            rowLabel={(d) => `${title(d)} · ${d.id}`}
            rowActions={renderMenu}
            actionsHeader={t('columns.actions')}
            caption={t('caption')}
            cellClassName="h-15"
          />
          <DocCards rows={rows} title={title} meta={meta} renderMenu={renderMenu} />
        </>
      )}
    </>
  )
}
