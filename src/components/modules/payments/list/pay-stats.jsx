'use client'

// Stats row (map §3.1, same on all 4 tabs): Still held `lock` · Paid to providers `money` · Needs your action `task` ·
// Spent in 1448 `wallet-money`. 4 per row at 1440, 2 × 2 at 768 (Still held + Paid, then Action + Spent). All values
// from payStats (bills.js); the action caption is built from the kinds waiting («فاتورة · عربون · تحويل إضافات»).
import { useLocale, useTranslations } from 'next-intl'
import { StatCard } from '@/components/nabdi/stat-card'
import { PAYMENT_WINDOW_DAYS } from '@/lib/domain/bills'
import { formatAmount, formatMoney } from '@/lib/money'

export function PayStats({ stats }) {
  const t = useTranslations('payments.stats')
  const locale = useLocale()
  const money = (h) => formatMoney(h, locale, { decimals: 'auto' })
  const kinds = stats.action.kinds.map((k) => t(`actionKinds.${k}`)).join(' · ')
  const actionCaption = stats.action.count ? (locale === 'en' ? kinds.charAt(0).toUpperCase() + kinds.slice(1) : kinds) : t('actionNone')
  return (
    <section aria-label={t('label')} data-tour="pay-stats" className="grid grid-cols-2 gap-4 max-sm:grid-cols-1 lg:grid-cols-4 lg:gap-6">
      <StatCard
        label={t('held')}
        icon="lock"
        value={money(stats.held.held)}
        caption={t('heldCaption', { count: stats.held.cases, funded: formatAmount(stats.held.funded, { decimals: 'auto' }) })}
      />
      <StatCard label={t('paid')} icon="money" value={money(stats.paid.amount)} caption={t('paidCaption', { count: stats.paid.count, days: PAYMENT_WINDOW_DAYS })} />
      <StatCard label={t('action')} icon="task" value={stats.action.count} caption={actionCaption} />
      <StatCard label={t('spent', { year: stats.spent.year })} icon="wallet-money" value={money(stats.spent.amount)} caption={t('spentCaption', { count: stats.spent.cases })} />
    </section>
  )
}
