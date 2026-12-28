'use client'

// Publish · Step 2 Medical report (B 2009:6185 / 2009:7515 · EN 2013:15674 / 2013:17619).
// Dropzone (PDF / image ≤ 10 MB, several files) → scanFile per file: findings → «لقينا بيانات شخصية في الملف» (one file
// at a time, the rest wait in a queue); a clean file is added anonymised. DocRows («انخفت البيانات» + «شوف»), success
// check once every file is anonymised. «شوف» opens the picked file (a local object URL) in a new tab; files restored from
// a draft / reload have no local copy, so their row shows no «شوف».
import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { scanFile, anonymise, DOC_MAX_BYTES } from '@/lib/domain/case-actions'
import { caseReportErrors } from '@/lib/domain/cases'
import { pick } from '@/lib/format'
import { notify } from '@/components/nabdi/notify'
import { useFileSize } from '@/components/nabdi/file-upload'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { FieldError } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { ResponsiveSelect } from '@/components/nabdi/responsive-select'
import { ChoiceRow } from '@/components/nabdi/choice-row'
import { GroupCard } from '@/components/portal/compositions/shared/form-group'
import { AnonymisationCheck, DocList, Dropzone } from '@/components/portal/compositions/cases/documents'
import { BodyRow, FieldBlock, Row, SideCard, WizardActions, fid, focusFirst } from './form-bits'
import { PersonalDataDialog } from './personal-data-dialog'

const ORDER = ['files', 'age', 'sex', 'diagnosis', 'reportDeclared']
const kindOf = (rec) => {
  if (rec.kind === 'pdf') return 'pdf'
  if (/\.png$/i.test(rec.name)) return 'png'
  if (/\.jpe?g$/i.test(rec.name)) return 'jpg'
  return 'image'
}

export function StepReport({ form, update, nav, fileUrls }) {
  const t = useTranslations('cases')
  const tr = useTranslations('cases.publish.report')
  const th = useTranslations('cases.publish.side.hide')
  const td = useTranslations('portal.cases.docs')
  const locale = useLocale()
  const size = useFileSize()
  const [errors, setErrors] = React.useState({})
  const [queue, setQueue] = React.useState([]) // [{ record, findings }] waiting for the personal-data dialog
  const picked = React.useRef([]) // File objects of the last pick / drop (read before the Dropzone resets its input)
  const urls = fileUrls.urls

  const set = (key) => (v) => {
    update({ [key]: v })
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const keyOf = (f) => `${f.name}::${f.size}`
  const remember = (record) => {
    const file = picked.current.find((f) => keyOf(f) === keyOf(record))
    if (file) fileUrls.add(record.id, file)
  }

  const addFiles = (records) => {
    if (!records.length) return
    update((f) => ({ ...f, files: [...(f.files ?? []), ...records] }))
    if (errors.files) setErrors((e) => ({ ...e, files: undefined }))
  }

  const onFiles = (metas) => {
    const clean = []
    const found = []
    for (const m of metas) {
      const scan = scanFile(m)
      if (!scan.ok) continue // the Dropzone already rejected wrong types / sizes
      remember(scan.record)
      if (scan.findings.length) found.push(scan)
      else clean.push(scan.record)
    }
    addFiles(clean)
    if (found.length) setQueue((q) => [...q, ...found])
  }

  const pending = queue[0] ?? null
  const dropPending = () => {
    if (pending) fileUrls.remove(pending.record.id)
    setQueue((q) => q.slice(1))
  }
  const hidePending = () => {
    if (!pending) return
    addFiles([anonymise(pending.record)])
    setQueue((q) => q.slice(1))
    notify.success(t('publish.toasts.hidden.title'), {
      description: t('publish.toasts.hidden.body'),
    })
  }

  const onContinue = () => {
    const errs = caseReportErrors(form)
    if (Object.keys(errs).length) {
      setErrors(errs)
      focusFirst(ORDER, errs)
      return
    }
    nav.go(3)
  }

  const err = (key) => (errors[key] ? t(`errors.${errors[key]}`) : undefined)
  const files = form.files ?? []
  const allClean = files.length > 0 && files.every((f) => f.anonymised)

  const docs = files.map((f) => {
    const kind = kindOf(f)
    const url = urls[f.id]
    return {
      id: f.id,
      // Seed files carry { ar, en } names (an edited case restores them); uploads are plain strings.
      name: pick(f.name, locale),
      icon: f.kind === 'pdf' ? 'document-text' : 'gallery',
      state: f.anonymised ? 'anonymised' : 'uploaded',
      meta: [tr(`kinds.${kind}`), f.kind === 'pdf' && f.pages ? tr('pages', { n: f.pages }) : null, size(f.size)].filter(Boolean).join(' · '),
      onAction: url ? () => window.open(url, '_blank', 'noopener') : undefined,
    }
  })

  const capture = (list) => {
    picked.current = Array.from(list ?? [])
  }

  const side = (
    <SideCard
      title={t('publish.side.hideTitle')}
      items={[
        { key: 'read', icon: 'scan', title: th('read'), desc: th('readDesc') },
        {
          key: 'cover',
          icon: 'shield-tick',
          title: th('cover'),
          desc: th('coverDesc'),
        },
        {
          key: 'check',
          icon: 'eye',
          title: th('check'),
          desc: th('checkDesc'),
        },
      ]}
    />
  )

  const formCol = (
    <>
      <GroupCard title={td('reportTitle')} description={td('reportDesc')}>
        {/* Capture the File objects before the Dropzone reads them (it passes metadata only and resets its input). */}
        <div id={fid('files')} data-tour="case-dropzone" onChangeCapture={(e) => capture(e.target.files)} onDropCapture={(e) => capture(e.dataTransfer?.files)}>
          <Dropzone onFiles={onFiles} maxBytes={DOC_MAX_BYTES} error={err('files')} />
        </div>
        {docs.length > 0 && (
          <>
            <Separator />
            <DocList docs={docs} />
          </>
        )}
        {allClean && (
          <>
            <Separator />
            <AnonymisationCheck>{tr('checkOk', { n: files.length })}</AnonymisationCheck>
          </>
        )}
      </GroupCard>

      <GroupCard title={tr('providerGroup')}>
        <Row two>
          <FieldBlock
            name="age"
            label={tr('age')}
            error={err('age')}
            control={(p) => (
              <InputGroup>
                <InputGroupInput
                  {...p}
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="off"
                  className="tabular-nums rtl:text-end"
                  value={form.age === '' || form.age == null ? '' : String(form.age)}
                  onChange={(e) => {
                    const v = e.target.value
                      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
                      .replace(/\D/g, '')
                      .slice(0, 3)
                    set('age')(v)
                  }}
                />
                <InputGroupAddon align="inline-end">
                  <span className="type-body-sm text-muted-foreground">{tr('ageUnit')}</span>
                </InputGroupAddon>
              </InputGroup>
            )}
          />
          <FieldBlock
            name="sex"
            label={tr('sex')}
            error={err('sex')}
            control={(p) => (
              <ResponsiveSelect
                id={p.id}
                invalid={Boolean(p['aria-invalid'])}
                aria-describedby={p['aria-describedby']}
                value={form.sex || undefined}
                onValueChange={set('sex')}
                placeholder={tr('sexPlaceholder')}
                title={tr('sex')}
                options={['m', 'f'].map((k) => ({
                  value: k,
                  label: t(`sex.${k}`),
                }))}
              />
            )}
          />
        </Row>
        <Separator />
        <Row>
          <FieldBlock
            name="diagnosis"
            label={tr('diagnosis')}
            error={err('diagnosis')}
            control={(p) => <Textarea {...p} rows={3} className="min-h-24" value={form.diagnosis} onChange={(e) => set('diagnosis')(e.target.value)} />}
          />
        </Row>
        <Separator />
        <Row>
          <FieldBlock
            name="chronic"
            label={tr('chronic')}
            control={(p) => <Input {...p} value={form.chronic} onChange={(e) => set('chronic')(e.target.value)} autoComplete="off" />}
          />
        </Row>
      </GroupCard>

      <div className="flex flex-col gap-1">
        <ChoiceRow
          id={fid('reportDeclared')}
          data-tour="case-declaration"
          className="max-lg:min-h-11"
          label={tr('declaration')}
          checked={Boolean(form.reportDeclared)}
          onCheckedChange={(v) => set('reportDeclared')(v === true)}
          controlProps={{
            'aria-invalid': errors.reportDeclared ? true : undefined,
            'aria-describedby': errors.reportDeclared ? `${fid('reportDeclared')}-error` : undefined,
          }}
        />
        {errors.reportDeclared && <FieldError id={`${fid('reportDeclared')}-error`}>{err('reportDeclared')}</FieldError>}
      </div>
    </>
  )

  return (
    <>
      <BodyRow
        form={formCol}
        side={side}
        actions={
          <WizardActions
            primary={{ label: t('publish.continue'), onClick: onContinue }}
            back={{ label: t('publish.back'), onClick: () => nav.go(1) }}
            draft={nav.draft}
          />
        }
      />
      <PersonalDataDialog pending={pending} onDrop={dropPending} onHide={hidePending} />
    </>
  )
}
