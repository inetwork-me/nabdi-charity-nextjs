# DS changes

Mirror of Nabdi DS / portal-local component changes made by the design chat after the copy from
`provider-portal-web` bed17b4 (brief §8). One row per change.

| Date | Figma set | Change | Code file |
|---|---|---|---|
| 2026-12-17 | Choice Row (11:148) | Code only (no Figma change): extra props (e.g. `data-tour` for guided tours) pass through to the root div. | `src/components/nabdi/choice-row.jsx` |
| 2026-12-21 | Switch 11:68 | Figma set unchanged; Arabic product frames now use Dir=RTL instances · code already mirrored (`switch.jsx`), verified on Cases › New case step 3 (1440 + 768), Settings › Policy (1440 + 768), Settings › Notifications (sm) (AR off = thumb right, on = thumb left, EN mirrored, same track colour per state, focus ring, disabled) | `src/components/ui/switch.jsx` (no change) |
| 2026-12-22 | Password Input (Input Group 10:84) | Code only: `dir` follows the locale (rtl in Arabic) instead of `dir="auto"`, which flipped Arabic fields to LTR on Latin input (user). | `src/components/nabdi/password-input.jsx` |
| 2026-12-22 | Action row (wizard footers) | Code only: `ActionRow wizard` (register, publish a case): Arabic mirrors English, Back / Continue grouped at the left, Continue leftmost (user). Other rows unchanged. | `src/components/portal/compositions/shared/form-group.jsx` |
| 2026-12-22 | Inputs in Arabic · Phone Input (10:84) | Code only: LTR-content inputs (email, phone, IBAN, IDs) keep `dir="ltr"` but align right; Phone Input group follows the page, so the flag + «+966» sit at the right (user). | `src/app/globals.css`, `src/components/nabdi/phone-input.jsx` |
| 2026-12-22 | Calendar 30:1290 (`View = Days \| Months \| Years`) · **Calendar Period 147:2136 (new)** · Date Picker 31:1388 | Year → month → day: the picker opens on Years (12, block starts 2 before the value's year or this year); year → its Months; month → its Days; day sets the value (Popover closes, Sheet keeps Confirm). Header = Outline sm button (`arrow-down-2`) one view up; plain title in Years. Arrows ±1 month / ±1 year / ±12 years, stop at min / max; whole years / months disabled by min / max. Alt lines from Umm al-Qura (`Jan – Feb`, «2027 – 2028», «1449 – 1450هـ», Hijri month on the 1st), spans isolated LTR in Arabic. «اليوم» jumps to today's Days. Switch keeps the view. One body height in all views. | `src/components/nabdi/calendar.jsx`, `calendar-period.jsx` (new), `date-picker.jsx`, `src/lib/dates.js` |
