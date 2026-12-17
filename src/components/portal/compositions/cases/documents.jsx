'use client'

// Documents (WAVE0_MAP §4.4): Dropzone (Publish 2, B 2009:6452), DocRow / DocList (Register A 17:5267, Case documents
// B 2009:8799), the required-documents head («3 من 4» chip + 6 px MeterBar) and the anonymisation-check result
// (DS Alert success). The DS File Upload (nabdi/file-upload.jsx) is one-file and draws a round tile + card fill; the
// case dropzone takes several files and is drawn on muted/40 with a bare 24 px icon, so it is composed here and reuses
// the DS validation helpers (acceptFor / validateFile). Uploads are mocked: only metadata { name, size, type } is passed.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { primaryRightmost } from '@/lib/reading-order'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { CardTitle, CardDescription } from '@/components/ui/card'
import { acceptFor, validateFile } from '@/components/nabdi/file-upload'
import { IconTile } from '@/components/portal/icon-tile'
import { MeterBar } from '@/components/portal/compositions/shared/meter-bar'
import { StatusPill } from './case-card'

export const DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png']
export const DOC_MAX_BYTES = 10 * 1024 * 1024

/**
 * Dropzone. Props: { onFiles(metas[]), onReject(reason, meta), types, maxBytes, multiple (true), disabled, error,
 * demoState ('drag', showcase only), title / hint / label overrides, className }.
 * Drag over: primary dashed border on primary-soft, «افلتوا الملفات هنا». The Outline sm button opens a hidden input.
 */
export function Dropzone({
  onFiles,
  onReject,
  types = DOC_TYPES,
  maxBytes = DOC_MAX_BYTES,
  multiple = true,
  disabled,
  error: errorProp,
  demoState,
  title,
  hint,
  label,
  className,
}) {
  const t = useTranslations('portal.cases.dropzone')
  const inputRef = React.useRef(null)
  const depth = React.useRef(0)
  const hintId = React.useId()
  const [dragging, setDragging] = React.useState(false)
  const [ownError, setOwnError] = React.useState(null)
  const drag = dragging || demoState === 'drag'

  const take = (fileList) => {
    const metas = Array.from(fileList ?? []).map((f) => ({ name: f.name, size: f.size, type: f.type }))
    const ok = []
    let firstError = null
    for (const m of metas) {
      const reason = validateFile(m, { types, maxBytes })
      if (reason) {
        firstError ??= reason
        onReject?.(reason, m)
      } else ok.push(m)
    }
    setOwnError(firstError)
    if (ok.length) onFiles?.(ok)
  }

  const error = errorProp ?? ownError
  const errorText = !error ? null : error === 'type' ? t('errType') : error === 'size' ? t('errSize') : error

  const handlers = disabled
    ? {}
    : {
        onDragEnter: (e) => {
          e.preventDefault()
          depth.current += 1
          setDragging(true)
        },
        onDragOver: (e) => {
          e.preventDefault()
          if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'
        },
        onDragLeave: () => {
          depth.current = Math.max(0, depth.current - 1)
          if (depth.current === 0) setDragging(false)
        },
        onDrop: (e) => {
          e.preventDefault()
          depth.current = 0
          setDragging(false)
          take(e.dataTransfer?.files)
        },
      }

  return (
    <div
      data-slot="dropzone"
      data-state={drag ? 'drag' : error ? 'error' : 'idle'}
      {...handlers}
      className={cn(
        'flex w-full flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center transition-colors',
        drag ? 'border-primary bg-primary-soft' : error ? 'border-destructive bg-muted/40' : 'border-border bg-muted/40',
        disabled && 'opacity-50',
        className,
      )}
    >
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={acceptFor(types)}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          take(e.target.files)
          e.target.value = ''
        }}
      />
      <Icon name={error && !drag ? 'danger' : 'document-upload'} size={24} aria-hidden="true" className={error && !drag ? 'text-destructive' : 'text-primary'} />
      <p className="type-body-sm text-foreground">{drag ? t('dropOver') : (title ?? t('title'))}</p>
      {!drag && (
        <Button type="button" variant="outline" size="sm" disabled={disabled} aria-describedby={hintId} onClick={() => inputRef.current?.click()}>
          {label ?? t('pick')}
        </Button>
      )}
      {errorText ? (
        <p id={hintId} role="alert" className="type-caption text-destructive">
          {errorText}
        </p>
      ) : (
        <p id={hintId} className="type-caption text-muted-foreground">
          {hint ?? t('hint')}
        </p>
      )}
    </div>
  )
}

const DOC_STATE = {
  uploaded: { badge: { variant: 'success' }, action: { variant: 'outline', icon: 'refresh' }, tile: 'primary' },
  anonymised: { badge: { variant: 'success' }, action: { variant: 'outline', icon: 'eye' }, tile: 'primary' },
  missing: { badge: { variant: 'warning' }, action: { variant: 'default', icon: 'document-upload' }, tile: 'warning' },
  internal: { badge: { variant: 'secondary' }, action: null, tile: 'primary' },
  // Upload failed (Register A 20:8909): destructive tile + meta, Badge destructive soft, Default sm refresh. No
  // portal.cases.docs copy for it: pass badgeLabel («ما انرفع») and actionLabel («جرّبوا مرة ثانية») from the screen.
  failed: { badge: { variant: 'destructive' }, action: { variant: 'default', icon: 'refresh' }, tile: 'destructive', metaTone: 'text-destructive' },
}

/**
 * Document row. Props: { name, meta, icon ('document-text' | 'gallery' | 'profile-circle'), state ('uploaded' |
 * 'missing' | 'internal' | 'anonymised' | 'failed'), onAction (shows the state's sm button: بدّل / ارفع / شوف /
 * جرّبوا مرة ثانية; Internal has none), actionLabel, badgeLabel (overrides the state badge text), dense (Case documents
 * list, no 74 px row), className }.
 * 'failed' has no default copy: pass badgeLabel + actionLabel. Its meta (the reason) is destructive and describes the button.
 * File names stay in their own direction (<bdi>).
 */
export function DocRow({ name, meta, icon = 'document-text', state = 'uploaded', onAction, actionLabel, actionTour, badgeLabel, dense = false, className }) {
  const t = useTranslations('portal.cases.docs')
  const metaId = React.useId()
  const cfg = DOC_STATE[state] ?? DOC_STATE.uploaded
  const showAction = cfg.action && onAction
  const label = actionLabel ?? (cfg.action ? t(`action.${state}`) : null)
  const describe = state === 'failed' && meta ? metaId : undefined
  return (
    <div data-slot="doc-row" data-state={state} className={cn('flex items-center gap-3', dense ? 'py-2' : 'min-h-[74px] py-3', className)}>
      <IconTile icon={icon} tone={cfg.tile} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate type-label text-foreground">
          <bdi>{name}</bdi>
        </span>
        {meta && (
          <span id={describe} className={cn('type-caption', cfg.metaTone ?? 'text-muted-foreground')}>
            {meta}
          </span>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 md:gap-3">
        <Badge variant={cfg.badge.variant} tone="soft">
          {badgeLabel ?? t(`state.${state}`)}
        </Badge>
        {showAction && (
          <Button
            type="button"
            variant={cfg.action.variant}
            size="sm"
            aria-label={t('actionFor', { action: label, name })}
            aria-describedby={describe}
            onClick={onAction}
            data-tour={actionTour}
          >
            <Icon name={cfg.action.icon} size={16} aria-hidden="true" />
            <span aria-hidden="true">{label}</span>
          </Button>
        )}
      </div>
    </div>
  )
}

/** Rows with Separators between. docs: [{ id, ...DocRow props }]; onAction(doc) wires every row's button. */
export function DocList({ docs, onAction, dense, className }) {
  return (
    <div data-slot="doc-list" className={cn('flex flex-col divide-y divide-border', className)}>
      {docs.map((d) => (
        <DocRow key={d.id ?? d.name} {...d} dense={d.dense ?? dense} onAction={d.onAction ?? (onAction ? () => onAction(d) : undefined)} />
      ))}
    </div>
  )
}

/**
 * Required-documents head (Register A 17:5267): Title + count chip «3 من 4» (warning while incomplete, success once
 * complete) + description + 6 px MeterBar. Props: { done, total, title, description, className }.
 */
export function RequiredDocsHead({ done, total, title, description, className }) {
  const t = useTranslations('portal.cases.docs')
  const complete = total > 0 && done >= total
  const pct = total ? Math.round((done / total) * 100) : 0
  return (
    <div data-slot="required-docs-head" className={cn('flex flex-col gap-3', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <CardTitle>{title ?? t('requiredTitle')}</CardTitle>
          <CardDescription>{description ?? t('requiredDesc')}</CardDescription>
        </div>
        <StatusPill tone={complete ? 'success' : 'warning'} className="tabular-nums">
          {t('count', { done: String(done), total: String(total) })}
        </StatusPill>
      </div>
      <MeterBar value={pct} label={t('progressLabel', { done: String(done), total: String(total) })} />
    </div>
  )
}

/** Card head with a title, description and an optional end action (e.g. Outline sm «أضف مستند»). */
export function DocsCardHead({ title, description, action, className }) {
  const locale = useLocale()
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-center justify-between gap-3">
        <CardTitle>{title}</CardTitle>
        {action && <div className="flex shrink-0 items-center gap-2">{primaryRightmost(action, locale)}</div>}
      </div>
      {description && <CardDescription>{description}</CardDescription>}
    </div>
  )
}

/** Anonymisation-check result (DS Alert success, `tick-circle` 16). children default = «فحصنا الملفين: …». */
export function AnonymisationCheck({ children, className }) {
  const t = useTranslations('portal.cases.docs')
  return (
    <Alert variant="success" className={cn('border-success', className)}>
      <AlertDescription>{children ?? t('checkOk')}</AlertDescription>
    </Alert>
  )
}
