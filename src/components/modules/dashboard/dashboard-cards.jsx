'use client'

// The running dashboard (A 28:5616 / 768 28:6238 · EN 29:5405 / 29:6342; WAVE8_DASHBOARD_MAP §3.1, §9):
//   Stats row (4 Stat Cards → their modules) → row 1: Main «يحتاج قراركم» + Side «المواعيد الجاية» → row 2: Main
//   «حالاتكم المفتوحة» + Side «الصرف في 1448». Main 736 on the start side, Side 360; one column below lg (768: stats 2 × 2).
//   Cards in a row share the row height (grid stretch, h-full); side cards pin their button to the bottom.
//   Every row and button goes to its item (map §9). No beneficiary names anywhere (case id + procedure only).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Link } from '@/i18n/navigation'
import { Badge } from '@/components/ui/badge'
import { StatCard } from '@/components/nabdi/stat-card'
import { IconTile } from '@/components/portal/icon-tile'
import { formatGregorian, formatHijri, toHijri, weekdayName } from '@/lib/dates'
import { formatClock, formatNumber, pick } from '@/lib/format'
import { formatAmount, formatMoney } from '@/lib/money'
import { riyadhDay } from '@/lib/domain/notifications'
import { CardEmpty, DashCard, DateTile, IdText, RowAction, RowList, RowTitle } from './parts'
import { MiniBars } from './mini-bars'

const dayOf = (iso, locale) => (iso ? formatHijri(riyadhDay(iso), locale, { year: false }) : '')
const money = (h, locale) => formatMoney(h, locale, { decimals: 'auto' })
/** An amount isolated for bidi (Arabic copy, Latin digits + «ر.س»): pass as a t.rich value. */
const Amount = ({ children }) => <bdi className="tabular-nums">{children}</bdi>
const firstName = (name, locale) => pick(name, locale).split(' ')[0]

/* ---------------- stats ---------------- */

const STAT_ICONS = { receiving: 'receipt-2', committee: 'security-user', inProgress: 'health', held: 'wallet-money' }

function StatLink({ href, statKey, children }) {
  if (!href) return <div data-tour={`dash-stat-${statKey}`}>{children}</div>
  return (
    <Link
      href={href}
      data-tour={`dash-stat-${statKey}`}
      data-stat={statKey}
      className="group block h-full rounded-xl no-underline outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_[data-slot=stat-card]]:transition-colors hover:[&_[data-slot=stat-card]]:border-primary"
    >
      {children}
    </Link>
  )
}

export function StatsRow({ stats, links }) {
  const t = useTranslations('dashboard.stats')
  const locale = useLocale()
  const cards = [
    {
      key: 'receiving',
      value: formatNumber(stats.receiving.count),
      caption: stats.receiving.caseId ? t('receiving.caption', { id: stats.receiving.caseId, date: dayOf(stats.receiving.date, locale) }) : t('receiving.none'),
    },
    {
      key: 'committee',
      value: formatNumber(stats.committee.count),
      caption: stats.committee.caseId ? t('committee.caption', { id: stats.committee.caseId, date: dayOf(stats.committee.date, locale) }) : t('committee.none'),
    },
    {
      key: 'inProgress',
      value: formatNumber(stats.inProgress.count),
      caption: stats.inProgress.date ? t('inProgress.caption', { date: dayOf(stats.inProgress.date, locale) }) : t('inProgress.none'),
    },
    { key: 'held', value: money(stats.held.amount, locale), caption: t('held.caption', { count: stats.held.cases }) },
  ]
  return (
    <section aria-label={t('label')} data-tour="dash-stats" className="grid grid-cols-2 gap-4 max-sm:grid-cols-1 lg:grid-cols-4">
      {cards.map((c) => (
        <StatLink key={c.key} href={links[c.key]} statKey={c.key}>
          <StatCard label={t(`${c.key}.label`)} icon={STAT_ICONS[c.key]} value={c.value} caption={<IdText text={c.caption} />} className="min-h-0" />
        </StatLink>
      ))}
    </section>
  )
}

/* ---------------- «يحتاج قراركم» ---------------- */

const TODO_LOOK = {
  vote: { icon: 'security-user', tone: 'primary' },
  review: { icon: 'receipt-2', tone: 'warning' },
  release: { icon: 'calendar-2', tone: 'primary' },
  renew: { icon: 'document-text', tone: 'warning' },
}

function useTodoCopy() {
  const t = useTranslations('dashboard.todo')
  const tr = useTranslations()
  const locale = useLocale()
  return (item) => {
    switch (item.kind) {
      case 'vote': {
        const names = new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }).format(item.voters.map((v) => firstName(v.name, locale)))
        const gender = item.voters.length === 1 && item.voters[0].gender === 'f' ? 'female' : 'male'
        return {
          title: t('vote.title', { id: item.caseId }),
          body: t('vote.body', { count: item.voters.length, names, gender, date: dayOf(item.closesAt, locale) }),
          meta: t('vote.meta', { days: Math.max(0, item.daysLeft) }),
        }
      }
      case 'review': {
        // arrivedDays comes from the view's clock (dashboardView nowIso), not a second one here.
        const days = item.arrivedDays ?? 0
        const time = formatClock(item.arrivedAt, locale)
        const meta = days <= 0 ? t('review.metaToday', { time }) : days === 1 ? t('review.metaYesterday', { time }) : t('review.metaDate', { date: dayOf(item.arrivedAt, locale) })
        const extras = locale === 'ar' ? formatAmount(item.extras, { decimals: 'auto' }) : money(item.extras, locale)
        return {
          title: t('review.title', { id: item.caseId }),
          body: item.extras
            ? t.rich('review.body', { amount: <Amount>{money(item.amount, locale)}</Amount>, extras: <Amount>{extras}</Amount> })
            : t.rich('review.bodyNoExtras', { amount: <Amount>{money(item.amount, locale)}</Amount> }),
          meta,
        }
      }
      case 'release':
        return {
          title: t('release.title', { provider: pick(item.provider, locale), id: item.caseId }),
          body: t.rich('release.body', { amount: <Amount>{money(item.amount, locale)}</Amount>, date: dayOf(item.dueBy, locale) }),
          meta: item.appointment ? t('release.meta', { date: dayOf(item.appointment, locale), time: formatClock(item.appointment, locale) }) : t('release.metaNoDate'),
        }
      case 'renew': {
        const doc = tr(`settings.documents.names.${item.docKey}`)
        const expired = item.daysLeft != null && item.daysLeft < 0
        return {
          title: t(expired ? 'renew.titleExpired' : 'renew.title', { doc, date: dayOf(item.expires, locale) }),
          body: t('renew.body'),
          meta: expired ? t('renew.metaExpired') : t('renew.meta', { days: item.daysLeft ?? 0 }),
        }
      }
      default:
        return { title: '', body: '', meta: '' }
    }
  }
}

function TodoRow({ item }) {
  const t = useTranslations('dashboard.todo')
  const copy = useTodoCopy()(item)
  const look = TODO_LOOK[item.kind]
  return (
    <li data-todo={item.kind} data-tour={`dash-todo-${item.kind}`} className="relative flex items-center gap-3 py-4 first:pt-0 last:pb-0">
      <IconTile icon={look.icon} tone={look.tone} className="self-start" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <RowTitle href={item.href}>
          <IdText text={copy.title} />
        </RowTitle>
        {/* A string body may hold ids (IdText); review / release bodies come rich, their amounts already in <bdi>. */}
        <span className="type-body-sm text-muted-foreground">{typeof copy.body === 'string' ? <IdText text={copy.body} /> : copy.body}</span>
        <span className="type-caption text-muted-foreground">{copy.meta}</span>
      </div>
      <div className="shrink-0">
        <RowAction label={t(`${item.kind}.action`)} href={item.href} allowed={item.allowed} />
      </div>
    </li>
  )
}

export function TodoCard({ items }) {
  const t = useTranslations('dashboard.todo')
  return (
    <DashCard
      title={t('title')}
      data-testid="dash-todo"
      data-tour="dash-todo"
      end={
        items.length ? (
          <Badge variant="warning" aria-label={t('count', { count: items.length })}>
            <bdi>{items.length}</bdi>
          </Badge>
        ) : null
      }
    >
      {items.length ? (
        <RowList>
          {items.map((it) => (
            <TodoRow key={it.noteId} item={it} />
          ))}
        </RowList>
      ) : (
        <CardEmpty>{t('empty')}</CardEmpty>
      )}
    </DashCard>
  )
}

/* ---------------- «المواعيد الجاية» ---------------- */

export function AppointmentsCard({ items }) {
  const t = useTranslations('dashboard.appointments')
  const tm = useTranslations('reports.months.short')
  const locale = useLocale()
  return (
    <DashCard title={t('title')} description={t('desc')} data-testid="dash-appointments" data-tour="dash-appointments">
      {items.length ? (
        <RowList>
          {items.map((a) => {
            const day = riyadhDay(a.at)
            const h = toHijri(day)
            const date = `${weekdayName(day, locale, locale === 'ar' ? 'long' : 'short')} ${formatGregorian(day, locale, { year: false, month: 'long' })}`
            return (
              <li key={a.caseId} data-appointment={a.caseId} className="relative flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <DateTile day={h.day} month={tm(String(h.month))} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <RowTitle href={a.href}>
                    <IdText text={t('row', { id: a.caseId, title: pick(a.title, locale) })} />
                  </RowTitle>
                  <span className="type-caption text-muted-foreground">{t('meta', { provider: pick(a.provider, locale), time: formatClock(a.at, locale), date })}</span>
                </div>
              </li>
            )
          })}
        </RowList>
      ) : (
        <CardEmpty>{t('empty')}</CardEmpty>
      )}
    </DashCard>
  )
}

/* ---------------- «حالاتكم المفتوحة» ---------------- */

function useCaseMeta() {
  const t = useTranslations('dashboard.openCases.meta')
  const locale = useLocale()
  return (m) => {
    const provider = pick(m.provider, locale)
    const date = dayOf(m.date, locale)
    switch (m.kind) {
      case 'receiving':
      case 'deciding':
        return t(m.kind, { date, count: m.count })
      case 'committee':
        return t('committee', { voted: m.voted, size: m.size, date })
      case 'appointment':
        return t('appointment', { provider, date })
      case 'draft':
        return t('draft', { date })
      default:
        return t(m.kind, { provider })
    }
  }
}

export function OpenCasesCard({ data }) {
  const t = useTranslations('dashboard.openCases')
  const locale = useLocale()
  const metaOf = useCaseMeta()
  return (
    <DashCard title={t('title')} data-testid="dash-open-cases" data-tour="dash-open-cases" end={<RowAction label={t('all')} href="/cases" tour="dash-open-all" />}>
      {data.rows.length ? (
        <RowList>
          {data.rows.map((c) => (
            <li key={c.id} data-case={c.id} className="relative flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <IconTile icon="health" tone="primary" />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <RowTitle href={c.href}>
                  <IdText text={t('row', { id: c.id, title: pick(c.title, locale) })} />
                </RowTitle>
                <span className="type-caption text-muted-foreground">{metaOf(c.meta)}</span>
              </div>
              <Badge variant={c.badge.tone} className="shrink-0">
                {t(`badges.${c.badge.key}`)}
              </Badge>
            </li>
          ))}
        </RowList>
      ) : (
        <CardEmpty>{t('empty')}</CardEmpty>
      )}
    </DashCard>
  )
}

/* ---------------- «الصرف في 1448» ---------------- */

export function SpendCard({ spend, canOpen }) {
  const t = useTranslations('dashboard.spend')
  const tm = useTranslations('reports.months')
  const locale = useLocale()
  const data = spend.months.map((m) => ({
    key: m.key,
    label: tm(`short.${m.month}`),
    srLabel: tm('srLabel', { month: tm(`long.${m.month}`), year: String(m.year) }),
    value: m.value,
    current: m.current,
  }))
  return (
    <DashCard
      title={t('title', { year: String(spend.year) })}
      description={t.rich('desc', { amount: <Amount>{money(spend.amount, locale)}</Amount>, count: spend.cases })}
      data-testid="dash-spend"
      data-tour="dash-spend"
    >
      <MiniBars data={data} href={canOpen ? '/reports' : null} linkLabel={t('chartLabel')} tableCaption={t('title', { year: String(spend.year) })} tableHeaders={[t('monthHeader'), t('valueHeader')]} />
      <div className={cn('mt-auto flex')}>
        <RowAction label={t('open')} icon="graph" href="/reports" allowed={canOpen} size="default" tour="dash-spend-open" />
      </div>
    </DashCard>
  )
}
