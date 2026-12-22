# DS changes

Mirror of Nabdi DS / portal-local component changes made by the design chat after the copy from
`provider-portal-web` bed17b4 (brief §8). One row per change.

| Date | Figma set | Change | Code file |
|---|---|---|---|
| 2026-12-17 | Choice Row (11:148) | Code only (no Figma change): extra props (e.g. `data-tour` for guided tours) pass through to the root div. | `src/components/nabdi/choice-row.jsx` |
| 2026-12-21 | Switch 11:68 | Figma set unchanged; Arabic product frames now use Dir=RTL instances · code already mirrored (`switch.jsx`), verified on Cases › New case step 3 (1440 + 768), Settings › Policy (1440 + 768), Settings › Notifications (sm) (AR off = thumb right, on = thumb left, EN mirrored, same track colour per state, focus ring, disabled) | `src/components/ui/switch.jsx` (no change) |
- PasswordInput: dir follows the locale (rtl in Arabic) instead of dir="auto" — Latin passwords made the Arabic fields LTR (user 2026-12-22).
- ActionRow `wizard` (register + publish a case): Arabic mirrors English, Back/Continue grouped at the left, Continue leftmost (user 2026-12-22). Other rows unchanged.
- Arabic fields: LTR-content inputs (email, phone, IBAN, IDs) keep dir="ltr" but align right (globals.css); Phone Input group follows the page, so the flag + «+966» sit at the right (user 2026-12-22).
