'use client'

// Team dialogs (WAVE7_TEAM_SETTINGS_MAP §5.1–5.4), all ResponsiveDialog 512 (Bottom Sheet below 768) or Alert Dialog
// 440. One controller: <TeamDialogs dialog={{ kind, id?, committee? }} onClose /> with kind:
//   invite      «ادعُ مستخدم» — Name · Email · Mobile (Input Group Phone) · Role + Gender Selects · committee Checkbox
//               (help = the live threshold) → inviteUser → «أرسلنا الدعوة للمى». Committee «أضف عضو» opens it ticked.
//   role        «غيّر دور أمل الغامدي» — 4 Radio Choice Rows (base roles) + committee Checkbox → changeRole.
//   pause       Alert «توقفون حساب …؟» Outline «لا، خلّه» · Destructive «أوقف الحساب» → pauseUser (Info toast).
//   cancelInvite Alert «تلغون دعوة …؟» → cancelInvite (Info toast) → onDone (back to the list).
//   rule        «عدّلوا قاعدة اللجنة» — Input Group Currency (SAR → halalas) · Decision · Voting window · If incomplete.
// useQuickTeamActions() → { restore(id), resend(id) } with their toasts (no dialog).
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useStore } from '@/lib/store/use-store'
import { getState } from '@/lib/store/store'
import { formatMoney, formatAmount } from '@/lib/money'
import { pick } from '@/lib/format'
import { firstName } from '@/lib/domain/beneficiaries'
import {
  ASSIGNABLE_ROLES,
  DECISIONS,
  ON_INCOMPLETE,
  VOTING_HOURS,
  charityAdmin,
  committeeRule,
  findUser,
  genderOf,
  votesNeeded,
} from '@/lib/domain/team'
import { cancelInvite, changeRole, inviteErrors, inviteUser, parseThreshold, pauseUser, resendInvite, restoreUser, saveCommitteeRule } from '@/lib/domain/team-actions'
import { CHARITY_ROLES } from '@/components/portal/compositions/records/charity-permissions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RadioGroup } from '@/components/ui/radio-group'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from '@/components/nabdi/responsive-dialog'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { CurrencyInput } from '@/components/nabdi/currency-input'
import { PhoneInput } from '@/components/nabdi/phone-input'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { notify } from '@/components/nabdi/notify'
import { toName, useRefusal } from './shared'

const ROLE_BY_KEY = Object.fromEntries(CHARITY_ROLES.map((r) => [r.key, r]))

/** Label + control + (error | hint). control(p) receives id / aria-invalid / aria-describedby. */
function FieldBlock({ id, label, error, hint, control }) {
  const errId = error ? `${id}-error` : undefined
  const hintId = !error && hint ? `${id}-hint` : undefined
  return (
    <Field data-invalid={error ? true : undefined} data-tour={`field-${id}`}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {control({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': errId ?? hintId })}
      {error ? <FieldError id={errId}>{error}</FieldError> : hint ? <FieldDescription id={hintId}>{hint}</FieldDescription> : null}
    </Field>
  )
}

const focusFirst = (prefix, keys, errors) => {
  const first = keys.find((k) => errors[k])
  if (!first) return
  const el = document.getElementById(`${prefix}-${first}`)
  ;(el?.tagName === 'DIV' ? el.querySelector('button, input') : el)?.focus()
}

/* ---------------- invite ---------------- */

const INVITE_KEYS = ['name', 'email', 'mobile', 'role', 'gender']

function InviteBody({ committee: committeeDefault, onClose }) {
  const t = useTranslations('team.dialogs')
  const tt = useTranslations('team')
  const locale = useLocale()
  const threshold = useStore((s) => committeeRule(s).threshold)
  const [form, setForm] = React.useState({ name: '', email: '', mobile: '', role: '', gender: '', committee: Boolean(committeeDefault) })
  const [errors, setErrors] = React.useState({})
  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }
  const err = (k) => (errors[k] ? t(`invite.errors.${errors[k]}`) : undefined)
  const id = (k) => `invite-${k}`

  const submit = () => {
    const errs = inviteErrors(getState(), form)
    if (Object.keys(errs).length) {
      setErrors(errs)
      requestAnimationFrame(() => focusFirst('invite', INVITE_KEYS, errs))
      return
    }
    const res = inviteUser(form)
    if (!res?.ok) {
      if (res?.errors) return setErrors(res.errors)
      notify.error(tt('toasts.failed'), { description: tt(`refusal.${res?.reason === 'role' ? 'role' : 'generic'}`) })
      return
    }
    notify.success(tt('toasts.invited.title', { toName: toName(firstName(res.name), locale) }), { description: tt('toasts.invited.body') })
    onClose()
  }

  const roleOptions = ASSIGNABLE_ROLES.map((k) => ({ value: k, label: pick(ROLE_BY_KEY[k].label, locale) }))
  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('invite.title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('invite.desc')}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <form
          id="invite-form"
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <FieldBlock
            id={id('name')}
            label={t('invite.name')}
            error={err('name')}
            control={(p) => <Input {...p} value={form.name} placeholder={t('invite.namePlaceholder')} autoComplete="off" onChange={(e) => set('name')(e.target.value)} />}
          />
          <FieldBlock
            id={id('email')}
            label={t('invite.email')}
            error={err('email')}
            control={(p) => <Input {...p} type="email" dir="ltr" className="text-start" value={form.email} placeholder="lama@wasl.org.sa" autoComplete="off" onChange={(e) => set('email')(e.target.value)} />}
          />
          <FieldBlock
            id={id('mobile')}
            label={t('invite.mobile')}
            error={err('mobile')}
            hint={t('invite.mobileHelp')}
            control={(p) => <PhoneInput {...p} aria-label={undefined} value={form.mobile} onChange={(e) => set('mobile')(e.target.value)} />}
          />
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <FieldBlock
              id={id('role')}
              label={t('invite.role')}
              error={err('role')}
              control={(p) => (
                <ResponsiveSelect
                  id={p.id}
                  invalid={Boolean(p['aria-invalid'])}
                  aria-describedby={p['aria-describedby']}
                  title={t('invite.role')}
                  placeholder={t('invite.rolePlaceholder')}
                  value={form.role || undefined}
                  onValueChange={set('role')}
                  options={roleOptions}
                />
              )}
            />
            <FieldBlock
              id={id('gender')}
              label={t('invite.gender')}
              error={err('gender')}
              hint={t('invite.genderHelp')}
              control={(p) => (
                <ResponsiveSelect
                  id={p.id}
                  invalid={Boolean(p['aria-invalid'])}
                  aria-describedby={p['aria-describedby']}
                  title={t('invite.gender')}
                  placeholder={t('invite.genderPlaceholder')}
                  value={form.gender || undefined}
                  onValueChange={set('gender')}
                  options={[
                    { value: 'f', label: t('invite.female') },
                    { value: 'm', label: t('invite.male') },
                  ]}
                />
              )}
            />
          </div>
          <ChoiceRow
            control="checkbox"
            data-tour="invite-committee"
            label={t('invite.committee')}
            description={t('invite.committeeDesc', { amount: formatMoney(threshold, locale, { decimals: false }) })}
            checked={form.committee}
            onCheckedChange={(v) => set('committee')(Boolean(v))}
          />
        </form>
      </ResponsiveDialogBody>
      <ResponsiveDialogFooter>
        <Button type="button" variant="outline" onClick={onClose} data-tour="dialog-cancel">
          {t('cancel')}
        </Button>
        <Button type="submit" form="invite-form" data-tour="dialog-confirm">
          {t('invite.submit')}
        </Button>
      </ResponsiveDialogFooter>
    </>
  )
}

/* ---------------- change role ---------------- */

function RoleBody({ user, onClose }) {
  const t = useTranslations('team.dialogs')
  const tt = useTranslations('team')
  const locale = useLocale()
  const refusal = useRefusal()
  const gender = genderOf(user)
  const [role, setRole] = React.useState(user.role ?? '')
  const [committee, setCommittee] = React.useState(Boolean(user.committee))
  const legendId = React.useId()
  const name = pick(user.name, locale)

  const submit = () => {
    const res = changeRole(user.id, { role: role || null, committee })
    if (!res?.ok) {
      notify.error(tt('toasts.failed'), { description: refusal(res?.reason) })
      return
    }
    if (!res.unchanged) notify.success(tt('toasts.role.title', { name: firstName(name) }), { description: tt('toasts.role.body', { gender }) })
    onClose()
  }

  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('role.title', { name })}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('role.desc', { gender })}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <div role="group" aria-labelledby={legendId} className="flex flex-col gap-3">
          <span id={legendId} className="sr-only">
            {t('role.legend')}
          </span>
          <RadioGroup value={role} onValueChange={setRole} className="gap-3" data-tour="role-options">
            {ASSIGNABLE_ROLES.map((k) => (
              <ChoiceRow key={k} control="radio" value={k} label={pick(ROLE_BY_KEY[k].label, locale)} description={pick(ROLE_BY_KEY[k].desc, locale)} />
            ))}
          </RadioGroup>
        </div>
        <ChoiceRow control="checkbox" label={t('role.committee')} description={t('role.committeeDesc', { gender })} checked={committee} onCheckedChange={(v) => setCommittee(Boolean(v))} />
      </ResponsiveDialogBody>
      <ResponsiveDialogFooter>
        <Button type="button" variant="outline" onClick={onClose} data-tour="dialog-cancel">
          {t('cancel')}
        </Button>
        <Button type="button" onClick={submit} disabled={!role && !committee} data-tour="dialog-confirm">
          {t('role.submit')}
        </Button>
      </ResponsiveDialogFooter>
    </>
  )
}

/* ---------------- committee rule ---------------- */

function RuleBody({ onClose }) {
  const t = useTranslations('team.dialogs')
  const tt = useTranslations('team')
  const locale = useLocale()
  const refusal = useRefusal()
  const rule = useStore(committeeRule)
  const admin = useStore(charityAdmin)
  const n = rule.memberIds.length
  const [text, setText] = React.useState(() => formatAmount(rule.threshold, { decimals: 'auto' }))
  const [decision, setDecision] = React.useState(rule.decision)
  const [hours, setHours] = React.useState(String(rule.hours))
  const [onIncomplete, setOnIncomplete] = React.useState(rule.onIncomplete)
  const [error, setError] = React.useState(null)

  const submit = () => {
    const threshold = parseThreshold(text)
    if (!threshold) {
      setError(t('rule.errors.threshold'))
      requestAnimationFrame(() => document.getElementById('rule-threshold')?.focus())
      return
    }
    const res = saveCommitteeRule({ threshold, decision, hours: Number(hours), onIncomplete })
    if (!res?.ok) {
      notify.error(tt('toasts.failed'), { description: refusal(res?.reason) })
      return
    }
    notify.success(tt('toasts.rule.title'), { description: tt('toasts.rule.body') })
    onClose()
  }

  const select = (id, label, value, onChange, options) => (
    <Field data-tour={id}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <ResponsiveSelect id={id} title={label} value={value} onValueChange={onChange} options={options} />
    </Field>
  )

  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('rule.title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('rule.desc')}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <FieldBlock
          id="rule-threshold"
          label={t('rule.threshold')}
          error={error}
          control={(p) => (
            <CurrencyInput
              {...p}
              dir="ltr"
              placeholder="50,000"
              value={text}
              onChange={(e) => {
                setText(e.target.value)
                if (error) setError(null)
              }}
            />
          )}
        />
        {select(
          'rule-decision',
          t('rule.decision'),
          decision,
          setDecision,
          DECISIONS.map((d) => ({ value: d, label: tt(`committee.rule.${d}`, { majority: votesNeeded(d, n), members: n }) })),
        )}
        {select(
          'rule-hours',
          t('rule.window'),
          hours,
          setHours,
          VOTING_HOURS.map((h) => ({ value: String(h), label: t('rule.hours', { hours: h }) })),
        )}
        {select(
          'rule-incomplete',
          t('rule.incomplete'),
          onIncomplete,
          setOnIncomplete,
          ON_INCOMPLETE.map((k) => ({ value: k, label: k === 'admin' ? t('rule.incompleteAdmin', { gender: genderOf(admin) }) : tt('committee.rule.incompleteExtend') })),
        )}
      </ResponsiveDialogBody>
      <ResponsiveDialogFooter>
        <Button type="button" variant="outline" onClick={onClose} data-tour="dialog-cancel">
          {t('cancel')}
        </Button>
        <Button type="button" onClick={submit} data-tour="dialog-confirm">
          {t('rule.submit')}
        </Button>
      </ResponsiveDialogFooter>
    </>
  )
}

/* ---------------- pause / cancel invite (Alert Dialog 440) ---------------- */

function ConfirmBody({ user, kind, onClose, onDone }) {
  const t = useTranslations('team.dialogs')
  const tt = useTranslations('team')
  const locale = useLocale()
  const refusal = useRefusal()
  const gender = genderOf(user)
  const name = pick(user.name, locale)
  const confirm = () => {
    const res = kind === 'pause' ? pauseUser(user.id) : cancelInvite(user.id)
    if (!res?.ok) {
      notify.error(tt('toasts.failed'), { description: refusal(res?.reason) })
      return
    }
    const toast = kind === 'pause' ? 'paused' : 'inviteCancelled'
    notify.info(tt(`toasts.${toast}.title`, { name: firstName(name) }), { description: tt(`toasts.${toast}.body`) })
    onClose()
    onDone?.(kind)
  }
  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>{t(`${kind}.title`, { name })}</AlertDialogTitle>
        <AlertDialogDescription>{t(`${kind}.desc`, { gender })}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel data-tour="dialog-cancel">{t(`${kind}.keep`)}</AlertDialogCancel>
        <AlertDialogAction
          data-tour="dialog-confirm"
          onClick={(e) => {
            e.preventDefault()
            confirm()
          }}
        >
          {t(`${kind}.confirm`)}
        </AlertDialogAction>
      </AlertDialogFooter>
    </>
  )
}

/* ---------------- controller ---------------- */

/** dialog = { kind: 'invite' | 'role' | 'pause' | 'cancelInvite' | 'rule', id?, committee? } | null. onDone(kind) after a confirm. */
export function TeamDialogs({ dialog, onClose, onDone }) {
  const user = useStore((s) => (dialog?.id ? findUser(s, dialog.id) : null))
  // Keep the last user while the closing animation runs (a cancelled invite disappears from the store).
  const [lastUser, setLastUser] = React.useState(user)
  if (user && user !== lastUser) setLastUser(user)
  const shownUser = user ?? lastUser
  const kind = dialog?.kind ?? null
  const close = (open) => !open && onClose()
  const formOpen = kind === 'invite' || kind === 'rule' || (kind === 'role' && Boolean(user))
  return (
    <>
      <ResponsiveDialog open={formOpen} onOpenChange={close}>
        <ResponsiveDialogContent size="default">
          {kind === 'invite' ? <InviteBody committee={dialog.committee} onClose={onClose} /> : null}
          {kind === 'rule' ? <RuleBody onClose={onClose} /> : null}
          {kind === 'role' && user ? <RoleBody user={user} onClose={onClose} /> : null}
        </ResponsiveDialogContent>
      </ResponsiveDialog>
      <AlertDialog open={(kind === 'pause' || kind === 'cancelInvite') && Boolean(user)} onOpenChange={close}>
        <AlertDialogContent tone="destructive" className="max-w-[min(440px,calc(100%-2rem))]">
          {(kind === 'pause' || kind === 'cancelInvite') && shownUser ? <ConfirmBody user={shownUser} kind={kind} onClose={onClose} onDone={onDone} /> : null}
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

/** Restore a paused account / resend an invite, with their toasts. */
export function useQuickTeamActions() {
  const tt = useTranslations('team')
  const locale = useLocale()
  const refusal = useRefusal()
  return React.useMemo(() => {
    const run = (fn, toast) => (id) => {
      const u = findUser(getState(), id)
      const res = fn(id)
      if (!res?.ok) {
        notify.error(tt('toasts.failed'), { description: refusal(res?.reason) })
        return
      }
      const name = firstName(pick(u?.name, locale))
      notify.success(tt(`toasts.${toast}.title`, { name }), { description: tt(`toasts.${toast}.body`, { gender: genderOf(u) }) })
    }
    return { restore: run(restoreUser, 'restored'), resend: run(resendInvite, 'resent') }
  }, [tt, locale, refusal])
}
