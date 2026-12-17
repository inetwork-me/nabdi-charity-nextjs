'use client'

// Pending-offers group card (WAVE4_OFFERS_MAP §3.1, §9 #1; B 2014:57 kit `O.gcard`). One CaseCard per case:
//   head: title (Title 18) + meta (Caption muted) at the start · badge at the end
//   FactsRow: 3 equal columns, label Caption muted + value Label sm
//   optional MiniOfferRow list: provider Body sm (fills) · middle Caption muted · price Label sm at the end, Separators
//   actions: sm buttons at the start side, gap 8 (the caller orders them; see primaryRightmost)
// The whole card is clickable: the title is a stretched link (`href`), so actions sit above it (relative z-10).
import * as React from 'react'
import { cn } from '@/lib/utils'
import { Link } from '@/i18n/navigation'
import { CaseCard } from './case-card'

/** facts = [{ key, label, value }] — 3 equal columns from sm, stacked below. */
export function FactsRow({ facts, className }) {
  return (
    <dl className={cn('grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4', className)}>
      {facts.map((f) => (
        <div key={f.key} className="flex min-w-0 flex-col gap-0.5">
          <dt className="type-caption text-muted-foreground">{f.label}</dt>
          <dd className="type-label-sm text-foreground">{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** One opened offer: provider · middle (date or votes) · price. Not interactive. */
export function MiniOfferRow({ name, middle, price }) {
  return (
    <li className="flex items-center gap-3 py-2">
      <span className="min-w-0 flex-1 truncate type-body-sm text-foreground">{name}</span>
      {middle != null && <span className="shrink-0 type-caption text-muted-foreground">{middle}</span>}
      <span className="shrink-0 text-end type-label-sm text-foreground tabular-nums">{price}</span>
    </li>
  )
}

/**
 * Props: { title, meta (node), badge (node), href (card link), facts, rows ([{ key, name, middle, price }]),
 * rowsLabel (aria-label of the mini list), actions (node), className }.
 */
export function OfferGroupCard({ title, meta, badge, href, facts = [], rows = [], rowsLabel, actions, className, ...props }) {
  return (
    <CaseCard data-slot="offer-group-card" className={cn('relative gap-4 hover:bg-muted/50', className)} {...props}>
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {href ? (
            <Link
              href={href}
              className="type-title text-foreground no-underline outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
            >
              {title}
            </Link>
          ) : (
            <span className="type-title text-foreground">{title}</span>
          )}
          {meta}
        </div>
        {badge && <div className="shrink-0 pt-1">{badge}</div>}
      </div>
      {facts.length > 0 && <FactsRow facts={facts} />}
      {rows.length > 0 && (
        <ul aria-label={rowsLabel} className="flex flex-col divide-y divide-border">
          {rows.map(({ key, ...r }) => (
            <MiniOfferRow key={key} {...r} />
          ))}
        </ul>
      )}
      {actions && <div className="flex flex-wrap items-center justify-start gap-2">{actions}</div>}
    </CaseCard>
  )
}

/** Wrap each action so it sits above the card's stretched link. */
export function CardAction({ children }) {
  return <span className="relative z-10 inline-flex">{children}</span>
}
