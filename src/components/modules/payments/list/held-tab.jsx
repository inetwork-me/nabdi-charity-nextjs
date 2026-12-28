'use client'

// Held amounts tab (map §3.2, C 2012:1185 / EN 2013:4907) — no filter bar. Stats → Main 736 (one HeldAmountCard per
// case with money still held, heldCases in bills.js) + Side 360 («كيف يشتغل الحجز؟» + the Info note). One column
// below 1024 (cards, then the side). «افتح الحالة» → /cases/[id]?tab=payment.
// Next step per step.kind (decided): approveInvoice «تعتمدون الفاتورة النهائية، مرسلة {day}» · appointment «الموعد
// {date} · {time}» (generic word, not Figma's «الزراعة») · releaseDeposit · awaitingDate · dispute.
import { useTranslations } from 'next-intl'
import { HeldAmountCard, HoldHowItWorks } from '@/components/portal/compositions/money'
import { heldCases } from '@/lib/domain/bills'
import { formatAmount } from '@/lib/money'
import { NoRows, useFmt } from './shared'

function useNextStep() {
  const t = useTranslations('payments.held.steps')
  const { day, time } = useFmt()
  const n = (h) => formatAmount(h ?? 0, { decimals: 'auto' })
  return (step) => {
    switch (step.kind) {
      case 'approveInvoice':
        return t('approveInvoice', { day: day(step.on, false) })
      case 'appointment':
        return time(step.at) ? t('appointment', { date: day(step.at), time: time(step.at) }) : day(step.at)
      case 'releaseDeposit':
        return t('releaseDeposit', { amount: n(step.amount), day: day(step.by, false) })
      case 'awaitingDate':
        return t('awaitingDate')
      case 'dispute':
        return t('dispute', { amount: n(step.amount) })
      default:
        return null
    }
  }
}

export function HeldTab({ state, stats }) {
  const t = useTranslations('payments.held')
  const { pick } = useFmt()
  const next = useNextStep()
  const items = heldCases(state)
  return (
    <>
      {stats}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
        <section aria-label={t('label')} data-tour="held-list" className="flex min-w-0 flex-1 flex-col gap-4">
          {items.length === 0 ? (
            <NoRows icon="lock" title={t('emptyTitle')} body={t('emptyBody')} />
          ) : (
            items.map((h) => (
              <HeldAmountCard
                key={h.case.id}
                caseId={h.case.id}
                title={pick(h.case.title)}
                meta={[pick(h.provider?.name), pick(h.beneficiary?.name)].filter(Boolean).join(' · ')}
                status={h.badge}
                full={h.full}
                paid={h.paid}
                nextStep={next(h.step)}
                href={`/cases/${encodeURIComponent(h.case.id)}?tab=payment`}
              />
            ))
          )}
        </section>
        <aside className="flex flex-col gap-4 lg:w-[360px] lg:shrink-0" data-tour="held-how">
          <HoldHowItWorks />
        </aside>
      </div>
    </>
  )
}
