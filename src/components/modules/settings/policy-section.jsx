'use client'

// Settings › Case policy (C 2016:4689 · EN 2019:11604; map §3.8). «الحجز والعربون» (hold Switch row · default
// deposit Select 20–50%) · «العروض» (offer window Select · neutral summary Switch row) · «اللجنة» (the live committee
// rule, Outline sm «عدّلها من اللجنة» → Team › Committee) · «الإضافات والخصوصية» (extras cap 5% fixed by Nabdi ·
// anonymisation Switch locked on: disabled + checked) → Cancel / Save → charity.policy (read by publish defaults and
// payments' caseDepositPct). Saving needs `casePolicy` (admin); finance and others read.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { formatMoney } from '@/lib/money'
import { useStore } from '@/lib/store/use-store'
import { useCan } from '@/lib/domain/session'
import { DEPOSIT_OPTIONS, OFFER_WINDOWS, policyForm } from '@/lib/domain/settings'
import { savePolicy } from '@/lib/domain/settings-actions'
import { committeeRule } from '@/lib/domain/team'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { notify } from '@/components/nabdi/notify'
import { InfoRows } from '@/components/portal/compositions/cases/case-card'
import { GroupCard } from '@/components/portal/compositions/shared/form-group'
import { FieldBlock, ReadOnlyNote, Row, SaveRow, sameJson } from './shared'

export function PolicySection() {
  const t = useTranslations('settings')
  const tp = useTranslations('settings.policy')
  const locale = useLocale()
  const charity = useStore((s) => s.data.charity)
  const rule = useStore(committeeRule)
  const can = useCan('casePolicy').allowed
  const initial = useStore((s) => policyForm(s.data.charity), sameJson)
  const [form, setForm] = React.useState(initial)
  const [base, setBase] = React.useState(initial)
  if (base !== initial) {
    setBase(initial)
    setForm(initial)
  }
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  const save = () => {
    const res = savePolicy(form)
    if (!res?.ok) return notify.error(t('toasts.failed'), { description: t('toasts.role') })
    notify.success(t('toasts.policySaved.title'), { description: t('toasts.policySaved.body') })
  }
  // A render callback for FieldBlock's `control`, not a component.
  // eslint-disable-next-line react/display-name
  const select = (k, options, title) => (p) => (
    <ResponsiveSelect id={p.id} aria-describedby={p['aria-describedby']} title={title} value={String(form[k])} onValueChange={(v) => set(k)(Number(v))} options={options} disabled={!can} />
  )
  const committeeKey = rule.decision === 'unanimous' ? 'committeeUnanimous' : 'committeeMajority'
  return (
    <>
      {!can ? <ReadOnlyNote /> : null}
      <GroupCard title={tp('hold')}>
        <ChoiceRow control="switch" data-tour="policy-hold" label={tp('holdLabel')} description={tp('holdDesc')} checked={form.holdByDefault} onCheckedChange={(v) => set('holdByDefault')(Boolean(v))} disabled={!can} />
        <Separator />
        <Row two>
          <FieldBlock
            name="deposit"
            label={tp('deposit')}
            hint={tp('depositHelp')}
            control={select('depositPct', DEPOSIT_OPTIONS.map((n) => ({ value: String(n), label: `${n}%` })), tp('deposit'))}
          />
        </Row>
      </GroupCard>
      <GroupCard title={tp('offers')}>
        <Row two>
          <FieldBlock name="window" label={tp('window')} control={select('offerWindowDays', OFFER_WINDOWS.map((n) => ({ value: String(n), label: tp('days', { days: n }) })), tp('window'))} />
        </Row>
        <Separator />
        <ChoiceRow control="switch" data-tour="policy-summary" label={tp('summaryLabel')} description={tp('summaryDesc')} checked={form.neutralSummary} onCheckedChange={(v) => set('neutralSummary')(Boolean(v))} disabled={!can} />
      </GroupCard>
      <GroupCard title={tp('committee')}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="type-label text-foreground">{tp('committeeLine', { amount: formatMoney(rule.threshold, locale, { decimals: false }) })}</span>
            <span className="type-body-sm text-muted-foreground">{tp(committeeKey, { majority: rule.majority, members: rule.memberIds.length })}</span>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/team?tab=committee" data-tour="policy-committee">
              {tp('committeeEdit')}
              <Icon name="arrow-right" size={16} aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </GroupCard>
      <GroupCard title={tp('extras')} data-tour="policy-extras">
        <InfoRows rows={[{ key: 'cap', label: tp('extrasCap'), value: tp('extrasCapValue', { pct: charity.policy?.extrasCapPct ?? 5 }) }]} />
        <ChoiceRow control="switch" label={tp('anonLabel')} description={tp('anonDesc')} checked disabled />
      </GroupCard>
      <SaveRow onCancel={() => setForm(initial)} onSave={save} canSave={can} dirty={dirty} />
    </>
  )
}
