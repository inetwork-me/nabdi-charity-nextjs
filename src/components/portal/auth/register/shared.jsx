'use client'

// Small pieces shared by the three register steps (WAVE2_AUTH_MAP §3.2–3.5, §9).
import * as React from 'react'
import { useLocale } from 'next-intl'
import { cn } from '@/lib/utils'
import { primaryRightmost } from '@/lib/reading-order'
import { formatGregorian } from '@/lib/dates'
import { fileSizeParts } from '@/components/nabdi/file-upload'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'

/** Bilingual demo values are { ar, en }: the current locale's one (what the user typed is a plain string). */
export const localized = (v, locale) => (v && typeof v === 'object' ? (v[locale] ?? v.ar ?? v.en ?? '') : (v ?? ''))

/**
 * Wizard action row (§9): children in reading order [outline, primary].
 * AR: justify-between (primary at the right edge, outline at the left edge). EN: both at the right, outline then primary.
 */
export function ActionRow({ children, className }) {
  const locale = useLocale()
  return (
    <div className={cn('flex flex-wrap items-center gap-3', locale === 'ar' ? 'justify-between' : 'justify-end', className)}>
      {primaryRightmost(children, locale)}
    </div>
  )
}

/** Gregorian caption under a Hijri Date Field: Inter caption `8 Feb 2028` in both languages (§2, §9). */
export function GregorianCaption({ iso, id, className }) {
  if (!iso) return null
  return (
    <p id={id} className={cn('type-caption text-muted-foreground', className)}>
      <bdi dir="ltr" lang="en" style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
        {formatGregorian(iso, 'en')}
      </bdi>
    </p>
  )
}

/** Form / Group card (nabdi-form-groups rule): padding 20 × 24, gap 16; title + optional description. */
export function GroupCard({ title, description, titleId, children, className }) {
  return (
    <Card className={cn('gap-4 md:px-6 md:py-5', className)}>
      {(title || description) && (
        <div className="flex flex-col gap-1">
          {title && (
            <CardTitle as="h2" id={titleId}>
              {title}
            </CardTitle>
          )}
          {description && <CardDescription>{description}</CardDescription>}
        </div>
      )}
      {children}
    </Card>
  )
}

/** «1.2 ميجا» / "640 KB": units from auth.register.documents.units (1 decimal for MB, whole KB). */
export function sizeText(t, bytes) {
  const { n, unit } = fileSizeParts(bytes)
  return t(`documents.units.${unit}`, { n })
}

/** MIME → auth.register.documents.kinds key (pdf · image (JPG and other photos) · imagePng), or null. */
export function kindKey(type, name) {
  const ext = String(name ?? '')
    .split('.')
    .pop()
    ?.toLowerCase()
  if (type === 'application/pdf' || (!type && ext === 'pdf')) return 'pdf'
  if (type === 'image/png' || (!type && ext === 'png')) return 'imagePng'
  if (String(type ?? '').startsWith('image/') || (!type && ['jpg', 'jpeg', 'heic', 'webp'].includes(ext))) return 'image'
  return null
}
