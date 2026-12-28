'use client'

// Settings › Charity info (C 2016:3516 / 768 2016:5499 · EN 2019:9680 / 2019:12930; map §3.5). Form / Group cards:
// «بيانات الجمعية» (name · licence no. | licence expiry Date Field Hijri + Gregorian caption · City | District Selects ·
// VAT) · «الشعار» (tile + Outline sm «غيّر الشعار» → PNG ≤ 2 MB dialog) · «التواصل» (email | phone · website) ·
// «جهة الاتصال الأساسية» (read-only person row, masked mobile) → end row Cancel / Save → «انحفظت التغييرات».
// Editing needs `editCharity` (admin); others see the same fields disabled + a read-only note, Save blocked.
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { DEMO_TODAY } from '@/lib/clock'
import { addDays, formatGregorian } from '@/lib/dates'
import { pick } from '@/lib/format'
import { useStore } from '@/lib/store/use-store'
import { useCan } from '@/lib/domain/session'
import { INFO_CITIES, charityInfoErrors, charityInfoForm } from '@/lib/domain/settings'
import { changeLogo, saveCharityInfo } from '@/lib/domain/settings-actions'
import { findUser } from '@/lib/domain/team'
import { Icon } from '@/components/icons'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { DateField } from '@/components/nabdi/date-field'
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
import { GroupCard } from '@/components/portal/compositions/shared/form-group'
import { IconTile } from '@/components/portal/icon-tile'
import { MaybeBlocked } from '@/components/modules/team/shared'
import { FieldBlock, ReadOnlyNote, Row, SaveRow, focusFirst, sameJson } from './shared'

const ORDER = ['name', 'licenceNo', 'licenceExpires', 'city', 'district', 'vatNo', 'email', 'phone', 'website']
const LOGO_MAX = 2 * 1024 * 1024

function LogoDialog({ open, onOpenChange }) {
  const t = useTranslations('settings')
  const [picked, setPicked] = React.useState(null)
  const close = (o) => {
    if (!o) setPicked(null)
    onOpenChange(o)
  }
  const submit = () => {
    const res = changeLogo(picked)
    if (!res?.ok) return notify.error(t('toasts.failed'), { description: t(res?.reason === 'role' ? 'toasts.role' : 'toasts.failed') })
    notify.success(t('toasts.logo.title'), { description: t('toasts.logo.body') })
    close(false)
  }
  return (
    <ResponsiveDialog open={open} onOpenChange={close}>
      <ResponsiveDialogContent size="default">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>{t('logoDialog.title')}</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>{t('logoDialog.desc')}</ResponsiveDialogDescription>
        </ResponsiveDialogHeader>
        <ResponsiveDialogBody>
          <Dropzone multiple={false} types={['image/png']} maxBytes={LOGO_MAX} title={t('logoDialog.drop')} hint={t('logoDialog.hint')} onFiles={(m) => setPicked(m[0])} onReject={() => setPicked(null)} />
          <div aria-live="polite">{picked ? <DocRow dense name={picked.name} icon="gallery" state="uploaded" /> : null}</div>
        </ResponsiveDialogBody>
        <ResponsiveDialogFooter>
          <Button type="button" variant="outline" onClick={() => close(false)} data-tour="dialog-cancel">
            {t('cancel')}
          </Button>
          <Button type="button" disabled={!picked} onClick={submit} data-tour="dialog-confirm">
            {t('logoDialog.submit')}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}

export function InfoSection() {
  const t = useTranslations('settings')
  const locale = useLocale()
  const charity = useStore((s) => s.data.charity)
  const contact = useStore((s) => findUser(s, s.data.charity.contactUserId))
  const can = useCan('editCharity').allowed
  const initial = useStore((s) => charityInfoForm(s.data.charity), sameJson)
  const [form, setForm] = React.useState(initial)
  const [errors, setErrors] = React.useState({})
  const [logoOpen, setLogoOpen] = React.useState(false)
  // The saved record changed (save, another tab) → start from it again.
  const [base, setBase] = React.useState(initial)
  if (base !== initial) {
    setBase(initial)
    setForm(initial)
  }
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v, ...(k === 'city' ? { district: '' } : {}) }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }
  const err = (k) => (errors[k] ? t(`info.errors.${errors[k]}`) : undefined)
  const city = INFO_CITIES.find((c) => c.key === form.city)

  const save = () => {
    const errs = charityInfoErrors(form)
    if (Object.keys(errs).length) {
      setErrors(errs)
      requestAnimationFrame(() => focusFirst(ORDER, errs))
      return
    }
    const res = saveCharityInfo(form)
    if (!res?.ok) {
      if (res?.errors) return setErrors(res.errors)
      return notify.error(t('toasts.failed'), { description: t('toasts.role') })
    }
    notify.success(t('toasts.saved.title'), { description: t('toasts.saved.body') })
  }
  const cancel = () => {
    setForm(initial)
    setErrors({})
  }

  // Render callbacks for FieldBlock's `control`, not components.
  // eslint-disable-next-line react/display-name
  const input = (k, props = {}) => (p) => <Input {...p} {...props} disabled={!can} value={form[k]} onChange={(e) => set(k)(e.target.value)} autoComplete="off" />
  // eslint-disable-next-line react/display-name
  const select = (k, options, extra = {}) => (p) => (
    <ResponsiveSelect
      id={p.id}
      invalid={Boolean(p['aria-invalid'])}
      aria-describedby={p['aria-describedby']}
      value={form[k] || undefined}
      onValueChange={set(k)}
      options={options}
      disabled={!can || extra.disabled}
      title={extra.title}
      placeholder={extra.placeholder}
    />
  )
  const ltr = { dir: 'ltr', className: 'text-start tabular-nums' }
  const contactGender = contact?.gender === 'm' ? 'male' : 'female'

  return (
    <>
      {!can ? <ReadOnlyNote /> : null}
      <GroupCard title={t('info.details')}>
        <Row>
          <FieldBlock name="name" label={t('info.name')} error={err('name')} control={input('name')} />
        </Row>
        <Separator />
        <Row two>
          <FieldBlock name="licenceNo" label={t('info.licenceNo')} error={err('licenceNo')} control={input('licenceNo', { ...ltr, inputMode: 'numeric' })} />
          <FieldBlock
            name="licenceExpires"
            label={t('info.licenceExpires')}
            error={err('licenceExpires')}
            hint={form.licenceExpires ? formatGregorian(form.licenceExpires, locale, { month: 'long' }) : undefined}
            control={(p) => (
              <DateField
                id={p.id}
                invalid={Boolean(p['aria-invalid'])}
                aria-describedby={p['aria-describedby']}
                calendar="hijri"
                value={form.licenceExpires || undefined}
                onChange={set('licenceExpires')}
                today={DEMO_TODAY}
                minDate={addDays(DEMO_TODAY, 1)}
                disabled={!can}
              />
            )}
          />
        </Row>
        <Separator />
        <Row two>
          <FieldBlock name="city" label={t('info.city')} error={err('city')} control={select('city', INFO_CITIES.map((c) => ({ value: c.key, label: pick(c.name, locale) })), { title: t('info.city') })} />
          <FieldBlock
            name="district"
            label={t('info.district')}
            control={select('district', (city?.districts ?? []).map((d) => ({ value: d.key, label: pick(d.name, locale) })), {
              title: t('info.district'),
              placeholder: t('info.districtPlaceholder'),
              disabled: !city,
            })}
          />
        </Row>
        <Separator />
        <Row>
          <FieldBlock name="vatNo" label={t('info.vatNo')} error={err('vatNo')} control={input('vatNo', { ...ltr, inputMode: 'numeric', maxLength: 15 })} />
        </Row>
      </GroupCard>

      <GroupCard title={t('info.logo')}>
        <div className="flex flex-wrap items-center gap-3">
          <IconTile icon="lovely" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="type-label text-foreground">{t('info.logoTitle')}</span>
            <span className="type-body-sm text-muted-foreground">{charity.logo ? t('info.logoFile', { name: `⁨${charity.logo.name}⁩` }) : t('info.logoDesc')}</span>
          </div>
          <MaybeBlocked variant="outline" size="sm" reason={can ? null : t('adminOnly')} label={t('info.changeLogo')} onClick={() => setLogoOpen(true)} data-tour="settings-logo">
            <Icon name="gallery" size={16} aria-hidden="true" />
            {t('info.changeLogo')}
          </MaybeBlocked>
        </div>
      </GroupCard>

      <GroupCard title={t('info.contact')}>
        <Row two>
          <FieldBlock name="email" label={t('info.email')} error={err('email')} control={input('email', { dir: 'ltr', className: 'text-start', type: 'email' })} />
          <FieldBlock name="phone" label={t('info.phone')} error={err('phone')} control={input('phone', { ...ltr, inputMode: 'tel' })} />
        </Row>
        <Separator />
        <Row>
          <FieldBlock name="website" label={t('info.website')} error={err('website')} control={input('website', { dir: 'ltr', className: 'text-start' })} />
        </Row>
      </GroupCard>

      {contact ? (
        <GroupCard title={t('info.mainContact')} description={t('info.mainContactDesc', { gender: contactGender })}>
          <div className="flex items-center gap-3">
            <Avatar initials={pick(contact.initials, locale)} aria-hidden="true" />
            <div className="flex min-w-0 flex-col">
              <span className="type-label-sm text-foreground">{pick(contact.name, locale)}</span>
              <span className="type-caption text-muted-foreground">
                {pick(contact.title, locale)} · <bdi>{contact.mobile ? maskMobile(contact.mobile) : contact.mobileMasked}</bdi>
              </span>
            </div>
          </div>
        </GroupCard>
      ) : null}

      <SaveRow onCancel={cancel} onSave={save} canSave={can} dirty={dirty} />
      <LogoDialog open={logoOpen} onOpenChange={setLogoOpen} />
    </>
  )
}
