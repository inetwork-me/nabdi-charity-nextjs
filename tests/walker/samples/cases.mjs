// Walker values + hints for the cases tours. Format:
//   '<data-tour id or raw selector>': 'text' | ({ locale, rnd, url }) => 'text'   → what to type in that field (default:
//                                                                                its current value, else '10')
//   '$step:<tour key>:<step key>': async ({ page, target, locale, rnd }) => {}   → do the step yourself (the walker's
//                                                                                generic press / fill can't), then return
// One object for all samples files: a selector gets ONE value. If two groups need different text in the same field,
// make it a function of url. (The list search value lives in beneficiaries.mjs.)
import { PDF, PNG, upload } from './beneficiaries.mjs'

const WIZARD_FILE = '[data-slot="doc-list"] [data-slot="doc-row"]'
const report = { name: 'knee-x-ray.png', mimeType: 'image/png', buffer: PNG }

export default {
  // Publish wizard (case-save-draft, case-copy, case-resume-draft, case-wizard-options).
  'field-procedure': ({ locale }) => (locale === 'ar' ? 'تنظير المعدة التشخيصي' : 'Diagnostic gastroscopy'),
  'field-age': '46',
  'field-diagnosis': ({ locale }) => (locale === 'ar' ? 'ألم مزمن يحتاج تقييم وعلاج' : 'Chronic pain that needs assessment and treatment'),
  'field-chronic': ({ locale }) => (locale === 'ar' ? 'سكري النوع الثاني' : 'Type 2 diabetes'),
  // Files: what the user picks in the file chooser.
  '$step:case-add-document:file': upload(report, '[role="dialog"] [data-slot="doc-row"]'),
  '$step:case-copy:file': upload(report, WIZARD_FILE),
  '$step:case-resume-draft:file': upload(report, WIZARD_FILE),
  '$step:case-personal-data:file': upload({ name: 'medical-report.pdf', mimeType: 'application/pdf', buffer: PDF }, '[data-tour="found-hide"]'),
}
