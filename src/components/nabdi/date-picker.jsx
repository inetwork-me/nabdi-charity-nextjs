'use client'

import { useState } from 'react'
import { useLocale } from 'next-intl'
import { cn } from '@/lib/utils'
import { formatGregorian, formatHijri } from '@/lib/dates'
import { useIsDesktop } from '@/hooks/use-media-query'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { Calendar, todayISO } from '@/components/nabdi/calendar'
import { CalendarSwitch, useCalendarPreference } from '@/components/nabdi/calendar-switch'

/** «الأحد 4 رجب 1448هـ · 13 Dec 2026» (isolated LTR) — Hijri first, Gregorian with Latin months in Arabic (lead decision). */
function formatReadout(iso, locale) {
  if (locale !== 'ar') return `${formatHijri(iso, locale, { weekday: true })} AH · ${formatGregorian(iso, locale)}`
  return `${formatHijri(iso, locale, { weekday: true })}هـ · \u2066${formatGregorian(iso, 'en', { month: 'short' })}\u2069`
}

const T = {
  ar: { title: 'اختر التاريخ', today: 'اليوم', confirm: 'أكّد التاريخ', cancel: 'تراجع' },
  en: { title: 'Pick a date', today: 'Today', confirm: 'Confirm date', cancel: 'Cancel' },
}

/** Year → month → day navigation (DS 2026-12-22): opens on Years around the value (or today). */
function usePickerNav(start) {
  const [view, setView] = useState('years')
  const [anchor, setAnchor] = useState(start)
  const reset = (iso) => {
    setView('years')
    setAnchor(iso)
  }
  const toToday = (iso) => {
    setView('days')
    setAnchor(iso)
  }
  return { view, setView, anchor, setAnchor, reset, toToday }
}

/** The picker body shared by the Popover and the Bottom Sheet: switch + calendar + readout. */
function PickerBody({ calendar, setCalendar, value, onPick, today, disabled, minDate, maxDate, locale, nav }) {
  return (
    <>
      {/* The switch keeps the view; the Calendar converts its anchor to the other calendar. */}
      <CalendarSwitch value={calendar} onValueChange={setCalendar} />
      <Calendar
        calendar={calendar}
        selected={value}
        onSelect={onPick}
        today={today}
        disabled={disabled}
        minDate={minDate}
        maxDate={maxDate}
        view={nav.view}
        onViewChange={nav.setView}
        month={nav.anchor}
        onMonthChange={nav.setAnchor}
      />
      <p className="text-center type-caption text-muted-foreground" aria-live="polite">
        {formatReadout(value ?? today, locale)}
      </p>
    </>
  )
}

/**
 * Date Picker (Figma 31:1388) — THE shared picker every Date Field opens.
 * ≥ 768: Popover w-[356px] rounded-xl p-3 gap-2 (switch · calendar · readout Caption · Outline sm «اليوم» / "Today").
 *        Picks on click and closes.
 * < 768: Bottom Sheet: title «اختر التاريخ», same body, «أكّد التاريخ» (primary xl, on top) + «تراجع» (outline xl).
 * Hijri by default; the Hijri / Gregorian choice is remembered (localStorage) and shared.
 * Props: value (ISO), onChange(iso), children = the trigger (asChild), open/onOpenChange (optional),
 *        align ('start'), today (ISO, defaults to the real today), disabled(iso), minDate, maxDate.
 */
export function DatePicker({
  value,
  onChange,
  children,
  open: openProp,
  onOpenChange,
  align = 'start',
  today: todayProp,
  disabled,
  minDate,
  maxDate,
  title,
}) {
  const locale = useLocale()
  const t = T[locale] ?? T.en
  const isDesktop = useIsDesktop()
  const [calendar, setCalendar] = useCalendarPreference()
  const [openState, setOpenState] = useState(false)
  const open = openProp ?? openState
  const [draft, setDraft] = useState(value)
  const [today] = useState(() => todayProp ?? todayISO())
  const todayIso = todayProp ?? today
  const nav = usePickerNav(value ?? todayIso)

  const setOpen = (next) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
    if (next) {
      setDraft(value)
      nav.reset(value ?? todayIso)
    }
  }
  // Opened from outside (controlled `open`): start on Years too.
  const [seenOpen, setSeenOpen] = useState(open)
  if (open !== seenOpen) {
    setSeenOpen(open)
    if (open && openProp !== undefined) {
      setDraft(value)
      nav.reset(value ?? todayIso)
    }
  }
  const pick = (iso) => {
    onChange?.(iso)
    setOpen(false)
  }

  const body = { calendar, setCalendar, today: todayIso, disabled, minDate, maxDate, locale, nav }

  if (isDesktop) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>{children}</PopoverTrigger>
        <PopoverContent
          align={align}
          className="flex w-[356px] flex-col gap-2 rounded-xl p-3"
          aria-label={title ?? t.title}
          onOpenAutoFocus={(e) => {
            // Land on the selected year (else this year) so arrows work right away.
            const day = e.currentTarget.querySelector('[data-period][tabindex="0"], [data-iso][tabindex="0"]')
            if (day) {
              e.preventDefault()
              day.focus()
            }
          }}
        >
          <PickerBody {...body} value={value} onPick={pick} />
          <div className="flex justify-end">
            {/* «اليوم» jumps to today's month in Days (Figma 31:1388); the day itself is still a tap. */}
            <Button type="button" variant="outline" size="sm" onClick={() => nav.toToday(todayIso)}>
              {t.today}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title ?? t.title}</DrawerTitle>
          <DrawerDescription className="sr-only">{formatReadout(draft ?? todayIso, locale)}</DrawerDescription>
        </DrawerHeader>
        <div className={cn('flex flex-col gap-2 px-4')}>
          <PickerBody {...body} value={draft} onPick={setDraft} />
        </div>
        <DrawerFooter>
          <Button type="button" size="xl" className="w-full" disabled={!draft} onClick={() => pick(draft)}>
            {t.confirm}
          </Button>
          <DrawerClose asChild>
            <Button type="button" variant="outline" size="xl" className="w-full">
              {t.cancel}
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

/**
 * Static Date Picker for the DS showcase (no overlay): layout 'popover' | 'sheet'.
 */
export function DatePickerPanel({ layout = 'popover', value: initial, today, className }) {
  const locale = useLocale()
  const t = T[locale] ?? T.en
  const [calendar, setCalendar] = useCalendarPreference()
  const [value, setValue] = useState(initial)
  const nav = usePickerNav(initial ?? today ?? todayISO())
  const body = { calendar, setCalendar, today, locale, nav }
  if (layout === 'sheet') {
    return (
      <div className={cn('flex w-full max-w-[390px] flex-col rounded-t-3xl bg-card pb-8 shadow-xl', className)}>
        <div aria-hidden="true" className="mx-auto mt-2 h-1 w-9 rounded-full bg-muted-foreground/35" />
        <div className="px-4 pt-4 pb-2 type-title text-foreground">{t.title}</div>
        <div className="flex flex-col gap-2 px-4">
          <PickerBody {...body} value={value} onPick={setValue} />
        </div>
        <div className="flex flex-col gap-2 px-4 pt-3">
          <Button size="xl" className="w-full">{t.confirm}</Button>
          <Button size="xl" variant="outline" className="w-full">{t.cancel}</Button>
        </div>
      </div>
    )
  }
  return (
    <div className={cn('flex w-[356px] max-w-full flex-col gap-2 rounded-xl border border-border bg-popover p-3 shadow-md', className)}>
      <PickerBody {...body} value={value} onPick={setValue} />
      <div className="flex justify-end">
        <Button type="button" variant="outline" size="sm" onClick={() => nav.toToday(today ?? todayISO())}>
          {t.today}
        </Button>
      </div>
    </div>
  )
}
