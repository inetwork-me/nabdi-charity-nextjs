'use client'

// Help `/help` (WAVE7_NOTIFICATIONS_HELP_MAP §2, §3.3, §5; C 2016:7032 / 768 2016:7441). Page top: actions-only row,
// Primary «تواصلوا معنا» (round `headphone` below 1024) → Contact support. Body 1440 = Main (search «وش تبي تعرف؟»,
// 6 topic cards 3 × 2, the article list) + Side 360 (support team card + «أرسلوا رسالة», status Alert); one column
// below 1024 (topics 2 × 3). The list card shows «الأكثر قراءة», or a topic's articles (topic card pressed,
// «ارجع للأكثر قراءة»), or the search results (titles + text, every word); no match → Empty «ما لقينا مقالة
// بهالكلمة» + Outline «تواصلوا معنا». A row opens the Article dialog (720). `/help?support=1&topic=…&case=…` opens
// Contact support prefilled. Wave 8 (brief §6h): the side column's «جولات تعرّفك على البوابة» card (the user's 4
// suggested tours + «كل الجولات (N)» Sheet) and the page action «جولة سريعة» (D2: the first suggested tour not done).
// Tour anchors: help-search · help-topics · help-article (first row) · help-tours; «جولة سريعة» = page-secondary.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/icons'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty } from '@/components/ui/empty'
import { Field, FieldLabel } from '@/components/ui/field'
import { SearchInput } from '@/components/nabdi/search-input'
import { IconTile } from '@/components/portal/icon-tile'
import { RouteTop } from '@/components/portal/pages/route-top'
import { PageStack } from '@/components/portal/pages/module-page'
import { StateSkeleton } from '@/components/portal/pages/states'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { currentUser } from '@/lib/domain/session'
import { quickTourFor, tourCard } from '@/lib/domain/tours'
import { TourRow, ToursSheet } from '@/components/portal/tours/tours-sheet'
import { useTourStart } from '@/components/portal/tours/use-tour-start'
import { pick } from '@/lib/format'
import { HELP_TOPICS, articlesFor, mostRead, searchArticles, topicByKey, topicCount } from '@/lib/domain/help'
import { ArticleDialog } from './article-dialog'
import { ContactDialog } from './contact-dialog'

function TopicCard({ topic, selected, onSelect }) {
  const t = useTranslations('help')
  const locale = useLocale()
  return (
    <Card data-selected={selected || undefined} className={cn('relative h-full gap-3 p-4 hover:bg-muted/50 md:p-4', selected && 'border-primary bg-primary-soft hover:bg-primary-soft')}>
      <IconTile icon={topic.icon} />
      <div className="flex flex-col gap-0.5">
        <button
          type="button"
          aria-pressed={selected}
          onClick={onSelect}
          className="text-start type-label text-foreground outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
        >
          {pick(topic.title, locale)}
        </button>
        <span className="type-caption text-muted-foreground">{t('topicCount', { count: topicCount(topic.key) })}</span>
      </div>
    </Card>
  )
}

function ArticleRow({ article, onOpen, tour }) {
  const t = useTranslations('help')
  const locale = useLocale()
  return (
    <li className="py-1 first:pt-0 last:pb-0">
      <button
        type="button"
        onClick={() => onOpen(article.id)}
        data-article={article.id}
        data-tour={tour}
        className="flex w-full items-center gap-3 rounded-lg py-2 text-start outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 max-lg:min-h-11"
      >
        <IconTile icon="document-text" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="type-label-sm text-foreground">{pick(article.title, locale)}</span>
          <span className="type-caption text-muted-foreground">{t('readTime', { minutes: article.minutes })}</span>
        </span>
        <Icon name="arrow-right-2" size={20} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      </button>
    </li>
  )
}

function ArticlesCard({ query, topic, onClearTopic, onOpen, onContact }) {
  const t = useTranslations('help')
  const locale = useLocale()
  const q = query.trim()
  const list = q ? searchArticles(q, locale) : topic ? articlesFor(topic) : mostRead()
  const title = q ? t('results') : topic ? pick(topicByKey(topic)?.title, locale) : t('mostRead')
  const id = React.useId()
  return (
    <Card className="gap-3 p-5 md:p-5" data-testid="help-articles" data-tour="help-articles">
      <CardHeader>
        <CardTitle as="h2" id={id}>
          {title}
        </CardTitle>
        {topic && !q && (
          <CardAction>
            <Button variant="outline" size="sm" onClick={onClearTopic} data-tour="help-back">
              {t('backToMostRead')}
            </Button>
          </CardAction>
        )}
      </CardHeader>
      {list.length ? (
        <ul aria-labelledby={id} className="flex flex-col divide-y divide-border">
          {list.map((a, i) => (
            <ArticleRow key={a.id} article={a} onOpen={onOpen} tour={i === 0 ? 'help-article' : undefined} />
          ))}
        </ul>
      ) : (
        <Empty
          role="status"
          icon="search-normal-1"
          title={t('noResults.title')}
          description={t('noResults.body')}
          action={
            <Button variant="outline" onClick={onContact} data-tour="help-empty-contact">
              <Icon name="headphone" size={16} />
              {t('actions.contact')}
            </Button>
          }
        />
      )}
    </Card>
  )
}

function SupportCard({ onContact }) {
  const t = useTranslations('help.support')
  const rows = [
    { label: t('hours'), value: t('hoursValue') },
    { label: t('phone'), value: <bdi dir="ltr">{t('phoneValue')}</bdi> },
    { label: t('replies'), value: t('repliesValue') },
  ]
  return (
    <Card className="gap-3 p-5 md:p-5">
      <CardTitle as="h2">{t('title')}</CardTitle>
      <dl className="flex flex-col divide-y divide-border">
        {rows.map((r) => (
          <div key={r.label} className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
            <dt className="type-body-sm text-muted-foreground">{r.label}</dt>
            <dd className="text-end type-label-sm text-foreground">{r.value}</dd>
          </div>
        ))}
      </dl>
      <Button variant="outline" onClick={onContact} className="self-start" data-tour="help-support-send">
        <Icon name="message-text" size={16} />
        {t('send')}
      </Button>
    </Card>
  )
}

const tourCardOf = (s) => tourCard(s, currentUser(s))

/** «جولات تعرّفك على البوابة» (brief §6h): the user's 4 suggested tours (role badges, done state) + all tours Sheet. */
function ToursCard() {
  const t = useTranslations('tours.card')
  const card = useStore(tourCardOf)
  const start = useTourStart()
  const [open, setOpen] = React.useState(false)
  const id = React.useId()
  const onStart = (key) => {
    setOpen(false)
    start?.(key)
  }
  if (!card.total) return null
  return (
    <Card className="gap-3 p-5 md:p-5" data-tour="help-tours" aria-labelledby={id}>
      <div className="flex flex-col gap-1">
        <CardTitle as="h2" id={id}>
          {t('title')}
        </CardTitle>
        <p className="type-body-sm text-muted-foreground">{t('desc')}</p>
      </div>
      <ul className="flex flex-col divide-y divide-border">
        {card.suggested.map((row) => (
          <li key={row.key}>
            <TourRow row={row} onStart={onStart} disabled={!start} />
          </li>
        ))}
      </ul>
      <Button variant="outline" onClick={() => setOpen(true)} className="self-start max-lg:min-h-11" data-tour="help-all-tours">
        <Icon name="video" size={16} />
        {t('allTours', { n: String(card.total) })}
      </Button>
      <ToursSheet open={open} onOpenChange={setOpen} groups={card.groups} total={card.total} onStart={onStart} disabled={!start} />
    </Card>
  )
}

/** `/help?support=1&topic=billing&case=CH-0309` → open Contact support prefilled (once). */
function useSupportParam(open) {
  const search = useSearchParams()
  const done = React.useRef(false)
  React.useEffect(() => {
    if (done.current || search.get('support') !== '1') return
    done.current = true
    open({ topic: search.get('topic') ?? undefined, caseId: search.get('case') ?? undefined })
  }, [search, open])
}

export function HelpPage() {
  const t = useTranslations('help')
  const hydrated = useHydrated()
  const [query, setQuery] = React.useState('')
  const [topic, setTopic] = React.useState(null)
  const [article, setArticle] = React.useState({ open: false, id: null })
  const [contact, setContact] = React.useState({ open: false, prefill: null })
  const openContact = React.useCallback((prefill = null) => setContact({ open: true, prefill }), [])
  const openArticle = React.useCallback((id) => setArticle({ open: true, id }), [])
  useSupportParam(openContact)
  const startTour = useTourStart()
  const quickTour = useStore(quickTourFor)
  const actionOverrides = React.useMemo(
    () => ({
      primary: { onClick: () => openContact() },
      // D2 «جولة سريعة»: the user's first suggested tour not done yet.
      secondary: { onClick: () => quickTour && startTour?.(quickTour), disabled: !quickTour || !startTour },
    }),
    [openContact, quickTour, startTour],
  )
  const searchId = React.useId()

  return (
    <PageStack>
      <RouteTop actionOverrides={actionOverrides} />
      {!hydrated ? (
        <StateSkeleton kind="cards" />
      ) : (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-4 lg:gap-6">
            <Field data-tour="help-search">
              <FieldLabel htmlFor={searchId}>{t('search.label')}</FieldLabel>
              <SearchInput
                id={searchId}
                shortcut={false}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  if (e.target.value.trim()) setTopic(null)
                }}
                placeholder={t('search.placeholder')}
                aria-label={t('search.label')}
                className="w-full"
              />
            </Field>
            <section aria-label={t('topicsLabel')} data-tour="help-topics" className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {HELP_TOPICS.map((x) => (
                <TopicCard
                  key={x.key}
                  topic={x}
                  selected={topic === x.key && !query.trim()}
                  onSelect={() => {
                    setQuery('')
                    setTopic((cur) => (cur === x.key ? null : x.key))
                  }}
                />
              ))}
            </section>
            <ArticlesCard query={query} topic={topic} onClearTopic={() => setTopic(null)} onOpen={openArticle} onContact={() => openContact()} />
          </div>
          <aside className="flex flex-col gap-4 lg:w-[360px] lg:shrink-0">
            <SupportCard onContact={() => openContact()} />
            <ToursCard />
            <Alert variant="success" icon="tick-circle">
              <AlertTitle>{t('status')}</AlertTitle>
            </Alert>
          </aside>
        </div>
      )}
      <ArticleDialog articleId={article.id} open={article.open} onOpenChange={(open) => setArticle((a) => ({ ...a, open }))} />
      <ContactDialog open={contact.open} prefill={contact.prefill} onOpenChange={(open) => setContact((c) => ({ ...c, open }))} />
    </PageStack>
  )
}

export function HelpPageFallback() {
  return (
    <PageStack>
      <RouteTop />
      <StateSkeleton kind="cards" />
    </PageStack>
  )
}
