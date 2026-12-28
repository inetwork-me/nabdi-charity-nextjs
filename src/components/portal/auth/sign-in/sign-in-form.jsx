'use client'

// Sign in (Figma A 16:4240 / 16:4879 · EN 23:7897; states: loading 20:8188, error 20:8697). WAVE2_AUTH_MAP §3.1.
// Demo (auth.js): any identifier + a password of 8+ characters opens the seeded charity; a shorter one is the drawn
// "wrong password" state (3 tries, then a 15-minute lock in real minutes).
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { Link, useRouter } from '@/i18n/navigation'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldLabel } from '@/components/ui/field'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { PasswordInput } from '@/components/nabdi/password-input'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { useStore, useHydrated } from '@/lib/store/use-store'
import { attemptSignIn, lockLeft, DEMO_DETAILS } from '@/lib/domain/auth'
import { AuthLayout, AuthTitle, AuthCard } from '../auth-layout'

const FAKE_DELAY = 700
const DEMO_IDENTIFIER = 'noura@wasl.org.sa'

export function SignInForm() {
  const t = useTranslations('auth.signIn')
  const router = useRouter()
  const hydrated = useHydrated()
  const lockedUntil = useStore((s) => s.session?.signIn?.lockedUntil ?? null)
  const [identifier, setIdentifier] = React.useState(DEMO_IDENTIFIER)
  const [password, setPassword] = React.useState(DEMO_DETAILS.password) // drawn filled (16:4240); a short one = the error state
  const [remember, setRemember] = React.useState(true)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState(null) // { reason: 'wrong', triesLeft } | null
  const [now, setNow] = React.useState(() => Date.now())
  const passwordRef = React.useRef(null)
  const timer = React.useRef(null)

  // A lock that is still running (also after a reload): show it, and lift it when the time is up.
  const msLeft = hydrated ? lockLeft({ signIn: { lockedUntil } }, now) : 0
  const locked = msLeft > 0
  React.useEffect(() => {
    if (!locked) return undefined
    const id = window.setInterval(() => setNow(Date.now()), 15000)
    return () => window.clearInterval(id)
  }, [locked])
  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const onSubmit = (e) => {
    e.preventDefault()
    if (loading || locked) return
    setLoading(true)
    timer.current = window.setTimeout(() => {
      const result = attemptSignIn({ identifier, password })
      if (result.ok) {
        router.replace('/')
        return
      }
      setLoading(false)
      setNow(Date.now())
      if (result.reason === 'wrong') {
        setError({ reason: 'wrong', triesLeft: result.triesLeft })
        window.requestAnimationFrame(() => passwordRef.current?.focus())
      } else setError(null)
    }, FAKE_DELAY)
  }

  const alert = locked
    ? t('locked', { minutes: Math.ceil(msLeft / 60000) })
    : error?.reason === 'wrong'
      ? t('wrong', { count: error.triesLeft })
      : null

  return (
    <AuthLayout width="form">
      <AuthTitle title={t('title')} sub={t('sub')} />
      <AuthCard>
        <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
          {alert ? (
            <Alert variant="destructive" icon="info-circle" live>
              <AlertTitle>{alert}</AlertTitle>
            </Alert>
          ) : null}
          <Field>
            <FieldLabel htmlFor="sign-in-identifier">{t('identifier')}</FieldLabel>
            <Input
              id="sign-in-identifier"
              name="identifier"
              dir="ltr"
              className="text-start rtl:text-end"
              autoComplete="username"
              inputMode="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="sign-in-password">{t('password')}</FieldLabel>
            <PasswordInput
              id="sign-in-password"
              name="password"
              ref={passwordRef}
              value={password}
              aria-invalid={error?.reason === 'wrong' && !locked ? true : undefined}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <div className="flex items-center justify-between gap-3">
            <ChoiceRow
              label={t('remember')}
              data-tour="signin-remember"
              checked={remember}
              onCheckedChange={(v) => setRemember(v === true)}
              className="w-auto items-center lg:min-h-0 max-lg:min-h-11"
            />
            <Button variant="link" size="sm" asChild>
              <Link href="/forgot-password" data-tour="signin-forgot">{t('forgot')}</Link>
            </Button>
          </div>
          <Button type="submit" className="w-full" loading={loading} disabled={locked} data-tour="signin-submit">
            {t('submit')}
          </Button>
        </form>
      </AuthCard>
      <div className="flex flex-col items-center gap-3 rounded-xl bg-primary-soft px-6 py-4 text-center">
        <p className="type-body-sm text-foreground">{t('newCharity')}</p>
        <Button variant="outline" className="w-full" asChild>
          <Link href="/register" data-tour="signin-register">
            <Icon name="add" size={16} />
            {t('register')}
          </Link>
        </Button>
      </div>
    </AuthLayout>
  )
}
