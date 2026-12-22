// Shared: set a date in an open Date Picker in three taps (year → month → day), Hijri preference (the default).
const hijri = (iso) => {
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' })
    .formatToParts(new Date(`${iso}T12:00:00Z`))
  const get = (t) => Number(parts.find((p) => p.type === t).value)
  return { year: get('year'), month: get('month') }
}

export async function pickInOpenPicker(page, iso) {
  const { year, month } = hijri(iso)
  const periods = page.locator('[data-period]:visible')
  await periods.filter({ has: page.locator('[data-period-main]', { hasText: new RegExp(`^${year}$`) }) }).first().click()
  await page.locator('[data-period]:visible').nth(month - 1).click()
  await page.locator(`[data-iso="${iso}"]:visible`).first().click()
  const confirm = page.getByRole('button', { name: /^(أكّد التاريخ|Confirm date)$/ })
  if (await confirm.isVisible().catch(() => false)) await confirm.click()
}
