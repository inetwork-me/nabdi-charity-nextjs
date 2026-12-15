'use client'

// Small pieces shared by the three register steps (WAVE2_AUTH_MAP §3.2–3.5, §9).
import * as React from 'react'
import { fileSizeParts } from '@/components/nabdi/file-upload'

/** Bilingual demo values are { ar, en }: the current locale's one (what the user typed is a plain string). */
export const localized = (v, locale) => (v && typeof v === 'object' ? (v[locale] ?? v.ar ?? v.en ?? '') : (v ?? ''))

// ActionRow, GregorianCaption and GroupCard moved to compositions/shared/form-group.jsx (Publish a case uses them too).
export { ActionRow, GregorianCaption, GroupCard } from '@/components/portal/compositions/shared/form-group'

/** «1.2 ميجا» / "640 KB": units from auth.register.documents.units (1 decimal for MB, whole KB). */
export function sizeText(t, bytes) {
  const { n, unit } = fileSizeParts(bytes)
  return t(`documents.units.${unit}`, { n })
}

/** MIME → auth.register.documents.kinds key (pdf · image (JPG and other photos) · imagePng), or null. */
export function kindKey(type, name) {
  const ext = String(name ?? '')
    .split('.')
    .pop()
    ?.toLowerCase()
  if (type === 'application/pdf' || (!type && ext === 'pdf')) return 'pdf'
  if (type === 'image/png' || (!type && ext === 'png')) return 'imagePng'
  if (type === 'image/jpeg' || (!type && ['jpg', 'jpeg'].includes(ext))) return 'image'
  return null
}
