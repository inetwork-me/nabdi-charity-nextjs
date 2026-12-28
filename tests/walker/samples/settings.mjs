// Walker values + hints. Format:
//   '<data-tour id or raw selector>': 'text' | ({ locale, rnd, url }) => 'text'   → what to type in that field (default:
//                                                                                its current value, else '10')
//   '$step:<tour key>:<step key>': async ({ page, target, locale, rnd }) => {}   → do the step yourself (the walker's
//                                                                                generic press / fill can't), then return
// One object for all samples files: a selector gets ONE value. If two groups need different text in the same field,
// make it a function of url.
import { PNG, dialog, mark, marked, press, settingsSection, upload } from './core.mjs'

export default {
  // settings-sections: each route step names one section of the Settings nav (links ≥ 1024, a Select below).
  '$step:settings-sections:documents': settingsSection('documents', { ar: 'المستندات والاعتماد', en: 'Documents & accreditation' }),
  '$step:settings-sections:bank': settingsSection('bank', { ar: 'الحساب البنكي والدفع', en: 'Bank account & payment' }),
  '$step:settings-sections:policy': settingsSection('policy', { ar: 'سياسة الحالات', en: 'Case policy' }),
  '$step:settings-sections:notifications': settingsSection('notifications', { ar: 'الإشعارات', en: 'Notifications' }),

  // settings-discard: a website that differs from the saved one.
  'field-website': ({ rnd }) => `https://wasl${rnd()}.org.sa`,

  // settings-logo: a square PNG in the dialog's drop zone, then «احفظ الشعار».
  '$step:settings-logo:upload': async ({ page, target }) => {
    const dlg = dialog(page)
    if (!(await dlg.count())) return
    if (!(await marked(dlg, 'walkerFile')) && (await upload(dlg, { name: 'logo.png', mimeType: 'image/png', buffer: PNG }))) return void (await mark(dlg, 'walkerFile'))
    if (target && (await target.count()) && (await target.isEnabled())) await press(target)
  },
}
