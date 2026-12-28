// Walker values + hints for the beneficiaries tours. Format:
//   '<data-tour id or raw selector>': 'text' | ({ locale, rnd, url }) => 'text'   → what to type in that field (default:
//                                                                                its current value, else '10')
//   '$step:<tour key>:<step key>': async ({ page, target, locale, rnd }) => {}   → do the step yourself (the walker's
//                                                                                generic press / fill can't), then return
// One object for all samples files: a selector gets ONE value. If two groups need different text in the same field,
// make it a function of url.

/** A 1×1 PNG and a tiny PDF: what a user picks in the file chooser (the demo checks only type and size). */
export const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')
export const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n')

/**
 * A Dropzone step: pick a file in its hidden file input (what the OS file chooser does), once — then wait for the
 * runner to see it (`done` = the selector the step waits for).
 */
export const upload =
  (file, done) =>
  async ({ page, target }) => {
    if (await page.locator(done).locator('visible=true').count()) return
    const input = (target ?? page).locator('input[type="file"]').first()
    if (await input.count()) await input.setInputFiles(file)
    await page.waitForTimeout(600)
  }

export default {
  // The list search (beneficiaries + cases lists): a file number / a case number that the copy names.
  '[data-slot="filter-bar"] [type="search"]': ({ url }) => (url.includes('/cases') ? 'CH-03' : 'B-0128'),
  // Edit details › «دخل الأسرة الشهري».
  'field-income': '4500',
  '$step:beneficiary-add-document:file': upload({ name: 'salary-certificate.png', mimeType: 'image/png', buffer: PNG }, '[role="dialog"] p[aria-live="polite"]'),
}
