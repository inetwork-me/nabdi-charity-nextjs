// Case strip (WAVE4_OFFERS_MAP §3.2 / §3.5; B 2015:2106, 2016:4359): a slim CaseCard, padding 16 × 20, gap 8 —
// title (Label) + meta (Caption muted) at the start, 1–2 soft badges at the end (the outermost = the last given).
// Arabic meta that starts with an id carries an RLM (callers pass it as drawn: «‏CH-0321 · …»).
import * as React from 'react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { CaseCard } from './case-card'

/** Props: { title, meta, badges: [{ label, variant ('offer'|'warning'|'primary'|'success'|…) }], as, className }. */
export function CaseStrip({ title, meta, badges = [], as: Heading = 'h2', className }) {
  return (
    <CaseCard data-slot="case-strip" className={cn('flex-row flex-wrap items-center gap-2 px-5 py-4 md:px-5 md:py-4', className)}>
      <div className="flex min-w-0 flex-1 flex-col">
        <Heading className="type-label text-foreground">{title}</Heading>
        {meta && <p className="type-caption text-muted-foreground">{meta}</p>}
      </div>
      {badges.length > 0 && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {badges.map((b) => (
            <Badge key={b.label} variant={b.variant} tone="soft">
              {b.label}
            </Badge>
          ))}
        </div>
      )}
    </CaseCard>
  )
}
