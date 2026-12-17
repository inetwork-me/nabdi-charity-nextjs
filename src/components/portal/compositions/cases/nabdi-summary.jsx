'use client'

// Neutral Nabdi summary (WAVE0_MAP §4.8, B 2015:2457; committee 2016:5137). Card gap 12.
// Head: `note-text` tile · «ملخص نبضي» (Title) · Secondary soft badge «بدون توصية» at the end.
// Points gap 10: icon 16 + Body sm (facts only: lowest/highest price, earliest/latest date, lens, follow-ups, budget).
// Foot Caption muted «نبضي ما ترشّح عرض. …». It NEVER recommends: no "best"/"recommended" wording, no highlight on
// any offer, neutral (muted) icons only. Points are passed in by the caller as plain facts.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { IconTile } from '@/components/portal/icon-tile'
import { CaseCard } from './case-card'

/** Props: { points: [{ icon ('wallet-money' | 'calendar' | 'eye' | 'calendar-tick' | 'tick-circle' | 'hospital'), text }], className }. */
export function NabdiSummary({ points = [], as: Heading = 'h3', className, ...props }) {
  const t = useTranslations('portal.cases.summary')
  return (
    <CaseCard data-slot="nabdi-summary" className={className} {...props}>
      <div className="flex items-center gap-3">
        <IconTile icon="note-text" />
        <Heading className="min-w-0 flex-1 type-title text-foreground">{t('title')}</Heading>
        <Badge variant="secondary" tone="soft">
          {t('noRecommendation')}
        </Badge>
      </div>
      <ul className="flex flex-col gap-2.5">
        {points.map((p, i) => (
          <li key={p.key ?? i} className="flex items-start gap-2.5">
            <Icon name={p.icon} size={16} aria-hidden="true" className="mt-1 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 type-body-sm text-foreground">{p.text}</span>
          </li>
        ))}
      </ul>
      <p className="type-caption text-muted-foreground">{t('foot')}</p>
    </CaseCard>
  )
}
