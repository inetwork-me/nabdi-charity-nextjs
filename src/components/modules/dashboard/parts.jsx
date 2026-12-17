'use client'

// Dashboard building blocks (WAVE8_DASHBOARD_MAP §2 "Card anatomy"), DS parts only (Card, Badge, Button, Tooltip,
// Separator) + the portal IconTile.
//   DashCard   card padding 24, head = Title 18 SemiBold (h2) + optional description (Body sm muted) + end slot.
//   RowAction  Outline / Primary sm at the row end; a role-blocked action stays visible, disabled, with the role
//              tooltip «ما عندك صلاحية لهالإجراء.» on a focusable wrapper (disabled buttons get no events).
//   DateTile   52 × 56 primary-soft tile, day (18 SemiBold primary) over the Hijri month (12 primary). No DS part
//              for it: composed from tokens only, listed for the design chat.
//   RowTitle   the row's link, stretched over the whole row (one tab stop per row; the row's action sits above it).
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Link } from '@/i18n/navigation'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { SimpleTooltip } from '@/components/ui/tooltip'
import { IdText } from '@/components/modules/notifications/note-row'

export { IdText }

export function DashCard({ title, description, end, children, className, labelId, ...props }) {
  const auto = React.useId()
  const id = labelId ?? auto
  return (
    <Card role="region" aria-labelledby={id} className={cn('h-full min-w-0 gap-4', className)} {...props}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <CardTitle as="h2" id={id}>
            {title}
          </CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {end && <div className="flex shrink-0 items-center gap-2">{end}</div>}
      </div>
      {children}
    </Card>
  )
}

/** Rows separated by the DS divider colour (Separator look), no line after the last. */
export function RowList({ children, className, ...props }) {
  return (
    <ul className={cn('flex flex-col divide-y divide-border', className)} {...props}>
      {children}
    </ul>
  )
}

export function RowTitle({ href, children, className }) {
  const cls = cn('type-label text-foreground', className)
  if (!href) return <span className={cls}>{children}</span>
  return (
    <Link
      href={href}
      className={cn(
        cls,
        "no-underline outline-none after:absolute after:inset-0 after:rounded-lg after:content-[''] hover:underline focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50",
      )}
    >
      {children}
    </Link>
  )
}

/** A row action: { label, href?, onClick?, allowed, primary?, icon?, tour? }. */
export function RowAction({ label, href, onClick, allowed = true, primary = false, icon, tour, size = 'sm', className }) {
  const tc = useTranslations('common')
  const variant = primary ? 'default' : 'outline'
  const content = (
    <>
      {icon && <Icon name={icon} size={16} />}
      {label}
    </>
  )
  if (!allowed) {
    const reason = tc('errors.forbidden')
    return (
      <SimpleTooltip label={reason}>
        <span
          tabIndex={0}
          role="button"
          aria-disabled="true"
          aria-label={`${label}. ${reason}`}
          data-disabled-reason={reason}
          data-tour={tour}
          className={cn('relative z-10 inline-flex rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}
        >
          <Button variant={variant} size={size} disabled tabIndex={-1} aria-hidden="true">
            {content}
          </Button>
        </span>
      </SimpleTooltip>
    )
  }
  if (href) {
    return (
      <Button variant={variant} size={size} asChild className={cn('relative z-10', className)}>
        <Link href={href} onClick={onClick} data-tour={tour}>
          {content}
        </Link>
      </Button>
    )
  }
  return (
    <Button variant={variant} size={size} onClick={onClick} data-tour={tour} className={cn('relative z-10', className)}>
      {content}
    </Button>
  )
}

export function DateTile({ day, month }) {
  return (
    <span data-slot="date-tile" className="flex h-14 w-13 shrink-0 flex-col items-center justify-center rounded-lg bg-primary-soft text-primary">
      <span className="type-title tabular-nums">{day}</span>
      <span className="type-caption">{month}</span>
    </span>
  )
}

/** One-line muted text for a card with nothing to list (not drawn; map §4). */
export function CardEmpty({ children }) {
  return <p className="type-body-sm text-muted-foreground">{children}</p>
}
