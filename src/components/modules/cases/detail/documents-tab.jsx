'use client'

// Case detail · Documents & log (B 2009:8799 / 768 2009:9701 · EN 2013:19521 / 2013:20834; WAVE3_CASES_MAP §3.4).
// Two equal-height cards from lg, stacked below. Documents = every file: shared («انخفت البيانات», seen by providers
// after anonymising) and internal («داخلي», charity only, never sent). Case log = caseLog(c), newest first.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { pick } from '@/lib/format'
import { caseLog } from '@/lib/domain/cases'
import { findBeneficiary, findOffer, findProvider, findUser } from '@/lib/domain/records'
import { formatMoney } from '@/lib/money'
import { useCan } from '@/lib/domain/session'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { SimpleTooltip } from '@/components/ui/tooltip'
import { ListRow, ListRows } from '@/components/portal/list-row'
import { CaseCard } from '@/components/portal/compositions/cases/case-card'
import { DocList, DocsCardHead } from '@/components/portal/compositions/cases/documents'
import { AddDocumentDialog } from '../dialogs/add-document-dialog'
import { dateTime, fileIcon, fileMeta, hijri, SideCardHead } from './parts'

const LOG_ICON = {
  filesChecked: 'shield-tick',
  published: 'clipboard-text',
  sent: 'send-2',
  offerArrived: 'ticket-discount',
  offersArrived: 'ticket-discount',
  extended: 'calendar-tick',
  cancelled: 'close-circle',
  docAdded: 'document-upload',
  edited: 'edit-2',
  // Waves 4–5: choosing, committee, payment and execution events.
  sentToCommittee: 'profile-2-user',
  voted: 'tick-square',
  committeeApproved: 'security-user',
  committeeNoMajority: 'security-user',
  chosen: 'tick-circle',
  reopened: 'refresh',
  offersOpened: 'ticket-discount',
  beneficiaryShared: 'user-tick',
  dateConfirmed: 'calendar-tick',
  depositReleased: 'wallet-money',
  attended: 'user-tick',
  treatmentDone: 'health',
  reportPosted: 'document-text',
  invoiceArrived: 'receipt-2',
  extraApproved: 'tick-circle',
  extrasArrived: 'wallet-money',
  invoiceApproved: 'tick-circle',
  completed: 'tick-circle',
  disputeOpened: 'warning-2',
  disputeReplied: 'message',
  messageSent: 'message',
  sentToBeneficiary: 'send-2',
}

/** One log event → its title (cases.log.*). */
function useLogTitle(state, c) {
  const t = useTranslations('cases')
  const locale = useLocale()
  return (e) => {
    const who = e.by ? findUser(state, e.by) : null
    const user = () => (who ? pick(who.name, locale) : t('dash'))
    const providerName = (id) => pick(findProvider(state, id)?.short, locale) || t('dash')
    const money = (h) => (h == null ? t('dash') : formatMoney(h, locale, { decimals: 'auto' }))
    switch (e.type) {
      case 'filesChecked':
        return t('log.filesChecked')
      case 'published':
      case 'cancelled':
      case 'edited':
        return t(`log.${e.type}`, { name: user(), gender: who?.gender ?? 'f' })
      case 'sent':
        return t('log.sent', { count: e.count ?? c.sentToProviders ?? 0, city: c.city ? t(`cities.${c.city}`) : t('dash') })
      case 'offersArrived':
        return t('log.offersArrived')
      case 'offerArrived':
        return t('log.offerArrived', { ordinal: String(e.ordinal ?? 'other') })
      case 'extended':
        return t('log.extended', { date: hijri(e.to, locale) })
      case 'docAdded':
        // «انضاف مستند: {name}» — the document's name (the event keeps who added it in `by`).
        return t('log.docAdded', { name: pick(e.name, locale) || user() })
      // Waves 4–5 (undrawn titles): who did it, the provider, the amount or the date the event carries.
      case 'sentToCommittee':
      case 'voted':
      case 'invoiceApproved':
      case 'disputeReplied':
      case 'messageSent':
      case 'sentToBeneficiary':
        return t(`log.${e.type}`, { name: user(), gender: who?.gender ?? 'f' })
      case 'chosen':
        return t('log.chosen', { name: user(), gender: who?.gender ?? 'f', provider: providerName(e.offerId ? findOffer(state, e.offerId)?.providerId : c.providerId) })
      case 'committeeApproved':
        return t('log.committeeApproved', { provider: providerName(e.offerId ? findOffer(state, e.offerId)?.providerId : c.providerId) })
      case 'beneficiaryShared':
        return t('log.beneficiaryShared', { provider: providerName(e.providerId ?? c.providerId), sex: findBeneficiary(state, c.beneficiaryId)?.sex ?? 'm' })
      case 'dateConfirmed':
        return t('log.dateConfirmed', { provider: providerName(c.providerId), date: hijri(e.appointment, locale) })
      case 'reopened':
        return t('log.reopened', { date: hijri(e.to, locale) })
      case 'depositReleased':
      case 'extraApproved':
        return t(`log.${e.type}`, { name: user(), gender: who?.gender ?? 'f', amount: money(e.amount) })
      case 'invoiceArrived':
      case 'extrasArrived':
        return t(`log.${e.type}`, { amount: money(e.amount) })
      case 'attended':
        return t('log.attended', { code: e.code ?? t('dash'), sex: findBeneficiary(state, c.beneficiaryId)?.sex ?? 'm' })
      case 'disputeOpened':
        return t('log.disputeOpened', { name: user(), gender: who?.gender ?? 'f', id: e.disputeId })
      case 'committeeNoMajority':
      case 'offersOpened':
      case 'treatmentDone':
      case 'reportPosted':
      case 'completed':
        return t(`log.${e.type}`)
      default:
        return e.type
    }
  }
}

function AddDocButton({ onClick }) {
  const t = useTranslations()
  const { allowed } = useCan('publishCase')
  const label = t('portal.cases.docs.add')
  const button = (
    <Button type="button" variant="outline" size="sm" disabled={!allowed} tabIndex={allowed ? undefined : -1} onClick={onClick} className="max-lg:min-h-11" data-tour="case-doc-add">
      <Icon name="document-upload" size={16} aria-hidden="true" />
      {label}
    </Button>
  )
  if (allowed) return button
  return (
    <SimpleTooltip label={t('common.errors.forbidden')}>
      <span tabIndex={0} role="button" aria-disabled="true" aria-label={label} className="inline-flex rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {button}
      </span>
    </SimpleTooltip>
  )
}

export function DocumentsTab({ state, c }) {
  const t = useTranslations('cases')
  const tp = useTranslations('portal.cases.docs')
  const locale = useLocale()
  const [adding, setAdding] = React.useState(false)
  const title = useLogTitle(state, c)
  const files = c.files ?? []
  const log = caseLog(c)

  return (
    <div className="grid grid-cols-1 gap-6 max-md:gap-4 lg:grid-cols-2">
      <CaseCard className="h-full" data-tour="case-docs">
        <DocsCardHead title={tp('caseTitle')} description={tp('caseDesc')} action={['cancelled', 'completed', 'noOffers'].includes(c.status) ? null : <AddDocButton onClick={() => setAdding(true)} />} />
        {files.length > 0 && (
          <DocList
            dense
            docs={files.map((f) => ({
              id: f.id,
              name: pick(f.name, locale),
              meta: fileMeta(t, f, locale, { withVisibility: true }),
              icon: fileIcon(f, locale),
              state: f.shared ? (f.anonymised ? 'anonymised' : 'uploaded') : 'internal',
            }))}
          />
        )}
      </CaseCard>
      <CaseCard className="h-full" data-tour="case-log">
        <SideCardHead title={t('documentsTab.logTitle')} />
        {log.length ? (
          <ListRows>
            {log.map((e, i) => (
              <ListRow
                key={`${e.type}-${e.at}-${i}`}
                icon={LOG_ICON[e.type] ?? 'clipboard-text'}
                title={title(e)}
                meta={<span className="type-caption">{dateTime(t, e.at, locale)}</span>}
              />
            ))}
          </ListRows>
        ) : (
          <p className="type-body-sm text-muted-foreground">{t('documentsTab.logEmpty')}</p>
        )}
      </CaseCard>
      <AddDocumentDialog caseId={c.id} open={adding} onOpenChange={setAdding} />
    </div>
  )
}
