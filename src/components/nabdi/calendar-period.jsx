'use client'

import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

/**
 * Calendar Period (Figma 147:2136): one year or month cell in the Calendar's Years / Months views.
 * Main line (Body sm · Label sm when Current / Selected) + alt line in the other calendar (Caption · Label xs).
 * States: Default · Hover (accent) · Current (accent + 1 px inset primary ring, primary text) ·
 * Selected (primary, primary-foreground) · Disabled (whole cell 50%, muted text, no line-through).
 * 56 px min height, radius md, fills its grid track. aria-disabled (not disabled) so keys can pass over it.
 */
export const CalendarPeriod = forwardRef(function CalendarPeriod(
  { main, alt, current = false, selected = false, disabled = false, className, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      data-slot="calendar-period"
      aria-disabled={disabled || undefined}
      aria-current={current ? 'date' : undefined}
      aria-pressed={selected || undefined}
      className={cn(
        'flex min-h-14 w-full flex-col items-center justify-center gap-0.5 rounded-md px-1 text-center outline-none transition-colors tabular-nums',
        'focus-visible:ring-[3px] focus-visible:ring-ring/50',
        'text-foreground hover:bg-accent hover:text-accent-foreground',
        current && !selected && 'bg-accent text-primary inset-ring inset-ring-primary hover:text-primary',
        selected && 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground',
        disabled && 'cursor-not-allowed text-muted-foreground opacity-50 hover:bg-transparent hover:text-muted-foreground',
        className,
      )}
      {...props}
    >
      <span data-period-main="" className={cn('text-sm/5 rtl:text-sm/6', (current || selected) && !disabled ? 'font-medium' : 'font-normal')}>{main}</span>
      {alt ? (
        <span
          className={cn(
            'text-xs/4 rtl:text-xs/5',
            selected ? 'text-primary-foreground' : 'text-muted-foreground',
            (current || selected) && !disabled && 'font-medium',
          )}
        >
          {alt}
        </span>
      ) : null}
    </button>
  )
})
