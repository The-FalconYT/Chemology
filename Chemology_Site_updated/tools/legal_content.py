# -*- coding: utf-8 -*-
"""Privacy Policy + Terms of Service text (English / Arabic).
Edit the wording here, then run:  python3 tools/build_site.py
Placeholders replaced at build time: {site}  {email}  {date}
A block is either a paragraph (str) or a bullet list (list of str).
"""

LEGAL = {

# =====================================================================  ENGLISH
'en': {
 'privacy': {
  'title': 'Privacy Policy',
  'desc': 'How Chemology collects, uses, stores and protects your information, including what happens when you sign in with Google.',
  'intro': 'Chemology ("we", "us", "our") runs the website {site} — an educational study platform for 9th-grade chemistry. This Privacy Policy explains what information we collect, why we collect it, how we use and protect it, and the choices you have. By using the site you agree to this policy.',
  'sections': [
   ('Who we are', [
     'The site is operated by the Chemology team. You can reach us at any time at {email}.']),
   ('Information we collect', [
     ['<b>Account information.</b> The username (display name) and password you choose. Passwords are never stored in plain text — only as a salted, iterated cryptographic hash.',
      '<b>Google sign-in.</b> If you choose "Sign in with Google", Google shares with us, through Firebase Authentication, your name, email address, profile picture and a unique Google account ID. We request only these basic profile permissions (openid, email, profile). We never see your Google password, and we do not request access to Gmail, Drive, Contacts, Calendar or any other Google service.',
      '<b>Study data.</b> Your learning progress and settings: highest streak, number of answers, accuracy, exams completed, game scores, the elements and groups you find difficult, whether you finished the tutorial, and your language, theme and sound preferences.',
      '<b>Technical data.</b> Our hosting provider and Google may automatically process your IP address, browser and device type and standard server logs in order to deliver and secure the service.',
      '<b>Data on your device.</b> The site stores your session, account data and preferences in your browser\'s local storage so you stay signed in and the site remembers your choices. It is not used for advertising or tracking.']]),
   ('How we use your information', [
     ['To create and secure your account and keep you signed in.',
      'To save your progress and sync it across your devices.',
      'To personalise your dashboard (for example, showing the items you need to practise).',
      'To operate, maintain, troubleshoot, secure and improve the site, and to prevent abuse and fraud.',
      'To send service-related notices when necessary (for example, security or policy changes). We do not send marketing emails.',
      'To use aggregated or anonymised statistics that do not identify you, to understand and improve the learning content.',
      'To comply with the law and to protect our rights, users and the public.'],
     'We do not sell or rent your personal information, we do not show advertising, and we do not use your data for profiling or targeted advertising.']),
   ('Google user data (Limited Use)', [
     '<b>What we access:</b> your name, email address, profile picture and Google account ID, only when you choose to sign in with Google.',
     '<b>How we use it:</b> only to create and identify your account, show your name inside the app and restore your progress on a new device. We do not use it for advertising, and we do not sell it.',
     '<b>How it is stored:</b> your Google profile is held by Firebase Authentication (Google Cloud). Our own database stores your display name, your Firebase user ID and your study progress. We do not copy your email address or picture into our database.',
     '<b>Who it is shared with:</b> nobody, except the service providers that run the site for us (see "Sharing") or where the law requires it. No humans read your Google data except where needed for security, to comply with the law, or with your consent.',
     'Chemology\'s use and transfer to any other app of information received from Google APIs will adhere to the Google API Services User Data Policy, including the Limited Use requirements.',
     'You can withdraw Chemology\'s access at any time at https://myaccount.google.com/permissions and ask us to delete your data (see "Retention and deletion").']),
   ('How we share information', [
     'We share information only in these limited cases:',
     ['<b>Service providers</b> that process data on our behalf: Google Firebase / Google Cloud (authentication and database) and our website hosting provider. They may use the data only to provide their services to us.',
      '<b>Legal reasons</b>: if required by law, court order or a valid request from a public authority, or to protect the rights, safety and security of our users, the public or Chemology.',
      '<b>Business changes</b>: if the project is transferred to another owner, your data may be transferred too, and this policy will continue to apply until you are told otherwise.',
      '<b>With your consent</b>, when you ask us to.']]),
   ('Storage, security and international transfers', [
     'Our service providers operate servers in several countries, which may be outside Egypt, including the United States. Data is encrypted in transit and Firebase encrypts stored data. We take reasonable technical and organisational measures to protect your information, but no online service can be guaranteed 100% secure.',
     'You are responsible for choosing a strong password you do not use elsewhere and for signing out on shared or public devices.']),
   ('Retention and deletion', [
     'We keep your information while your account is active and for as long as needed to provide the service. Accounts that stay inactive for 24 months may be deleted automatically.',
     'To delete your account and the data linked to it, email {email} from the address used for your account (or tell us your username) and we will process the request within 30 days. You can also clear the data saved on your device by clearing the site\'s data in your browser. Some information may be kept longer where the law requires it or to resolve disputes and prevent abuse.']),
   ('Your rights', [
     'Depending on where you live, and under applicable data-protection laws (including Egypt\'s Personal Data Protection Law No. 151 of 2020 and, where applicable, the GDPR), you may have the right to access your data, correct it, delete it, restrict or object to its processing, withdraw consent, and complain to the competent data-protection authority. To exercise any of these rights, email {email}. We may need to verify your identity first.']),
   ('Children and students', [
     'Chemology is designed for school students. You must be at least 13 years old to create an account, and if you are under 18 you should use the site with the knowledge and permission of a parent or guardian. We do not knowingly collect personal data from children under 13; if we learn that we have, we will delete it. Parents and guardians can contact us at {email} to review or delete their child\'s data.']),
   ('Cookies and local storage', [
     'We do not use advertising or tracking cookies. The site uses your browser\'s local storage (and, for Google sign-in, Firebase\'s own browser storage) to keep you signed in and remember your preferences. You can clear this at any time in your browser settings, but you may then need to sign in again.']),
   ('Third-party services', [
     'Google sign-in and Firebase are provided by Google, and their processing of your data is also governed by the Google Privacy Policy (https://policies.google.com/privacy). We are not responsible for the privacy practices of third parties.']),
   ('Changes to this policy', [
     'We may update this policy from time to time. The "Last updated" date above shows the current version. If we make important changes we will post a notice on the site. Continuing to use the site after a change means you accept the updated policy.']),
   ('Contact us', [
     'Questions, requests or complaints about privacy: {email}.']),
  ]},

 'terms': {
  'title': 'Terms of Service',
  'desc': 'The rules for using Chemology, the free chemistry study platform: accounts, acceptable use, content, disclaimers and more.',
  'intro': 'Welcome to Chemology ({site}). These Terms of Service ("Terms") are a legal agreement between you and the Chemology team ("we", "us") and govern your use of the website and its features. By creating an account or using the site you agree to these Terms and to our Privacy Policy. If you do not agree, please do not use the site.',
  'sections': [
   ('The service', [
     'Chemology is a free educational study aid for practising chemical symbols, valencies, atomic groups and formulas through flashcards, exams, a formula lab, a mini-game and a study timer. It is an independent project and is not affiliated with, or endorsed by, any government body or ministry of education.']),
   ('Eligibility and accounts', [
     ['You must be at least 13 years old to use the site. If you are under 18, you confirm that a parent or guardian knows about and permits your use.',
      'Give accurate information and choose a username that is not offensive, misleading or impersonating anyone. We may refuse, change or remove usernames that break this rule.',
      'You are responsible for your password and for everything done through your account. Keep your login private and tell us promptly if you suspect unauthorised access.',
      'Accounts are personal. Do not share or sell your account.']]),
   ('Acceptable use', [
     'You agree not to:',
     ['attack, overload, scan, reverse-engineer or try to gain unauthorised access to the site, its servers or other users\' data;',
      'use bots, scripts or exploits to automate exams or games, falsify scores or otherwise cheat the system;',
      'copy, scrape, republish, sell or commercially exploit the site\'s content, questions, design or code without our written permission;',
      'upload or submit unlawful, harmful, abusive or infringing content (including through usernames);',
      'use the site in any way that breaks the law or harms others.']]),
   ('Our content and intellectual property', [
     'The site\'s design, text, questions, layouts, code, sounds and branding belong to Chemology or its licensors and are protected by intellectual-property laws. We give you a limited, personal, non-commercial, non-transferable and revocable licence to use the site for your own studying. All rights not expressly granted are reserved. If you send us feedback or suggestions, you allow us to use them freely without any obligation to you.']),
   ('Your data', [
     'You keep ownership of your study data. You give us permission to host, process and display it as needed to run the service, and to use aggregated or anonymised statistics that do not identify you to improve the site. How we handle personal data is explained in the Privacy Policy.']),
   ('Third-party services', [
     'The site relies on third-party services such as Google Firebase and a hosting provider. Your use of Google sign-in is also subject to Google\'s terms. We are not responsible for third-party services, their availability or their actions.']),
   ('Educational use only', [
     'We work to keep the content accurate, but mistakes can happen and the curriculum can change. Chemology does not guarantee any particular grade or exam result. Always confirm important information with your textbook and teacher.']),
   ('Availability and changes', [
     'The site is provided on an "as available" basis. We may change, limit, suspend or discontinue any feature or the whole service, reset statistics, or delete inactive accounts at any time, with or without notice. Do not rely on the site as the only record of anything important to you.']),
   ('Suspension and termination', [
     'We may suspend or terminate your access, and delete your account, if you break these Terms, put the service or other users at risk, or if we are required to by law. You may stop using the site at any time and may ask us to delete your account by emailing {email}.']),
   ('Disclaimer of warranties', [
     'To the fullest extent permitted by law, the site and everything on it are provided "as is" and "as available", without warranties of any kind, whether express or implied, including accuracy, fitness for a particular purpose, uninterrupted or error-free operation, and non-infringement.']),
   ('Limitation of liability', [
     'To the fullest extent permitted by law, Chemology and its team will not be liable for any indirect, incidental, special, consequential or punitive damages, or for any loss of data, progress, profits or opportunities, arising from your use of or inability to use the site. Where liability cannot be excluded, our total liability to you for all claims is limited to the greatest extent the law allows. Nothing in these Terms limits any liability that cannot be limited under applicable law.']),
   ('Responsibility for your actions', [
     'To the extent permitted by law, you are responsible for any loss, claim or damage we suffer because you broke these Terms or the law while using the site.']),
   ('Governing law and disputes', [
     'These Terms are governed by the laws of the Arab Republic of Egypt. We encourage you to contact us first at {email} so we can try to resolve any issue informally. Any dispute that cannot be resolved that way will be brought before the competent courts of Egypt, without affecting any mandatory consumer rights you have.']),
   ('General', [
     ['We may update these Terms from time to time; the "Last updated" date shows the current version, and continuing to use the site means you accept the changes.',
      'If any part of these Terms is found unenforceable, the rest remains in effect. Our not enforcing a right is not a waiver of it.',
      'These Terms and the Privacy Policy are the entire agreement between you and us about the site.',
      'These Terms are provided in Arabic and English. If there is any difference between the two versions, the Arabic version prevails.']]),
   ('Contact us', [
     'Questions about these Terms: {email}.']),
  ]},
},

# =====================================================================  ARABIC
'ar': {
 'privacy': {
  'title': 'سياسة الخصوصية',
  'desc': 'كيف تجمع كميولوجي معلوماتك وتستخدمها وتخزّنها وتحميها، بما في ذلك ما يحدث عند التسجيل باستخدام حساب جوجل.',
  'intro': 'تشغّل كميولوجي («نحن») الموقع {site}، وهو منصة تعليمية لمذاكرة الكيمياء لطلاب الصف الثالث الإعدادي. توضّح سياسة الخصوصية هذه المعلومات التي نجمعها ولماذا نجمعها وكيف نستخدمها ونحميها، والخيارات المتاحة لك. باستخدامك الموقع فإنك توافق على هذه السياسة.',
  'sections': [
   ('من نحن', [
     'يُدار الموقع بواسطة فريق كميولوجي. يمكنك التواصل معنا في أي وقت على {email}.']),
   ('المعلومات التي نجمعها', [
     ['<b>معلومات الحساب.</b> اسم المستخدم (الاسم المعروض) وكلمة المرور التي تختارها. لا تُحفظ كلمة المرور كنص عادي أبدًا، بل كنسخة مُشفّرة (Hash) مع قيمة عشوائية وتكرار للتشفير.',
      '<b>التسجيل بحساب جوجل.</b> إذا اخترت «التسجيل باستخدام جوجل» فإن جوجل تشارك معنا عبر Firebase Authentication اسمك وبريدك الإلكتروني وصورة ملفك الشخصي ومعرّف حسابك لدى جوجل. نطلب فقط أذونات الملف الشخصي الأساسية (openid وemail وprofile). لا نرى كلمة مرور جوجل الخاصة بك أبدًا، ولا نطلب الوصول إلى Gmail أو Drive أو جهات الاتصال أو التقويم أو أي خدمة أخرى من جوجل.',
      '<b>بيانات المذاكرة.</b> تقدّمك وإعداداتك: أعلى سلسلة إجابات صحيحة وعدد الإجابات والدقة والاختبارات المكتملة ونقاط اللعبة والعناصر والمجموعات التي تجدها صعبة وإتمام الجولة التعليمية وتفضيلات اللغة والمظهر والصوت.',
      '<b>البيانات التقنية.</b> قد يعالج مزوّد الاستضافة وجوجل تلقائيًا عنوان IP ونوع المتصفح والجهاز وسجلات الخادم المعتادة بغرض تقديم الخدمة وحمايتها.',
      '<b>البيانات على جهازك.</b> يخزّن الموقع جلستك وبيانات الحساب وتفضيلاتك في التخزين المحلي للمتصفح لتبقى مسجّلًا ولكي يتذكّر اختياراتك. ولا تُستخدم للإعلانات أو التتبع.']]),
   ('كيف نستخدم معلوماتك', [
     ['لإنشاء حسابك وتأمينه وإبقائك مسجّلًا للدخول.',
      'لحفظ تقدّمك ومزامنته بين أجهزتك.',
      'لتخصيص لوحة التحكم (مثل عرض العناصر التي تحتاج إلى مراجعتها).',
      'لتشغيل الموقع وصيانته وإصلاح أعطاله وتأمينه وتحسينه، ولمنع إساءة الاستخدام والاحتيال.',
      'لإرسال إشعارات متعلقة بالخدمة عند الحاجة (مثل تغييرات الأمان أو السياسات). ولا نرسل رسائل تسويقية.',
      'لاستخدام إحصائيات مجمّعة أو مجهولة الهوية لا تحدّد هويتك لفهم المحتوى التعليمي وتحسينه.',
      'للالتزام بالقانون ولحماية حقوقنا ومستخدمينا والجمهور.'],
     'نحن لا نبيع معلوماتك الشخصية ولا نؤجّرها، ولا نعرض إعلانات، ولا نستخدم بياناتك في التنميط أو الإعلانات الموجّهة.']),
   ('بيانات مستخدمي جوجل (الاستخدام المحدود)', [
     '<b>ما الذي نصل إليه:</b> اسمك وبريدك الإلكتروني وصورة ملفك الشخصي ومعرّف حسابك لدى جوجل، وذلك فقط عند اختيارك التسجيل بحساب جوجل.',
     '<b>كيف نستخدمه:</b> فقط لإنشاء حسابك وتحديد هويته وعرض اسمك داخل التطبيق واستعادة تقدّمك على جهاز جديد. لا نستخدمه في الإعلانات ولا نبيعه.',
     '<b>كيف يُخزَّن:</b> يُحتفظ بملفك الشخصي في جوجل داخل خدمة Firebase Authentication (Google Cloud). وتحفظ قاعدة بياناتنا اسمك المعروض ومعرّف المستخدم في Firebase وتقدّمك الدراسي فقط. ولا ننسخ بريدك أو صورتك إلى قاعدة بياناتنا.',
     '<b>مع من يُشارَك:</b> لا أحد، باستثناء مزوّدي الخدمة الذين يشغّلون الموقع لصالحنا (انظر «مشاركة المعلومات») أو عندما يوجب القانون ذلك. ولا يطّلع أي شخص على بيانات جوجل الخاصة بك إلا للضرورة الأمنية أو للالتزام بالقانون أو بموافقتك.',
     'سيلتزم استخدام كميولوجي لأي معلومات تم الحصول عليها من واجهات Google APIs ونقلها إلى أي تطبيق آخر بسياسة بيانات المستخدم في خدمات Google API (Google API Services User Data Policy)، بما في ذلك متطلبات الاستخدام المحدود (Limited Use).',
     'يمكنك سحب إذن وصول كميولوجي في أي وقت من https://myaccount.google.com/permissions ويمكنك طلب حذف بياناتك منا (انظر «الاحتفاظ بالبيانات والحذف»).']),
   ('مشاركة المعلومات', [
     'لا نشارك المعلومات إلا في الحالات المحدودة التالية:',
     ['<b>مزوّدو الخدمة</b> الذين يعالجون البيانات نيابةً عنا: Google Firebase / Google Cloud (المصادقة وقاعدة البيانات) ومزوّد استضافة الموقع. ولا يجوز لهم استخدام البيانات إلا لتقديم خدماتهم لنا.',
      '<b>الأسباب القانونية</b>: إذا اقتضى القانون أو أمر قضائي أو طلب صحيح من جهة رسمية ذلك، أو لحماية حقوق مستخدمينا والجمهور وكميولوجي وسلامتهم وأمنهم.',
      '<b>تغيّر الملكية</b>: إذا انتقل المشروع إلى مالك آخر فقد تنتقل بياناتك معه، وتظل هذه السياسة سارية إلى أن يتم إخطارك بخلاف ذلك.',
      '<b>بموافقتك</b> عندما تطلب منا ذلك.']]),
   ('التخزين والأمان ونقل البيانات دوليًا', [
     'يشغّل مزوّدو خدماتنا خوادم في عدة دول قد تكون خارج مصر، ومنها الولايات المتحدة. تُشفَّر البيانات أثناء نقلها وتشفّر Firebase البيانات المخزّنة. نتخذ تدابير تقنية وتنظيمية معقولة لحماية معلوماتك، لكن لا يمكن ضمان أمان أي خدمة إلكترونية بنسبة 100%.',
     'أنت مسؤول عن اختيار كلمة مرور قوية لا تستخدمها في مكان آخر وعن تسجيل الخروج على الأجهزة المشتركة أو العامة.']),
   ('الاحتفاظ بالبيانات والحذف', [
     'نحتفظ بمعلوماتك طالما كان حسابك نشطًا وللمدة اللازمة لتقديم الخدمة. وقد تُحذف الحسابات غير النشطة لمدة 24 شهرًا تلقائيًا.',
     'لحذف حسابك والبيانات المرتبطة به راسلنا على {email} من العنوان المستخدم في حسابك (أو أخبرنا باسم المستخدم) وسننفّذ الطلب خلال 30 يومًا. ويمكنك أيضًا مسح البيانات المحفوظة على جهازك من خلال مسح بيانات الموقع في المتصفح. وقد نحتفظ ببعض المعلومات لمدة أطول إذا أوجب القانون ذلك أو لحل النزاعات ومنع إساءة الاستخدام.']),
   ('حقوقك', [
     'بحسب مكان إقامتك وبموجب قوانين حماية البيانات المعمول بها (ومنها قانون حماية البيانات الشخصية المصري رقم 151 لسنة 2020 والنظام الأوروبي GDPR حيثما ينطبق) قد يكون لك الحق في الاطلاع على بياناتك وتصحيحها وحذفها وتقييد معالجتها أو الاعتراض عليها وسحب موافقتك وتقديم شكوى إلى الجهة المختصة بحماية البيانات. لممارسة أي من هذه الحقوق راسلنا على {email}. وقد نحتاج إلى التحقق من هويتك أولًا.']),
   ('الأطفال والطلاب', [
     'صُمّم كميولوجي لطلاب المدارس. يجب ألا يقل عمرك عن 13 عامًا لإنشاء حساب، وإذا كان عمرك أقل من 18 عامًا فيجب استخدام الموقع بعلم ولي أمرك وموافقته. لا نجمع عن علم بيانات شخصية من أطفال دون 13 عامًا، وإذا علمنا بذلك فسنحذفها. ويمكن لأولياء الأمور التواصل معنا على {email} لمراجعة بيانات أبنائهم أو حذفها.']),
   ('ملفات الارتباط والتخزين المحلي', [
     'لا نستخدم ملفات ارتباط (Cookies) للإعلانات أو التتبع. يستخدم الموقع التخزين المحلي للمتصفح (والتخزين الخاص بـ Firebase في المتصفح عند التسجيل بجوجل) لإبقائك مسجّلًا وتذكّر تفضيلاتك. يمكنك مسحه في أي وقت من إعدادات المتصفح، لكن قد تحتاج حينها إلى تسجيل الدخول مجددًا.']),
   ('خدمات الأطراف الثالثة', [
     'تسجيل الدخول بجوجل وFirebase خدمتان مقدّمتان من جوجل، وتخضع معالجتها لبياناتك أيضًا لسياسة خصوصية جوجل (https://policies.google.com/privacy). ولسنا مسؤولين عن ممارسات الخصوصية لدى الأطراف الثالثة.']),
   ('التغييرات على هذه السياسة', [
     'قد نحدّث هذه السياسة من وقت لآخر، ويوضّح تاريخ «آخر تحديث» أعلاه النسخة الحالية. وإذا أجرينا تغييرات مهمة فسننشر إشعارًا على الموقع. واستمرارك في استخدام الموقع بعد التغيير يعني موافقتك على السياسة المحدّثة.']),
   ('تواصل معنا', [
     'للأسئلة أو الطلبات أو الشكاوى المتعلقة بالخصوصية: {email}.']),
  ]},

 'terms': {
  'title': 'شروط الاستخدام',
  'desc': 'قواعد استخدام كميولوجي، منصة مذاكرة الكيمياء المجانية: الحسابات والاستخدام المقبول والمحتوى وإخلاء المسؤولية وغيرها.',
  'intro': 'مرحبًا بك في كميولوجي ({site}). تمثّل شروط الاستخدام هذه («الشروط») اتفاقًا قانونيًا بينك وبين فريق كميولوجي («نحن») وتحكم استخدامك للموقع ومزاياه. بإنشائك حسابًا أو استخدامك الموقع فإنك توافق على هذه الشروط وعلى سياسة الخصوصية. وإذا كنت لا توافق فنرجو عدم استخدام الموقع.',
  'sections': [
   ('الخدمة', [
     'كميولوجي أداة تعليمية مجانية مساعدة على المذاكرة، للتدرّب على رموز العناصر والتكافؤات والمجموعات الذرية والصيغ الكيميائية عبر البطاقات والاختبارات ومعمل الصيغ ولعبة صغيرة ومؤقت مذاكرة. وهو مشروع مستقل وغير تابع لأي جهة حكومية أو وزارة تعليم ولا معتمد منها.']),
   ('الأهلية والحسابات', [
     ['يجب ألا يقل عمرك عن 13 عامًا لاستخدام الموقع. وإذا كان عمرك أقل من 18 عامًا فإنك تقرّ بأن ولي أمرك على علم باستخدامك ويوافق عليه.',
      'قدّم معلومات صحيحة واختر اسم مستخدم غير مسيء أو مضلل أو منتحل لشخصية أحد. ويجوز لنا رفض أسماء المستخدمين المخالفة أو تغييرها أو إزالتها.',
      'أنت مسؤول عن كلمة المرور وعن كل ما يتم عبر حسابك. حافظ على سرّية بيانات دخولك وأبلغنا فورًا إذا اشتبهت في دخول غير مصرّح به.',
      'الحسابات شخصية. لا تشارك حسابك ولا تبعه.']]),
   ('الاستخدام المقبول', [
     'توافق على عدم القيام بما يلي:',
     ['مهاجمة الموقع أو خوادمه أو إرهاقها أو فحصها أو هندستها عكسيًا أو محاولة الدخول غير المصرّح به إليها أو إلى بيانات المستخدمين الآخرين؛',
      'استخدام برامج آلية أو سكربتات أو ثغرات لأتمتة الاختبارات أو الألعاب أو تزوير الدرجات أو الغش بأي شكل؛',
      'نسخ محتوى الموقع أو أسئلته أو تصميمه أو كوده أو سحبه آليًا أو إعادة نشره أو بيعه أو استغلاله تجاريًا دون إذن كتابي منا؛',
      'رفع أو إرسال محتوى غير قانوني أو ضار أو مسيء أو منتهك للحقوق (بما في ذلك عبر أسماء المستخدمين)؛',
      'استخدام الموقع بأي شكل يخالف القانون أو يضر بالآخرين.']]),
   ('المحتوى والملكية الفكرية', [
     'تصميم الموقع ونصوصه وأسئلته وتخطيطاته وكوده وأصواته وعلامته التجارية مملوكة لكميولوجي أو لمرخّصيه ومحمية بقوانين الملكية الفكرية. نمنحك ترخيصًا محدودًا وشخصيًا وغير تجاري وغير قابل للتحويل وقابلًا للإلغاء لاستخدام الموقع في مذاكرتك الخاصة. وكل الحقوق غير الممنوحة صراحةً محفوظة لنا. وإذا أرسلت لنا ملاحظات أو اقتراحات فإنك تسمح لنا باستخدامها بحرية دون أي التزام تجاهك.']),
   ('بياناتك', [
     'تظل بيانات مذاكرتك ملكًا لك. وتمنحنا الإذن باستضافتها ومعالجتها وعرضها بالقدر اللازم لتشغيل الخدمة، واستخدام إحصائيات مجمّعة أو مجهولة لا تحدّد هويتك لتحسين الموقع. وتوضّح سياسة الخصوصية كيف نتعامل مع البيانات الشخصية.']),
   ('خدمات الأطراف الثالثة', [
     'يعتمد الموقع على خدمات أطراف ثالثة مثل Google Firebase ومزوّد استضافة. ويخضع استخدامك لتسجيل الدخول بجوجل لشروط جوجل أيضًا. ولسنا مسؤولين عن خدمات الأطراف الثالثة أو توافرها أو تصرفاتها.']),
   ('للاستخدام التعليمي فقط', [
     'نحرص على دقة المحتوى، لكن قد تحدث أخطاء وقد يتغيّر المنهج. ولا تضمن كميولوجي أي درجة أو نتيجة امتحان بعينها. تأكد دائمًا من المعلومات المهمة من كتابك المدرسي ومعلّمك.']),
   ('التوافر والتغييرات', [
     'يُقدَّم الموقع «حسب التوافر». ويجوز لنا في أي وقت، بإشعار أو بدونه، تغيير أي ميزة أو تقييدها أو إيقافها أو إيقاف الخدمة كلها، أو تصفير الإحصائيات، أو حذف الحسابات غير النشطة. لا تعتمد على الموقع كسجل وحيد لأي شيء مهم بالنسبة لك.']),
   ('الإيقاف والإنهاء', [
     'يجوز لنا إيقاف وصولك أو إنهاؤه وحذف حسابك إذا خالفت هذه الشروط أو عرّضت الخدمة أو المستخدمين الآخرين للخطر أو إذا أُلزمنا بذلك قانونًا. ويمكنك التوقف عن استخدام الموقع في أي وقت وطلب حذف حسابك بمراسلتنا على {email}.']),
   ('إخلاء الضمانات', [
     'إلى أقصى حد يسمح به القانون يُقدَّم الموقع وكل ما فيه «كما هو» و«حسب التوافر» دون أي ضمانات من أي نوع، صريحة أو ضمنية، بما في ذلك الدقة والملاءمة لغرض معيّن والعمل دون انقطاع أو أخطاء وعدم الانتهاك.']),
   ('حدود المسؤولية', [
     'إلى أقصى حد يسمح به القانون لن تكون كميولوجي أو فريقها مسؤولين عن أي أضرار غير مباشرة أو عرضية أو خاصة أو تبعية أو تأديبية، ولا عن أي فقدان للبيانات أو التقدّم أو الأرباح أو الفرص، ناتج عن استخدامك الموقع أو عدم قدرتك على استخدامه. وحيثما لا يمكن استبعاد المسؤولية فإن إجمالي مسؤوليتنا تجاهك عن جميع المطالبات محدود بأقصى قدر يسمح به القانون. ولا يحدّ أي شيء في هذه الشروط من أي مسؤولية لا يجوز الحدّ منها قانونًا.']),
   ('المسؤولية عن تصرفاتك', [
     'بالقدر الذي يسمح به القانون تكون مسؤولًا عن أي خسارة أو مطالبة أو ضرر نتكبده بسبب مخالفتك هذه الشروط أو القانون أثناء استخدام الموقع.']),
   ('القانون الواجب التطبيق وحل النزاعات', [
     'تخضع هذه الشروط لقوانين جمهورية مصر العربية. ونشجعك على التواصل معنا أولًا على {email} لنحاول حل أي مشكلة ودّيًا. وأي نزاع لا يمكن حله بهذه الطريقة يُرفع أمام المحاكم المصرية المختصة، دون المساس بأي حقوق إلزامية للمستهلك تتمتع بها.']),
   ('أحكام عامة', [
     ['قد نحدّث هذه الشروط من وقت لآخر؛ ويوضّح تاريخ «آخر تحديث» النسخة الحالية، واستمرارك في استخدام الموقع يعني موافقتك على التغييرات.',
      'إذا تبيّن أن جزءًا من هذه الشروط غير قابل للتنفيذ فيظل الباقي ساريًا. وعدم ممارستنا لحق ما لا يعني التنازل عنه.',
      'تشكّل هذه الشروط وسياسة الخصوصية الاتفاق الكامل بينك وبيننا بشأن الموقع.',
      'هذه الشروط متاحة بالعربية والإنجليزية. وفي حال وجود أي اختلاف بين النسختين تسود النسخة العربية.']]),
   ('تواصل معنا', [
     'للأسئلة المتعلقة بهذه الشروط: {email}.']),
  ]},
},
}
