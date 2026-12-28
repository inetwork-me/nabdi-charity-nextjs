# Account: every flow and its tour (V1.1)

Pages: /sign-in, /forgot-password, /register (steps 1–3), /register/status. The public pages have no signed-in role:
sign-in tours are for everyone (flow signIn); registration tours are listed for the admin (flow charityProfile), like
the core `register` tour. No tour signs out, sends a registration or changes a password for real except the core ones.

| Flow | Page / where | Roles | Tour | Notes |
| --- | --- | --- | --- | --- |
| Sign in with email/mobile and password, «خلّني مسجّل» | /sign-in | everyone | `sign-in-password` (100) | new |
| Forgot password → code → new password → sign in | /forgot-password | everyone | `sign-in` (core 2) | core |
| Wrong number: «غيّروا الرقم», «رجوع لتسجيل الدخول» | /forgot-password | everyone | `forgot-change-number` (101) | new |
| Resend the code after the timer | /forgot-password code step | everyone | `forgot-change-number` (timer step explains it) | waiting 60 s is not walked |
| Go to registration, «عندكم حساب؟ سجّلوا دخولكم» | /sign-in → /register | admin | `register-start` (102) | new |
| Read the terms, «أوافق» | /register step 1 dialog | admin | `register-terms` (103) | new |
| «احفظ وكمّل بعدين» (saved dialog, keep / later) | /register step 1 | admin | `register-save-later` (104) | new; «تمام، أكمّل بعدين» explained (it leaves the page) |
| Details → documents, «حمّل النموذج», «رجوع» | /register step 2 | admin | `register-documents` (105) | new |
| Full registration: details, four documents, submit, status | /register → /register/status | admin | `register` (core 1) | core |
| Status page (in review / returned / approved) | /register/status | admin | `register` (core 1, review step) | core |
| Locked sign-in after wrong tries | /sign-in | — | not toured | needs five wrong passwords; would lock the demo |
| Show / hide password (eye) | /sign-in | everyone | `sign-in-password` (password step text) | |

Before: 2 tours. After: 8.
