'use client'

// Small pieces shared by the three Publish steps (docs/WAVE3_CASES_MAP.md §3.2, §9 gaps 3, 4, 7).
import * as React from 'react'
import { useLocale } from 'next-intl'
import { cn } from '@/lib/utils'
import { primaryRightmost } from '@/lib/reading-order'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { SimpleTooltip } from '@/components/ui/tooltip'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { ActionRow } from '@/components/portal/compositions/shared/form-group'

export const fid = (key) => `publish-${key}`

/** One form row: a single field, or two equal columns (gap 16) from 640 up. */
export function Row({ two = false, children }) {
  return <div className={cn('grid items-start gap-4', two && 'sm:grid-cols-2')}>{children}</div>
}

/**
 * Field block: label + control + (error | hint) + an optional extra line. `control(p)` receives id / aria-invalid /
 * aria-describedby. `extra(id)` renders a caption that stays under the control unless an error takes its place.
 */
export function FieldBlock({ name, label, error, hint, control, extra }) {
  const id = fid(name)
  const errId = error ? `${id}-error` : undefined
  const hintId = !error && hint ? `${id}-hint` : undefined
  const extraId = !error && extra ? `${id}-extra` : undefined
  const describedBy = [errId, hintId, extraId].filter(Boolean).join(' ') || undefined
  return (
    <Field data-invalid={error ? true : undefined} data-tour={`field-${name}`}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {control({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
      })}
      {error ? (
        <FieldError id={errId}>{error}</FieldError>
      ) : (
        <>
          {extra ? extra(extraId) : null}
          {hint ? <FieldDescription id={hintId}>{hint}</FieldDescription> : null}
        </>
      )}
    </Field>
  )
}

/** Focus the first invalid field (by ORDER) — a field id, or a wrapper whose first button takes the focus. */
export function focusFirst(order, errors) {
  const first = order.find((k) => errors[k])
  if (!first) return
  const el = document.getElementById(fid(first))
  const target = el && el.tagName === 'DIV' ? el.querySelector('button, [role="checkbox"], input') : el
  target?.focus()
}

/**
 * Side info card (gap 3): Title 18 + items (icon 18 in its tone + Label sm title + optional Caption muted) with
 * Separators between. items: [{ key, icon, tone ('success' | 'destructive' | 'primary'), title, desc }].
 */
const TONE = {
  success: 'text-success',
  destructive: 'text-destructive',
  primary: 'text-primary',
}
export function SideCard({ title, items, className }) {
  const titleId = React.useId()
  return (
    <aside aria-labelledby={titleId} className={className}>
      <Card className="gap-4 md:px-6 md:py-5">
        <CardTitle as="h2" id={titleId}>
          {title}
        </CardTitle>
        <ul className="flex flex-col">
          {items.map((it, i) => (
            <li key={it.key ?? i} className="flex flex-col">
              {i > 0 && <Separator />}
              <div className="flex items-start gap-3 py-3">
                <Icon name={it.icon} size={18} aria-hidden="true" className={cn('mt-0.5 shrink-0', TONE[it.tone] ?? TONE.primary)} />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="type-label-sm text-foreground">{it.title}</span>
                  {it.desc ? <span className="type-caption text-muted-foreground">{it.desc}</span> : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </aside>
  )
}

/**
 * A Button that may be role-blocked: with `reason` it stays visible but disabled, the tooltip on a focusable wrapper
 * (same pattern as the page-top actions, brief §6h).
 */
export function GuardedButton({ reason, label, children, 'data-tour': tour, ...props }) {
  if (!reason) return <Button data-tour={tour} {...props}>{children}</Button>
  // Blocked: the tour anchor moves to the aria-disabled wrapper (the engine explains a disabled target).
  return (
    <SimpleTooltip label={reason}>
      <span
        tabIndex={0}
        role="button"
        aria-disabled="true"
        aria-label={`${label}. ${reason}`}
        data-tour={tour}
        className="inline-flex rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Button {...props} type="button" disabled tabIndex={-1} aria-hidden="true" onClick={undefined}>
          {children}
        </Button>
      </span>
    </SimpleTooltip>
  )
}

/**
 * Body row (B 2009:5458): form column + side card 360 from 1024 up; below it the side card sits under the form, before
 * the action row. Areas: form · side · actions.
 */
export function BodyRow({ form, side, actions }) {
  return (
    <div className="grid grid-cols-1 gap-6 [grid-template-areas:'form'_'side'_'actions'] max-md:gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:[grid-template-areas:'form_side'_'actions_side']">
      <div className="flex min-w-0 flex-col gap-4 [grid-area:form]">{form}</div>
      <div className="min-w-0 [grid-area:side] lg:self-start">{side}</div>
      <div className="min-w-0 [grid-area:actions]">{actions}</div>
    </div>
  )
}

/**
 * Wizard action row (§3.2, gap 7): AR justify-between (primary at the right edge, the outlines at the left edge), EN all
 * at the end (outlines then primary). Steps 2–3 add «احفظ كمسودة» next to «رجوع» (brief: draft at any step; not drawn).
 * primary = { label, icon, onClick, reason }; back / draft = { label, onClick, reason } | null.
 */
export function WizardActions({ primary, back, draft }) {
  const locale = useLocale()
  const outlines = [
    draft && (
      <GuardedButton key="draft" type="button" variant="outline" label={draft.label} reason={draft.reason} onClick={draft.onClick} data-tour="wizard-draft">
        {draft.label}
      </GuardedButton>
    ),
    back && (
      <Button key="back" type="button" variant="outline" onClick={back.onClick}>
        {back.label}
      </Button>
    ),
  ].filter(Boolean)
  return (
    <ActionRow>
      <div className="flex flex-wrap items-center gap-3">{primaryRightmost(outlines, locale)}</div>
      <GuardedButton type="button" label={primary.label} reason={primary.reason} onClick={primary.onClick} disabled={primary.disabled} data-tour="wizard-primary">
        {primary.icon ? <Icon name={primary.icon} size={16} aria-hidden="true" /> : null}
        {primary.label}
      </GuardedButton>
    </ActionRow>
  )
}
