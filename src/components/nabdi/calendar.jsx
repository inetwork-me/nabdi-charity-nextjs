'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarPeriod } from '@/components/nabdi/calendar-period'
import { useLocale } from 'next-intl'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import {
  addDays,
  formatReadout,
  fromHijri,
  gregorianMonthName,
  hijriMonthName,
  monthAltLine,
  monthBounds,
  monthGrid,
  parseISO,
  spanAllowed,
  toHijri,
  toISO,
  yearAltLine,
  yearBlockStart,
  yearBounds,
  yearOf,
  isolateSpan,
} from '@/lib/dates'

const T = {
  ar: {
    prev: 'الشهر اللي قبل',
    next: 'الشهر الجاي',
    prevYear: 'السنة اللي قبل',
    nextYear: 'السنة الجاية',
    prevYears: 'السنوات اللي قبل',
    nextYears: 'السنوات الجاية',
    chooseYear: 'اختاروا السنة',
    chooseMonth: 'اختاروا الشهر',
    chooseDay: 'اختاروا اليوم',
    weekdays: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
    ah: 'هـ',
    sep: '، ',
  },
  en: {
    prev: 'Previous month',
    next: 'Next month',
    prevYear: 'Previous year',
    nextYear: 'Next year',
    prevYears: 'Previous years',
    nextYears: 'Next years',
    chooseYear: 'Choose year',
    chooseMonth: 'Choose month',
    chooseDay: 'Pick the day',
    weekdays: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
    ah: ' AH',
    sep: ', ',
  },
}

/** Today as ISO in the user's local time zone. */
export function todayISO() {
  const d = new Date()
  return toISO(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12)))
}

/** { year, month } of an ISO date in the given calendar. */
function monthOf(calendar, iso) {
  if (calendar === 'hijri') {
    const h = toHijri(iso)
    return { year: h.year, month: h.month }
  }
  const d = parseISO(iso)
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 }
}
function firstOf(calendar, year, month) {
  if (month < 1) return firstOf(calendar, year - 1, 12)
  if (month > 12) return firstOf(calendar, year + 1, 1)
  return calendar === 'hijri' ? fromHijri(year, month, 1) : toISO(new Date(Date.UTC(year, month - 1, 1, 12)))
}

/** "Jumada II 1448 AH" / «جمادى الآخرة 1448هـ» · "December 2026" / «ديسمبر 2026». */
function monthTitle(calendar, { year, month }, locale) {
  const t = T[locale] ?? T.en
  // Gregorian inside Arabic keeps Latin months (lead decision): «Dec 2026», isolated LTR.
  if (calendar !== 'hijri') return locale === 'ar' ? `\u2066${gregorianMonthName(month, 'en', 'short')} ${year}\u2069` : `${gregorianMonthName(month, locale)} ${year}`
  return `${hijriMonthName(month, locale)} ${year}${t.ah}`
}

/** The other calendar's month range for the visible month: "Nov – Dec 2026" / «جمادى الآخرة – رجب 1448هـ». */
function otherRange(calendar, weeks, locale) {
  const t = T[locale] ?? T.en
  const inMonth = weeks.flat().filter((c) => !c.outside)
  const a = inMonth[0].iso
  const b = inMonth[inMonth.length - 1].iso
  if (calendar === 'hijri') {
    const da = parseISO(a)
    const db = parseISO(b)
    // Latin months in both languages (lead decision: «Nov – Dec 2026» inside Arabic too).
    const ma = gregorianMonthName(da.getUTCMonth() + 1, 'en', 'short')
    const mb = gregorianMonthName(db.getUTCMonth() + 1, 'en', 'short')
    const ya = da.getUTCFullYear()
    const yb = db.getUTCFullYear()
    const iso = (x) => (locale === 'ar' ? `\u2066${x}\u2069` : x)
    if (ma === mb && ya === yb) return iso(`${ma} ${ya}`)
    return iso(ya === yb ? `${ma} – ${mb} ${yb}` : `${ma} ${ya} – ${mb} ${yb}`)
  }
  const ha = toHijri(a)
  const hb = toHijri(b)
  const ma = hijriMonthName(ha.month, locale)
  const mb = hijriMonthName(hb.month, locale)
  if (ha.month === hb.month) return `${ma} ${hb.year}${t.ah}`
  return ha.year === hb.year ? `${ma} – ${mb} ${hb.year}${t.ah}` : `${ma} ${ha.year} – ${mb} ${hb.year}${t.ah}`
}

/**
 * Calendar (Figma 30:1290) + Calendar Day (30:151). Own grid built from lib/dates monthGrid (not react-day-picker).
 * - calendar: 'hijri' (default) | 'gregorian'. Week starts Sunday. 44 px day cells: main day + the other calendar's day underneath.
 * - mode 'single': selected = ISO, onSelect(iso). mode 'range': selected = { from, to }, onSelect({ from, to }).
 * - disabled(iso) → true greys the day (40% + line-through), not selectable. minDate / maxDate (ISO) too.
 * - States: default · hover · today (bg-accent + primary ring) · selected (bg-primary) · range ends / in range · outside · disabled.
 * - Keyboard: arrows move focus (Left/Right mirrored in RTL), Home/End week, PageUp/PageDown month, Enter/Space selects.
 * - month: optional controlled anchor (any ISO inside the month) with onMonthChange(iso).
 * - view: 'years' | 'months' | 'days' (DS View, 2026-12-22), controlled with onViewChange or defaultView ('days').
 *   Years: 12 Calendar Period cells (3×4), block starts 2 years before the anchor's year, arrows ±12 years, plain title.
 *   Months: the anchor year's 12 months, arrows ±1 year, header = Outline sm button (year ⌄) → Years.
 *   Days: the month grid, arrows ±1 month, header = Outline sm button (month year ⌄) → Months.
 *   Picking a year → its Months; a month → its Days. Min / max disable whole years / months and stop the arrows.
 *   The body keeps one height in all views (6-week month), so a popover never jumps.
 */
export function Calendar({
  calendar = 'hijri',
  mode = 'single',
  selected,
  onSelect,
  today: todayProp,
  disabled,
  minDate,
  maxDate,
  month: monthProp,
  defaultMonth,
  onMonthChange,
  view: viewProp,
  defaultView = 'days',
  onViewChange,
  className,
  ...props
}) {
  const locale = useLocale()
  const t = T[locale] ?? T.en
  const rtl = locale === 'ar'
  const [today] = useState(() => todayProp ?? todayISO())
  const todayIso = todayProp ?? today

  const selFrom = mode === 'range' ? selected?.from : selected
  const selTo = mode === 'range' ? selected?.to : undefined

  const [anchorState, setAnchorState] = useState(() => defaultMonth ?? selFrom ?? todayIso)
  const anchor = monthProp ?? anchorState
  const setAnchor = (iso) => {
    if (monthProp === undefined) setAnchorState(iso)
    onMonthChange?.(iso)
  }

  const [viewState, setViewState] = useState(defaultView)
  const view = viewProp ?? viewState
  // Focus follows a view change made inside the Calendar (pick a year / month, header button up), so keys keep working.
  const focusNext = useRef(false)
  const bodyRef = useRef(null)
  const setView = (v) => {
    focusNext.current = true
    if (viewProp === undefined) setViewState(v)
    onViewChange?.(v)
  }

  const ym = monthOf(calendar, anchor)
  const anchorYear = yearOf(calendar, anchor)
  // The Years block: starts 2 years before the anchor year when Years opens or the calendar switches; arrows move it ±12.
  const [block, setBlock] = useState(null) // set only by the Years arrows
  const blockStart =
    block && block.calendar === calendar && anchorYear >= block.start && anchorYear < block.start + 12 ? block.start : yearBlockStart(anchorYear)
  const grid = useMemo(() => monthGrid(calendar, ym.year, ym.month), [calendar, ym.year, ym.month])

  const [focusIso, setFocusIso] = useState(null)
  const wantFocus = useRef(false)
  const gridRef = useRef(null)

  const isDisabled = (iso) => (minDate && iso < minDate) || (maxDate && iso > maxDate) || (disabled ? !!disabled(iso) : false)

  // Which day takes the tab stop: focused → selected (if visible) → today (if visible) → first day of month.
  const visible = grid.weeks.flat()
  const inMonth = (iso) => visible.some((c) => c.iso === iso && !c.outside)
  const tabIso =
    (focusIso && inMonth(focusIso) && focusIso) ||
    (selFrom && inMonth(selFrom) && selFrom) ||
    (inMonth(todayIso) && todayIso) ||
    visible.find((c) => !c.outside).iso

  useEffect(() => {
    if (!focusNext.current) return
    focusNext.current = false
    bodyRef.current?.querySelector('[data-period][tabindex="0"], [data-iso][tabindex="0"]')?.focus()
  }, [view, calendar])

  useEffect(() => {
    if (!wantFocus.current) return
    wantFocus.current = false
    gridRef.current?.querySelector(`[data-iso="${tabIso}"]`)?.focus()
  }, [tabIso])

  const moveFocus = (iso) => {
    wantFocus.current = true
    setFocusIso(iso)
    const m = monthOf(calendar, iso)
    if (m.year !== ym.year || m.month !== ym.month) setAnchor(iso)
  }

  const shiftMonth = (delta) => setAnchor(firstOf(calendar, ym.year, ym.month + delta))
  const allowed = (span) => spanAllowed(span, minDate, maxDate)
  const yearStart = (y) => yearBounds(calendar, y).first
  const shift = (delta) => {
    if (view === 'days') return shiftMonth(delta)
    if (view === 'months') return setAnchor(yearStart(ym.year + delta))
    const start = blockStart + delta * 12
    setBlock({ calendar, start })
    setAnchor(yearStart(start + 2))
  }
  // Arrows stop at min / max: the whole period next door is out of bounds.
  const canShift = (delta) => {
    if (view === 'days') return allowed(monthBounds(calendar, ...(() => { const m = monthOf(calendar, firstOf(calendar, ym.year, ym.month + delta)); return [m.year, m.month] })()))
    if (view === 'months') return allowed(yearBounds(calendar, ym.year + delta))
    const a = blockStart + delta * 12
    return allowed({ first: yearBounds(calendar, a).first, last: yearBounds(calendar, a + 11).last })
  }

  const select = (iso) => {
    if (isDisabled(iso)) return
    setFocusIso(iso)
    if (mode === 'range') {
      if (!selFrom || selTo) onSelect?.({ from: iso, to: undefined })
      else if (iso < selFrom) onSelect?.({ from: iso, to: selFrom })
      else onSelect?.({ from: selFrom, to: iso })
    } else onSelect?.(iso)
    const m = monthOf(calendar, iso)
    if (m.year !== ym.year || m.month !== ym.month) setAnchor(iso)
  }

  const onKeyDown = (e, iso) => {
    const dow = parseISO(iso).getUTCDay()
    let next = null
    switch (e.key) {
      case 'ArrowLeft':
        next = addDays(iso, rtl ? 1 : -1)
        break
      case 'ArrowRight':
        next = addDays(iso, rtl ? -1 : 1)
        break
      case 'ArrowUp':
        next = addDays(iso, -7)
        break
      case 'ArrowDown':
        next = addDays(iso, 7)
        break
      case 'Home':
        next = addDays(iso, -dow)
        break
      case 'End':
        next = addDays(iso, 6 - dow)
        break
      case 'PageUp':
      case 'PageDown': {
        const d = e.key === 'PageUp' ? -1 : 1
        const cur = calendar === 'hijri' ? toHijri(iso) : { day: parseISO(iso).getUTCDate() }
        const first = firstOf(calendar, ym.year, ym.month + d)
        const target = monthOf(calendar, first)
        const g = monthGrid(calendar, target.year, target.month).weeks.flat().filter((c) => !c.outside)
        next = g[Math.min(cur.day, g.length) - 1].iso
        break
      }
      case 'Enter':
      case ' ':
        e.preventDefault()
        select(iso)
        return
      default:
        return
    }
    e.preventDefault()
    moveFocus(next)
  }

  const title = monthTitle(calendar, ym, locale)
  const sub = otherRange(calendar, grid.weeks, locale)
  const ahOf = (y) => (calendar === 'hijri' ? `${y}${t.ah}` : `${y}`)

  let header
  if (view === 'years') {
    const span = calendar === 'hijri' ? ahOf(`${blockStart} – ${blockStart + 11}`) : isolateSpan(`${blockStart} – ${blockStart + 11}`, locale)
    const a = yearBounds(calendar, blockStart).first
    const b = yearBounds(calendar, blockStart + 11).last
    const alt =
      calendar === 'hijri'
        ? isolateSpan(`${parseISO(a).getUTCFullYear()} – ${parseISO(b).getUTCFullYear()}`, locale)
        : `${toHijri(a).year} – ${toHijri(b).year}${t.ah}`
    header = { title: <span className="type-label text-foreground">{span}</span>, alt, label: span }
  } else {
    const label = view === 'months' ? ahOf(ym.year) : title
    header = {
      title: (
        <Button type="button" variant="outline" size="sm" aria-label={`${label}${t.sep}${view === 'months' ? t.chooseYear : t.chooseMonth}`} onClick={() => setView(view === 'months' ? 'years' : 'months')} data-calendar-up="">
          <span className="tabular-nums">{label}</span>
          <Icon name="arrow-down-2" size={16} aria-hidden="true" />
        </Button>
      ),
      alt: view === 'months' ? yearAltLine(calendar, ym.year, locale) : sub,
      label,
    }
  }
  const prevLabel = view === 'years' ? t.prevYears : view === 'months' ? t.prevYear : t.prev
  const nextLabel = view === 'years' ? t.nextYears : view === 'months' ? t.nextYear : t.next
  const viewName = view === 'years' ? t.chooseYear : view === 'months' ? t.chooseMonth : t.chooseDay

  // Years / Months cells.
  const periods =
    view === 'years'
      ? Array.from({ length: 12 }, (_, i) => {
          const y = blockStart + i
          const span = yearBounds(calendar, y)
          return {
            key: `y${y}`,
            main: `${y}`,
            alt: yearAltLine(calendar, y, locale),
            label: `${ahOf(y)}${t.sep}${yearAltLine(calendar, y, locale)}`,
            current: y === yearOf(calendar, todayIso),
            selected: !!selFrom && y === yearOf(calendar, selFrom),
            disabled: !allowed(span),
            pick: () => {
              setAnchor(span.first)
              setView('months')
            },
          }
        })
      : view === 'months'
        ? Array.from({ length: 12 }, (_, i) => {
            const m = i + 1
            const span = monthBounds(calendar, ym.year, m)
            const name = calendar === 'hijri' ? hijriMonthName(m, locale) : gregorianMonthName(m, locale, locale === 'ar' ? 'long' : 'short')
            const alt = monthAltLine(calendar, ym.year, m, locale)
            const tm = monthOf(calendar, todayIso)
            const sm = selFrom ? monthOf(calendar, selFrom) : null
            return {
              key: `m${m}`,
              main: name,
              alt,
              label: `${name} ${ahOf(ym.year)}${t.sep}${alt.replace(/[\u2066\u2069]/g, '')}`,
              current: tm.year === ym.year && tm.month === m,
              selected: !!sm && sm.year === ym.year && sm.month === m,
              disabled: !allowed(span),
              pick: () => {
                setAnchor(span.first)
                setView('days')
              },
            }
          })
        : null

  return (
    <div data-slot="calendar" data-calendar={calendar} className={cn('flex w-full flex-col gap-2', className)} {...props}>
      <div className="flex items-center justify-between gap-1">
        <Button type="button" variant="outline" size="icon-sm" aria-label={prevLabel} disabled={!canShift(-1)} onClick={() => shift(-1)}>
          <Icon name="arrow-left-2" />
        </Button>
        <div className="flex min-w-0 flex-col items-center gap-1 text-center">
          <div className="flex h-8 items-center max-lg:h-11">{header.title}</div>
          <span className="type-caption text-muted-foreground tabular-nums">{header.alt}</span>
        </div>
        <Button type="button" variant="outline" size="icon-sm" aria-label={nextLabel} disabled={!canShift(1)} onClick={() => shift(1)}>
          <Icon name="arrow-right-2" />
        </Button>
      </div>
      {/* The view change, said politely (Figma step captions «اختاروا السنة / الشهر / اليوم»). */}
      <span className="sr-only" aria-live="polite">{`${viewName}${t.sep}${header.label}`}</span>

      {/* One body height in every view (weekday row + 6 weeks), so the popover never jumps. */}
      <div className="h-80" ref={bodyRef}>
      {view !== 'days' ? (
        <PeriodGrid key={`${view}-${calendar}-${view === 'years' ? blockStart : ym.year}`} label={`${viewName}${t.sep}${header.label}`} cells={periods} rtl={rtl} />
      ) : (
      <div role="grid" aria-label={title} ref={gridRef} className="flex flex-col">
        <div role="row" className="grid grid-cols-7">
          {t.weekdays.map((w) => (
            <span key={w} role="columnheader" className="flex h-8 items-center justify-center type-caption text-muted-foreground">
              {w}
            </span>
          ))}
        </div>
        {grid.weeks.map((week) => (
          <div role="row" key={week[0].iso} className="grid grid-cols-7 py-0.5">
            {week.map((c) => {
              const dis = isDisabled(c.iso)
              const isToday = c.iso === todayIso
              const isFrom = !!selFrom && c.iso === selFrom
              const isTo = !!selTo && c.iso === selTo
              const isSel = isFrom || isTo
              const inRange = mode === 'range' && selFrom && selTo && c.iso > selFrom && c.iso < selTo
              const rangeBand = mode === 'range' && selFrom && selTo && selFrom !== selTo && (isFrom || isTo)
              return (
                <div
                  role="gridcell"
                  key={c.iso}
                  aria-selected={isSel || inRange || undefined}
                  className={cn(
                    'relative flex justify-center',
                    inRange && 'bg-primary-soft',
                  )}
                >
                  {rangeBand && (
                    <span
                      aria-hidden="true"
                      className={cn('absolute inset-y-0 bg-primary-soft', isFrom ? 'start-1/2 end-0' : 'start-0 end-1/2')}
                    />
                  )}
                  <button
                    type="button"
                    data-iso={c.iso}
                    tabIndex={c.iso === tabIso ? 0 : -1}
                    // aria-disabled (not disabled) so keyboard focus can still land on and pass blocked days.
                    aria-disabled={dis || undefined}
                    aria-current={isToday ? 'date' : undefined}
                    aria-label={formatReadout(c.iso, locale)}
                    onClick={() => select(c.iso)}
                    onKeyDown={(e) => onKeyDown(e, c.iso)}
                    onFocus={() => setFocusIso(c.iso)}
                    className={cn(
                      'relative flex h-11 w-full max-w-11 flex-col items-center justify-center rounded-md outline-none transition-colors tabular-nums',
                      'focus-visible:ring-[3px] focus-visible:ring-ring/50',
                      // Calendar Day 30:151: hover = accent + accent-foreground number; outside = 55% muted.
                      'text-foreground hover:bg-accent hover:text-accent-foreground',
                      c.outside && 'text-muted-foreground opacity-55',
                      isToday && !isSel && 'bg-accent text-primary inset-ring inset-ring-primary',
                      inRange && 'rounded-none text-primary hover:bg-primary-soft hover:text-primary',
                      isSel && 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground',
                      dis && 'cursor-not-allowed text-muted-foreground line-through opacity-40 hover:bg-transparent hover:text-muted-foreground',
                    )}
                  >
                    {/* Regular weight except Today / Selected / range ends (Label sm, medium). */}
                    <span className={cn('text-sm/5', (isSel || (isToday && !inRange)) && !dis ? 'font-medium' : 'font-normal')}>{c.day}</span>
                    <span
                      className={cn(
                        'text-xs/4',
                        isSel ? 'text-primary-foreground/80' : c.outside || dis ? 'text-current' : 'text-muted-foreground',
                      )}
                    >
                      {c.altDay}
                    </span>
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
      )}
      </div>
    </div>
  )
}

/** Years / Months: a 3 × 4 keyboard grid of Calendar Period cells. Arrows move (mirrored in RTL), Up / Down ±3,
 *  Home / End the row's ends; Enter / Space pick (native button). Tab stop: Selected → Current → first enabled. */
function PeriodGrid({ cells, label, rtl }) {
  const refs = useRef([])
  // Tab stop: Selected → Current → first enabled, skipping disabled cells (a disabled «this month» would trap Enter).
  const pickable = (f) => cells.findIndex((c) => f(c) && !c.disabled)
  const start = [pickable((c) => c.selected), pickable((c) => c.current), pickable(() => true), 0].find((i) => i >= 0)
  const [focus, setFocus] = useState(start)
  const onKeyDown = (e, i) => {
    let n = null
    if (e.key === 'ArrowRight') n = i + (rtl ? -1 : 1)
    else if (e.key === 'ArrowLeft') n = i + (rtl ? 1 : -1)
    else if (e.key === 'ArrowDown') n = i + 3
    else if (e.key === 'ArrowUp') n = i - 3
    else if (e.key === 'Home') n = i - (i % 3)
    else if (e.key === 'End') n = i - (i % 3) + 2
    if (n === null) return
    e.preventDefault()
    n = Math.min(11, Math.max(0, n))
    setFocus(n)
    refs.current[n]?.focus()
  }
  const rows = [0, 1, 2, 3].map((r) => cells.slice(r * 3, r * 3 + 3))
  return (
    <div role="grid" aria-label={label} className="grid h-full grid-rows-4 gap-2">
      {rows.map((row, r) => (
        <div role="row" key={r} className="grid grid-cols-3 gap-2">
          {row.map((c, j) => {
            const i = r * 3 + j
            return (
              <div role="gridcell" key={c.key} aria-selected={c.selected || undefined} className="flex">
                <CalendarPeriod
                  ref={(el) => (refs.current[i] = el)}
                  data-period=""
                  tabIndex={i === focus ? 0 : -1}
                  main={c.main}
                  alt={c.alt}
                  current={c.current}
                  selected={c.selected}
                  disabled={c.disabled}
                  aria-label={c.label}
                  onFocus={() => setFocus(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  onClick={() => !c.disabled && c.pick()}
                  className="h-full"
                />
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
