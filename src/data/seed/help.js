// Help content (WAVE7_NOTIFICATIONS_HELP_MAP §3.3, §5.1): the 6 topics drawn on Help (C 2016:7032) and the articles.
// Only «كيف يشتغل الحجز في نبضي؟» is written in Figma (2016:9332, word for word below); the other 11 are written here
// in the same Saudi tone (AR) + plain EN, for the user to check. 2 articles per topic; the 5 «الأكثر قراءة» rows are
// `mostRead` 1–5 in the drawn order. Static content: it is not part of the store.
import { h, RAJAB, tx } from './h'

export const helpTopics = [
  { key: 'publishing', icon: 'clipboard-text', title: tx('نشر حالة', 'Publishing a case') },
  { key: 'offers', icon: 'ticket-discount', title: tx('العروض والاختيار', 'Offers and choosing') },
  { key: 'hold', icon: 'wallet-money', title: tx('الحجز والدفعات', 'Hold and payments') },
  { key: 'beneficiaries', icon: 'shield-tick', title: tx('المستفيدين والخصوصية', 'Beneficiaries and privacy') },
  { key: 'team', icon: 'profile-2-user', title: tx('الفريق والصلاحيات', 'Team and roles') },
  { key: 'account', icon: 'lock', title: tx('حسابكم والأمان', 'Your account and security') },
]

const s = (hAr, hEn, pAr, pEn) => ({ heading: tx(hAr, hEn), body: tx(pAr, pEn) })
const UPDATED = h(RAJAB, 1)

export const helpArticles = [
  {
    id: 'hold',
    topic: 'hold',
    mostRead: 1,
    minutes: 3,
    updated: UPDATED,
    title: tx('كيف يشتغل الحجز في نبضي؟', 'How does the Nabdi hold work?'),
    sections: [
      s(
        'أول ما تختارون عرض',
        'When you choose an offer',
        'تحوّلون قيمة العرض كاملة لحساب نبضي برقم الحالة. المبلغ يبقى محجوز باسم حالتكم، وما ينصرف لأحد بدون موافقتكم.',
        'You transfer the full offer amount to Nabdi’s account with the case number. It stays held for your case and is never paid out without your approval.',
      ),
      s(
        'العربون',
        'The deposit',
        'لما يأكد المزود الموعد، تصرفون العربون (30% افتراضياً). لو ألغى المزود قبل العلاج يرجع لكم كامل.',
        'When the provider confirms the date, you release the deposit (30% by default). If the provider cancels before treatment, it comes back in full.',
      ),
      s(
        'بعد العلاج',
        'After treatment',
        'المزود يرفع الفاتورة النهائية والتقرير، وأنتم تعتمدونها فينصرف الباقي. أي إضافة لازم توافقون عليها قبل، وسقفها 5%.',
        'The provider uploads the final invoice and report. Once you approve, the rest is paid. Any extra needs your approval first, capped at 5%.',
      ),
    ],
  },
  {
    id: 'sealed-offers',
    topic: 'offers',
    mostRead: 2,
    minutes: 2,
    updated: UPDATED,
    title: tx('ليش العروض مغلقة لين الموعد؟', 'Why are offers sealed until the deadline?'),
    sections: [
      s(
        'عشان المنافسة تكون عادلة',
        'So the competition is fair',
        'ما أحد من المزودين يشوف سعر الثاني، فكل مزود يقدّم أحسن سعر عنده من البداية.',
        'No provider sees another provider’s price, so each one sends their best price from the start.',
      ),
      s(
        'متى تنفتح؟',
        'When do they open?',
        'تنفتح كلها مع بعض أول ما يجي موعد الإغلاق، أو قبله لو ردّوا كل المزودين اللي وصلتهم الحالة.',
        'They all open together at the deadline, or earlier if every provider who got the case has replied.',
      ),
      s(
        'تبون عروض أكثر؟',
        'Want more offers?',
        'تقدرون تمدّدون الموعد من صفحة الحالة قبل ما يخلص.',
        'You can extend the deadline from the case page before it ends.',
      ),
    ],
  },
  {
    id: 'reveal',
    topic: 'beneficiaries',
    mostRead: 3,
    minutes: 2,
    updated: UPDATED,
    title: tx('متى يشوف المزود اسم المستفيد؟', 'When does the provider see the beneficiary’s name?'),
    sections: [
      s(
        'قبل ما تختارون',
        'Before you choose',
        'المزودين يشوفون ملخص طبي بدون اسم ولا جوال ولا هوية. نشيل أي شي يدل على المستفيد قبل ما تنتشر الحالة.',
        'Providers see a medical summary with no name, mobile or ID. We remove anything that identifies the beneficiary before the case goes out.',
      ),
      s(
        'بعد ما تختارون',
        'After you choose',
        'المزود اللي اخترتوه بس يشوف الاسم والجوال والهوية عشان يأكد الموعد. باقي المزودين ما يشوفون شي.',
        'Only the provider you chose sees the name, mobile and ID, so they can confirm the date. The other providers see nothing.',
      ),
      s(
        'المستندات',
        'Documents',
        'المستند اللي تشاركونه مع المزودين يوصلهم مخفي البيانات، والباقي يبقى عندكم.',
        'A document you share with providers reaches them anonymised; the rest stays with you.',
      ),
    ],
  },
  {
    id: 'unapproved-extra',
    topic: 'hold',
    mostRead: 4,
    minutes: 4,
    updated: UPDATED,
    title: tx('وش أسوي لو الفاتورة فيها إضافة ما وافقنا عليها؟', 'What if an invoice has an extra we didn’t approve?'),
    sections: [
      s(
        'راجعوا الإضافة',
        'Check the extra',
        'افتحوا تبويب «الدفع والتنفيذ» في الحالة، وشوفوا كل بند إضافي وسببه.',
        'Open the case’s “Payment & execution” tab and look at each extra and its reason.',
      ),
      s(
        'لو كانت مقنعة',
        'If it makes sense',
        'اعتمدوها مع الفاتورة لو كانت ضمن سقف 5%. تحوّلون قيمة الإضافات لحساب نبضي وتنصرف مع الباقي.',
        'Approve it with the invoice if it’s within the 5% cap. You transfer the extras to Nabdi and they’re paid with the rest.',
      ),
      s(
        'لو ما كانت مقنعة',
        'If it doesn’t',
        'افتحوا نزاع على البند نفسه. المبلغ اللي عليه النزاع بس يبقى محجوز، والباقي ينصرف للمزود، وفريق نبضي يتابع معكم لين ينحل.',
        'Open a dispute on that item. Only the disputed amount stays held, the rest goes to the provider, and the Nabdi team follows up with you until it’s settled.',
      ),
    ],
  },
  {
    id: 'invite-member',
    topic: 'team',
    mostRead: 5,
    minutes: 1,
    updated: UPDATED,
    title: tx('كيف أدعو عضو جديد للجنة؟', 'How do I invite a new committee member?'),
    sections: [
      s(
        'من الفريق والصلاحيات',
        'From Team & roles',
        'اضغطوا «ادعُ مستخدم»، واكتبوا اسمه وإيميله، واختاروا دوره، وفعّلوا «عضو اللجنة». الدعوة يرسلها مدير الجمعية بس.',
        'Press “Invite a user”, enter their name and email, pick a role and turn on “Committee member”. Only the charity admin can send invites.',
      ),
      s(
        'بعد الدعوة',
        'After the invite',
        'توصله رسالة على إيميله، ويبقى «بانتظار القبول» لين يفعّل حسابه. لو تأخر نرسل له تذكير.',
        'They get an email and stay pending until they activate their account. If they take a while, we send a reminder.',
      ),
    ],
  },
  {
    id: 'publish-case',
    topic: 'publishing',
    minutes: 3,
    updated: UPDATED,
    title: tx('كيف أنشر حالة جديدة؟', 'How do I publish a new case?'),
    sections: [
      s(
        'اختاروا المستفيد',
        'Pick the beneficiary',
        'ابدأوا من «انشر حالة» واختاروا المستفيد من ملفاتكم، أو أضيفوه لو كان جديد.',
        'Start from “Publish a case” and pick the beneficiary from your files, or add them if they’re new.',
      ),
      s(
        'التفاصيل الطبية',
        'Medical details',
        'اكتبوا العلاج المطلوب وارفعوا التقارير. نخفي بيانات المستفيد قبل ما توصل المزودين.',
        'Describe the treatment needed and upload the reports. We hide the beneficiary’s details before providers see them.',
      ),
      s(
        'الدفع والموعد',
        'Payment and deadline',
        'حددوا طريقة الدفع وموعد استلام العروض، وبعدها انشروها.',
        'Choose how you’ll pay and the offers deadline, then publish.',
      ),
    ],
  },
  {
    id: 'few-offers',
    topic: 'publishing',
    minutes: 2,
    updated: UPDATED,
    title: tx('وش أسوي لو ما وصلت عروض كافية؟', 'What if not enough offers came in?'),
    sections: [
      s(
        'مدّدوا الموعد',
        'Extend the deadline',
        'من صفحة الحالة اضغطوا «مدّد الموعد» واختاروا تاريخ جديد، ونذكّر المزودين اللي ما ردّوا.',
        'On the case page press “Extend deadline” and pick a new date. We remind the providers who haven’t replied.',
      ),
      s(
        'ما ناسبكم ولا عرض؟',
        'None of them suit you?',
        'لو انفتحت العروض وما ناسبكم شي، اختاروا «ما ناسبنا أي عرض» وانشروها من جديد لمزودين أكثر أو ألغوها.',
        'If the offers open and none suits you, choose “None suit us” to send it out again to more providers, or cancel it.',
      ),
    ],
  },
  {
    id: 'committee-vote',
    topic: 'offers',
    minutes: 2,
    updated: UPDATED,
    title: tx('كيف تصوّت اللجنة على العروض؟', 'How does the committee vote on offers?'),
    sections: [
      s(
        'متى تروح الحالة للجنة؟',
        'When does a case go to the committee?',
        'الحالة اللي تتعدى حد اللجنة (50,000 ر.س افتراضياً) تحتاج موافقة اللجنة قبل الاختيار. ترسلونها من صفحة العروض.',
        'A case over the committee limit (SAR 50,000 by default) needs the committee’s approval before you choose. Send it from the offers page.',
      ),
      s(
        'التصويت',
        'Voting',
        'كل عضو يصوّت لعرض واحد أو «ما يناسبنا أي عرض». أول ما توصل الأغلبية تعتمد النتيجة.',
        'Each member votes for one offer or “None suit us”. As soon as there’s a majority, the result stands.',
      ),
      s(
        'لو ما فيه أغلبية',
        'No majority',
        'لو قفل التصويت بدون أغلبية، مدير الجمعية هو اللي يختار.',
        'If voting closes without a majority, the charity admin decides.',
      ),
    ],
  },
  {
    id: 'add-beneficiary',
    topic: 'beneficiaries',
    minutes: 2,
    updated: UPDATED,
    title: tx('كيف أضيف مستفيد جديد؟', 'How do I add a new beneficiary?'),
    sections: [
      s(
        'ملف المستفيد',
        'The beneficiary file',
        'من المستفيدين اضغطوا «أضف مستفيد» وعبّوا بياناته وطرق التواصل معه والتقييم الاجتماعي. التقييم يبقى داخلي لكم.',
        'In Beneficiaries press “Add beneficiary” and fill in their details, contacts and social assessment. The assessment stays internal.',
      ),
      s(
        'الموافقة',
        'Consent',
        'لازم تأكدون إن المستفيد وافق نشارك بياناته الطبية مع المزودين بدون اسمه.',
        'You need to confirm the beneficiary agreed to share their medical details with providers, without their name.',
      ),
      s(
        'التواصل معه',
        'Reaching them',
        'المواعيد ورموز الحضور توصله SMS أو واتساب أو إيميل أو مطبوعة، مو بس من تطبيق نبضي.',
        'Appointments and attendance codes reach them by SMS, WhatsApp, email or print, never only through the Nabdi app.',
      ),
    ],
  },
  {
    id: 'roles',
    topic: 'team',
    minutes: 2,
    updated: UPDATED,
    title: tx('وش الفرق بين الأدوار؟', 'What’s the difference between the roles?'),
    sections: [
      s(
        'الأدوار الأربعة',
        'The four roles',
        'مدير الجمعية يسوي كل شي. مسؤول الحالات للمستفيدين والحالات واختيار المزود. المسؤول المالي للدفعات والفواتير. والمطّلع يشوف بس.',
        'The charity admin does everything. The case manager handles beneficiaries, cases and choosing the provider. The finance officer handles payments and invoices. The viewer only views.',
      ),
      s(
        'عضو اللجنة',
        'Committee member',
        'إضافة فوق أي دور، تخليه يصوّت على عروض الحالات الكبيرة.',
        'An add-on to any role that lets them vote on offers for large cases.',
      ),
    ],
  },
  {
    id: 'bank-account',
    topic: 'account',
    minutes: 2,
    updated: UPDATED,
    title: tx('كيف أغيّر الحساب البنكي للجمعية؟', 'How do I change the charity’s bank account?'),
    sections: [
      s(
        'من بيانات الجمعية',
        'From Charity settings',
        'افتحوا «الحساب البنكي والدفع» واكتبوا الآيبان الجديد. التغيير لمدير الجمعية بس.',
        'Open “Bank account and payment” and enter the new IBAN. Only the charity admin can change it.',
      ),
      s(
        'رمز التحقق',
        'Verification code',
        'نرسل رمز من 6 أرقام لجوال المدير، وما يتغيّر الحساب إلا بعد ما تدخلونه.',
        'We send a 6-digit code to the admin’s mobile, and the account only changes once you enter it.',
      ),
    ],
  },
  {
    id: 'forgot-password',
    topic: 'account',
    minutes: 1,
    updated: UPDATED,
    title: tx('نسيت كلمة المرور، وش أسوي؟', 'Forgot your password?'),
    sections: [
      s(
        'استعيدوها',
        'Reset it',
        'من صفحة الدخول اضغطوا «نسيت كلمة المرور؟»، واكتبوا إيميلكم أو جوالكم، ونرسل لكم رمز من 6 أرقام.',
        'On the sign-in page press “Forgot password?”, enter your email or mobile, and we’ll send you a 6-digit code.',
      ),
      s(
        'كلمة مرور جديدة',
        'A new password',
        'تكون 8 أحرف أو أكثر، فيها رقم وحرف. وبعد 3 محاولات غلط ينقفل الدخول 15 دقيقة.',
        'Use 8 or more characters with at least one number and one letter. After 3 wrong tries, sign-in locks for 15 minutes.',
      ),
    ],
  },
]
