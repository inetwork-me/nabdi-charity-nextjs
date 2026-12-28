# Guided tours

The 25 core tours (ids 1–25, one per flow) are described in `docs/WAVE8_TOURS_MAP.md`, with the runner format in
`docs/TOURS_PROVIDER_REF.md`. This file covers the every-flow tours added in V1.1.

## Every-flow tours (V1.1, 2026-12-28)

Like Nabdi Supply v1.5, the Main Portal V1.6 and the Provider Portal V1.4: every task a user can do in a module gets its
own tour, not only the main flow. The 25 core tours stay as they are; the new ones sit on top.

| Piece | File |
|---|---|
| One file per group: `TOURS`, plus optional `TOKENS` / `FACTS` | `src/lib/domain/tour-flows-all/<group>.js` (account 100–199, beneficiaries 200, cases 300, offers 400, money 500, reports 600, team 700, settings 800, general 900) |
| Copy | `messages/{ar,en}/tours/all-<group>.json` (same shape as the core copy: `<key>.title`, `.summary`, `.done`, `.steps.<step>.{title,text,missing?}`) |
| What exists in the module, and which tour covers it | `docs/tours-inventory/<group>.md` |
| Walker values + `$step:` hints | `tests/walker/samples/<group>.mjs` (`core.mjs` for the 25 core tours) |

A V1.1 tour is a core tour (same step format) plus:

- `flow` (**required**): a `roles.js` FLOWS key, so the tour is listed for that flow's roles; or `null` for everyone
  (app-wide tours, pages every role can open).
- `ability`: the ability `needs: 'full'` steps ask for (as in the core tours). Steps that write get `needs: 'full'` or a
  named ability; roles without it get the shorter plan.
- `read: ['viewer', …]` (optional): roles that get the tour as a read walk-through when they lack `ability` (badge
  «قراءة»). They may sit outside the flow's roles. Give them a closing `manual` step so they still get ≥ 2 steps.
- `shell: true` (optional, `general` only, module `shell`): an app-wide tour (sidebar, header, account menu…), listed
  under «جولات عامة» in every page's «جولة سريعة».
- `pages`: set it for every tour, so «جولة سريعة» shows it under «في هذي الصفحة» on its page.
- Tokens: a step may name a row as `:token`. Add new ones to the group file's `TOKENS` (`(state, user) => id | null`);
  a missing row makes the step explained (`noRow`). `FACTS` feed a step's `when`.

Arabic copy: conversational Saudi, plural address like the rest of this portal («اضغطوا», «تقدرون»), no «تم» / «يرجى».

«جولة سريعة» groups (`quickTourGroups` in tours.js): **في هذي الصفحة** · **باقي جولات <module>** · **جولات عامة**.
Headings show only when there is more than one group.

### Counts (V1.1, 2026-12-28)

138 tours: 25 core + 113 every-flow (account 6, beneficiaries 9, cases 12, offers 12, money 23, reports 6, team 12,
settings 11, general 22 of which 5 app-wide). With `WALK_ROLES=all`: 443 runs per language; all pass on the Pages build in AR and EN at 1440 and 768.

Core tours changed in V1.1 because real users couldn't finish them: add-beneficiary (date of birth step, ID match,
save waits for /beneficiaries), publish-case (city, procedure, deadline, age, sex, declaration steps; the pre-ticked
consent is a manual step), dispute (a case manager's reply steps run only when a dispute is open).

Core tours changed on 2026-12-28 (same count, 138):

- invite-user: every required field has a step (name, email, mobile, role, gender, then the optional committee box).
- bank-policy: the bank and the IBAN certificate (`bank-proof`) have steps before «أرسل الرمز».
- pay-deposit: the seed is the pre-choice moment, so no case awaits a deposit. The tour's `prepare: 'deposit'` puts
  «جهّزوا حالة للتجربة» on its explained step (`data-tour-prepare`): `prepareDepositDemo` acts out the admin's choice
  of CH-0321 (the provider confirms the date as after any choice) and the tour restarts on it. The seed is unchanged,
  so every drawn figure stays as in Figma. Any tour can get a demo aid the same way (`PREPARE` in tour-actions.js).

### Engine rules learned in the Main / Provider portals (already in this runner)

- Below 1024 a folded page action (`page-secondary`, `page-export`) is a row of the ⋯ menu that carries the slot id.
  Pressing ⋯ only opens the menu; the step finishes on the row.
- A tooltip never folds the card to a pill. The language switch advances its click step at once.
- A `gone` step keeps its press while a slow save is on its way; it is dropped only when the form shows an error.
- Dialog footers: Arabic puts the primary button FIRST in the DOM. Never target `button:last-child`.

### Inventory format (`docs/tours-inventory/<group>.md`)

```
# <Module>: every flow and its tour (V1.1)
| Flow | Page / where | Roles | Tour | Notes |
```

One row per thing a user can do (buttons, row ⋯ items, tabs, filters, search, export, dialogs, forms). The Tour column
names the tour key (core or new), or "none" with the reason. End with "Before: N tours. After: M."

### Walker

```
npm run build:pages && npm run serve:pages      # http://localhost:3501/nabdi-charity-nextjs
WALK_GROUP=cases WALK_ROLES=all WALK_LOCALE=ar npx playwright test -c tests/walker/playwright.walker.config.mjs
```

Filters: `WALK_ONLY=key,key`, `WALK_GROUP=<group>|core`, `WALK_LOCALE=ar|en`, `WALK_ROLES=all` (views: admin,
caseManager, finance, viewer, committee), `WALK_VIEWPORT=768`, `WALK_WORKERS`, `WALK_OUT` (one folder per parallel run),
`WALK_BASE` (dev: `http://localhost:3500`). Each tour runs in a fresh browser (fresh demo data) from Help as its view
(`?as=`). A tour passes when it reaches the done card in the run's language with no page errors. `STUCK@x` = no progress
on step x. Links on the Pages build end with `/`: match `href$="/x"` and `href$="/x/"`. Never change a tour to suit the
walker unless real users would be stuck too.
