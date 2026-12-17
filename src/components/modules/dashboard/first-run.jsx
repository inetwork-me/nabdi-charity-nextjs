'use client'

// Dashboard first run (A 28:6816 / 768 28:7225 · EN 29:7075 / 29:7717; WAVE8_DASHBOARD_MAP §3.2, §7.3): a just-approved
// charity. Main «ابدؤوا من هنا» (Badge «1 من 4» + DS Progress + 4 rows) + Side «كيف تشتغل نبضي معكم» (3 rows +
// Outline «اقرأ الدليل» → Help, pinned to the bottom). Rows tick from the store (a teammate, a beneficiary, a published
// case), never from a finished tour. Each open row's button goes to its page AND starts the matching guided tour
// (useTourStart; without the tours runner it only navigates). Step 4 stays the drawn Primary; steps 2–3 Outline.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { IconTile } from '@/components/portal/icon-tile'
import { useTourStart } from '@/components/portal/tours/use-tour-start'
import { formatHijri } from '@/lib/dates'
import { DEMO_TODAY } from '@/lib/clock'
import { DashCard, RowAction, RowList } from './parts'

function StepRow({ step }) {
  const t = useTranslations('dashboard.firstRun')
  const locale = useLocale()
  const startTour = useTourStart()
  const k = `steps.${step.key}`
  let meta
  if (step.key === 'approved') {
    const date = step.on ? formatHijri(step.on, locale) : ''
    meta = step.on === DEMO_TODAY ? t(`${k}.metaToday`, { date }) : t(`${k}.meta`, { date })
  } else meta = t(`${k}.meta`)
  return (
    <li data-step={step.key} data-done={step.done || undefined} data-tour={`dash-checklist-${step.key}`} className="flex items-center gap-3 py-4 first:pt-0 last:pb-0">
      <IconTile icon={step.done ? 'tick-circle' : step.icon} tone={step.done ? 'success' : 'primary'} className="self-start" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="type-label text-foreground">{t(`${k}.title`)}</span>
        <span className="type-caption text-muted-foreground">{meta}</span>
      </div>
      <div className="shrink-0">
        {step.done ? (
          <Badge variant="success">{t('done')}</Badge>
        ) : (
          <RowAction
            label={t(`${k}.action`)}
            href={step.href}
            allowed={step.allowed}
            primary={step.primary}
            onClick={startTour && step.tour ? () => startTour(step.tour) : undefined}
          />
        )}
      </div>
    </li>
  )
}

export function ChecklistCard({ list }) {
  const t = useTranslations('dashboard.firstRun')
  return (
    <DashCard
      title={t('title')}
      data-testid="firstrun-checklist"
      data-tour="firstrun-checklist"
      end={
        <Badge variant="primary">
          <bdi>{t('progress', { done: list.done, total: list.total })}</bdi>
        </Badge>
      }
    >
      <Progress value={list.percent} aria-label={t('progressLabel', { done: list.done, total: list.total })} />
      <RowList>
        {list.steps.map((s) => (
          <StepRow key={s.key} step={s} />
        ))}
      </RowList>
    </DashCard>
  )
}

const HOW = [
  { key: 'publish', icon: 'task' },
  { key: 'offers', icon: 'receipt-2' },
  { key: 'pay', icon: 'wallet-money' },
]

export function HowCard() {
  const t = useTranslations('dashboard.how')
  return (
    <DashCard title={t('title')} data-testid="dash-how">
      <RowList>
        {HOW.map((r) => (
          <li key={r.key} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
            <IconTile icon={r.icon} tone="primary" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="type-label text-foreground">{t(`rows.${r.key}.title`)}</span>
              <span className="type-body-sm text-muted-foreground">{t(`rows.${r.key}.body`)}</span>
            </div>
          </li>
        ))}
      </RowList>
      <div className="mt-auto flex">
        <RowAction label={t('guide')} icon="book" href="/help" size="default" />
      </div>
    </DashCard>
  )
}

export function FirstRunBody({ list }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
      <ChecklistCard list={list} />
      <HowCard />
    </div>
  )
}
