// Walker values + hints. Format:
//   '<data-tour id or raw selector>': 'text' | ({ locale, rnd, url }) => 'text'   → what to type in that field (default:
//                                                                                its current value, else '10')
//   '$step:<tour key>:<step key>': async ({ page, target, locale, rnd }) => {}   → do the step yourself (the walker's
//                                                                                generic press / fill can't), then return
// One object for all samples files: a selector gets ONE value. If two groups need different text in the same field,
// make it a function of url.
import { press, vis } from './core.mjs'

export default {
  // help-no-results: words no article has.
  '[data-tour="help-search"] input': 'zzqx',

  // shell-search: ≥ 1024 the header field opens the search once something is typed; below, its icon button opens it.
  '$step:shell-search:search': async ({ page }) => {
    const field = vis(page.locator('[data-tour="header-search"] input'))
    if (await field.count()) {
      await field.first().fill('')
      await field.first().pressSequentially('CH-03', { delay: 20 })
      return
    }
    const icon = vis(page.locator('[data-tour-fallback="header-search"]'))
    if (await icon.count()) await press(icon.first())
  },
}
