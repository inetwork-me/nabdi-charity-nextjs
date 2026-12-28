// Walker values + hints for the 25 core tours. Format:
//   '<data-tour id or raw selector>': 'text' | ({ locale, rnd, url }) => 'text'   → what to type in that field (default:
//                                                                                its current value, else '10')
//   '$step:<tour key>:<step key>': async ({ page, target, locale, rnd }) => {}   → do the step yourself (the walker's
//                                                                                generic press / fill can't), then return
// One object for all samples files: a selector gets ONE value. If two groups need different text in the same field,
// make it a function of url.
// Hints run on every loop turn while their step is current, so each one looks at the page first and does only the
// next missing bit (fill → pick → press). The helpers are exported for the group samples files (account, team, …).

export const NEXT = /^(التالي|إنهاء|Next|Finish)$/
export const vis = (l) => l.locator('visible=true')
/** A real press; when something sits over the control (a toast, the card's shadow), the element's own click(). */
export const press = (l) =>
  l.click({ timeout: 4000 }).then(
    () => true,
    () => l.evaluate((el) => (el.click(), true), null, { timeout: 3000 }).catch(() => false),
  )
export const card = (page) => page.locator('[data-tour-card]:visible').first()
/** The tour card's Next, when it can be pressed. */
export const pressNext = async (page) => {
  const next = card(page).getByRole('button', { name: NEXT })
  if ((await next.count()) && (await next.last().isEnabled())) await press(next.last())
}
/** The open dialog (the top one). */
export const dialog = (page) => vis(page.locator('[role=dialog]:not([data-tour-card]), [role=alertdialog]')).last()
/** A mark on an element, so a hint knows what it already did. */
export const mark = (l, name) => l.evaluate((el, n) => { el.dataset[n] = '1' }, name).catch(() => {})
export const marked = (l, name) => l.evaluate((el, n) => el.dataset[n] === '1', name).catch(() => false)

/** A one-page PDF and a 1 × 1 PNG for upload fields. */
export const PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n',
)
export const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
/** Put a file in the first file input inside `scope` (a Locator). → true when it did. */
export const upload = async (scope, { name = 'walker.pdf', mimeType = 'application/pdf', buffer = PDF } = {}) => {
  const input = scope.locator('input[type=file]')
  if (!(await input.count())) return false
  await input.first().setInputFiles({ name, mimeType, buffer })
  await scope.page().waitForTimeout(300)
  return true
}

/** Type `text` into an input / textarea (Locator) unless it already holds it. → true when it typed. */
export const type = async (field, text) => {
  const one = field.first()
  if (!(await one.count()) || !(await one.isVisible().catch(() => false))) return false
  if ((await one.inputValue().catch(() => '')) === String(text)) return false
  if (await marked(one, 'walkerTyped')) return false
  await one.fill('')
  await one.pressSequentially(String(text), { delay: 10 })
  await mark(one, 'walkerTyped')
  return true
}

/**
 * A DS Select (ResponsiveSelect) inside `scope`: when it still shows its placeholder (or `force`), open it and pick
 * option `nth` (an open list → pick from it). → true while it is working on it, false when there is nothing to do.
 */
export const pickSelect = async (page, scope, { nth = 0, force = false } = {}) => {
  const options = vis(page.locator('[role=listbox] [role=option]:not([aria-disabled=true]):not([data-disabled])'))
  if (await options.count()) {
    await press(options.nth(Math.min(nth, (await options.count()) - 1)))
    await page.waitForTimeout(300)
    return true
  }
  const box = vis(scope.locator('[role=combobox]:not([data-slot=date-field])')).first()
  if (!(await box.count())) return false
  if (await marked(box, 'walkerPicked')) return false
  const empty = await box.evaluate((el) => !!el.querySelector('[data-placeholder]') || el.hasAttribute('data-placeholder'))
  if (!force && !empty) return false
  await mark(box, 'walkerPicked')
  await press(box)
  await page.waitForTimeout(350)
  return true
}

/** Hijri Date Field inside `scope`: open it once (when empty, or always with `when: 'any'`) and pick a free day. → true while working. */
export const pickDate = async (page, scope, { rnd = () => '3', when = 'empty', past = false } = {}) => {
  const cal = vis(page.locator('[data-radix-popper-content-wrapper] [data-slot=calendar], [data-vaul-drawer] [data-slot=calendar]'))
  if (await cal.count()) {
    // A picker that opens on years / months (a birth date): the latest allowed period for a past date, else the first.
    const periods = cal.first().locator('[data-period]:not([aria-disabled]):not([disabled])')
    if (!(await cal.first().locator('[data-iso]').count()) && (await periods.count())) {
      await press(past ? periods.last() : periods.first())
      await page.waitForTimeout(250)
      return true
    }
    const iso = await cal.first().evaluate((el, [skip, back]) => {
      const today = el.querySelector('[aria-current=date]')?.dataset.iso ?? ''
      const free = [...el.querySelectorAll('[data-iso]:not([aria-disabled])')].map((b) => b.dataset.iso).filter((d) => (back ? d < today : d > today))
      return (back ? free.reverse() : free)[Math.min(skip, free.length - 1)] ?? null
    }, [2 + (Number(rnd()) % 8), past])
    if (!iso) {
      // Nothing free on this page of the calendar: its «next month» arrow (the last header button), or «previous».
      const arrows = cal.first().locator('button:not([data-iso]):not([data-calendar-up]):not([data-period])')
      await press(past ? arrows.first() : arrows.last())
      return true
    }
    await press(cal.first().locator(`[data-iso="${iso}"]`))
    await page.waitForTimeout(300)
    // Below 768 the sheet has its own confirm button.
    const ok = vis(page.locator('[data-vaul-drawer] [data-slot$=footer] [data-slot=button]:not([data-variant=outline])'))
    if (await ok.count()) await press(ok.first())
    return true
  }
  const field = vis(scope.locator('[data-slot=date-field]')).first()
  if (!(await field.count())) return false
  if (await marked(field, 'walkerDate')) return false
  const empty = await field.evaluate((el) => el.classList.contains('text-muted-foreground'))
  if (when === 'empty' && !empty) return false
  await mark(field, 'walkerDate')
  await press(field)
  await page.waitForTimeout(350)
  return true
}

/** Tick an unticked checkbox (or `role`) inside `scope`. → true when it pressed one. */
export const tick = async (scope, role = 'checkbox') => {
  const box = vis(scope.locator(`[role=${role}]:not([data-state=checked]):not([disabled]):not([data-disabled])`))
  if (!(await box.count())) return false
  await press(box.first())
  await scope.page().waitForTimeout(250)
  return true
}

/** Press the first visible match of `l` when it is enabled. */
export const pressIf = async (l) => {
  const one = vis(l).first()
  if (!(await one.count()) || !(await one.isEnabled().catch(() => false))) return false
  return press(one)
}

/** A route step on the Settings side nav: its link at ≥ 1024, the «القسم» Select below. */
export const settingsSection = (key, labels) => async ({ page, locale }) => {
  const link = vis(page.locator(`[data-tour="settings-nav"] a[href$="/settings/${key}"], [data-tour="settings-nav"] a[href$="/settings/${key}/"]`))
  if (await link.count()) return void (await press(link.first()))
  const option = vis(page.locator('[role=listbox] [role=option]')).filter({ hasText: labels[locale] ?? labels.ar })
  if (await option.count()) return void (await press(option.first()))
  const box = vis(page.locator('[data-tour="settings-nav"] [role=combobox]'))
  if (await box.count()) await press(box.first())
}

/** The app root of a URL (base + locale), e.g. http://localhost:3524/nabdi-charity-nextjs/ar. */
export const rootOf = (url) => url.match(/^(.*?\/(?:ar|en))(?:[/?#]|$)/)?.[1] ?? url
/** The demo store (localStorage nabdi-charity:v1). */
export const store = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('nabdi-charity:v1') ?? 'null'))
/** The current page's language. */
export const langOf = (page) => page.evaluate(() => document.documentElement.lang || 'ar')

/** A valid-looking Saudi IBAN (SA + 22 digits), never the verified account's. */
export const iban = () => `SA${10 + Math.floor(Math.random() * 89)}80000${String(Date.now()).slice(-8)}${String(Math.floor(Math.random() * 1e7)).padStart(7, '0')}`
/** A Saudi national ID (1 + 9 digits) and a Saudi mobile (05 + 8 digits). */
export const nationalId = () => `1${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`
export const mobile = () => `05${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`

/**
 * pay-deposit «release»: needs a case awaiting its deposit. When none is there (the fresh demo data has none), choose a
 * provider first on a deciding case, which is what the step's own «missing» text sends the user to do (tour
 * «اختاروا المزود»). Choosing is the admin's / case manager's job, so the walker does it in one go in the admin view
 * (?as=admin: the run waits under its own view), then comes back to the tour's view on that case's Payment tab.
 */
async function depositRelease({ page, target }) {
  const url = page.url()
  const s = await store(page)
  const cases = s?.data?.cases ?? []
  const due = cases.find((c) => c.status === 'awaitingDeposit' && c.dateConfirmedAt)
  if (due) {
    if (!url.includes(`/cases/${due.id}`) || !url.includes('tab=payment')) return void (await page.goto(`${rootOf(url)}/cases/${due.id}/?tab=payment`))
    if (target && (await target.count())) await press(target)
    return
  }
  const deciding = cases.find((c) => c.status === 'deciding')
  if (!deciding) return
  const as = s?.session?.asRole ?? 'admin'
  // The tab's run (sessionStorage nc.tour.run) is dropped by the other view: keep it and put it back before returning.
  const run = await page.evaluate(() => sessionStorage.getItem('nc.tour.run'))
  await page.goto(`${rootOf(url)}/cases/${deciding.id}/?tab=offers&as=admin`, { waitUntil: 'networkidle' })
  await page.locator('[data-tour="offer-choose"]').locator('visible=true').first().click({ timeout: 15000 })
  await page.locator('[role=dialog]:not([data-tour-card]) [data-tour="dialog-confirm"], [role=alertdialog] [data-tour="dialog-confirm"]').locator('visible=true').first().click({ timeout: 15000 })
  await page.waitForTimeout(1500)
  if (run) await page.evaluate((r) => sessionStorage.setItem('nc.tour.run', r), run)
  await page.goto(`${rootOf(url)}/cases/${deciding.id}/?tab=payment&as=${as}`, { waitUntil: 'networkidle' })
}

const say = (en, ar) => ({ locale }) => (locale === 'en' ? en : ar)

export default {
  // add-beneficiary: a Saudi ID (1… / 2…, 10 digits) and mobile; the form also needs the date of birth.
  'field-nationalId': () => nationalId(),
  'field-mobile': () => mobile(),
  'field-fullName': say('Hessa Alqahtani', 'حصة القحطاني'),
  '$step:add-beneficiary:save': async ({ page, target, rnd }) => {
    // Saving goes back to the list, not to the new profile the step waits for (core tour gap, reported): open the new row.
    if (/\/beneficiaries\/?(\?|$)/.test(page.url())) {
      const ids = ((await store(page))?.data?.beneficiaries ?? []).map((b) => b.id).sort()
      const id = ids.at(-1)
      if (id) await pressIf(page.locator(`a[href$="/beneficiaries/${id}"], a[href$="/beneficiaries/${id}/"]`))
      return
    }
    if (await pickDate(page, page.locator('[data-tour="field-dob"]'), { rnd, past: true })) return
    if (target && (await target.count())) await press(target)
  },

  // publish-case: step 1 also needs the city, the procedure and the offers deadline; step 2 a report file, the age,
  // the sex and the declaration.
  'field-diagnosis': say('Torn meniscus, right knee', 'تمزق غضروف الركبة اليمنى'),
  'field-budget': '12000',
  '$step:publish-case:next1': async ({ page, target, rnd }) => {
    if (await pickSelect(page, page.locator('[data-tour="field-city"]'))) return
    if (await type(page.locator('[data-tour="field-procedure"] input, [data-tour="field-procedure"] textarea'), (await langOf(page)) === 'en' ? 'Knee arthroscopy' : 'منظار ركبة')) return
    if (await pickDate(page, page.locator('[data-tour="field-deadline"]'), { rnd })) return
    if (target && (await target.count())) await press(target)
  },
  '$step:publish-case:files': async ({ page }) => {
    // A file with personal data asks to hide it: its primary button.
    const dlg = dialog(page)
    if (await dlg.count()) return void (await pressIf(dlg.locator('[data-slot$=footer] [data-slot=button]:not([data-variant=outline])')))
    const zone = page.locator('[data-tour="case-dropzone"]')
    if (!(await marked(zone, 'walkerFile')) && (await upload(zone, { name: 'report.pdf' }))) return void (await mark(zone, 'walkerFile'))
    await pressNext(page)
  },
  '$step:publish-case:next2': async ({ page, target }) => {
    const dlg = dialog(page)
    if (await dlg.count()) return void (await pressIf(dlg.locator('[data-slot$=footer] [data-slot=button]:not([data-variant=outline])')))
    if (await type(page.locator('[data-tour="field-age"] input'), '34')) return
    if (await pickSelect(page, page.locator('[data-tour="field-sex"]'))) return
    if (await tick(page.locator('[data-slot=choice-row]:has([id$="reportDeclared"]), label:has([id$="reportDeclared"])'))) return
    if (await tick(page.locator(`[id$="reportDeclared"]`).locator('xpath=..'))) return
    if (target && (await target.count())) await press(target)
  },

  // sign-in: any 6 digits (the step says so), then «تحقّق»; the new password twice.
  '$step:sign-in:code': async ({ page }) => {
    const form = page.locator('[data-tour="forgot-code"]')
    if (await type(form.locator('input'), '482913')) return
    await pressIf(form.locator('button[type=submit]'))
  },
  '$step:sign-in:password': async ({ page }) => {
    if (await type(page.locator('#new-password'), 'Wasl@2026')) return
    if (await type(page.locator('#confirm-password'), 'Wasl@2026')) return
    await pressNext(page)
  },

  // register: each of the four documents gets a one-page PDF; «كمّل» once 4 of 4.
  '$step:register:file': async ({ page, target }) => {
    const dlg = dialog(page)
    if (!(await dlg.count())) return
    if (!(await vis(dlg.locator('[data-slot="selected-file"]')).count())) return void (await upload(dlg, { name: 'licence.pdf' }))
    if (target && (await target.count())) await press(target)
  },
  '$step:register:docsDone': async ({ page, target }) => {
    const dlg = dialog(page)
    if (await dlg.count()) {
      if (!(await vis(dlg.locator('[data-slot="selected-file"]')).count())) return void (await upload(dlg, { name: 'document.pdf' }))
      return void (await pressIf(dlg.locator('[data-tour="dialog-confirm"]')))
    }
    if (await pressIf(page.locator('[data-tour="register-doc-upload"]'))) return
    if (target && (await target.count())) await press(target)
  },

  // invite-user: the dialog also needs an email, a mobile, a role and the gender.
  'field-invite-name': say('Lama Alharbi', 'لمى الحربي'),
  '$step:invite-user:send': async ({ page, target, rnd }) => {
    const dlg = dialog(page)
    if (!(await dlg.count())) return
    if (await type(dlg.locator('#invite-email'), `walker${rnd()}@wasl.org.sa`)) return
    if (await type(dlg.locator('[data-tour="field-invite-mobile"] input'), `5${rnd()}${rnd()}`)) return
    if (await pickSelect(page, dlg.locator('[data-tour="field-invite-role"]'), { nth: 1 })) return
    if (await pickSelect(page, dlg.locator('[data-tour="field-invite-gender"]'))) return
    if (target && (await target.count())) await press(target)
  },

  '$step:pay-deposit:release': depositRelease,

  // charity-profile: «المستندات والاعتماد» on the Settings nav; the renewal wants a file and the new expiry.
  '$step:charity-profile:docs': settingsSection('documents', { ar: 'المستندات والاعتماد', en: 'Documents' }),
  '$step:charity-profile:upload': async ({ page, rnd }) => {
    const dlg = dialog(page)
    if (!(await dlg.count())) return
    if (!(await marked(dlg, 'walkerFile')) && (await upload(dlg, { name: 'letter.pdf' }))) return void (await mark(dlg, 'walkerFile'))
    if (await pickDate(page, dlg.locator('[data-tour="renew-expires"]'), { rnd })) return
    await pressNext(page)
  },

  // bank-policy: a valid IBAN; the bank and the IBAN certificate before «أرسل الرمز»; any 6 digits.
  'field-iban': () => iban(),
  'bank-otp': '482913',
  '$step:bank-policy:code': async ({ page, target }) => {
    const dlg = dialog(page)
    if (await dlg.count()) {
      if (await pickSelect(page, dlg.locator('[data-tour="field-bank"]'))) return
      if (!(await marked(dlg, 'walkerFile')) && (await upload(dlg.locator('#settings-proof'), { name: 'iban.pdf' }))) return void (await mark(dlg, 'walkerFile'))
    }
    if (target && (await target.count())) await press(target)
  },
  '$step:bank-policy:policy': settingsSection('policy', { ar: 'سياسة الحالات', en: 'Case policy' }),

  // dispute: an item ticked and a reason picked before «افتح الاعتراض».
  '$step:dispute:send': async ({ page, target }) => {
    const dlg = dialog(page)
    if (!(await dlg.count())) return
    if (!(await vis(dlg.locator('[data-tour="dispute-items"] [role=checkbox][data-state=checked]')).count()) && (await tick(dlg.locator('[data-tour="dispute-items"]')))) return
    if (await pickSelect(page, dlg.locator('[data-tour="dispute-reason"]'))) return
    if (target && (await target.count())) await press(target)
  },

  // help: a word that finds articles; the contact form needs its topic (its first Select).
  'help-search': say('deposit', 'العربون'),
  'contact-message': say('How do we change the bank account?', 'كيف نغيّر الحساب البنكي؟'),
  '$step:help:send': async ({ page, target }) => {
    const dlg = dialog(page)
    if (!(await dlg.count())) return
    if (await pickSelect(page, dlg)) return
    if (target && (await target.count())) await press(target)
  },
}
