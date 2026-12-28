'use client'

// Publish · Step 1 Case details (B 2009:5458 / 2009:7133 · EN 2013:14986 / 2013:17050; errors 2009:11219 / EN 2013:23232).
// Groups: Beneficiary · Requested procedure · Offers. «كمّل» checks caseDetailErrors (errors under the fields, focus the
// first invalid). Side card «وش يشوف المزود؟».
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { pick } from '@/lib/format'
import { addDays } from '@/lib/dates'
import { DEMO_TODAY } from '@/lib/clock'
import { sar, formatAmount } from '@/lib/money'
import { CASE_CITIES, PRIORITIES, SPECIALTIES, caseDetailErrors } from '@/lib/domain/cases'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { RadioGroup } from '@/components/ui/radio-group'
import { DateField } from '@/components/nabdi/date-field'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { CurrencyInput } from '@/components/nabdi/currency-input'
import { GregorianCaption, GroupCard } from '@/components/portal/compositions/shared/form-group'
import { BodyRow, FieldBlock, Row, SideCard, WizardActions, fid, focusFirst } from './form-bits'

const ORDER = ['beneficiaryId', 'specialty', 'city', 'procedure', 'deadline', 'budget']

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

// `locked` (editing a case that's taking offers): providers already have its specialty, city and deadline, so those
// fields are read-only here; the deadline moves only through «مدّد الموعد» (logged + providers told).
export function StepDetails({ form, update, beneficiaries, nav, locked = false }) {
  const t = useTranslations('cases')
  const tp = useTranslations('cases.publish.details')
  const ts = useTranslations('cases.publish.side.see')
  const locale = useLocale()
  const [errors, setErrors] = React.useState({})
  const [budgetText, setBudgetText] = React.useState(() => (form.budget != null ? formatAmount(form.budget, { decimals: 'auto' }) : ''))

  const set = (key) => (v) => {
    update({ [key]: v })
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const onContinue = () => {
    const errs = caseDetailErrors(form)
    if (Object.keys(errs).length) {
      setErrors(errs)
      focusFirst(ORDER, errs)
      return
    }
    nav.go(2)
  }

  const err = (key) => (errors[key] ? t(`errors.${errors[key]}`) : undefined)
  const minDeadline = addDays(DEMO_TODAY, 1)

  const options = beneficiaries.map((b) => ({
    value: b.id,
    label: tp('beneficiaryOption', { name: pick(b.name, locale), id: b.id }),
  }))

  const side = (
    <SideCard
      title={t('publish.side.seeTitle')}
      items={[
        {
          key: 'procedure',
          icon: 'tick-circle',
          tone: 'success',
          title: ts('procedure'),
        },
        {
          key: 'ageSex',
          icon: 'tick-circle',
          tone: 'success',
          title: ts('ageSex'),
        },
        {
          key: 'report',
          icon: 'tick-circle',
          tone: 'success',
          title: ts('report'),
        },
        {
          key: 'deadline',
          icon: 'tick-circle',
          tone: 'success',
          title: ts('deadline'),
        },
        {
          key: 'identity',
          icon: 'eye-slash',
          tone: 'destructive',
          title: ts('identity'),
          desc: ts('identityDesc'),
        },
        {
          key: 'budget',
          icon: 'eye-slash',
          tone: 'destructive',
          title: ts('budget'),
          desc: ts('budgetDesc'),
        },
      ]}
    />
  )

  const formCol = (
    <>
      <GroupCard title={tp('beneficiaryGroup')}>
        <Row>
          <FieldBlock
            name="beneficiaryId"
            label={tp('beneficiary')}
            error={err('beneficiaryId')}
            hint={tp('beneficiaryHint')}
            control={(p) => (
              <ResponsiveSelect
                id={p.id}
                invalid={Boolean(p['aria-invalid'])}
                aria-describedby={p['aria-describedby']}
                value={form.beneficiaryId || undefined}
                onValueChange={set('beneficiaryId')}
                placeholder={tp('beneficiaryPlaceholder')}
                title={tp('beneficiary')}
                options={options}
              />
            )}
          />
        </Row>
      </GroupCard>

      <GroupCard title={tp('procedureGroup')}>
        <Row two>
          <FieldBlock
            name="specialty"
            label={tp('specialty')}
            error={err('specialty')}
            control={(p) => (
              <ResponsiveSelect
                id={p.id}
                invalid={Boolean(p['aria-invalid'])}
                aria-describedby={p['aria-describedby']}
                value={form.specialty || undefined}
                onValueChange={set('specialty')}
                disabled={locked}
                placeholder={tp('specialtyPlaceholder')}
                title={tp('specialty')}
                options={SPECIALTIES.map((k) => ({
                  value: k,
                  label: t(`specialties.${k}`),
                }))}
              />
            )}
          />
          <FieldBlock
            name="city"
            label={tp('city')}
            error={err('city')}
            control={(p) => (
              <ResponsiveSelect
                id={p.id}
                invalid={Boolean(p['aria-invalid'])}
                aria-describedby={p['aria-describedby']}
                value={form.city || undefined}
                onValueChange={set('city')}
                disabled={locked}
                placeholder={tp('cityPlaceholder')}
                title={tp('city')}
                options={CASE_CITIES.map((k) => ({
                  value: k,
                  label: t(`cities.${k}`),
                }))}
              />
            )}
          />
        </Row>
        <Separator />
        <Row>
          <FieldBlock
            name="procedure"
            label={tp('procedure')}
            error={err('procedure')}
            control={(p) => <Input {...p} value={form.procedure} onChange={(e) => set('procedure')(e.target.value)} autoComplete="off" />}
          />
        </Row>
        <Separator />
        <Row>
          <FieldBlock
            name="description"
            label={tp('description')}
            control={(p) => <Textarea {...p} rows={3} className="min-h-24" value={form.description} onChange={(e) => set('description')(e.target.value)} />}
          />
        </Row>
        <Separator />
        <div className="flex flex-col gap-2">
          <span id={`${fid('priority')}-label`} className="type-label-sm text-foreground">
            {tp('priority')}
          </span>
          <RadioGroup value={form.priority} onValueChange={set('priority')} aria-labelledby={`${fid('priority')}-label`} className="grid gap-3 sm:grid-cols-2" data-tour="case-priority">
            {PRIORITIES.map((p) => (
              <ChoiceRow key={p} control="radio" id={fid(`priority-${p}`)} value={p} label={t(`priority.${p}`)} className="max-lg:min-h-11" />
            ))}
          </RadioGroup>
        </div>
      </GroupCard>

      <GroupCard title={tp('offersGroup')}>
        <Row two>
          <FieldBlock
            name="deadline"
            label={tp('deadline')}
            error={err('deadline')}
            control={(p) => (
              <DateField
                id={p.id}
                invalid={Boolean(p['aria-invalid'])}
                aria-describedby={p['aria-describedby']}
                calendar="hijri"
                value={form.deadline || undefined}
                onChange={set('deadline')}
                disabled={locked}
                today={DEMO_TODAY}
                minDate={minDeadline}
              />
            )}
            extra={(id) => <GregorianCaption id={id} iso={form.deadline} localized suffix={tp('deadlineSuffix')} />}
          />
          <FieldBlock
            name="budget"
            label={tp('budget')}
            error={err('budget')}
            hint={tp('budgetHint')}
            control={(p) => (
              <CurrencyInput
                {...p}
                dir="ltr"
                placeholder="0"
                value={budgetText}
                onChange={(e) => {
                  const clean = cleanAmount(e.target.value)
                  setBudgetText(groupThousands(clean))
                  set('budget')(clean ? sar(Number(clean)) : null)
                }}
              />
            )}
          />
        </Row>
      </GroupCard>
    </>
  )

  const actions = <WizardActions primary={{ label: t('publish.continue'), onClick: onContinue }} draft={nav.draft} />

  return <BodyRow form={formCol} side={side} actions={actions} />
}
