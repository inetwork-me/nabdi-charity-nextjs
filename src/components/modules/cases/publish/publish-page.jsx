'use client'

// Publish a case (Figma B 2004:2 «Publish a case» 2009:5457; docs/WAVE3_CASES_MAP.md §3.2, §5, §7, §8).
// URL: /cases/new?step=1|2|3 [&id=<draft or receiving case>] [&copy=<case>]
//   id of a draft     → resume the draft (publishing turns it into a receiving case with the same id)
//   id of a receiving → edit mode (primary «احفظ التعديلات», saved toast, no draft action)
//   copy              → prefilled from that case (no files, default deadline), a new id on publish
//   unknown / not editable id → a new case
// The form lives in the wizard and is mirrored to sessionStorage per source, so a reload or a language switch keeps it.
// «احفظ كمسودة» (any step) saves the draft, then the URL carries its id (replace). A step whose earlier steps are not
// valid falls back to the first invalid step. Publishing needs `publishCase`: otherwise the primary (and the draft
// action) stay visible, disabled, with «ما عندك صلاحية لهالإجراء.».
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useRouter } from '@/i18n/navigation'
import { useStore, useHydrated } from '@/lib/store/use-store'
import { getState } from '@/lib/store/store'
import { useCan } from '@/lib/domain/session'
import { formatHijri } from '@/lib/dates'
import { caseDetailErrors, caseReportErrors, caseToForm, canEdit, emptyCaseForm } from '@/lib/domain/cases'
import { publishCase, saveCaseDraft } from '@/lib/domain/case-actions'
import { notify } from '@/components/nabdi/notify'
import { queueToast } from '@/lib/pending-toast'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { StepIndicator } from '@/components/portal/compositions/shared/step-indicator'
import { RouteTop } from '@/components/portal/pages/route-top'
import { PageStack } from '@/components/portal/pages/module-page'
import { StepDetails } from './step-details'
import { StepReport } from './step-report'
import { StepPayment } from './step-payment'
import { isArchived } from '@/lib/domain/beneficiaries'

const STEPS = ['details', 'report', 'payment']
const STORE_KEY = 'nabdi-charity:publish:'
const parseStep = (v) => (['1', '2', '3'].includes(v) ? Number(v) : null)

/** A stored form is used only while the case it came from is unchanged (sig), so an extend / edit elsewhere wins. */
const sigOf = (c) => (c ? JSON.stringify([c.status, c.deadline, c.updatedOn, c.log?.length ?? 0, c.files?.length ?? 0]) : '')

function readSession(key, sig) {
  try {
    const raw = window.sessionStorage.getItem(STORE_KEY + key)
    const saved = raw ? JSON.parse(raw) : null
    return saved && saved.sig === sig && saved.form ? saved.form : null
  } catch {
    return null
  }
}
function writeSession(key, sig, form) {
  try {
    window.sessionStorage.setItem(STORE_KEY + key, JSON.stringify({ sig, form }))
  } catch {
    // private mode / quota: the wizard still works, only a reload loses the typed values
  }
}
function dropSession(key) {
  try {
    window.sessionStorage.removeItem(STORE_KEY + key)
  } catch {
    // ignore
  }
}

/** Quiet placeholder before the browser store is in use (also the Suspense fallback for useSearchParams). */
export function PublishSkeleton() {
  return (
    <PageStack>
      <RouteTop />
      <div className="flex flex-col gap-6 max-md:gap-4" aria-busy="true">
        <Skeleton className="h-[62px] w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex flex-col gap-4">
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-80 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
          </div>
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>
    </PageStack>
  )
}

/** Where the form comes from: { mode: 'new' | 'draft' | 'edit' | 'copy', caseId, copyId, key (sessionStorage) }. */
function useSource(search) {
  const id = search.get('id')
  const copy = search.get('copy')
  const target = useStore((s) => (id ? (s.data.cases.find((c) => c.id === id) ?? null) : null))
  const copyFrom = useStore((s) => (copy ? (s.data.cases.find((c) => c.id === copy) ?? null) : null))
  if (target && canEdit(target)) {
    const mode = target.status === 'draft' ? 'draft' : 'edit'
    return {
      mode,
      caseId: target.id,
      copyId: null,
      key: `${mode}:${target.id}`,
    }
  }
  if (copyFrom)
    return {
      mode: 'copy',
      caseId: null,
      copyId: copyFrom.id,
      key: `copy:${copyFrom.id}`,
    }
  return { mode: 'new', caseId: null, copyId: null, key: 'new' }
}

/** Object URLs of the files picked in this visit (for «شوف»), revoked when the wizard leaves. */
function useFileUrls() {
  const [urls, setUrls] = React.useState({})
  const made = React.useRef([])
  React.useEffect(() => {
    const list = made.current
    return () => list.forEach((u) => URL.revokeObjectURL(u))
  }, [])
  const add = React.useCallback((id, file) => {
    const url = URL.createObjectURL(file)
    made.current.push(url)
    setUrls((u) => ({ ...u, [id]: url }))
  }, [])
  const remove = React.useCallback((id) => setUrls(({ [id]: _gone, ...rest }) => rest), [])
  return React.useMemo(() => ({ urls, add, remove }), [urls, add, remove])
}

export function PublishPage() {
  const hydrated = useHydrated()
  const search = useSearchParams()
  const source = useSource(search)
  if (!hydrated) return <PublishSkeleton />
  return <Wizard key={source.key} source={source} urlStep={parseStep(search.get('step'))} />
}

function Wizard({ source, urlStep }) {
  const t = useTranslations('cases')
  const tc = useTranslations('common')
  const tsteps = useTranslations('portal.cases.steps')
  const locale = useLocale()
  const router = useRouter()
  const { allowed } = useCan('publishCase')
  const state = useStore()
  const fileUrls = useFileUrls()

  // The sig is taken when the wizard opens (and after its own draft save): the stored form follows that version.
  const [sig, setSig] = React.useState(() => sigOf(state.data.cases.find((x) => x.id === source.caseId)))
  const [form, setForm] = React.useState(() => {
    const stored = readSession(source.key, sig)
    if (stored) return stored
    const c = state.data.cases.find((x) => x.id === (source.caseId ?? source.copyId))
    if (c) return caseToForm(state, c, locale, { copy: source.mode === 'copy' })
    return emptyCaseForm(state)
  })
  const update = React.useCallback((patch) => setForm((f) => (typeof patch === 'function' ? patch(f) : { ...f, ...patch })), [])
  React.useEffect(() => writeSession(source.key, sig, form), [source.key, sig, form])

  // A later step needs the earlier ones valid: fall back to the first step with errors.
  let step = urlStep ?? 1
  if (step >= 2 && Object.keys(caseDetailErrors(form)).length) step = 1
  else if (step === 3 && Object.keys(caseReportErrors(form)).length) step = 2

  const href = React.useCallback(
    (n, id = source.caseId) => {
      const q = new URLSearchParams({ step: String(n) })
      if (id) q.set('id', id)
      else if (source.copyId) q.set('copy', source.copyId)
      return `/cases/new?${q.toString()}`
    },
    [source.caseId, source.copyId],
  )

  React.useEffect(() => {
    if (urlStep !== step) router.replace(href(step))
  }, [urlStep, step, router, href])

  const go = React.useCallback(
    (n) => {
      router.push(href(n))
      window.scrollTo({ top: 0 })
    },
    [router, href],
  )

  const forbidden = allowed ? undefined : tc('errors.forbidden')

  const saveDraft = () => {
    const id = saveCaseDraft(form, {
      id: source.mode === 'draft' ? source.caseId : null,
    })
    notify.success(t('publish.toasts.draft.title'), {
      description: t('publish.toasts.draft.body'),
    })
    // Keep editing the draft. A new draft: its own sessionStorage slot and its id in the URL (the wizard re-keys on it).
    // The same draft: the saved case changed, so a reload compares against the new sig.
    const nextSig = sigOf(getState().data.cases.find((c) => c.id === id))
    writeSession(`draft:${id}`, nextSig, form)
    if (id === source.caseId) setSig(nextSig)
    else {
      dropSession(source.key)
      router.replace(href(step, id))
    }
  }

  const publish = () => {
    const editing = source.mode === 'edit'
    const id = publishCase(form, {
      id: source.mode === 'edit' || source.mode === 'draft' ? source.caseId : null,
    })
    dropSession(source.key)
    if (!id) return // the case can no longer be published or edited (moved on in another tab)
    // Shown on the case page: a new case's page loads through the 404 id fallback, which reloads the app.
    if (editing)
      queueToast('success', t('publish.toasts.saved.title'), {
        description: t('publish.toasts.saved.body'),
      })
    else
      queueToast('success', t('publish.toasts.published.title', { id }), {
        description: t('publish.toasts.published.body', {
          date: formatHijri(form.deadline, locale, { year: false }),
        }),
      })
    router.push(`/cases/${id}`)
  }

  const nav = {
    go,
    draft:
      source.mode === 'edit'
        ? null
        : {
            label: t('publish.saveDraft'),
            onClick: saveDraft,
            reason: forbidden,
          },
  }
  const beneficiaries = state.data.beneficiaries.filter((b) => !isArchived(b) || b.id === form.beneficiaryId)
  const beneficiary = state.data.beneficiaries.find((b) => b.id === form.beneficiaryId) ?? null

  return (
    <PageStack>
      <RouteTop />
      <Card className="md:px-6 md:py-4">
        <StepIndicator
          steps={STEPS.map((key) => ({ key, label: tsteps(key) }))}
          current={step - 1}
          connector="line"
          compactLabels={false}
          label={tsteps('label')}
        />
      </Card>
      {step === 1 && <StepDetails form={form} update={update} beneficiaries={beneficiaries} nav={nav} locked={source.mode === 'edit'} />}
      {step === 2 && <StepReport form={form} update={update} nav={nav} fileUrls={fileUrls} />}
      {step === 3 && (
        <StepPayment
          form={form}
          update={update}
          nav={nav}
          beneficiary={beneficiary}
          threshold={state.data.charity.committee?.threshold}
          primary={{
            label: source.mode === 'edit' ? t('publish.saveChanges') : t('publish.publish'),
            icon: source.mode === 'edit' ? undefined : 'send-2',
            onClick: publish,
            reason: forbidden,
          }}
        />
      )}
    </PageStack>
  )
}
