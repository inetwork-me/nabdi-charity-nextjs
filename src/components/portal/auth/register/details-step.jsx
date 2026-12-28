'use client'

// Register · Charity details, step 1 of 3 (Figma A 16:5086 / 16:5725 · EN 23:8334; WAVE2_AUTH_MAP §3.2).
// Three Form/Group cards (Charity · Authorised contact · Sign-in details) with Separators between rows; 2 columns from
// 640 up. Values start from the drawn demo values (DEMO_DETAILS). «كمّل» checks detailErrors + the terms.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { DEMO_TODAY } from '@/lib/dates'
import { CITIES, detailErrors, saveDetails, saveForLater, acceptTerms } from '@/lib/domain/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { PasswordInput } from '@/components/nabdi/password-input'
import { DateField } from '@/components/nabdi/date-field'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { ActionRow, GregorianCaption, GroupCard, localized } from './shared'
import { TermsDialog, SavedDialog } from './dialogs'

/** Field order = focus order for the first invalid field. */
const ORDER = ['name', 'licence', 'licenceExpiry', 'city', 'vat', 'fullName', 'jobTitle', 'mobile', 'email', 'nationalId', 'password', 'confirm', 'terms']
const KEYS = ORDER.slice(0, -1)
const LATIN = { licence: 'numeric', vat: 'numeric', mobile: 'tel', email: 'email', nationalId: 'numeric' }
const HINT = { licence: 'licenceHint', vat: 'vatHint', password: 'passwordHint' }
const fid = (key) => `reg-${key}`

function Row({ two = false, children }) {
  return <div className={cn('grid items-start gap-4', two && 'sm:grid-cols-2')}>{children}</div>
}

export function DetailsStep({ reg, go }) {
  const t = useTranslations('auth.register')
  const locale = useLocale()
  const [values, setValues] = React.useState(() => Object.fromEntries(KEYS.map((k) => [k, localized(reg.details?.[k], locale)])))
  const [errors, setErrors] = React.useState({})
  const [termsOpen, setTermsOpen] = React.useState(false)
  const [savedOpen, setSavedOpen] = React.useState(false)

  const set = (key) => (v) => {
    setValues((s) => ({ ...s, [key]: v }))
    saveDetails({ [key]: v }) // write through: the draft survives a language switch or a reload
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const onInput = (key) => (e) => set(key)(e.target.value)

  // What goes to the store: an untouched bilingual value keeps its { ar, en }; an edited one becomes the typed string.
  const normalized = () =>
    Object.fromEntries(
      KEYS.map((k) => {
        const orig = reg.details?.[k]
        return [k, orig && typeof orig === 'object' && localized(orig, locale) === values[k] ? orig : values[k]]
      }),
    )

  const onSubmit = (e) => {
    e.preventDefault()
    const d = normalized()
    const errs = detailErrors(d)
    if (!reg.acceptedTerms) errs.terms = 'terms'
    if (Object.keys(errs).length) {
      setErrors(errs)
      const first = ORDER.find((k) => errs[k])
      document.getElementById(fid(first))?.focus()
      return
    }
    saveDetails(d)
    go(2)
  }

  const onSaveLater = () => {
    saveForLater(normalized())
    setSavedOpen(true)
  }

  const setTerms = (yes) => {
    acceptTerms(yes)
    if (yes && errors.terms) setErrors((e) => ({ ...e, terms: undefined }))
  }

  /** One field: label + control + hint (or the error in its place) + an optional extra line (the Gregorian caption). */
  const field = (key, control, extra) => {
    const err = errors[key]
    const hintId = HINT[key] ? `${fid(key)}-hint` : undefined
    const errId = err ? `${fid(key)}-error` : undefined
    const describedBy = [err ? errId : hintId, extra ? `${fid(key)}-extra` : null].filter(Boolean).join(' ') || undefined
    return (
      <Field data-invalid={err ? true : undefined}>
        <FieldLabel htmlFor={fid(key)}>{t(`details.${key}`)}</FieldLabel>
        {control({
          id: fid(key),
          'aria-invalid': err ? true : undefined,
          'aria-describedby': describedBy,
        })}
        {extra?.(`${fid(key)}-extra`)}
        {err ? (
          <FieldError id={errId}>{t(`errors.${err}`)}</FieldError>
        ) : hintId ? (
          <FieldDescription id={hintId}>{t(`details.${HINT[key]}`)}</FieldDescription>
        ) : null}
      </Field>
    )
  }

  const text = (key) =>
    field(key, (p) => (
      <Input
        {...p}
        value={values[key]}
        onChange={onInput(key)}
        {...(LATIN[key]
          ? {
              dir: 'ltr',
              className: 'rtl:text-end',
              inputMode: LATIN[key],
              type: key === 'email' ? 'email' : key === 'mobile' ? 'tel' : 'text',
              autoComplete: key === 'email' ? 'email' : key === 'mobile' ? 'tel-national' : 'off',
            }
          : {
              autoComplete: key === 'fullName' ? 'name' : key === 'jobTitle' ? 'organization-title' : key === 'name' ? 'organization' : 'off',
            })}
      />
    ))

  const password = (key) => field(key, (p) => <PasswordInput {...p} value={values[key]} onChange={onInput(key)} autoComplete="new-password" />)

  return (
    <>
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6" data-tour="register-form">
        <GroupCard title={t('details.charity')}>
          <Row>{text('name')}</Row>
          <Separator />
          <Row two>
            {text('licence')}
            {field(
              'licenceExpiry',
              (p) => (
                <DateField
                  id={p.id}
                  invalid={Boolean(p['aria-invalid'])}
                  aria-describedby={p['aria-describedby']}
                  calendar="hijri"
                  value={values.licenceExpiry || undefined}
                  onChange={set('licenceExpiry')}
                  today={DEMO_TODAY}
                  minDate={DEMO_TODAY}
                />
              ),
              (id) => (
                <GregorianCaption id={id} iso={values.licenceExpiry} />
              ),
            )}
          </Row>
          <Separator />
          <Row two>
            {field('city', (p) => (
              <ResponsiveSelect
                id={p.id}
                invalid={Boolean(p['aria-invalid'])}
                aria-describedby={p['aria-describedby']}
                value={values.city || undefined}
                onValueChange={set('city')}
                title={t('details.city')}
                options={CITIES.map((c) => ({
                  value: c,
                  label: t(`details.cities.${c}`),
                }))}
              />
            ))}
            {text('vat')}
          </Row>
        </GroupCard>

        <GroupCard title={t('details.contact')} description={t('details.contactDesc')}>
          <Row two>
            {text('fullName')}
            {text('jobTitle')}
          </Row>
          <Separator />
          <Row two>
            {text('mobile')}
            {text('email')}
          </Row>
          <Separator />
          <Row>{text('nationalId')}</Row>
        </GroupCard>

        <GroupCard title={t('details.signInGroup')}>
          <Row two>
            {password('password')}
            {password('confirm')}
          </Row>
        </GroupCard>

        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <ChoiceRow
              id={fid('terms')}
              className="w-auto min-w-0 flex-1 items-center lg:min-h-0 max-lg:min-h-11"
              label={t('details.terms')}
              checked={Boolean(reg.acceptedTerms)}
              onCheckedChange={(v) => setTerms(v === true)}
              controlProps={{
                'aria-invalid': errors.terms ? true : undefined,
                'aria-describedby': errors.terms ? `${fid('terms')}-error` : undefined,
              }}
            />
            <Button type="button" variant="link" size="sm" onClick={() => setTermsOpen(true)} data-tour="register-terms">
              {t('details.readTerms')}
            </Button>
          </div>
          {errors.terms && <FieldError id={`${fid('terms')}-error`}>{t('errors.terms')}</FieldError>}
        </div>

        <ActionRow wizard>
          <Button type="button" variant="outline" onClick={onSaveLater} data-tour="register-save-later">
            {t('saveLater')}
          </Button>
          <Button type="submit" data-tour="register-continue">
            {t('continue')}
          </Button>
        </ActionRow>

        <div className="flex justify-end">
          <Button variant="link" size="sm" asChild>
            <Link href="/sign-in" data-tour="register-have-account">{t('haveAccount')}</Link>
          </Button>
        </div>
      </form>
      <TermsDialog open={termsOpen} onOpenChange={setTermsOpen} onAgree={() => setTerms(true)} />
      <SavedDialog open={savedOpen} onOpenChange={setSavedOpen} />
    </>
  )
}
