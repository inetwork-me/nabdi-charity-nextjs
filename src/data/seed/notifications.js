// Notifications (WAVE1_SEED_MAP §9), pre-choice: the two CH-0321 post-choice items («Al-Ruya confirmed», «You chose
// Al-Ruya») are added by the choose flow, so the seed has 3 unread (Figma, post-choice: 4).
// The copy lives here (data, from Figma); action = the button key, href = where it goes.
// Wave 7: kind = the preference row it belongs to (lib/domain/notifications NOTE_KINDS); caseId / invoiceId / userId /
// docKey = the item it is about — notificationHref() derives the link and isOpen() the live "still needs action" check.
import { ht, RAJAB, tx } from './h'

export const notifications = [
  {
    id: 'N-0107',
    icon: 'security-user',
    tone: 'primary',
    title: tx('اللجنة تنتظر صوتك على CH-0322', 'The committee needs your vote on CH-0322'),
    body: tx('صوّت فهد وسارة، والتصويت يقفل 8 رجب.', 'Fahad and Sarah voted. Voting closes on 8 Rajab.'),
    at: ht(RAJAB, 6, '09:55'),
    read: false,
    kind: 'vote',
    action: 'vote',
    href: '/cases/CH-0322/committee',
    caseId: 'CH-0322',
  },
  {
    id: 'N-0106',
    icon: 'receipt-2',
    tone: 'warning',
    title: tx('فاتورة CH-0309 النهائية تنتظر اعتمادكم', 'CH-0309’s final invoice needs your approval'),
    body: tx('65,150 ر.س شامل إضافات 2,750.', 'SAR 65,150 including SAR 2,750 extras.'),
    at: ht(RAJAB, 6, '08:30'),
    read: false,
    kind: 'invoice',
    action: 'review',
    href: '/cases/CH-0309?tab=payment',
    caseId: 'CH-0309',
    invoiceId: 'INV-RW-1448-0912',
  },
  {
    id: 'N-0104',
    icon: 'user-add',
    tone: 'primary',
    title: tx('خالد الدوسري ما قبل الدعوة للحين', 'Khalid Al-Dosari hasn’t accepted the invite yet'),
    body: tx('أرسلنا له تذكير على إيميله.', 'We sent him a reminder by email.'),
    at: ht(RAJAB, 5, '16:10'),
    read: false,
    kind: 'invite',
    href: '/team/users/U-08',
    userId: 'U-08',
  },
  {
    id: 'N-0101',
    icon: 'money',
    tone: 'success',
    title: tx('انصرف عربون CH-0312', 'CH-0312 deposit paid'),
    body: tx('5,670 ر.س لمركز ابتسامة نجد.', 'SAR 5,670 to Najd Smile Dental Centre.'),
    at: ht(RAJAB, 4, '11:20'),
    read: true,
    kind: 'payment',
    href: '/cases/CH-0312?tab=payment',
    caseId: 'CH-0312',
  },
  {
    id: 'N-0099',
    icon: 'document-text',
    tone: 'warning',
    title: tx('خطاب التفويض ينتهي 30 رجب', 'Authorisation letter expires on 30 Rajab'),
    body: tx('جدّدوه من بيانات الجمعية.', 'Renew it in Charity settings.'),
    at: ht(RAJAB, 3, '09:00'),
    read: true,
    kind: 'document',
    action: 'renew',
    href: '/settings/documents',
    docKey: 'authLetter',
  },
]
