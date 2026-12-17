'use client'

// Payment & execution tab (Wave 5, B 2004:4; docs/WAVE5_PAYMENTS_MAP.md §3). STUB — builder A fills it.
import { useTranslations } from 'next-intl'
import { PagePlaceholder } from '@/components/portal/pages/states'

export function PaymentTab() {
  const t = useTranslations('cases')
  return <PagePlaceholder icon="wallet-money" title={t('detail.tabs.payment')} />
}
