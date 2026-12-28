// Every-flow tours (V1.1): account, ids 100–199. Format and rules: docs/TOURS.md › "Every-flow tours (V1.1)".
// Copy: messages/<loc>/tours/all-account.json. Inventory: docs/tours-inventory/account.md. Walker: tests/walker/samples/account.mjs.
// Sign-in pages: flow signIn (everyone). Registering a charity: flow charityProfile (the admin, like the core register
// tour: the public flow has no signed-in role to list it for). No tour here signs the user out or sends a request.

/** Extra tour tokens: { name: (state, user) => id | null } (filled in routes / targets as :name). */
export const TOKENS = {}
/** Extra facts for a step's `when`: { name: (state, user) => boolean }. */
export const FACTS = {}

const S = (key, advanceOn, rest = {}) => ({ key, advanceOn, ...rest })

export const TOURS = [
  {
    id: 100,
    key: 'sign-in-password',
    module: 'account',
    flow: 'signIn',
    ability: null,
    pages: ['/sign-in'],
    // The everyday sign-in: email or mobile, password (the eye shows it), «خلّني مسجّل», «سجّل الدخول».
    steps: [
      S('identifier', 'input', { route: '/sign-in', target: '#sign-in-identifier' }),
      S('password', 'input', { target: '#sign-in-password', match: '^.{8,}$' }),
      S('remember', 'manual', { target: 'signin-remember' }),
      S('submit', 'route', { target: 'signin-submit', path: '/', waitFor: 20000 }),
    ],
  },
  {
    id: 101,
    key: 'forgot-change-number',
    module: 'account',
    flow: 'signIn',
    ability: null,
    pages: ['/sign-in', '/forgot-password'],
    // The code went to the wrong number: «غيّروا الرقم» goes back to the first step; then back to Sign in.
    steps: [
      S('forgot', 'route', { route: '/sign-in', target: 'signin-forgot', path: '/forgot-password' }),
      S('identifier', 'input', { target: 'forgot-identifier' }),
      S('send', 'open', { target: 'forgot-send', selector: '[data-tour="forgot-code"]' }),
      S('timer', 'manual', { target: 'forgot-code' }),
      S('change', 'gone', { target: 'forgot-change' }),
      S('back', 'route', { target: 'forgot-back', path: '/sign-in' }),
    ],
  },
  {
    id: 102,
    key: 'register-start',
    module: 'account',
    flow: 'charityProfile',
    ability: null,
    pages: ['/sign-in', '/register'],
    // From Sign in «سجّل جمعيتك» to the first step of the form, and «عندكم حساب؟» back to Sign in.
    steps: [
      S('open', 'route', { route: '/sign-in', target: 'signin-register', path: '/register' }),
      S('form', 'manual', { target: 'register-form' }),
      S('have', 'route', { target: 'register-have-account', path: '/sign-in' }),
    ],
  },
  {
    id: 103,
    key: 'register-terms',
    module: 'account',
    flow: 'charityProfile',
    ability: null,
    pages: ['/register'],
    // «اقرأ الشروط» opens the terms; «أوافق» ticks them and closes.
    steps: [
      S('read', 'click', { route: '/register?step=1', target: 'register-terms' }),
      S('agree', 'gone', { target: 'terms-agree' }),
    ],
  },
  {
    id: 104,
    key: 'register-save-later',
    module: 'account',
    flow: 'charityProfile',
    ability: null,
    pages: ['/register'],
    // «احفظ وكمّل بعدين» keeps the draft; «تمام، أكمّل بعدين» is explained, «كمّلوا التسجيل» pressed (stays on the form).
    steps: [
      S('save', 'click', { route: '/register?step=1', target: 'register-save-later' }),
      S('later', 'manual', { target: 'saved-later' }),
      S('keep', 'gone', { target: 'saved-keep' }),
    ],
  },
  {
    id: 105,
    key: 'register-documents',
    module: 'account',
    flow: 'charityProfile',
    ability: null,
    pages: ['/register'],
    // Step 2: the four documents and their state, the authorisation letter template, «رجوع» to the details.
    steps: [
      S('details', 'route', { route: '/register?step=1', target: 'register-continue', path: '/register?step=2' }),
      S('docs', 'manual', { target: 'register-docs' }),
      S('template', 'click', { target: 'register-template', optional: true }),
      S('back', 'route', { target: 'register-back', path: '/register?step=1' }),
    ],
  },
]
