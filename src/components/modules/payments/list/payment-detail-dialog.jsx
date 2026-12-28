'use client'

// Payment detail (map §5.1, C 2012:6086 / EN 2013:10971) — ResponsiveDialog 512 (Bottom Sheet below 768).
// Out rows (as drawn): Amount · From «الحجز في نبضي · {case}» · To «{provider} · IBAN» · Date + time · Reference ·
// Approved by; footer [Outline «سكّر»][Primary «نزّل الإيصال»] → the shared receipt PDF (files/receipts.js).
// In rows (decided): From «حسابكم · {charity bank} · IBAN» · To «الحجز في نبضي · {case}», no Approved by, footer Close
// only; an extras transfer still awaited adds the transfer box (Nabdi hold bank + IBAN + reference = the tx id).
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { arTo } from '@/lib/format'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from '@/components/nabdi/responsive-dialog'
import { PAY_STATUS } from '@/components/portal/compositions/money'
import { findUser } from '@/lib/domain/records'
import { receiptFor } from '@/lib/domain/bills'
import { useStore } from '@/lib/store/use-store'
import { useReceiptDownload } from '../files/receipts'
import { useFmt, useTxTitle } from './shared'

function Kv({ label, children, strong = false }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <dt className="shrink-0 type-body-sm text-muted-foreground">{label}</dt>
      <dd className={strong ? 'text-end type-label text-foreground' : 'min-w-0 text-end type-label-sm text-foreground'}>{children}</dd>
    </div>
  )
}

const Ltr = ({ children }) => (
  <bdi dir="ltr" className="tabular-nums">
    {children}
  </bdi>
)

function DetailBody({ row, onClose }) {
  const t = useTranslations('payments.detail')
  const ts = useTranslations('portal.money.status')
  const { money, day, time, pick } = useFmt()
  const title = useTxTitle()
  const downloadReceipt = useReceiptDownload()
  const [busy, setBusy] = React.useState(false)
  const charity = useStore((s) => s.data.charity) ?? {}
  const approver = useStore((s) => (row.tx.approvedBy ? findUser(s, row.tx.approvedBy) : null))
  const receipt = useStore((s) => receiptFor(s, row.tx))
  const out = row.direction === 'toProvider'
  const awaiting = row.status === 'awaitingTransfer'
  const hold = charity.nabdiHold ?? {}
  const provider = pick(row.provider?.name)
  const when = time(row.at) ? t('dateTime', { date: day(row.at), time: time(row.at) }) : day(row.at)
  const holdLabel = (
    <>
      {t('hold')} · <Ltr>{row.caseId}</Ltr>
    </>
  )

  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{title(row)}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{out ? t('descOut', { provider, toProvider: arTo(provider) }) : awaiting ? t('descAwaiting') : t('descIn')}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <dl className="flex flex-col divide-y divide-border">
          <Kv label={t('amount')} strong>
            <span className="whitespace-nowrap tabular-nums">{money(row.amount)}</span>
          </Kv>
          <Kv label={t('from')}>
            {out ? (
              holdLabel
            ) : (
              <>
                {t('yourAccount', { bank: pick(charity.bank?.name) })}
                {charity.bank?.ibanMasked && (
                  <>
                    {' · '}
                    <Ltr>{charity.bank.ibanMasked}</Ltr>
                  </>
                )}
              </>
            )}
          </Kv>
          <Kv label={t('to')}>
            {out ? (
              <>
                {provider}
                {row.provider?.ibanMasked && (
                  <>
                    {' · '}
                    <Ltr>{row.provider.ibanMasked}</Ltr>
                  </>
                )}
              </>
            ) : (
              holdLabel
            )}
          </Kv>
          <Kv label={t('date')}>{when}</Kv>
          <Kv label={t('reference')}>
            <Ltr>{row.id}</Ltr>
          </Kv>
          {!out && (
            <Kv label={t('status')}>
              <Badge variant={PAY_STATUS[row.status] ?? 'secondary'} tone="soft">
                {ts(row.status)}
              </Badge>
            </Kv>
          )}
          {out && approver && <Kv label={t('approvedBy')}>{pick(approver.name)}</Kv>}
        </dl>
        {awaiting && (
          <div className="flex flex-col gap-1 rounded-lg bg-muted px-4 py-3" data-tour="pay-detail-transfer">
            <p className="type-label-sm text-foreground">{t('transferTitle', { amount: money(row.amount) })}</p>
            <dl className="flex flex-col">
              {(hold.bankFull ?? hold.bank) && <Kv label={t('bank')}>{pick(hold.bankFull ?? hold.bank)}</Kv>}
              <Kv label={t('iban')}>
                <Ltr>{hold.iban ?? hold.ibanMasked}</Ltr>
              </Kv>
              <Kv label={t('transferRef')}>
                <Ltr>{row.id}</Ltr>
              </Kv>
            </dl>
          </div>
        )}
      </ResponsiveDialogBody>
      <ResponsiveDialogFooter>
        <Button type="button" variant="outline" onClick={onClose} data-tour="dialog-cancel">
          {t('close')}
        </Button>
        {out && receipt && (
          <Button
            type="button"
            data-tour="pay-detail-receipt"
            disabled={busy}
            onClick={async () => {
              setBusy(true)
              const res = await downloadReceipt(receipt.id)
              setBusy(false)
              if (res?.ok) onClose()
            }}
          >
            {t('downloadReceipt')}
          </Button>
        )}
      </ResponsiveDialogFooter>
    </>
  )
}

/** row = a paymentRows item (or null). The row is frozen while the dialog closes. */
export function PaymentDetailDialog({ row, open, onOpenChange }) {
  return (
    <ResponsiveDialog open={Boolean(open && row)} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent size="default">{row ? <DetailBody key={row.id} row={row} onClose={() => onOpenChange(false)} /> : null}</ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}
