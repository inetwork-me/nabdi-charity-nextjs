'use client'

// Auth page frame (Figma A 4:2, WAVE2_AUTH_MAP §2). No portal shell.
//   ≥ 1024: form side (padding 40 · 64, Language Switch at the inline end) + brand panel 520 at the inline END
//           (primary fill, padding 56: on-dark logo, title, text, three points; © foot).
//   < 1024: no panel; top bar = on-light logo 104 w (start) + Language Switch (end); padding 32 · 40.
// Body widths: form 440 · wide 720 · status 520 (tablet: 600 for all). Short pages are centred; register starts at the top.
// Also the small shared pieces of the auth screens: AuthTitle, StatusTile (72 circle), InfoRow (label start / value end).
import * as React from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { withBase } from '@/lib/demo'
import { Icon } from '@/components/icons'
import { LanguageSwitch } from '@/components/nabdi/language-switch'
import { Card } from '@/components/ui/card'

const WIDTH = { form: 'lg:max-w-[440px]', wide: 'lg:max-w-[720px]', status: 'lg:max-w-[520px]' }
const POINTS = [
  ['shield-tick', 'anonymous'],
  ['receipt-2', 'itemised'],
  ['wallet-money', 'staged'],
]

function BrandPanel() {
  const t = useTranslations('auth.brand')
  return (
    <aside className="sticky top-0 hidden h-dvh w-[520px] shrink-0 flex-col justify-between gap-8 overflow-y-auto bg-primary p-14 text-primary-foreground lg:flex">
      <div className="flex flex-col items-start gap-5">
        <Image src={withBase('/brand/nabdi-logo-mark-on-dark.svg')} alt={t('logo')} width={120} height={49} unoptimized priority />
        <p className="type-h1">{t('title')}</p>
        <p className="type-body-lg">{t('text')}</p>
        <ul className="flex flex-col gap-4">
          {POINTS.map(([icon, key]) => (
            <li key={key} className="flex items-start gap-3 type-body">
              <Icon name={icon} size={20} className="mt-1 shrink-0" />
              <span>{t(`points.${key}`)}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="type-caption opacity-80">{t('foot')}</p>
    </aside>
  )
}

/**
 * @param {'form'|'wide'|'status'} width body width at ≥ 1024 (tablet: 600)
 * @param {boolean} top start at the top (register) instead of centring
 */
export function AuthLayout({ width = 'form', top = false, children }) {
  const t = useTranslations('auth.brand')
  return (
    <div className="flex min-h-dvh bg-background">
      <main className="flex min-w-0 flex-1 flex-col gap-8 px-5 py-8 sm:px-10 lg:px-16 lg:py-10">
        <div className="flex items-center justify-between gap-4 lg:justify-end">
          <Image
            src={withBase('/brand/nabdi-logo-mark-on-light.svg')}
            alt={t('logo')}
            width={104}
            height={42}
            unoptimized
            priority
            className="lg:hidden"
          />
          <LanguageSwitch />
        </div>
        <div className={cn('flex flex-1 flex-col items-center', !top && 'justify-center')}>
          <div className={cn('flex w-full max-w-[600px] flex-col gap-6', WIDTH[width])}>{children}</div>
        </div>
      </main>
      <BrandPanel />
    </div>
  )
}

/** Heading 2 + Body muted (the title block of every auth screen). The h1 of the page. */
export function AuthTitle({ title, sub, center = false }) {
  return (
    <div className={cn('flex flex-col gap-2', center && 'items-center text-center')}>
      <h1 className="type-h2 text-foreground">{title}</h1>
      {sub ? <p className="type-body text-muted-foreground">{sub}</p> : null}
    </div>
  )
}

const TILE = {
  primary: 'bg-primary-soft text-primary',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
}

/** Status tile: 72 circle, 36 icon (Under review / Approved / Request returned). */
export function StatusTile({ icon, tone = 'primary' }) {
  return (
    <span aria-hidden className={cn('mx-auto flex size-[72px] items-center justify-center rounded-full', TILE[tone])}>
      <Icon name={icon} size={36} />
    </span>
  )
}

/** Label / value row ("Money row"): Body sm muted label at the start, Label sm value at the end. `latin` → LTR Inter. */
export function InfoRow({ label, value, latin = false }) {
  return (
    <div className="flex items-start justify-between gap-4 py-0.5">
      <span className="type-body-sm text-muted-foreground">{label}</span>
      <span className="type-label-sm text-end text-foreground" dir={latin ? 'ltr' : undefined}>
        {value}
      </span>
    </div>
  )
}

/** DS Card with the auth spacing (padding 24, gap 20). */
export function AuthCard({ className, ...props }) {
  return <Card className={cn('gap-5 md:p-6', className)} {...props} />
}
