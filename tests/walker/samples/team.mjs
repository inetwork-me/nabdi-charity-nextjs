// Walker values + hints. Format:
//   '<data-tour id or raw selector>': 'text' | ({ locale, rnd, url }) => 'text'   → what to type in that field (default:
//                                                                                its current value, else '10')
//   '$step:<tour key>:<step key>': async ({ page, target, locale, rnd }) => {}   → do the step yourself (the walker's
//                                                                                generic press / fill can't), then return
// One object for all samples files: a selector gets ONE value. If two groups need different text in the same field,
// make it a function of url.
export default {
  // team-search: a name in the seed team (U-02 Amal).
  '[data-slot="filter-bar"]:has(~ [data-tour="team-stats"]) input': ({ locale }) => (locale === 'en' ? 'Amal' : 'أمل'),
  // team-add-member: an email the team doesn't have yet; a Saudi mobile (5 + 8 digits).
  'field-invite-email': ({ rnd }) => `member${rnd()}@wasl.org.sa`,
  'field-invite-mobile': ({ rnd }) => `5${rnd()}${rnd()}`,
}
