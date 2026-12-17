'use client'

// Payment tab side cards (WAVE5_PAYMENTS_MAP §3; B 2021:64 · 2021:1437 · 2021:2347 · 2021:3515). MONEY_CARD chrome,
// card head = lone title at the start, info rows with Separators (InfoRows: label muted at the start, value at the end).
//   ProviderCard     hospital tile + name + «4.8 · 212 تقييم», location · phone (LTR) · contact by role
//   AppointmentCard  date + time (Hijri), Gregorian, beneficiary, arrive 2 h before (awaitingDeposit)
//   BeneficiaryCard  name, masked phone, «يعرف اسمه» = the chosen provider only (+ attendance code, not drawn here)
//   DocumentsCard    doc rows: `document-text` + name + «1 رجب 1448 · ملف PDF» + Outline sm «عرض»
//   NoticeAlert      Info alert, title only («بلغنا هيلة بالموعد برسالة SMS وواتساب.»)
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { pick } from '@/lib/format'
import { Icon } from '@/components/icons'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { IconTile } from '@/components/portal/icon-tile'
import { InfoRows } from '@/components/portal/compositions/cases/case-card'
import { MONEY_CARD } from '@/components/portal/compositions/money'
import { maskMobile } from '@/components/portal/compositions/records'
import { greg, hijri, time } from './model'

/** Side / main card with the money chrome and a lone title (gap 8 head → list). */
export function TabCard({ title, children, className, ...props }) {
  return (
    <Card className={cn(MONEY_CARD, 'gap-2', className)} {...props}>
      {typeof title === 'string' ? <CardTitle as="h3">{title}</CardTitle> : title}
      {children}
    </Card>
  )
}

const Ltr = ({ children }) => (
  <bdi dir="ltr" className="tabular-nums">
    {children}
  </bdi>
)

export function ProviderCard({ provider }) {
  const t = useTranslations('cases.paymentTab')
  const tr = useTranslations('portal.cases.offer')
  const locale = useLocale()
  if (!provider) return null
  const city = pick(provider.city, locale)
  const district = pick(provider.district, locale)
  const rows = [
    (city || district) && {
      key: 'location',
      label: t('provider.location'),
      value: district ? t('provider.locationValue', { city, district }) : city,
    },
    provider.phone && { key: 'phone', label: t('provider.phone'), value: <Ltr>{provider.phone}</Ltr> },
    provider.contact && { key: 'contact', label: t(`provider.roles.${provider.contactRole ?? 'contact'}`), value: pick(provider.contact, locale) },
  ].filter(Boolean)
  return (
    <TabCard title={t('provider.title')} data-slot="payment-provider">
      <div className="flex items-center gap-3 pb-2">
        <IconTile icon="hospital" tone="primary" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="type-label text-foreground">{pick(provider.name, locale)}</span>
          {provider.rating != null && (
            <span className="type-caption text-muted-foreground tabular-nums">
              {tr('rating', { rating: Number(provider.rating).toFixed(1), count: String(provider.reviews ?? 0) })}
            </span>
          )}
        </div>
      </div>
      {rows.length > 0 && <InfoRows rows={rows} className="border-t border-border" />}
    </TabCard>
  )
}

export function AppointmentCard({ c, beneficiary, gender }) {
  const t = useTranslations('cases.paymentTab')
  const locale = useLocale()
  if (!c.appointment) return null
  const rows = [
    { key: 'date', label: t('appointment.date'), value: t('dateTime', { date: hijri(c.appointment, locale), time: time(c.appointment, locale) }) },
    { key: 'gregorian', label: t('appointment.gregorian'), value: greg(c.appointment, locale) },
    beneficiary && { key: 'beneficiary', label: t('appointment.beneficiary', { gender }), value: pick(beneficiary.name, locale) },
    c.arriveBefore && { key: 'arrive', label: t('appointment.arrive'), value: t('appointment.arriveValue', { hours: Math.round(c.arriveBefore / 60) }) },
  ].filter(Boolean)
  return (
    <TabCard title={t('appointment.title')} data-slot="payment-appointment">
      <InfoRows rows={rows} />
    </TabCard>
  )
}

export function BeneficiaryCard({ c, beneficiary, gender, providerShort }) {
  const t = useTranslations('cases.paymentTab')
  const locale = useLocale()
  if (!beneficiary) return null
  const mobile = beneficiary.mobile ? maskMobile(beneficiary.mobile) : beneficiary.mobileMasked
  const rows = [
    { key: 'name', label: t('beneficiary.name'), value: pick(beneficiary.name, locale) },
    mobile && { key: 'mobile', label: t('beneficiary.mobile'), value: <Ltr>{mobile}</Ltr> },
    c.revealedTo && providerShort && { key: 'shownTo', label: t('beneficiary.shownTo', { gender }), value: t('beneficiary.shownToValue', { provider: providerShort }) },
    // Not drawn on 2004:4: brief §6d puts the attendance code on the execution; shown here as a row.
    c.attendanceCode && { key: 'code', label: t('beneficiary.code'), value: <Ltr>{c.attendanceCode}</Ltr> },
  ].filter(Boolean)
  return (
    <TabCard title={t('beneficiary.title', { gender })} data-slot="payment-beneficiary" data-tour="payment-beneficiary">
      <InfoRows rows={rows} />
    </TabCard>
  )
}

/** docs: [{ key, name, date, onView }]. */
export function DocumentsCard({ docs }) {
  const t = useTranslations('cases.paymentTab')
  const locale = useLocale()
  if (!docs.length) return null
  return (
    <TabCard title={t('documents.title')} data-slot="payment-documents" data-tour="payment-documents">
      <ul className="flex flex-col divide-y divide-border">
        {docs.map((d, i) => (
          <li key={d.key} className="flex items-center gap-3 py-3">
            <Icon name="document-text" size={20} aria-hidden="true" className="shrink-0 text-primary" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate type-label-sm text-foreground">{d.name}</span>
              {d.date && <span className="type-caption text-muted-foreground">{t('documents.meta', { date: hijri(d.date, locale) })}</span>}
            </div>
            <Button type="button" variant="outline" size="sm" className="max-lg:min-h-11" aria-label={t('documents.viewAria', { name: d.name })} onClick={d.onView} data-tour={i === 0 ? 'doc-view' : undefined}>
              {t('documents.view')}
            </Button>
          </li>
        ))}
      </ul>
    </TabCard>
  )
}

export function NoticeAlert({ children }) {
  if (!children) return null
  return (
    <Alert variant="info">
      <AlertTitle>{children}</AlertTitle>
    </Alert>
  )
}
