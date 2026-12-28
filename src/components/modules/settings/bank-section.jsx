'use client'

// Settings › Bank account & payment (C 2016:4351 · EN 2019:11010; map §3.7, §5.6–5.7).
// «الحساب البنكي للجمعية»: Soft Success «موثّق» + Outline sm «غيّر الحساب» (editCharity) · desc · Bank · IBAN (masked,
// LTR) · Account name · Verified on. After a change (not drawn): a Warning-tone note «الحساب الجديد ينتظر مراجعة نبضي»
// with the new bank + masked IBAN, badge «ينتظر المراجعة»; refunds keep going to the verified account until then.
// «كيف تدفعون» (read-only: method, Nabdi's account, reference, arrives within) · Info Alert about the OTP.
// Change = one dialog, two steps: (1) Bank Select · IBAN (SA + 22 digits, shows the masked form) · Account name ·
// IBAN certificate (Dropzone) · Info Alert with the admin's masked mobile → «أرسل الرمز»; (2) Dialog sm 400 «اكتبوا
// رمز التحقق» (Input OTP, resend after 0:42) · «رجوع» back to step 1 · «أكّد التغيير». Demo: any 6 digits but 000000.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { formatGregorian, formatHijri } from '@/lib/dates'
import { pick } from '@/lib/format'
import { useStore } from '@/lib/store/use-store'
import { useCan } from '@/lib/domain/session'
import { BANKS, OTP_RESEND_SECONDS, bankErrors, maskIban, validIban } from '@/lib/domain/settings'
import { checkBankChange, confirmBankChange } from '@/lib/domain/settings-actions'
import { genderOf, otpRecipient } from '@/lib/domain/team'
import { Icon } from '@/components/icons'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { OtpField } from '@/components/nabdi/otp-field'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { notify } from '@/components/nabdi/notify'
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from '@/components/nabdi/responsive-dialog'
import { maskMobile } from '@/components/portal/compositions/records'
import { DocRow, Dropzone } from '@/components/portal/compositions/cases/documents'
import { InfoRows } from '@/components/portal/compositions/cases/case-card'
import { GroupCard } from '@/components/portal/compositions/shared/form-group'
import { MaybeBlocked } from '@/components/modules/team/shared'
import { FieldBlock, focusFirst } from './shared'

const Ltr = ({ children }) => <bdi dir="ltr">{children}</bdi>
const ORDER = ['bank', 'iban', 'accountName', 'proof']
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function FormStep({ form, setForm, errors, setErrors, admin, onClose, onNext }) {
  const t = useTranslations('settings')
  const locale = useLocale()
  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }
  const err = (k) => (errors[k] ? t(`bank.errors.${errors[k]}`) : undefined)
  const mobile = admin?.mobile ? maskMobile(admin.mobile) : admin?.mobileMasked ? `‪${admin.mobileMasked}‬` : ''
  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('bankDialog.title')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('bankDialog.desc')}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <FieldBlock
          name="bank"
          label={t('bankDialog.bank')}
          error={err('bank')}
          control={(p) => (
            <ResponsiveSelect
              id={p.id}
              invalid={Boolean(p['aria-invalid'])}
              aria-describedby={p['aria-describedby']}
              title={t('bankDialog.bank')}
              placeholder={t('bankDialog.bankPlaceholder')}
              value={form.bank || undefined}
              onValueChange={set('bank')}
              options={BANKS.map((b) => ({ value: b.key, label: pick(b.name, locale) }))}
            />
          )}
        />
        <FieldBlock
          name="iban"
          label={t('bankDialog.iban')}
          error={err('iban')}
          hint={validIban(form.iban) ? t('bankDialog.ibanHelp', { masked: `⁦${maskIban(form.iban)}⁩` }) : undefined}
          control={(p) => (
            <Input {...p} dir="ltr" className="text-start uppercase tabular-nums" placeholder="SA03 1000 0000 4821 9007 1135" maxLength={34} value={form.iban} onChange={(e) => set('iban')(e.target.value)} autoComplete="off" />
          )}
        />
        <FieldBlock name="accountName" label={t('bankDialog.accountName')} error={err('accountName')} control={(p) => <Input {...p} value={form.accountName} onChange={(e) => set('accountName')(e.target.value)} autoComplete="off" />} />
        <Field data-invalid={errors.proof ? true : undefined}>
          <FieldLabel id="settings-proof-label">{t('bankDialog.proof')}</FieldLabel>
          <div id="settings-proof" aria-labelledby="settings-proof-label">
            <Dropzone multiple={false} title={t('bankDialog.proofDrop')} onFiles={(m) => set('proof')(m[0])} onReject={() => set('proof')(null)} />
          </div>
          {form.proof ? <DocRow dense name={form.proof.name} state="uploaded" /> : null}
          {errors.proof ? <FieldError>{err('proof')}</FieldError> : null}
        </Field>
        <Alert variant="info">
          <AlertDescription>{t('bankDialog.codeAlert', { gender: genderOf(admin), mobile })}</AlertDescription>
        </Alert>
      </ResponsiveDialogBody>
      <ResponsiveDialogFooter>
        <Button type="button" variant="outline" onClick={onClose} data-tour="dialog-cancel">
          {t('cancel')}
        </Button>
        <Button type="button" onClick={onNext} data-tour="bank-send-code">
          {t('bankDialog.sendCode')}
        </Button>
      </ResponsiveDialogFooter>
    </>
  )
}

function OtpStep({ admin, sentAt, onResend, onBack, onConfirm }) {
  const t = useTranslations('settings')
  const locale = useLocale()
  const [code, setCode] = React.useState('')
  const [wrong, setWrong] = React.useState(false)
  const [now, setNow] = React.useState(() => Date.now())
  const left = Math.max(0, OTP_RESEND_SECONDS - Math.floor((now - sentAt) / 1000))
  React.useEffect(() => {
    if (left <= 0) return undefined
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [left])
  const confirm = () => {
    const ok = onConfirm(code)
    if (!ok) setWrong(true)
  }
  return (
    <>
      <ResponsiveDialogHeader>
        <ResponsiveDialogTitle>{t('bankDialog.otpTitle')}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{t('bankDialog.otpDesc', { name: pick(admin?.name, locale) })}</ResponsiveDialogDescription>
      </ResponsiveDialogHeader>
      <ResponsiveDialogBody>
        <form
          id="bank-otp"
          data-tour="bank-otp"
          className="flex flex-col items-center gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (code.length === 6) confirm()
          }}
        >
          <OtpField
            value={code}
            onChange={(v) => {
              setCode(v)
              setWrong(false)
            }}
            invalid={wrong}
            autoFocus
            aria-label={t('bankDialog.otpLabel')}
            aria-describedby={wrong ? 'bank-otp-error' : undefined}
          />
          {wrong ? (
            <p id="bank-otp-error" role="alert" className="type-caption text-destructive">
              {t('bank.errors.code')}
            </p>
          ) : null}
          {left > 0 ? (
            <p className="type-caption text-muted-foreground" aria-live="off">
              {t('bankDialog.resendIn', { time: clock(left) })}
            </p>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onResend()
                setNow(Date.now())
              }}
            >
              {t('bankDialog.resend')}
            </Button>
          )}
        </form>
      </ResponsiveDialogBody>
      <ResponsiveDialogFooter>
        <Button type="button" variant="outline" onClick={onBack}>
          {t('bankDialog.back')}
        </Button>
        <Button type="submit" form="bank-otp" disabled={code.length !== 6} data-tour="dialog-confirm">
          {t('bankDialog.confirm')}
        </Button>
      </ResponsiveDialogFooter>
    </>
  )
}

const EMPTY = { bank: '', iban: '', accountName: '', proof: null }

function ChangeBankDialog({ open, onOpenChange, defaultName, current }) {
  const t = useTranslations('settings')
  const admin = useStore(otpRecipient)
  const [step, setStep] = React.useState('form')
  const [form, setForm] = React.useState({ ...EMPTY, accountName: defaultName })
  const [errors, setErrors] = React.useState({})
  const [sentAt, setSentAt] = React.useState(0)
  const close = (o) => {
    if (!o) {
      setStep('form')
      setForm({ ...EMPTY, accountName: defaultName })
      setErrors({})
    }
    onOpenChange(o)
  }
  const codeToast = () => notify.info(t('toasts.codeSent.title'), { description: t('toasts.codeSent.body') })
  const next = () => {
    const errs = bankErrors(form, current)
    if (Object.keys(errs).length) {
      setErrors(errs)
      requestAnimationFrame(() => focusFirst(ORDER, errs))
      return
    }
    const res = checkBankChange(form)
    if (!res?.ok) return notify.error(t('toasts.failed'), { description: t('toasts.role') })
    setSentAt(Date.now())
    setStep('otp')
    codeToast()
  }
  const confirm = (code) => {
    const res = confirmBankChange(form, code)
    if (!res?.ok) {
      if (res?.reason === 'code') return false
      notify.error(t('toasts.failed'), { description: t('toasts.role') })
      return true
    }
    notify.success(t('toasts.bank.title'), { description: t('toasts.bank.body') })
    close(false)
    return true
  }
  return (
    <ResponsiveDialog open={open} onOpenChange={close}>
      <ResponsiveDialogContent size={step === 'otp' ? 'sm' : 'default'}>
        {step === 'form' ? (
          <FormStep form={form} setForm={setForm} errors={errors} setErrors={setErrors} admin={admin} onClose={() => close(false)} onNext={next} />
        ) : (
          <OtpStep
            admin={admin}
            sentAt={sentAt}
            onResend={() => {
              setSentAt(Date.now())
              codeToast()
            }}
            onBack={() => setStep('form')}
            onConfirm={confirm}
          />
        )}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}

export function BankSection() {
  const t = useTranslations('settings')
  const tb = useTranslations('settings.bank')
  const locale = useLocale()
  const charity = useStore((s) => s.data.charity)
  const admin = useStore(otpRecipient)
  const can = useCan('editCharity').allowed
  const [open, setOpen] = React.useState(false)
  const bank = charity.bank ?? {}
  const pending = bank.status === 'review' ? bank.pending : null
  const twin = (iso) => (iso ? `${formatHijri(iso, locale)} · ${formatGregorian(iso, locale, { month: 'long' })}` : '—')
  const hold = charity.nabdiHold ?? {}
  const sampleCase = 'CH-0321'
  const label = tb('change')
  return (
    <>
      <GroupCard
        title={tb('title')}
        description={tb('desc')}
        data-tour="bank-account"
        action={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Badge variant="success" tone="soft">
              {tb('verified')}
            </Badge>
            <MaybeBlocked variant="outline" size="sm" reason={can ? null : t('adminOnly')} label={label} onClick={() => setOpen(true)} data-tour="bank-change">
              <Icon name="edit-2" size={16} aria-hidden="true" />
              {label}
            </MaybeBlocked>
          </div>
        }
      >
        <InfoRows
          rows={[
            { key: 'bank', label: tb('bank'), value: pick(bank.name, locale) },
            { key: 'iban', label: tb('iban'), value: <Ltr>{bank.ibanMasked}</Ltr> },
            { key: 'name', label: tb('accountName'), value: pick(bank.accountName ?? charity.name, locale) },
            { key: 'verified', label: tb('verifiedOn'), value: twin(bank.verifiedOn) },
          ]}
        />
        {pending ? (
          <Alert variant="warning" icon="clock" data-testid="bank-pending">
            <AlertTitle>{tb('pendingTitle')}</AlertTitle>
            <AlertDescription>{tb('pendingBody', { bank: pick(pending.name, locale), iban: `⁦${pending.ibanMasked}⁩` })}</AlertDescription>
          </Alert>
        ) : null}
      </GroupCard>
      <GroupCard title={tb('howTitle')} data-tour="bank-how">
        <InfoRows
          rows={[
            { key: 'method', label: tb('method'), value: tb('methodValue') },
            {
              key: 'account',
              label: tb('nabdiAccount'),
              value: (
                <>
                  {pick(hold.bank, locale)} · <Ltr>{hold.ibanMasked}</Ltr>
                </>
              ),
            },
            { key: 'ref', label: tb('reference'), value: tb('referenceValue', { id: `⁦${sampleCase}⁩` }) },
            { key: 'arrives', label: tb('arrives'), value: tb('arrivesValue') },
          ]}
        />
      </GroupCard>
      <Alert variant="info">
        <AlertDescription>{tb('otpAlert', { gender: genderOf(admin) })}</AlertDescription>
      </Alert>
      <ChangeBankDialog open={open} onOpenChange={setOpen} defaultName={pick(charity.name, locale)} current={bank} />
    </>
  )
}
