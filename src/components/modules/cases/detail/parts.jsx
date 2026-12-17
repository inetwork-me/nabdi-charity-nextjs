'use client'

// Case detail helpers (docs/WAVE3_CASES_MAP.md §3.3–3.5). Composed from DS parts only:
//   SideCardHead — card title at the start + optional soft Badge at the end (CardTitle + Badge).
//   PersonRow    — Avatar 40 initials + name (Label) + caption (map GAP 5: no PersonRow composition in the DS).
// Formatting helpers for dates, file metas and the case log.
import * as React from 'react'
import { cn } from '@/lib/utils'
import { Link } from '@/i18n/navigation'
import { formatGregorian, formatHijri } from '@/lib/dates'
import { formatTime, pick } from '@/lib/format'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { CardTitle } from '@/components/ui/card'

export const day = (iso) => (iso ? String(iso).slice(0, 10) : null)

/** «10 رجب 1448» / "10 Rajab 1448" (year optional). */
export const hijri = (iso, locale, opts) => (iso ? formatHijri(day(iso), locale, opts) : '')
/** «19 ديسمبر 2026» / "19 Dec 2026" (Arabic month name in Arabic, as drawn on the Cases frames). */
export const gregorian = (iso, locale) => (iso ? formatGregorian(day(iso), locale) : '')

/** «6 رجب 1448 · 9:10 ص» (cases.log.at). t = cases translator. */
export const dateTime = (t, iso, locale, { year = true } = {}) => (iso ? t('log.at', { date: hijri(iso, locale, { year }), time: formatTime(iso, locale) }) : '')

/* ---------------- files ---------------- */

const extOf = (name) => {
  const m = /\.(\w+)$/.exec(name ?? '')
  return m ? m[1].toLowerCase() : null
}

/**
 * Tile icon of a case file. The seed has no icon field: PDF → document-text; a photo with an extension → gallery;
 * an image record named without an extension is a scanned ID card («هوية المستفيد») → profile-circle (as drawn).
 */
export function fileIcon(f, locale) {
  if (f.icon) return f.icon
  if (f.kind === 'pdf') return 'document-text'
  return extOf(pick(f.name, 'en') || pick(f.name, locale)) ? 'gallery' : 'profile-circle'
}

/** File type label part: «ملف PDF» / "PDF", «صورة JPG» / "JPG" (long: "JPG image"). */
function typeLabel(t, f, locale, long) {
  if (f.kind === 'pdf') return t('files.pdf')
  const ext = extOf(pick(f.name, 'en') || pick(f.name, locale))
  const up = !ext || ext === 'jpeg' ? 'JPG' : ext.toUpperCase()
  return t(long ? 'files.imageLong' : 'files.image', { ext: up })
}

/**
 * Meta line. summary (What providers see): «ملف PDF · صفحتين» / «صورة JPG».
 * documents (Documents & log): + «يشوفه المزود» / «يشوفها المزود» / «للجمعية بس».
 */
export function fileMeta(t, f, locale, { withVisibility = false } = {}) {
  const parts = [typeLabel(t, f, locale, !withVisibility)]
  if (f.kind === 'pdf' && f.pages) parts.push(t('files.pages', { count: f.pages }))
  if (withVisibility) parts.push(f.shared ? t(f.kind === 'pdf' ? 'files.sharedPdf' : 'files.sharedImage') : t('files.internal'))
  return parts.join(' · ')
}

/* ---------------- DS-composed bits ---------------- */

/** Card head: title (start) + optional soft badge (end). */
export function SideCardHead({ title, badge, badgeVariant = 'secondary', as = 'h3', className }) {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-2', className)}>
      <CardTitle as={as}>{title}</CardTitle>
      {badge && (
        <Badge variant={badgeVariant} tone="soft">
          {badge}
        </Badge>
      )}
    </div>
  )
}

/** Person row (GAP: composed). initials · name (Label) · caption (Caption muted). */
/** href (+ linkLabel): the name opens that page; the whole row is the target (stretched link, ≥44px). */
export function PersonRow({ initials, name, caption, href, linkLabel, className }) {
  return (
    <div data-slot="person-row" className={cn('flex items-center gap-3', href && 'relative min-h-11 rounded-lg hover:bg-muted/50', className)}>
      <Avatar initials={initials} aria-hidden="true" />
      <div className="flex min-w-0 flex-1 flex-col">
        {href ? (
          <Link
            href={href}
            aria-label={linkLabel}
            className="truncate type-label text-foreground underline decoration-border underline-offset-4 outline-none hover:decoration-current after:absolute after:inset-0 after:rounded-lg after:content-[''] focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
          >
            {name}
          </Link>
        ) : (
          <span className="truncate type-label text-foreground">{name}</span>
        )}
        {caption && <span className="type-caption text-muted-foreground">{caption}</span>}
      </div>
    </div>
  )
}
