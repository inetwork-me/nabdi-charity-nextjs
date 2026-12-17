'use client'

// One notification row (WAVE7_NOTIFICATIONS_HELP_MAP §3.1, C 2016:5871): logical start → end = Icon tile 40 (soft
// tone) · text (title Label foreground = the row link, stretched over the row · body Body sm muted · time Caption
// muted) · action Outline sm (only while the item still needs it) · unread dot 8 (read rows keep the slot, hidden).
// Read and unread rows look the same except the dot. Opening the row or pressing its action marks it read.
// A user without the action's ability sees it disabled with the role tooltip «ما عندك صلاحية لهالإجراء.».
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'
import { SimpleTooltip } from '@/components/ui/tooltip'
import { IconTile } from '@/components/portal/icon-tile'
import { markRead } from '@/lib/domain/notification-actions'
import { noteTime } from '@/lib/domain/notifications'
import { pick } from '@/lib/format'

const ID_RE = /((?:CH|INV|RL|TR|SUP)-[A-Z0-9]+(?:-[A-Z0-9]+)*)/g

/** Text with every record id isolated LTR (`<bdi dir="ltr">`). */
export function IdText({ text }) {
  const parts = String(text ?? '').split(ID_RE)
  return parts.map((p, i) =>
    i % 2 ? (
      <bdi key={i} dir="ltr">
        {p}
      </bdi>
    ) : (
      <React.Fragment key={i}>{p}</React.Fragment>
    ),
  )
}

function NoteAction({ n }) {
  const t = useTranslations('notifications.noteActions')
  const tc = useTranslations('common')
  const label = t(n.action)
  if (!n.actionAllowed) {
    const reason = tc('errors.forbidden')
    return (
      <SimpleTooltip label={reason}>
        <span
          tabIndex={0}
          role="button"
          aria-disabled="true"
          aria-label={`${label}. ${reason}`}
          data-disabled-reason={reason}
          className="relative z-10 inline-flex rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Button variant="outline" size="sm" disabled tabIndex={-1} aria-hidden="true" className="max-lg:min-h-11">
            {label}
          </Button>
        </span>
      </SimpleTooltip>
    )
  }
  return (
    <Button variant="outline" size="sm" asChild className="relative z-10 max-lg:min-h-11">
      <Link href={n.actionLink} onClick={() => markRead(n.id)} data-note-action={n.action}>
        {label}
      </Link>
    </Button>
  )
}

export function NoteRow({ n }) {
  const t = useTranslations('notifications')
  const locale = useLocale()
  const title = pick(n.title, locale)
  const body = pick(n.body, locale)
  const time = noteTime(n, locale)
  return (
    <li data-note-id={n.id} className="relative flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
      <IconTile icon={n.icon} tone={n.tone} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {n.link ? (
          <Link
            href={n.link}
            onClick={() => markRead(n.id)}
            className="type-label text-foreground no-underline outline-none after:absolute after:inset-0 after:rounded-lg after:content-[''] hover:underline focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
          >
            <IdText text={title} />
            {!n.read && <span className="sr-only"> · {t('unread')}</span>}
          </Link>
        ) : (
          <span className="type-label text-foreground">
            <IdText text={title} />
            {!n.read && <span className="sr-only"> · {t('unread')}</span>}
          </span>
        )}
        {body && (
          <span className="type-body-sm text-muted-foreground">
            <IdText text={body} />
          </span>
        )}
        <span className="type-caption text-muted-foreground">{time}</span>
      </div>
      {n.action && n.actionOpen && (
        <div className="shrink-0 self-center">
          <NoteAction n={n} />
        </div>
      )}
      <span aria-hidden="true" data-unread={!n.read || undefined} className={n.read ? 'size-2 shrink-0 self-center rounded-full bg-primary opacity-0' : 'size-2 shrink-0 self-center rounded-full bg-primary'} />
    </li>
  )
}
