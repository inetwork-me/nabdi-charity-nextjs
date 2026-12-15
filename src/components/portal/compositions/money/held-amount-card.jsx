'use client'

// Held-amount card + "How the hold works" side card (WAVE0_MAP §4.13, C 2012:1591 in Held tab 2012:1185 / EN 2013:4907).
// Card px 24 py 20 gap 12. Top row gap 12: icon tile 40 primary-soft `lock`, title Label 16 «CH-0309 · …» + meta Caption,
// Soft status badge at the end. Paid-out bar = 6 px MeterBar (ratio paid / full, 0 shows a 6 px dot) + Caption
// «انصرف X من Y ر.س» (gap 6). Info rows py 10 Body sm with Separators: full / paid / still held (Label 16 primary) /
// next step. Action Outline sm «افتح الحالة» with a direction arrow, pinned to the bottom.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { formatAmount } from '@/lib/money'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/icons'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardFooter, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { IconTile } from '@/components/portal/icon-tile'
import { MeterBar } from '@/components/portal/compositions/shared/meter-bar'
import { MONEY_CARD } from './stage-card'
import { Amount, PayStatusBadge, SeparatedRows } from './pay-row'
import { percentOf, stillHeld } from './money-math'

function InfoRow({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="type-body-sm text-muted-foreground">{label}</span>
      <span className="text-end type-label-sm text-foreground">{children}</span>
    </div>
  )
}

/**
 * HeldAmountCard. caseId: "CH-0309". title, meta, nextStep: strings. full, paid: halalas (still held = full − paid).
 * status: PAY_STATUS key ('awaitingApproval' | 'booked' | 'depositDue' …) or { label, variant }.
 * href: case link (Outline sm «افتح الحالة»); or onOpen for a button.
 */
export function HeldAmountCard({ caseId, title, meta, status, full, paid = 0, nextStep, href, onOpen, className }) {
  const t = useTranslations('portal.money.held')
  const held = stillHeld(full, paid)
  const n = (h) => formatAmount(h, { decimals: 'auto' })
  const open = (
    <>
      {t('openCase')}
      <Icon name="arrow-right" size={16} flip />
    </>
  )
  return (
    <Card data-slot="held-amount-card" className={cn(MONEY_CARD, 'h-full gap-3', className)}>
      <div className="flex items-start gap-3">
        <IconTile icon="lock" />
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="type-label text-foreground">
            <bdi dir="ltr">{caseId}</bdi>
            {title && <> · {title}</>}
          </h3>
          {meta && <span className="type-caption text-muted-foreground">{meta}</span>}
        </div>
        <PayStatusBadge status={status} />
      </div>
      <div className="flex flex-col gap-1.5">
        <MeterBar value={percentOf(paid, full)} dotAtZero label={t('paidOut', { paid: n(paid), total: n(full) })} />
        <span className="type-caption text-muted-foreground tabular-nums">{t('paidOut', { paid: n(paid), total: n(full) })}</span>
      </div>
      <div className="flex flex-col">
        <SeparatedRows>
          <InfoRow key="full" label={t('full')}>
            <Amount halalas={full} />
          </InfoRow>
          <InfoRow key="paid" label={t('paid')}>
            <Amount halalas={paid} />
          </InfoRow>
          <InfoRow key="held" label={t('stillHeld')}>
            <Amount halalas={held} className="type-label text-primary" />
          </InfoRow>
          {nextStep && (
            <InfoRow key="next" label={t('nextStep')}>
              {nextStep}
            </InfoRow>
          )}
        </SeparatedRows>
      </div>
      <CardFooter>
        {href ? (
          <Button asChild variant="outline" size="sm">
            <Link href={href}>{open}</Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={onOpen}>
            {open}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}

const HOW = [
  { key: 'how1', icon: 'wallet-money' },
  { key: 'how2', icon: 'money' },
  { key: 'how3', icon: 'receipt-2' },
  { key: 'how4', icon: 'refresh' },
]

/** "How the hold works" side card: 4 items (icon 18, Label sm title, Caption desc) with Separators, + DS Alert info note. */
export function HoldHowItWorks({ className }) {
  const t = useTranslations('portal.money.held')
  return (
    <div data-slot="hold-how" className={cn('flex flex-col gap-4', className)}>
      <Card className={cn(MONEY_CARD, 'gap-2')}>
        <CardTitle as="h3">{t('howTitle')}</CardTitle>
        <div className="flex flex-col">
          <SeparatedRows>
            {HOW.map((h) => (
              <div key={h.key} className="flex items-start gap-2 py-2.5">
                <Icon name={h.icon} size={18} className="mt-0.5 text-primary" />
                <div className="flex min-w-0 flex-col">
                  <span className="type-label-sm text-foreground">{t(`${h.key}Title`)}</span>
                  <span className="type-caption text-muted-foreground">{t(`${h.key}Desc`)}</span>
                </div>
              </div>
            ))}
          </SeparatedRows>
        </div>
      </Card>
      <Alert variant="info">
        <AlertDescription>{t('note')}</AlertDescription>
      </Alert>
    </div>
  )
}
