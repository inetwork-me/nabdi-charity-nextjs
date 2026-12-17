'use client'

// Settings › Notifications (C 2016:5057 · EN 2019:12232; map §3.9). Info Alert («هذي تنبيهاتك أنتِ…», gendered for
// the signed-in user; an admin reads that everyone sets their own) → matrix card (layout of the permission matrix:
// label column + 3 centred 112 columns, sticky label + sideways scroll below 1024) with DS Switch sm cells: 8 events ×
// In portal · Email · SMS → «أوقات الهدوء» (No-SMS window Select + help) → Cancel / Save. Everyone saves their own.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { useStore } from '@/lib/store/use-store'
import { useCurrentUser } from '@/lib/domain/session'
import { CHANNELS, NOTIFICATION_EVENTS, QUIET_HOURS, notificationPrefsFor } from '@/lib/domain/settings'
import { saveNotificationPrefs } from '@/lib/domain/settings-actions'
import { genderOf } from '@/lib/domain/team'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Switch } from '@/components/ui/switch'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { notify } from '@/components/nabdi/notify'
import { GroupCard } from '@/components/portal/compositions/shared/form-group'
import { FieldBlock, Row, SaveRow, sameJson } from './shared'

function PrefsMatrix({ events, onToggle }) {
  const t = useTranslations('settings.notifications')
  const sticky = 'max-lg:sticky max-lg:start-0 max-lg:z-10 max-lg:bg-card'
  return (
    <div data-slot="prefs-matrix" data-tour="prefs-matrix" className="rounded-xl border border-border bg-card px-6 py-2 max-md:px-4">
      <div className="overflow-x-auto" role="region" aria-label={t('matrixCaption')} tabIndex={0}>
        <table className="w-full min-w-[560px] border-collapse lg:table-fixed">
          <caption className="sr-only">{t('matrixCaption')}</caption>
          <colgroup>
            <col className="max-lg:w-[240px]" />
            {CHANNELS.map((c) => (
              <col key={c} className="w-28" />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className={cn('py-3 pe-3 text-start type-label-sm text-muted-foreground', sticky)}>
                {t('event')}
              </th>
              {CHANNELS.map((c) => (
                <th key={c} scope="col" className="px-1 py-3 text-center type-label-sm text-foreground">
                  {t(`channels.${c}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {NOTIFICATION_EVENTS.map((e, i) => (
              <tr key={e} className={cn(i < NOTIFICATION_EVENTS.length - 1 && 'border-b border-border')}>
                <th scope="row" className={cn('py-3 pe-3 text-start type-body-sm font-normal text-foreground', sticky)}>
                  {t(`events.${e}`)}
                </th>
                {CHANNELS.map((c) => (
                  <td key={c} className="px-1 py-3 text-center align-middle">
                    <span className="inline-flex min-h-11 items-center justify-center lg:min-h-0">
                      <Switch
                        size="sm"
                        data-tour={i === 0 && c === CHANNELS[0] ? 'prefs-toggle' : undefined}
                        checked={Boolean(events[e]?.[c])}
                        onCheckedChange={(v) => onToggle(e, c, Boolean(v))}
                        aria-label={t('toggle', { event: t(`events.${e}`), channel: t(`channels.${c}`) })}
                      />
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function NotificationsSection() {
  const t = useTranslations('settings')
  const tn = useTranslations('settings.notifications')
  const me = useCurrentUser()
  const initial = useStore(
    (s) => notificationPrefsFor(s, s.session.userId),
    sameJson,
  )
  const [form, setForm] = React.useState(initial)
  const [base, setBase] = React.useState(initial)
  if (base !== initial) {
    setBase(initial)
    setForm(initial)
  }
  const dirty = JSON.stringify({ e: form.events, q: form.quietHours }) !== JSON.stringify({ e: initial.events, q: initial.quietHours })
  const toggle = (e, c, v) => setForm((f) => ({ ...f, events: { ...f.events, [e]: { ...f.events[e], [c]: v } } }))
  const save = () => {
    const res = saveNotificationPrefs({ events: form.events, quietHours: form.quietHours })
    if (!res?.ok) return notify.error(t('toasts.failed'))
    notify.success(t('toasts.prefsSaved.title'), { description: t('toasts.prefsSaved.body') })
  }
  const gender = genderOf(me)
  const admin = me?.role === 'admin'
  return (
    <>
      <Alert variant="info" data-tour="prefs-scope">
        <AlertDescription>{tn(admin ? 'alertAdmin' : 'alert', { gender })}</AlertDescription>
      </Alert>
      <PrefsMatrix events={form.events} onToggle={toggle} />
      <GroupCard title={tn('quiet')}>
        <Row two>
          <FieldBlock
            name="quiet"
            label={tn('quietField')}
            hint={tn('quietHelp')}
            control={(p) => (
              <ResponsiveSelect
                id={p.id}
                aria-describedby={p['aria-describedby']}
                title={tn('quietField')}
                value={form.quietHours}
                onValueChange={(v) => setForm((f) => ({ ...f, quietHours: v }))}
                options={QUIET_HOURS.map((k) => ({ value: k, label: tn(`quietOptions.${k}`) }))}
              />
            )}
          />
        </Row>
      </GroupCard>
      <SaveRow onCancel={() => setForm(initial)} onSave={save} dirty={dirty} />
    </>
  )
}
