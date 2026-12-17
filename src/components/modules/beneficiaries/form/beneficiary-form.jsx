'use client'

// Add beneficiary `/beneficiaries/new` (C 2007:3907 / 768 2007:5095 · EN 2011:12130 / 2011:13563) and Edit details
// `/beneficiaries/[id]/edit` (C 2007:4632 · EN 2011:12849); errors state C 2008:5446 (map §3.7–3.8).
// Full page, no tabs / page actions. Main = 4 Form / Group cards (Personal · Contact · Address · Social assessment
// «داخلي») + Consent + the form's own actions; Side 360 «ليش نطلب هالبيانات؟» (+ a Destructive Alert «فيه حقلين يحتاجون
// تعديل» after a failed save). 768: form + consent → side → actions.
// DS controls only: Input · Date Field (Hijri, shared picker; hint = Gregorian + age) · Select · Input Group Phone ·
// Input Group Currency (halalas) · Checkbox Choice Row. Save is disabled until the consent is ticked; a save with
// mistakes shows the errors under the fields and focuses the first one. Social assessment hidden without
// `socialAssessment`; saving needs `editBeneficiaries` (blocked button with the reason otherwise).
// Add → «انحفظ المستفيد» toast → the All list. Edit → «انحفظت التعديلات» → the profile.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname, useRouter, Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { DEMO_TODAY } from '@/lib/clock'
import { formatGregorian } from '@/lib/dates'
import { formatAmount, sar } from '@/lib/money'
import { pick } from '@/lib/format'
import { primaryRightmost } from '@/lib/reading-order'
import { useHydrated, useStore } from '@/lib/store/use-store'
import { getState } from '@/lib/store/store'
import { currentUser, useCan } from '@/lib/domain/session'
import { can } from '@/lib/domain/roles'
import { findBeneficiary, recordExists } from '@/lib/domain/records'
import { crumbLabels as labelsFor } from '@/lib/domain/labels'
import {
  BEN_CITIES,
  FORM_ORDER,
  NATIONALITIES,
  PREFERS,
  beneficiaryErrors,
  emptyBeneficiaryForm,
  formFromBeneficiary,
  hijriAge,
  shortName,
} from '@/lib/domain/beneficiaries'
import { addBeneficiary, updateBeneficiary } from '@/lib/domain/beneficiary-actions'
import { Icon } from '@/components/icons'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { DateField } from '@/components/nabdi/date-field'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { CurrencyInput } from '@/components/nabdi/currency-input'
import { PhoneInput } from '@/components/nabdi/phone-input'
import { notify } from '@/components/nabdi/notify'
import { GroupCard } from '@/components/portal/compositions/shared/form-group'
import { PageStack } from '@/components/portal/pages/module-page'
import { RouteTop } from '@/components/portal/pages/route-top'
import { matchRoute } from '@/components/portal/pages/routes'
import { StateSkeleton } from '@/components/portal/pages/states'
import { NotFoundView } from '@/components/portal/pages/not-found-view'
import { MaybeBlocked } from '../shared'

const fid = (key) => `bene-${key}`

/** Latin digits only, one decimal point, thousands separators dropped (Arabic-Indic digits are converted). */
const cleanAmount = (v) =>
  String(v)
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/٫/g, '.')
    .replace(/[^\d.]/g, '')
    .replace(/(\..*)\./g, '$1')
const groupThousands = (v) => {
  if (!v) return ''
  const [int, dec] = v.split('.')
  const g = (int || '0').replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return dec !== undefined ? `${g}.${dec.slice(0, 2)}` : g
}

function Row({ two = false, children }) {
  return <div className={cn('grid items-start gap-4', two && 'sm:grid-cols-2')}>{children}</div>
}

/** Label + control + (error | hint). control(p) gets id / aria-invalid / aria-describedby. */
function FieldBlock({ name, label, error, hint, control }) {
  const id = fid(name)
  const errId = error ? `${id}-error` : undefined
  const hintId = !error && hint ? `${id}-hint` : undefined
  return (
    <Field data-invalid={error ? true : undefined} data-tour={`field-${name}`}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {control({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': errId ?? hintId })}
      {error ? <FieldError id={errId}>{error}</FieldError> : hint ? <FieldDescription id={hintId}>{hint}</FieldDescription> : null}
    </Field>
  )
}

function focusFirst(errors) {
  const first = FORM_ORDER.find((k) => errors[k])
  if (!first) return
  const el = document.getElementById(fid(first))
  const target = el && el.tagName === 'DIV' ? el.querySelector('button, input') : el
  target?.focus()
}

/** Side card «ليش نطلب هالبيانات؟» (rows separated; the lock row muted). */
function WhyCard() {
  const t = useTranslations('beneficiaries.form.side')
  const rows = [
    { key: 'name', icon: 'user', tone: 'text-primary', title: t('name'), desc: t('nameDesc') },
    { key: 'mobile', icon: 'call', tone: 'text-primary', title: t('mobile'), desc: t('mobileDesc') },
    { key: 'social', icon: 'lock', tone: 'text-muted-foreground', title: t('social'), desc: t('socialDesc') },
  ]
  return (
    <Card className="gap-4 md:px-6 md:py-5">
      <CardTitle as="h2">{t('title')}</CardTitle>
      <ul className="flex flex-col">
        {rows.map((r, i) => (
          <li key={r.key} className="flex flex-col">
            {i > 0 && <Separator />}
            <div className="flex items-start gap-3 py-3">
              <Icon name={r.icon} size={18} aria-hidden="true" className={cn('mt-0.5 shrink-0', r.tone)} />
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="type-label-sm text-foreground">{r.title}</span>
                <span className="type-caption text-muted-foreground">{r.desc}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function FormBody({ mode, b, initial }) {
  const t = useTranslations('beneficiaries.form')
  const tb = useTranslations('beneficiaries')
  const tc = useTranslations('common')
  const locale = useLocale()
  const router = useRouter()
  const { allowed: canSave } = useCan('editBeneficiaries')
  const { allowed: social } = useCan('socialAssessment')
  const [form, setForm] = React.useState(initial)
  const [errors, setErrors] = React.useState({})
  const [incomeText, setIncomeText] = React.useState(() => (initial.income != null ? formatAmount(initial.income, { decimals: 'auto' }) : ''))
  const consentHintId = React.useId()
  const gender = form.sex === 'f' ? 'female' : 'male'

  const set = (key) => (v) => {
    setForm((f) => ({ ...f, [key]: v, ...(key === 'city' ? { district: '' } : {}) }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const err = (key) => (errors[key] ? t(`errors.${errors[key]}`, { gender }) : undefined)
  const errorCount = Object.values(errors).filter(Boolean).length
  const city = BEN_CITIES.find((c) => c.key === form.city)
  const age = form.dob ? hijriAge(form.dob) : null
  const backHref = mode === 'edit' ? `/beneficiaries/${encodeURIComponent(b.id)}` : '/beneficiaries'

  const save = () => {
    const errs = beneficiaryErrors(getState(), form, { editingId: mode === 'edit' ? b.id : null })
    if (Object.keys(errs).length) {
      setErrors(errs)
      requestAnimationFrame(() => focusFirst(errs))
      return
    }
    const res = mode === 'edit' ? updateBeneficiary(b.id, form, locale) : addBeneficiary(form)
    if (!res?.ok) {
      if (res?.errors) {
        setErrors(res.errors)
        requestAnimationFrame(() => focusFirst(res.errors))
        return
      }
      notify.error(t(`refusal.${res?.reason === 'role' ? 'role' : 'generic'}`))
      return
    }
    const name = shortName(String(form.fullName).trim())
    if (mode === 'edit') {
      notify.success(tb('toasts.edited.title'), { description: tb('toasts.edited.body', { name: pick(findBeneficiary(getState(), b.id)?.name, locale) || name }) })
      router.push(backHref)
    } else {
      notify.success(tb('toasts.saved.title'), { description: tb('toasts.saved.body', { gender, name, id: `⁦${res.id}⁩` }) })
      router.push('/beneficiaries')
    }
  }

  // A render callback for FieldBlock's `control`, not a component.
  // eslint-disable-next-line react/display-name
  const select = (key, options, { placeholder, title, disabled } = {}) => (p) => (
    <ResponsiveSelect
      id={p.id}
      invalid={Boolean(p['aria-invalid'])}
      aria-describedby={p['aria-describedby']}
      value={form[key] || undefined}
      onValueChange={set(key)}
      placeholder={placeholder}
      title={title}
      disabled={disabled}
      options={options}
    />
  )

  const formCol = (
    <>
      <GroupCard title={t('groups.personal')}>
        <Row>
          <FieldBlock
            name="fullName"
            label={t('fields.fullName')}
            error={err('fullName')}
            control={(p) => <Input {...p} value={form.fullName} onChange={(e) => set('fullName')(e.target.value)} autoComplete="off" />}
          />
        </Row>
        <Separator />
        <Row two>
          <FieldBlock
            name="nationalId"
            label={t('fields.nationalId')}
            error={err('nationalId')}
            control={(p) => (
              <Input {...p} dir="ltr" inputMode="numeric" maxLength={10} className="text-start tabular-nums" value={form.nationalId} onChange={(e) => set('nationalId')(e.target.value.replace(/[^\d٠-٩]/g, ''))} autoComplete="off" />
            )}
          />
          <FieldBlock
            name="dob"
            label={t('fields.dob')}
            error={err('dob')}
            hint={form.dob ? t('fields.dobHint', { date: formatGregorian(form.dob, locale), age: age ?? 0 }) : undefined}
            control={(p) => (
              <DateField
                id={p.id}
                invalid={Boolean(p['aria-invalid'])}
                aria-describedby={p['aria-describedby']}
                calendar="hijri"
                value={form.dob || undefined}
                onChange={set('dob')}
                today={DEMO_TODAY}
                maxDate={DEMO_TODAY}
              />
            )}
          />
        </Row>
        <Separator />
        <Row two>
          <FieldBlock name="sex" label={t('fields.sex')} control={select('sex', ['f', 'm'].map((k) => ({ value: k, label: t(`options.sex.${k}`) })), { title: t('fields.sex') })} />
          <FieldBlock
            name="nationality"
            label={t('fields.nationality')}
            control={select('nationality', NATIONALITIES.map((k) => ({ value: k, label: t(`options.nationality.${k}`, { gender }) })), { title: t('fields.nationality') })}
          />
        </Row>
      </GroupCard>

      <GroupCard title={t('groups.contact')}>
        <Row two>
          <FieldBlock
            name="mobile"
            label={t('fields.mobile')}
            error={err('mobile')}
            control={(p) => <PhoneInput {...p} aria-label={undefined} value={form.mobile} onChange={(e) => set('mobile')(e.target.value)} />}
          />
          <FieldBlock name="prefers" label={t('fields.prefers')} control={select('prefers', PREFERS.map((k) => ({ value: k, label: t(`options.prefers.${k}`) })), { title: t('fields.prefers') })} />
        </Row>
        <Separator />
        <Row>
          <FieldBlock
            name="alt"
            label={t('fields.alt')}
            control={(p) => <Input {...p} value={form.alt} placeholder={t('fields.altPlaceholder')} onChange={(e) => set('alt')(e.target.value)} autoComplete="off" />}
          />
        </Row>
      </GroupCard>

      <GroupCard title={t('groups.address')} data-tour="beneficiary-groups">
        <Row two>
          <FieldBlock
            name="city"
            label={t('fields.city')}
            control={select('city', BEN_CITIES.map((c) => ({ value: c.key, label: pick(c.name, locale) })), { title: t('fields.city'), placeholder: t('fields.cityPlaceholder') })}
          />
          <FieldBlock
            name="district"
            label={t('fields.district')}
            control={select('district', (city?.districts ?? []).map((d) => ({ value: d.key, label: pick(d.name, locale) })), {
              title: t('fields.district'),
              placeholder: t('fields.districtPlaceholder'),
              disabled: !city,
            })}
          />
        </Row>
        <Separator />
        <Row>
          <FieldBlock
            name="address"
            label={t('fields.address')}
            control={(p) => <Input {...p} dir="ltr" className="text-start uppercase" maxLength={12} value={form.address} onChange={(e) => set('address')(e.target.value)} autoComplete="off" />}
          />
        </Row>
      </GroupCard>

      {social ? (
        <GroupCard title={t('groups.social')} description={t('groups.socialDesc')}>
          <Row two>
            <FieldBlock
              name="income"
              label={t('fields.income')}
              error={err('income')}
              control={(p) => (
                <CurrencyInput
                  {...p}
                  dir="ltr"
                  placeholder="0"
                  value={incomeText}
                  onChange={(e) => {
                    const clean = cleanAmount(e.target.value)
                    setIncomeText(groupThousands(clean))
                    const n = Number(clean)
                    // «.» alone isn't a number: keep null (validation flags it via incomeText), never NaN.
                    setForm((f) => ({ ...f, income: clean && Number.isFinite(n) ? sar(n) : null, incomeText: clean }))
                    if (errors.income) setErrors((x) => ({ ...x, income: undefined }))
                  }}
                />
              )}
            />
            <FieldBlock
              name="household"
              label={t('fields.household')}
              error={err('household')}
              control={(p) => <Input {...p} dir="ltr" inputMode="numeric" maxLength={2} className="text-start tabular-nums" value={form.household} onChange={(e) => set('household')(e.target.value)} />}
            />
          </Row>
          <Separator />
          <Row>
            <FieldBlock
              name="insurance"
              label={t('fields.insurance')}
              control={select('insurance', ['none', 'has'].map((k) => ({ value: k, label: t(`options.insurance.${k}`, { gender }) })), {
                title: t('fields.insurance'),
                placeholder: t('fields.insurancePlaceholder'),
              })}
            />
          </Row>
        </GroupCard>
      ) : null}

      <Card className="gap-2 md:px-6 md:py-5">
        <ChoiceRow id={fid('consent')} data-tour="beneficiary-consent" label={t('consent')} checked={form.consent} onCheckedChange={(v) => set('consent')(v === true)} className="max-lg:min-h-11" />
        {!form.consent ? (
          <p id={consentHintId} className="type-caption text-muted-foreground">
            {t('consentHint')}
          </p>
        ) : null}
      </Card>
    </>
  )

  const saveLabel = t(mode === 'edit' ? 'actions.saveEdit' : 'actions.saveNew')
  const actions = (
    <div className="flex flex-wrap items-center justify-end gap-3">
      {primaryRightmost(
        [
          <Button key="cancel" asChild variant="outline" className="max-lg:min-h-11">
            <Link href={backHref}>{t('actions.cancel')}</Link>
          </Button>,
          <MaybeBlocked
            key="save"
            type="button"
            data-tour="beneficiary-save"
            label={saveLabel}
            reason={canSave ? null : tc('errors.forbidden')}
            disabled={!form.consent}
            aria-describedby={!form.consent ? consentHintId : undefined}
            onClick={save}
            className="max-lg:min-h-11"
          >
            {saveLabel}
          </MaybeBlocked>,
        ],
        locale,
      )}
    </div>
  )

  const side = (
    <div className="flex flex-col gap-4">
      {errorCount > 0 ? (
        <Alert variant="destructive" live>
          <AlertTitle>{t('errorsAlert', { count: errorCount })}</AlertTitle>
        </Alert>
      ) : null}
      <WhyCard />
    </div>
  )

  return (
    <div className="grid grid-cols-1 gap-6 [grid-template-areas:'form'_'side'_'actions'] max-md:gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:[grid-template-areas:'form_side'_'actions_side']">
      <div className="flex min-w-0 flex-col gap-4 [grid-area:form]">{formCol}</div>
      <div className="min-w-0 [grid-area:side] lg:self-start">{side}</div>
      <div className="min-w-0 [grid-area:actions]">{actions}</div>
    </div>
  )
}

/** mode: 'new' | 'edit'. */
export function BeneficiaryFormPage({ mode }) {
  const pathname = usePathname()
  const t = useTranslations()
  const locale = useLocale()
  const hydrated = useHydrated()
  const m = matchRoute(pathname)
  const state = useStore()
  const exists = m ? recordExists(state, m.route.path, m.params) : false
  const labels = m ? labelsFor(state, m.route.path, m.params, locale, t) : {}
  const b = mode === 'edit' && m ? findBeneficiary(state, m.params.id) : null
  const router = useRouter()
  const { allowed: canEdit } = useCan('editBeneficiaries')
  const awayHref = mode === 'edit' && b ? `/beneficiaries/${encodeURIComponent(b.id)}` : '/beneficiaries'

  // Privacy (review #1): without `editBeneficiaries` the form (full national ID + mobile) never renders; the page
  // sends the user to the profile (edit) or the list (new). Deferred a tick so a `?as=` switch (StoreBoot) lands first.
  React.useEffect(() => {
    if (!hydrated || canEdit) return undefined
    const timer = setTimeout(() => {
      if (!can(currentUser(getState()), 'editBeneficiaries')) router.replace(awayHref)
    }, 0)
    return () => clearTimeout(timer)
  }, [hydrated, canEdit, awayHref, router])

  if (!m) return <NotFoundView />
  if (mode === 'edit' && (!exists || !b)) {
    if (!hydrated) return <StateSkeleton kind="settings" />
    return <NotFoundView />
  }
  return (
    <PageStack>
      <RouteTop crumbLabels={labels} />
      {hydrated && canEdit ? (
        <FormBody key={`${mode}-${b?.id ?? 'new'}-${locale}`} mode={mode} b={b} initial={mode === 'edit' ? formFromBeneficiary(b, locale) : emptyBeneficiaryForm()} />
      ) : (
        <StateSkeleton kind="settings" />
      )}
    </PageStack>
  )
}
