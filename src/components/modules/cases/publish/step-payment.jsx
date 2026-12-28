'use client'

// Publish · Step 3 Payment & review (B 2009:6709 / 2009:7911 · EN 2013:16373 / 2013:18203).
// Payment (hold switch · deposit % from the policy · payment method · deposit / rest rows), Committee (required above the
// charity threshold: checked + disabled with the rule; optional below), Review the case («عدّل» → step 1), consent.
// «انشر الحالة» is disabled while the consent is unticked. Side card «بعد النشر» (dates from the deadline).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { pick } from '@/lib/format'
import { formatHijri, formatGregorian } from '@/lib/dates'
import { formatMoney, formatPercent } from '@/lib/money'
import { DEPOSIT_OPTIONS, PAYMENT_METHODS, committeeRequired } from '@/lib/domain/cases'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { GroupCard } from '@/components/portal/compositions/shared/form-group'
import { InfoRows } from '@/components/portal/compositions/cases/case-card'
import { BodyRow, FieldBlock, Row, SideCard, WizardActions, fid } from './form-bits'

function MoneyRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="type-body-sm text-muted-foreground">{label}</span>
      <span className="type-label-sm text-foreground tabular-nums">
        <bdi>{value}</bdi>
      </span>
    </div>
  )
}

export function StepPayment({ form, update, nav, beneficiary, threshold, primary }) {
  const t = useTranslations('cases')
  const tp = useTranslations('cases.publish.payment')
  const ta = useTranslations('cases.publish.side.after')
  const locale = useLocale()
  const set = (key) => (v) => update({ [key]: v })

  const required = committeeRequired(form.budget, threshold)
  const amount = formatMoney(threshold, locale, { decimals: 'auto' })
  const committeeDesc = required
    ? tp('committeeRequired', { amount })
    : form.budget == null
      ? tp('committeeNoBudget', { amount })
      : tp('committeeOptional', { amount })
  const pct = (n) => formatPercent(n, { decimals: 0, locale })
  const dash = t('dash')
  const specialty = form.specialty ? t(`specialties.${form.specialty}`) : dash
  const city = form.city ? t(`cities.${form.city}`) : dash
  const deadlineHijri = form.deadline ? formatHijri(form.deadline, locale) : dash

  const rows = [
    {
      key: 'beneficiary',
      label: tp('rows.beneficiary'),
      value: beneficiary ? tp('beneficiaryHidden', { name: pick(beneficiary.name, locale) }) : dash,
    },
    {
      key: 'procedure',
      label: tp('rows.procedure'),
      value: form.procedure || dash,
    },
    {
      key: 'specialtyCity',
      label: tp('rows.specialtyCity'),
      value: `${specialty} · ${city}`,
    },
    {
      key: 'priority',
      label: tp('rows.priority'),
      value: t(`priority.${form.priority}`),
    },
    { key: 'deadline', label: tp('rows.deadline'), value: deadlineHijri },
    {
      key: 'files',
      label: tp('rows.files'),
      value: tp('filesValue', { n: (form.files ?? []).length }),
    },
  ]

  const side = (
    <SideCard
      title={t('publish.side.afterTitle')}
      items={[
        {
          key: 'notify',
          icon: 'send-2',
          title: ta('notify'),
          desc: ta('notifyDesc', { specialty, city }),
        },
        {
          key: 'sealed',
          icon: 'lock',
          title: ta('sealed'),
          desc: ta('sealedDesc'),
        },
        {
          key: 'open',
          icon: 'calendar-tick',
          title: ta('open', { date: deadlineHijri }),
          desc: form.deadline ? formatGregorian(form.deadline, locale) : undefined,
        },
        {
          key: 'compare',
          icon: 'task',
          title: ta('compare'),
          desc: ta('compareDesc'),
        },
      ]}
    />
  )

  const formCol = (
    <>
      <GroupCard title={tp('group')}>
        <ChoiceRow
          control="switch"
          id={fid('hold')}
          data-tour="case-hold"
          className="max-lg:min-h-11"
          label={tp('hold')}
          description={tp('holdDesc')}
          checked={Boolean(form.hold)}
          onCheckedChange={(v) => set('hold')(v === true)}
        />
        <Separator />
        <Row two>
          <FieldBlock
            name="depositPct"
            label={tp('deposit')}
            hint={tp('depositHint')}
            control={(p) => (
              <ResponsiveSelect
                id={p.id}
                aria-describedby={p['aria-describedby']}
                value={String(form.depositPct)}
                onValueChange={(v) => set('depositPct')(Number(v))}
                title={tp('deposit')}
                options={DEPOSIT_OPTIONS.map((n) => ({
                  value: String(n),
                  label: pct(n),
                }))}
              />
            )}
          />
          <FieldBlock
            name="paymentMethod"
            label={tp('method')}
            control={(p) => (
              <ResponsiveSelect
                id={p.id}
                aria-describedby={p['aria-describedby']}
                value={form.paymentMethod}
                onValueChange={set('paymentMethod')}
                title={tp('method')}
                options={PAYMENT_METHODS.map((k) => ({
                  value: k,
                  label: t(`paymentMethods.${k}`),
                }))}
              />
            )}
          />
        </Row>
        <Separator />
        <MoneyRow label={tp('depositRow')} value={pct(form.depositPct)} />
        <Separator />
        <MoneyRow label={tp('restRow')} value={pct(100 - form.depositPct)} />
      </GroupCard>

      <GroupCard title={tp('committeeGroup')}>
        <ChoiceRow
          id={fid('committee')}
          data-tour="case-committee"
          className="max-lg:min-h-11"
          label={tp('committee')}
          description={committeeDesc}
          checked={required || Boolean(form.committee)}
          controlProps={required ? { disabled: true } : undefined}
          onCheckedChange={(v) => set('committee')(v === true)}
        />
      </GroupCard>

      <GroupCard
        title={tp('reviewGroup')}
        action={
          <Button type="button" variant="outline" size="sm" aria-label={tp('editLabel')} onClick={() => nav.go(1)}>
            <Icon name="edit-2" size={16} aria-hidden="true" />
            <span aria-hidden="true">{tp('edit')}</span>
          </Button>
        }
      >
        <InfoRows rows={rows} />
      </GroupCard>

      <ChoiceRow
        id={fid('consent')}
        data-tour="case-consent"
        className="max-lg:min-h-11"
        label={tp('consent')}
        checked={Boolean(form.consent)}
        onCheckedChange={(v) => set('consent')(v === true)}
      />
    </>
  )

  return (
    <BodyRow
      form={formCol}
      side={side}
      actions={
        <WizardActions primary={{ ...primary, disabled: !form.consent }} back={{ label: t('publish.back'), onClick: () => nav.go(2) }} draft={nav.draft} />
      }
    />
  )
}
