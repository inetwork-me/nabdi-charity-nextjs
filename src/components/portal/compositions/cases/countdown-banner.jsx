'use client'

// Countdown banner (WAVE0_MAP §4.5, B 2009:8608 / EN 2013:18771) and its no-progress variants: the offers tab
// (B 2017:22443) and the committee status banner (§4.9, open B 2016:4359 / closed 2016:4798).
// Card gap 12 (gap 8 without progress). Top row gap 12: icon tile 40 · Title + Body sm muted · status pill at the end.
// DS Progress (h 8, primary-soft track) fills from the logical start; labels row Caption muted, start / end.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'
import { IconTile } from '@/components/portal/icon-tile'
import { CaseCard, StatusPill } from './case-card'

/**
 * Props: { title, text, chip ({ label, tone: 'warning' | 'success' | 'primary', icon }), icon ('lock'), tone ('primary'),
 * progress (0–100; omit for the no-progress variant), startLabel / endLabel (under the bar), progressLabel, className }.
 */
export function StatusBanner({ title, text, chip, icon = 'lock', tone = 'primary', progress, startLabel, endLabel, progressLabel, as: Heading = 'h3', className, ...props }) {
  const t = useTranslations('portal.cases.countdown')
  const withProgress = progress != null
  return (
    <CaseCard data-slot="status-banner" className={cn(withProgress ? 'gap-3' : 'gap-2', className)} {...props}>
      <div className="flex flex-wrap items-center gap-3">
        <IconTile icon={icon} tone={tone} />
        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
          <Heading className="type-title text-foreground">{title}</Heading>
          {text && <p className="type-body-sm text-muted-foreground">{text}</p>}
        </div>
        {chip && (
          <StatusPill tone={chip.tone ?? 'warning'} icon={chip.icon === undefined ? 'timer-1' : chip.icon}>
            {chip.label}
          </StatusPill>
        )}
      </div>
      {withProgress && (
        <>
          <Progress value={progress} aria-label={progressLabel ?? t('progressLabel')} />
          {(startLabel || endLabel) && (
            <div className="flex items-center justify-between gap-3 type-caption text-muted-foreground">
              <span>{startLabel}</span>
              <span className="text-end">{endLabel}</span>
            </div>
          )}
        </>
      )}
    </CaseCard>
  )
}

/**
 * Sealed-offers countdown: lock tile, «العروض مغلقة لين …», time-left pill (warning, `timer-1`), DS Progress +
 * «انتشرت …» / «تنفتح …». Pass progress={null} for the offers-tab variant (no bar, gap 8).
 * Props: { title, text, timeLeft, progress, publishedLabel, opensLabel, className }.
 */
export function CountdownBanner({ title, text, timeLeft, progress = null, publishedLabel, opensLabel, className, ...props }) {
  return (
    <StatusBanner
      icon="lock"
      title={title}
      text={text}
      chip={timeLeft ? { label: timeLeft, tone: 'warning', icon: 'timer-1' } : undefined}
      progress={progress}
      startLabel={publishedLabel}
      endLabel={opensLabel}
      className={className}
      {...props}
    />
  )
}

/**
 * Committee status banner (countdown anatomy, no progress).
 * open:   tile `profile-2-user`, «اللجنة تصوّت لين {until}», «القرار بالأغلبية: …», warning pill «صوّت 3 من 4».
 * closed: success tile `tick-circle`, «اعتمدت اللجنة عرض {provider}», «3 من 4 أصوات. …», success pill «اكتمل التصويت».
 * Props: { state ('open' | 'closed'), until, voted, total, majority, youVoted (open: your vote is in), provider,
 * votes (closed: votes for the approved offer), title / text / chipLabel overrides, as, className }.
 * noMajority (Wave 4, not drawn): warning tile `info-circle` + warning pill (no timer); title / text / chipLabel come
 * from the caller (offers.committee.noMajority.*) — the admin decides.
 * The page action («صوّت» / «اختر عرض وتين») sits on the page actions row, as drawn.
 */
export function CommitteeStatusBanner({ state = 'open', until, voted, total, majority, youVoted = false, provider, votes, title, text, chipLabel, as, className, ...props }) {
  const t = useTranslations('portal.cases.committee')
  const s = (v) => String(v ?? '')
  if (state === 'noMajority') {
    return (
      <StatusBanner
        as={as}
        icon="info-circle"
        tone="warning"
        title={title}
        text={text}
        chip={chipLabel ? { label: chipLabel, tone: 'warning', icon: 'info-circle' } : undefined}
        className={className}
        {...props}
      />
    )
  }
  if (state === 'closed') {
    return (
      <StatusBanner
        as={as}
        icon="tick-circle"
        tone="success"
        title={title ?? t('closedTitle', { provider: s(provider) })}
        text={text ?? t('closedText', { votes: s(votes), total: s(total) })}
        chip={{ label: chipLabel ?? t('closedChip'), tone: 'success', icon: 'tick-circle' }}
        className={className}
        {...props}
      />
    )
  }
  return (
    <StatusBanner
      as={as}
      icon="profile-2-user"
      title={title ?? t('openTitle', { until: s(until) })}
      text={text ?? t(youVoted ? 'openTextVoted' : 'openText', { majority: s(majority), total: s(total), voted: s(voted) })}
      chip={{ label: chipLabel ?? t('votedChip', { voted: s(voted), total: s(total) }), tone: 'warning', icon: 'timer-1' }}
      className={className}
      {...props}
    />
  )
}
