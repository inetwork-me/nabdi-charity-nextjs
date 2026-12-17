'use client'

// Header search records (Wave 8 links audit 1.4–1.6). The Portal Header feeds these groups into the DS Dashboard
// Header's CommandDialog: Cases (id · title) · Beneficiaries (name · B-number; national ID digits only for users with
// `editBeneficiaries`) · Team (name · email) · Invoices & receipts (id; only with `seePayments`). Each result opens
// its page. Results show only what the lists already show the same user: never an offer's provider or price, never a
// national ID, mobile or address. Records appear once something is typed; the nav pages are filtered by label.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { pick } from '@/lib/format'
import { useStore } from '@/lib/store/use-store'
import { useCan } from '@/lib/domain/session'
import { caseTab, filterCases } from '@/lib/domain/cases'
import { filterBeneficiaries } from '@/lib/domain/beneficiaries'
import { documents } from '@/lib/domain/bills'
import { caseHref } from '@/components/modules/cases/list/list-model'
import { useDocTitle } from '@/components/modules/payments/list/shared'

const LIMIT = 5
const enc = encodeURIComponent
const norm = (v) => String(v ?? '').trim().toLowerCase()

/** (query) → [{ key, heading, items: [{ key, icon, label, meta, href }] }] for DashboardHeader `searchResults`. */
export function usePortalSearch() {
  const t = useTranslations('shell.search')
  const locale = useLocale()
  const state = useStore()
  const byNationalId = useCan('editBeneficiaries').allowed
  const seeBills = useCan('seePayments').allowed
  const docTitle = useDocTitle()

  return React.useCallback(
    (query) => {
      const q = norm(query)
      if (!q) return []
      const cases = filterCases(state, state.data.cases.filter((c) => caseTab(c)), { q })
        .slice(0, LIMIT)
        .map((c) => ({ key: c.id, icon: 'clipboard-text', label: pick(c.title, locale), meta: c.id, href: caseHref(c) }))
      // National ID: editors only, and only for an all-digits query (so «CH-0318» doesn't hit an ID holding 0318).
      const people = filterBeneficiaries(state, state.data.beneficiaries, { q, byNationalId: byNationalId && /^[\d\s]+$/.test(q) })
        .slice(0, LIMIT)
        .map((b) => ({ key: b.id, icon: 'profile-2-user', label: pick(b.name, locale), meta: b.id, href: `/beneficiaries/${enc(b.id)}` }))
      const team = (state.data.users ?? [])
        .filter((u) => [u.name?.ar, u.name?.en, u.email].some((v) => norm(v).includes(q)))
        .slice(0, LIMIT)
        .map((u) => ({ key: u.id, icon: 'security-user', label: pick(u.name, locale), meta: u.email ?? u.id, href: `/team/users/${enc(u.id)}` }))
      const bills = seeBills
        ? documents(state)
            .filter((d) => norm(d.id).includes(q))
            .slice(0, LIMIT)
            .map((d) => ({ key: d.id, icon: d.kind === 'receipt' ? 'receipt-2' : 'document-text', label: docTitle(d), meta: d.id, href: `/payments/invoices/${enc(d.id)}` }))
        : []
      return [
        { key: 'cases', heading: t('cases'), items: cases },
        { key: 'beneficiaries', heading: t('beneficiaries'), items: people },
        { key: 'team', heading: t('team'), items: team },
        { key: 'bills', heading: t('bills'), items: bills },
      ].filter((g) => g.items.length)
    },
    [state, locale, byNationalId, seeBills, docTitle, t],
  )
}
