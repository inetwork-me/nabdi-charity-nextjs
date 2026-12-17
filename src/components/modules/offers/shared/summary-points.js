'use client'

// Nabdi summary points for <NabdiSummary points> (shared by the case Offers tab, Compare and the Committee page).
// Words the FACTS from summaryFacts (lib/domain/offers.js): never a "best", never a recommendation (brief §6c).
// include = which fact keys to show (the Committee page draws price · date · stay only, B 2016:4359).
import { useLocale, useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { summaryFacts } from '@/lib/domain/offers'
import { formatHijri } from '@/lib/dates'
import { formatMoney } from '@/lib/money'
import { pick } from '@/lib/format'

const ICON = { price: 'wallet-money', date: 'calendar', lens: 'eye', followUps: 'calendar-tick', stay: 'hospital', budget: 'tick-circle' }

export function useSummaryPoints(caseId, { include } = {}) {
  const t = useTranslations('offers.summary')
  const locale = useLocale()
  // Settings › Case policy «اعرض ملخص نبضي المحايد»: off → no summary anywhere (callers hide the card when empty).
  const facts = useStore((s) => (s.data.charity?.policy?.neutralSummary === false ? [] : summaryFacts(s, caseId)), (a, b) => JSON.stringify(a) === JSON.stringify(b))
  const name = (p) => pick(p?.short ?? p?.name, locale)
  const money = (h) => formatMoney(h, locale, { decimals: 'auto' })
  const amount = (h) => formatMoney(h, locale, { decimals: 'auto', currency: false })
  const day = (iso, year = false) => formatHijri(iso, locale, { year })
  const join = (parts) => (parts.length < 2 ? parts.join('') : parts.slice(0, -1).join(t('sep')) + t('sepLast') + parts.at(-1))

  const text = (f) => {
    switch (f.key) {
      case 'price':
        return f.two
          ? t('priceTwo', { low: name(f.low.provider), diff: money(f.diff), lowAmount: amount(f.low.total), highAmount: amount(f.high.total) })
          : t('price', { low: name(f.low.provider), lowTotal: money(f.low.total), high: name(f.high.provider), highTotal: money(f.high.total), diff: money(f.diff) })
      case 'date':
        if (f.days === 0) return t('dateSame', { earlyDate: day(f.early.date) })
        return f.two
          ? t('dateTwo', { early: name(f.early.provider), days: f.days, earlyDate: day(f.early.date), lateDate: day(f.late.date) })
          : t('date', { early: name(f.early.provider), earlyDate: day(f.early.date), late: name(f.late.provider), lateDate: day(f.late.date) })
      case 'lens':
        return t('lens', { list: join(f.items.map((i) => t('lensItem', { provider: name(i.provider), lens: pick(i.lensShort ?? i.lens, locale) }))) })
      case 'followUps':
        return t('followUps', { list: join(f.items.map((i) => t('followUpItem', { provider: name(i.provider), n: i.n }))) })
      case 'stay':
        return t('stay', { list: join(f.items.map((i) => t('stayItem', { provider: name(i.provider), stay: i.stay ?? 'none' }))) })
      case 'budget':
        return f.all ? t('budgetAll', { budget: money(f.budget) }) : t('budgetOver', { list: join(f.over.map(name)), budget: money(f.budget) })
      default:
        return null
    }
  }

  return facts.filter((f) => !include || include.includes(f.key)).map((f) => ({ key: f.key, icon: ICON[f.key], text: text(f) }))
}
