'use client'

// Showcase F3 — Records, people & charts compositions (Wave 0, brief §5a; WAVE0_MAP §4.14–4.16).
// File C ILMw6edxq16ccii1aKF5tt. Copy word for word from Figma; lines marked "gap copy" are not drawn and are reported.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { Section, Demo, useL } from '@/components/ds-showcase/kit'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  PermissionMatrix,
  RoleCards,
  VerticalBars,
  HorizontalBars,
  Donut,
  SendToBeneficiary,
  SendToBeneficiaryPanel,
} from '@/components/portal/compositions/records'

const ROLE_COUNTS = { admin: 1, caseManager: 3, finance: 2, committee: 4, viewer: 1 }

// Reports 1448 so far (C 2024:1051): thousands of SAR, Rajab = "so far" (chart-2).
const MONTHS = [
  { key: 'muh', ar: 'محرم', en: 'Muh', value: 48.2 },
  { key: 'saf', ar: 'صفر', en: 'Saf', value: 61.9 },
  { key: 'rab1', ar: 'ربيع 1', en: 'Rab I', value: 55.3 },
  { key: 'rab2', ar: 'ربيع 2', en: 'Rab II', value: 72.4 },
  { key: 'jum1', ar: 'جمادى 1', en: 'Jum I', value: 64.1 },
  { key: 'jum2', ar: 'جمادى 2', en: 'Jum II', value: 68.35 },
  { key: 'raj', ar: 'رجب', en: 'Raj', value: 42.4, current: true },
]

// C 2024:1115
const SPECIALTIES = [
  { key: 'ortho', ar: 'العظام', en: 'Orthopaedics', value: 6 },
  { key: 'cardio', ar: 'القلب', en: 'Cardiology', value: 4 },
  { key: 'eye', ar: 'العيون', en: 'Ophthalmology', value: 4 },
  { key: 'dental', ar: 'الأسنان', en: 'Dentistry', value: 3 },
  { key: 'physio', ar: 'العلاج الطبيعي', en: 'Physiotherapy', value: 3 },
  { key: 'other', ar: 'تخصصات ثانية', en: 'Other specialties', value: 3 },
]

// Beneficiary B-0128 (C 2009:7724): SMS + WhatsApp (preferred), no email, no app account.
const MOHAMMED = { id: 'B-0128', mobile: '0501234237', email: null, hasApp: false, preferred: 'whatsapp', gender: 'male' }
// Gap data: no mobile and no email, but an app account → only Printed + app; Send waits until Printed is ticked.
const HESSA = { id: 'B-0142', mobile: null, email: null, hasApp: true, gender: 'female' }

export function ShowcaseF3() {
  const L = useL()
  const t = useTranslations('portal.records')
  const [log, setLog] = React.useState('')

  const monthly = MONTHS.map((m) => ({ key: m.key, label: L(m), value: m.value, current: m.current }))
  const specialties = SPECIALTIES.map((s) => ({ key: s.key, label: L(s), value: s.value }))
  const casesText = (d) => t('charts.cases', { count: d.value, n: String(d.value) })
  const chose = [
    { key: 'direct', label: L({ ar: 'اختيار مباشر', en: 'Chosen directly' }), value: 14 },
    { key: 'committee', label: L({ ar: 'عبر اللجنة', en: 'Through the committee' }), value: 9 },
  ]

  const items = [
    {
      value: 'appointment-code',
      label: L({ ar: 'الموعد وكود الحضور', en: 'Appointment and attendance code' }),
      message: L({
        ar: 'هلا محمد، موعد زراعة الأسنان يوم الأحد 13 رجب الساعة 10:30 الصبح في مركز ابتسامة نجد بحي النرجس. كود الحضور 4827، ورّه للاستقبال مع هويتك. جمعية وصل الصحية.',
        en: 'Hi Mohammed, your dental implant appointment is on Sunday 13 Rajab at 10:30 AM at Najd Smile Dental Centre, Al-Narjis. Your attendance code is 4827; show it at reception with your ID. Wasl Health Charity.',
      }),
    },
    {
      // gap copy
      value: 'appointment',
      label: L({ ar: 'الموعد بس', en: 'Appointment only' }),
      message: L({
        ar: 'هلا محمد، موعد زراعة الأسنان يوم الأحد 13 رجب الساعة 10:30 الصبح في مركز ابتسامة نجد بحي النرجس. جمعية وصل الصحية.',
        en: 'Hi Mohammed, your dental implant appointment is on Sunday 13 Rajab at 10:30 AM at Najd Smile Dental Centre, Al-Narjis. Wasl Health Charity.',
      }),
    },
  ]
  // gap copy
  const hessaItems = [
    {
      value: 'appointment',
      label: L({ ar: 'الموعد بس', en: 'Appointment only' }),
      message: L({
        ar: 'هلا حصة، موعد العلاج الطبيعي يوم الثلاثاء 15 رجب الساعة 4:00 العصر في مركز حركة للعلاج الطبيعي. جمعية وصل الصحية.',
        en: 'Hi Hessa, your physiotherapy appointment is on Tuesday 15 Rajab at 4:00 PM at Haraka Physiotherapy Centre. Wasl Health Charity.',
      }),
    },
  ]
  const mohammed = { ...MOHAMMED, name: L({ ar: 'محمد العنزي', en: 'Mohammed Al-Anazi' }) }
  const hessa = { ...HESSA, name: L({ ar: 'حصة الدوسري', en: 'Hessa Al-Dosari' }) }
  const onSend = ({ item, channels }) => setLog(`onSend → { item: "${item?.value}", channels: [${channels.join(', ')}] }`)

  return (
    <div>
      {/* ---------------- Permission matrix + role cards ---------------- */}
      <Section
        id="permission-matrix"
        title={L({ ar: 'الأدوار والصلاحيات', en: 'Roles and permissions' })}
        figma="C 2016:1260 · cards 2016:1562 · matrix 2016:1613 (EN 2019:6586)"
        code="portal/compositions/records/permission-matrix.jsx · charity-permissions.js"
      >
        <Demo label={L({ ar: 'بطاقات الأدوار · 5 بالصف عند 1440', en: 'Role cards · 5 per row at 1440' })} className="block">
          <RoleCards counts={ROLE_COUNTS} />
        </Demo>
        <Alert variant="info">
          <AlertDescription className="type-label-sm">{t('matrix.addOnNote')}</AlertDescription>
        </Alert>
        <Demo
          label={L({ ar: 'تحت 1024 يتمرر الجدول بالعرض وعمود الصلاحية ثابت', en: 'Below 1024 the table scrolls sideways; the permission column stays put' })}
          className="block"
        >
          <PermissionMatrix />
        </Demo>
      </Section>

      {/* ---------------- Charts ---------------- */}
      <Section
        id="report-charts"
        title={L({ ar: 'رسوم التقارير', en: 'Report charts' })}
        figma="C Reports 2024:602 · bars 2024:1051 · donut 2024:1092 · specialty 2024:1115 (EN 2027:1983)"
        code="portal/compositions/records/charts.jsx · chart-1 / chart-2, never gold"
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <VerticalBars
              title={L({ ar: 'الصرف حسب الشهر', en: 'Spending by month' })}
              description={L({ ar: 'بالألف ريال', en: 'In thousands of SAR' })}
              footer={L({ ar: 'رجب حتى الآن · أعلى شهر ربيع الآخر 72,400 ر.س', en: 'Rajab so far · highest month Rabi II, SAR 72,400' })}
              data={monthly}
              tableHeaders={[t('charts.tableHeaders.month'), t('charts.tableHeaders.amount')]}
            />
          </div>
          <Donut
            title={L({ ar: 'كيف اخترتوا المزود', en: 'How you chose the provider' })}
            data={chose}
            total="23"
            totalLabel={L({ ar: 'حالة مكتملة', en: 'cases' })}
            legendValue={casesText}
            footer={L({ ar: 'اللجنة تراجع الحالات فوق 50,000 ر.س.', en: 'The committee reviews cases above SAR 50,000.' })}
            tableHeaders={[t('charts.tableHeaders.way'), t('charts.tableHeaders.cases')]}
          />
          <div className="lg:col-span-2">
            <HorizontalBars
              title={L({ ar: 'الحالات حسب التخصص', en: 'Cases by specialty' })}
              description={L({ ar: 'عدد الحالات المكتملة', en: 'Number of completed cases' })}
              footer={L({ ar: 'العظام أكثر تخصص طلبتوه هالفترة.', en: 'Orthopaedics was your most requested specialty.' })}
              data={specialties}
              tableHeaders={[t('charts.tableHeaders.specialty'), t('charts.tableHeaders.cases')]}
            />
          </div>
        </div>
      </Section>

      {/* ---------------- Send to beneficiary ---------------- */}
      <Section
        id="send-to-beneficiary"
        title={L({ ar: 'أرسل للمستفيد', en: 'Send to beneficiary' })}
        figma="C 2009:7724 (EN 2011:16847)"
        code="portal/compositions/records/send-to-beneficiary.jsx · Dialog ≥ md, Bottom Sheet below"
      >
        <Demo label={L({ ar: 'B-0128 · الإطار كما في Figma (بدون غطاء)', en: 'B-0128 · the Figma frame, inline (no overlay)' })} className="block">
          <SendToBeneficiaryPanel beneficiary={mohammed} items={items} onSend={onSend} className="max-w-[512px]" />
        </Demo>
        <Demo label={L({ ar: 'الحوار الحقيقي · Bottom Sheet تحت 768', en: 'The real dialog · Bottom Sheet below 768' })}>
          <SendToBeneficiary
            beneficiary={mohammed}
            items={items}
            onSend={onSend}
            trigger={
              <Button>
                <Icon name="send-2" size={16} />
                {t('send.title', { name: mohammed.name })}
              </Button>
            }
          />
          <SendToBeneficiary
            beneficiary={hessa}
            items={hessaItems}
            onSend={onSend}
            trigger={
              <Button variant="outline">
                <Icon name="send-2" size={16} />
                {L({ ar: 'بدون جوال ولا إيميل (B-0142)', en: 'No mobile or email (B-0142)' })}
              </Button>
            }
          />
        </Demo>
        {log && (
          <p className="type-caption text-muted-foreground" dir="ltr" role="status">
            {log}
          </p>
        )}
      </Section>
    </div>
  )
}
