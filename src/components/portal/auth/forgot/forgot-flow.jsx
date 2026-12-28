'use client'

// Forgot password = one route, three steps (Figma A: Forgot 19:6971, Verify 19:7294, New password 19:7626 + 768/EN twins;
// WAVE2_AUTH_MAP §3.9–3.11, toasts §4.4). The step lives in the URL query so reload / Back work:
//   /forgot-password            → Forgot (email or mobile)
//   /forgot-password?step=verify → Verify (needs a sent code in the store, else falls back to Forgot)
//   /forgot-password?step=new    → New password (needs a verified code, else falls back to Forgot)
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { Link, useRouter } from '@/i18n/navigation'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldLabel, FieldError } from '@/components/ui/field'
import { PasswordInput } from '@/components/nabdi/password-input'
import { OtpField } from '@/components/nabdi/otp-field'
import { notify } from '@/components/nabdi/notify'
import { useStore, useHydrated } from '@/lib/store/use-store'
import { cn } from '@/lib/utils'
import {
  requestReset,
  verifyResetCode,
  resendCode,
  RESEND_SECONDS,
  PASSWORD_RULES,
  passwordOk,
  setNewPassword,
  mobileEnd,
} from '@/lib/domain/auth'
import { AuthLayout, AuthTitle, AuthCard } from '../auth-layout'

const DEMO_IDENTIFIER = '0551 234 876'
/** Keep an email LTR inside Arabic text (LRI … PDI). */
const ltr = (v) => `\u2066${v}\u2069`

/** «أرسلنا الرمز» toast: mobile → last 3 digits, email → the address. */
function useCodeToast() {
  const t = useTranslations('auth.toasts')
  return (identifier) => {
    const last = mobileEnd(identifier)
    if (last) notify.info(t('codeMobile.title'), { description: t('codeMobile.body', { last }) })
    else notify.info(t('codeEmail.title'), { description: t('codeEmail.body', { email: ltr(identifier.trim()) }) })
  }
}

/** Back button with the directional arrow (AR points right, EN left: `arrow-left` mirrors in RTL). */
function BackButton({ children, ...props }) {
  return (
    <Button variant="outline" className="w-full" {...props}>
      <Icon name="arrow-left" size={16} />
      {children}
    </Button>
  )
}

/* ---------------- (a) Forgot ---------------- */

function ForgotStep({ initial, onSent }) {
  const t = useTranslations('auth.forgot')
  const codeToast = useCodeToast()
  const [identifier, setIdentifier] = React.useState(initial || DEMO_IDENTIFIER)
  const [error, setError] = React.useState(false)
  const onSubmit = (e) => {
    e.preventDefault()
    const v = identifier.trim()
    if (!v) {
      setError(true)
      document.getElementById('forgot-identifier')?.focus()
      return
    }
    requestReset(v)
    codeToast(v)
    onSent()
  }
  return (
    <>
      <AuthTitle title={t('title')} sub={t('sub')} />
      <AuthCard>
        <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
          <Field data-invalid={error || undefined} data-tour="forgot-identifier">
            <FieldLabel htmlFor="forgot-identifier">{t('identifier')}</FieldLabel>
            <Input
              id="forgot-identifier"
              name="identifier"
              dir="ltr"
              className="text-start rtl:text-end"
              autoComplete="username"
              value={identifier}
              aria-invalid={error || undefined}
              aria-describedby={error ? 'forgot-identifier-error' : undefined}
              onChange={(e) => {
                setIdentifier(e.target.value)
                if (error && e.target.value.trim()) setError(false)
              }}
            />
            {error ? <FieldError id="forgot-identifier-error">{t('required')}</FieldError> : null}
          </Field>
          <Button type="submit" className="w-full" data-tour="forgot-send">
            {t('send')}
          </Button>
        </form>
      </AuthCard>
      <Button variant="outline" className="w-full" asChild>
        <Link href="/sign-in" data-tour="forgot-back">
          <Icon name="arrow-left" size={16} />
          {t('backToSignIn')}
        </Link>
      </Button>
    </>
  )
}

/* ---------------- (b) Verify ---------------- */

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function VerifyStep({ identifier, sentAt, onVerified, onBack }) {
  const t = useTranslations('auth.verify')
  const codeToast = useCodeToast()
  const [code, setCode] = React.useState('')
  const [now, setNow] = React.useState(() => Date.now())
  const left = Math.max(0, RESEND_SECONDS - Math.floor((now - (sentAt ?? now)) / 1000))
  React.useEffect(() => {
    if (left <= 0) return undefined
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [left])

  const last = mobileEnd(identifier)
  const sub = last ? t('subMobile', { last }) : t('subEmail', { email: ltr(identifier) })
  const resend = () => {
    resendCode()
    codeToast(identifier)
    setNow(Date.now())
  }
  const onSubmit = (e) => {
    e.preventDefault()
    if (verifyResetCode(code)) onVerified()
  }
  return (
    <>
      <AuthTitle title={t('title')} sub={sub} />
      <AuthCard>
        <form className="flex flex-col items-center gap-5" onSubmit={onSubmit} noValidate data-tour="forgot-code">
          <OtpField value={code} onChange={setCode} autoFocus aria-label={t('codeLabel')} />
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            {left > 0 ? (
              <p className="type-caption text-muted-foreground" aria-live="off">
                {t('resendIn', { time: clock(left) })}
              </p>
            ) : (
              <Button type="button" variant="link" size="sm" onClick={resend}>
                {t('resend')}
              </Button>
            )}
            {last ? (
              <Button type="button" variant="link" size="sm" onClick={onBack} data-tour="forgot-change">
                {t('changeNumber')}
              </Button>
            ) : null}
          </div>
          <Button type="submit" className="w-full" disabled={code.length !== 6}>
            {t('verify')}
          </Button>
        </form>
      </AuthCard>
      <BackButton type="button" onClick={onBack}>
        {t('back')}
      </BackButton>
    </>
  )
}

/* ---------------- (c) New password ---------------- */

function Rule({ met, children }) {
  return (
    <li className={cn('flex items-center gap-2 type-caption', met ? 'text-success' : 'text-muted-foreground')}>
      {met ? (
        <Icon name="tick-circle" size={14} />
      ) : (
        <span aria-hidden className="size-3.5 shrink-0 rounded-full border border-current" />
      )}
      <span>{children}</span>
    </li>
  )
}

function NewPasswordStep({ onSaved }) {
  const t = useTranslations('auth.newPassword')
  const tt = useTranslations('auth.toasts')
  const [password, setPassword] = React.useState('')
  const [confirm, setConfirm] = React.useState('')
  const mismatch = confirm.length > 0 && confirm !== password
  const ready = passwordOk(password) && confirm === password
  const onSubmit = (e) => {
    e.preventDefault()
    if (!ready) return
    onSaved() // navigate first: clearing the reset would drop the page back to the Forgot step for a frame
    setNewPassword()
    notify.success(tt('password.title'), { description: tt('password.body') })
  }
  return (
    <>
      <AuthTitle title={t('title')} sub={t('sub')} />
      <AuthCard>
        <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
          <Field data-tour="forgot-password-new">
            <FieldLabel htmlFor="new-password">{t('password')}</FieldLabel>
            <PasswordInput
              id="new-password"
              name="new-password"
              autoComplete="new-password"
              autoFocus
              value={password}
              aria-describedby="new-password-rules"
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <Field data-invalid={mismatch || undefined}>
            <FieldLabel htmlFor="confirm-password">{t('confirm')}</FieldLabel>
            <PasswordInput
              id="confirm-password"
              name="confirm-password"
              autoComplete="new-password"
              value={confirm}
              aria-invalid={mismatch || undefined}
              aria-describedby={mismatch ? 'confirm-password-error' : undefined}
              onChange={(e) => setConfirm(e.target.value)}
            />
            {mismatch ? <FieldError id="confirm-password-error">{t('mismatch')}</FieldError> : null}
          </Field>
          <ul id="new-password-rules" aria-label={t('rulesLabel')} className="flex flex-col gap-1.5">
            {Object.entries(PASSWORD_RULES).map(([key, rule]) => (
              <Rule key={key} met={rule(password)}>
                {t(`rules.${key}`)}
              </Rule>
            ))}
          </ul>
          <Button type="submit" className="w-full" disabled={!ready} data-tour="forgot-save">
            {t('save')}
          </Button>
        </form>
      </AuthCard>
    </>
  )
}

/* ---------------- flow ---------------- */

function Flow() {
  const router = useRouter()
  const hydrated = useHydrated()
  const asked = useSearchParams().get('step')
  const reset = useStore((s) => s.session?.reset ?? null)

  // Guard the step against the store: no code sent → Forgot; code not verified → no New password.
  const [saved, setSaved] = React.useState(false)
  let step = 'forgot'
  if (asked === 'verify' && reset?.identifier) step = 'verify'
  if ((asked === 'new' && reset?.verified) || saved) step = 'new'

  const go = (next) => router.push(next ? { pathname: '/forgot-password', query: { step: next } } : '/forgot-password')

  if (!hydrated) return <AuthLayout width="form">{null}</AuthLayout>
  return (
    <AuthLayout width="form">
      {step === 'forgot' ? (
        <ForgotStep key="forgot" initial={reset?.identifier} onSent={() => go('verify')} />
      ) : step === 'verify' ? (
        <VerifyStep
          key="verify"
          identifier={reset.identifier}
          sentAt={reset.codeSentAt}
          onVerified={() => go('new')}
          onBack={() => go(null)}
        />
      ) : (
        <NewPasswordStep key="new" onSaved={() => {
            setSaved(true)
            router.replace('/sign-in')
          }} />
      )}
    </AuthLayout>
  )
}

export function ForgotFlow() {
  return (
    <React.Suspense fallback={<AuthLayout width="form">{null}</AuthLayout>}>
      <Flow />
    </React.Suspense>
  )
}
