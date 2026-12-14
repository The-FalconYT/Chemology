#!/usr/bin/env python3
"""
Chemology — static site builder.
Reads tools/src/* and writes the full multi-page site (ar/ + en/ + shared assets + SEO files)
into the folder ABOVE tools/.   Usage:  python3 tools/build_site.py
Change SITE_URL below if you move to a custom domain, then rebuild.
"""
import os, sys, re, json, html, shutil, datetime
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(HERE, 'src')

SITE_URL = 'https://chemology.edgeone.dev'          # <-- no trailing slash
# Support / contact address shown in every footer and in the legal pages. It is read from the CHEM_SUPPORT_EMAIL
# environment variable (set it in your shell, or in the cloud environment's settings), so the address is not stored here:
#     CHEM_SUPPORT_EMAIL=you@example.com python3 tools/build_site.py
SUPPORT_EMAIL = os.environ.get('CHEM_SUPPORT_EMAIL', '').strip()
if __name__ == '__main__' and '@' not in SUPPORT_EMAIL:
    raise SystemExit('Set CHEM_SUPPORT_EMAIL to the support address before building, e.g.\n'
                     '    CHEM_SUPPORT_EMAIL=you@example.com python3 tools/build_site.py')
TODAY = datetime.date.today().isoformat()
def _src_hash():                                       # cache-busting: changes whenever any css/js source changes
    import hashlib
    h = hashlib.md5()
    for base, _, files in sorted(os.walk(SRC)):
        for f in sorted(files):
            if f.endswith(('.css', '.js')):
                h.update(open(os.path.join(base, f), 'rb').read())
    return h.hexdigest()[:8]
VER = _src_hash()
LANGS = ['ar', 'en']
DIR = {'ar': 'rtl', 'en': 'ltr'}
OTHER = {'ar': 'en', 'en': 'ar'}
LOCALE = {'ar': 'ar_EG', 'en': 'en_US'}

sys.path.insert(0, HERE)
from legal_content import LEGAL
import settings_content as SC
MONTHS = {'en': ['January','February','March','April','May','June','July','August','September','October','November','December'],
          'ar': ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']}
LEGAL_UPDATED = '2026-10-26'   # <-- change this date whenever you edit legal_content.py
def long_date(lang):
    d = datetime.date.fromisoformat(LEGAL_UPDATED)
    return f'{d.day} {MONTHS[lang][d.month-1]} {d.year}' if lang == 'ar' else f'{MONTHS[lang][d.month-1]} {d.day}, {d.year}'
LEGAL_PAGES = ['privacy', 'terms']
APP_MODULES = sorted('app/' + f[:-3] for f in os.listdir(os.path.join(SRC, 'app')) if f.endswith('.js'))
CSS_FILES = sorted(f[:-4] for f in os.listdir(os.path.join(SRC, 'css')) if f.endswith('.css'))
def css_links(prefix):
    # one <link> per CSS file, in numeric order (cascade order = file order)
    pre = prefix if prefix.endswith('/') or prefix == '' else prefix
    return ''.join(f'<link rel="stylesheet" href="{pre}assets/css/{n}.css?v={VER}">' for n in CSS_FILES)
def read(p): return open(os.path.join(SRC, p), encoding='utf-8').read()
def relativize(text, rel):
    """Turn root-absolute links (href="/assets/.." src="/en/..") into document-relative ones so the site works at a domain root AND in any
    sub-folder (GitHub Pages project sites, shared hosts, preview URLs...). `rel` = output path of the page, e.g. 'en/login/index.html'."""
    up = '../' * rel.count('/')
    def attr(m):
        path = m.group(2)
        return f'{m.group(1)}"{up + path if path else (up or "./")}"'
    text = re.sub(r'\b((?:href|src|action|poster)=)"/(?!/)([^"]*)"', attr, text)
    def srcset(m):
        out = []
        for cand in m.group(1).split(','):
            c = cand.strip()
            out.append(up + c[1:] if c.startswith('/') and not c.startswith('//') else c)
        return 'srcset="' + ', '.join(out) + '"'
    return re.sub(r'srcset="([^"]*)"', srcset, text)
def write(rel, text, mode='w'):
    full = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(full), exist_ok=True)
    if 'b' not in mode and rel.endswith('.html'):
        text = iconify_html(text)
        if rel != '404.html': text = relativize(text, rel)     # 404.html stays absolute: a host serves it at ANY depth
    with open(full, mode, encoding=None if 'b' in mode else 'utf-8') as f: f.write(text)
esc = lambda s: html.escape(s, quote=True)

# ---- Icon pack: swap mapped emoji for bundled icon images in generated HTML (text only; stripped from attributes/<title>). ----
ICON_MAP = {
    '🗑️': 'bin',
    '📊': 'dashboard',
    '📧': 'email',
    '✉️': 'email',
    '🔥': 'fire',
    '🃏': 'flashcard',
    '⚡': 'flash',
    '⚗️': 'flask',
    '⚙️': 'gear',
    '🎮': 'joystick',
    '💡': 'lightbulb',
    '🌙': 'night',
    '🚀': 'rocket',
    '⏱️': 'stopwatch',
    '☀️': 'sun',
    '🎯': 'target',
    '🧪': 'test',
    '🏆': 'trophy',
    '⚠️': 'warning',
    '✅': 'check',
    '❌': 'wrong',
    '✖️': 'wrong',
    '✖': 'wrong',
    '🎉': 'confetti',
    '🧬': 'dna',
    '🔇': 'mute',
    '🔊': 'sound',
    '🔍': 'search',
    '🔭': 'telescope',
    '➡️': 'arrow',
    '➡': 'arrow',
    '⬅️': 'arrow-left',
    '⬅': 'arrow-left',
    '📋': 'report',
    '📚': 'book',
    '🧠': 'brain',
    '🌍': 'earth',
    '🌎': 'earth',
    '🌏': 'earth',
    '❤️': 'heart',
    '❤': 'heart',
    '🖤': 'heart-lost',
    '🔬': 'microscope',
    '🗑': 'bin',
    '✉': 'email',
    '⚗': 'flask',
    '⚙': 'gear',
    '⏱': 'stopwatch',
    '☀': 'sun',
    '⚠': 'warning',
    '💾': 'diskette',
    '☁️': 'cloud-save',
    '☁': 'cloud-save',
    '🏠': 'house',
    '🔋': 'battery',
    '❄️': 'freezing',
    '❄': 'freezing',
    '🔄': 'restart',
    '▶': 'play',
    '⏸': 'pause',
    '⏭': 'skip',
    '⏭️': 'skip',
    '📝': 'examtime',
    '☑️': 'checked',
    '☑': 'checked',
    '🔀': 'shuffle',
    '💥': 'explosion',
    '💪': 'arm',
    '🌟': 'star',
    '🏁': 'finish-flag',
    '👑': 'crown',
    '🔐': 'lock',
    '🔒': 'lock',
    '👤': 'user-edit',
    '🎛️': 'color-palete',
    '🎛': 'color-palete',
    '🗂️': 'open-folder',
    '🗂': 'open-folder'
}
_ICON_RE = re.compile('|'.join(re.escape(k) for k in sorted(ICON_MAP, key=len, reverse=True)))
_ICON_PARTS = re.compile(r'(<script\b.*?</script>|<style\b.*?</style>|<textarea\b.*?</textarea>|<option\b.*?</option>|<!--.*?-->|<title\b.*?</title>|<[^>]+>)', re.S | re.I)
def iconify_html(doc):
    out = []
    for part in _ICON_PARTS.split(doc):
        low = part[:9].lower()
        if low.startswith(('<script', '<style', '<textarea', '<option', '<!--')):
            out.append(part)
        elif part.startswith('<'):          # tag or <title>: no images possible, drop the emoji
            out.append(re.sub(r'="\s+', '="', _ICON_RE.sub('', part)) if _ICON_RE.search(part) else part)
        else:
            out.append(_ICON_RE.sub(lambda m: '<img class="site-icon" src="/assets/icons/%s.png" alt="">' % ICON_MAP[m.group(0)], part))
    return ''.join(out)

I18N = json.loads(read('i18n.json'))

# ------------------------------------------------------------------ TEXT
T = {
 'ar': {
  'brand': 'كميولوجي',
  'land_title': 'كميولوجي — منصة الكيمياء التفاعلية للصف الثالث الإعدادي',
  'land_desc': 'كميولوجي منصة تفاعلية لإتقان رموز العناصر والتكافؤات والمجموعات الذرية وكتابة الصيغ الكيميائية لطلاب الصف الثالث الإعدادي ببطاقات واختبارات وألعاب.',
  'login_title': 'تسجيل الدخول | كميولوجي', 'login_desc': 'سجّل دخولك إلى كميولوجي لاستكمال المذاكرة ومتابعة إحصائياتك وتقدمك في الكيمياء.',
  'signup_title': 'إنشاء حساب جديد | كميولوجي', 'signup_desc': 'أنشئ حسابك في كميولوجي مجاناً بالاسم وكلمة المرور أو بحساب جوجل لحفظ تقدمك في مذاكرة الكيمياء.',
  'app_title': 'كميولوجي — منصة الطالب',
  'badge': '⚗️ المنصة التعليمية التفاعلية لعلوم الصف الثالث الإعدادي — مدارس العربي واللغات',
  'h1': 'كميولوجي',
  'lead': 'البيئة الرقمية المتكاملة لإتقان رموز العناصر الكيميائية، التكافؤات، المجموعات الذرية، وكتابة الصيغ الكيميائية الصحيحة عبر الألعاب التفاعلية، بطاقات الذاكرة، والاختبارات.',
  'cta': '🚀 ابدأ رحلتك العلمية الآن', 'cta_login': 'لديك حساب؟ سجّل دخولك',
  'goal_title': '🎯 هدف المنصة ورسالتنا',
  'goal_desc': 'تم تصميم <strong>«كميولوجي»</strong> لتحويل حفظ الجداول الكيميائية في المرحلة الإعدادية من تلقين تقليدي مرهق إلى تجربة تفاعلية ممتعة تعتمد على <strong>التذكر النشط (Active Recall)</strong> والتعلم باللعب، مما يمكّن الطالب من إتقان التكافؤات وتركيب الصيغ الكيميائية بثقة.',
  'goal_tag': '🏆 مشروع تعليمي مصمم خصيصاً لخدمة طلاب المدارس العربية واللغات.',
  'steps_h': 'كيف تبدأ؟',
  'steps': [('أنشئ حسابك', 'باسم مستخدم أو بريد إلكتروني وكلمة مرور، أو بحساب جوجل في ثوانٍ.'),
            ('ذاكر بذكاء', 'جداول مرجعية وبطاقات ومختبر لتكوين الصيغ.'),
            ('اختبر نفسك', 'اختبارات وتحديات تكشف نقاط ضعفك وتتابع تقدمك.')],
  'faq_h': 'أسئلة شائعة',
  'faq': [('ما هي منصة كميولوجي؟', 'كميولوجي منصة تعليمية تفاعلية تساعد طلاب الصف الثالث الإعدادي على إتقان رموز العناصر الكيميائية والتكافؤات والمجموعات الذرية وكتابة الصيغ الكيميائية بطريقة ممتعة.'),
          ('لمن صُممت المنصة؟', 'صُممت لطلاب الصف الثالث الإعدادي، وهي مطابقة لمنهج كتاب العلوم المدرسي المصري.'),
          ('ماذا أستطيع أن أفعل داخل المنصة؟', 'تذاكر بالجداول المرجعية والبطاقات، وتجرّب مختبر تبادل التكافؤات لتكوين الصيغ، وتختبر نفسك بأربعة أنماط اختبارات مع مصحح إملائي، وتلعب تحدي فرط الشحنة، وتنظّم وقتك بمؤقت المذاكرة.'),
          ('هل أحتاج إلى حساب؟', 'تحتاج إلى حساب لحفظ تقدمك وإحصائياتك. يمكنك إنشاء حساب باسم مستخدم وكلمة مرور، أو الدخول بحساب جوجل بضغطة واحدة.'),
          ('هل تعمل المنصة على الهاتف؟', 'نعم، الموقع مصمم ليعمل بشكل جيد على الهواتف والأجهزة اللوحية والحاسوب.')],
  'support': 'للاستفسارات والدعم الفني:', 'copyright': '© 2026 كميولوجي (Chemology) — جميع الحقوق محفوظة.',
  'nav_home': 'الرئيسية', 'nav_login': 'تسجيل الدخول', 'nav_signup': 'إنشاء حساب', 'nav_privacy': 'سياسة الخصوصية', 'nav_terms': 'شروط الاستخدام',
  'consent': 'بإنشاء حساب أو المتابعة فإنك توافق على {terms} و{privacy}.', 'last_updated': 'آخر تحديث', 'contents': 'المحتويات', 'other_doc_terms': 'شروط الاستخدام', 'other_doc_privacy': 'سياسة الخصوصية',
  'lang_btn': '🇬🇧 English', 'lang_name': 'English', 'sound': '🔊 الصوت', 'theme': '☀️ الوضع الفاتح',
  'skip': 'انتقل إلى المحتوى',
  'login_h1': 'مرحباً بعودتك إلى كميولوجي', 'login_sub': 'أدخل بياناتك لاسترجاع إحصائياتك المحفوظة.',
  'signup_h1': 'إنشاء حساب جديد', 'signup_sub': 'أنشئ اسم مستخدم وكلمة مرور (ويمكنك إضافة بريدك الإلكتروني) لحفظ تقدمك وإحصائياتك.',
  'google_login': 'المتابعة باستخدام جوجل', 'google_signup': 'التسجيل باستخدام جوجل', 'or': 'أو',
  'lbl_user': 'اسم المستخدم', 'lbl_user_login': 'اسم المستخدم أو البريد الإلكتروني', 'lbl_pass': 'كلمة المرور', 'ph_user': 'مثال: Ahmed Ali', 'ph_user_login': 'اسم المستخدم أو name@example.com',
  'lbl_email': 'البريد الإلكتروني (اختياري)', 'ph_email': 'name@example.com', 'email_hint': 'أضف بريدك لتتمكن من استعادة كلمة المرور لاحقاً. مع البريد تكون كلمة المرور 6 أحرف على الأقل.',
  'forgot': 'نسيت كلمة المرور؟', 'resend_verify': 'إعادة إرسال رسالة التأكيد', 'settings_title': 'الإعدادات',
  'btn_login': 'تسجيل الدخول ⬅️', 'btn_signup': 'إنشاء الحساب والدخول ⬅️',
  'sw_to_signup': 'ليس لديك حساب؟', 'sw_to_signup_a': 'أنشئ حساباً جديداً',
  'sw_to_login': 'لديك حساب بالفعل؟', 'sw_to_login_a': 'سجّل دخولك',
  'back': '🏠 العودة للصفحة الرئيسية', 'show_pw': 'إظهار كلمة المرور', 'agree_terms': 'أوافق على شروط الاستخدام وسياسة الخصوصية', 'agree_html': 'أوافق على {terms} و{privacy}',
  'aside_tag': 'منصة الكيمياء للصف الثالث الإعدادي', 'aside_points': ['بطاقات واختبارات وألعاب لحفظ العناصر والتكافؤات', 'تقدمك وإحصائياتك محفوظة في حسابك', 'تعمل على الهاتف والتابلت والكمبيوتر'], 'agree_error': 'يجب أن توافق على شروط الاستخدام لإنشاء حساب',
  'noscript': 'يحتاج هذا الموقع إلى تفعيل JavaScript ليعمل.',
  'alt_name': 'Chemology', 'og_alt': 'كميولوجي — منصة الكيمياء التفاعلية',
 },
 'en': {
  'brand': 'Chemology',
  'land_title': 'Chemology — Interactive Chemistry Platform for 9th Grade',
  'land_desc': 'Chemology helps 9th-grade students master chemical symbols, valencies, atomic groups and formulas with flashcards, exams, a formula lab and arcade games.',
  'login_title': 'Log In | Chemology', 'login_desc': 'Log in to Chemology to continue studying and track your chemistry stats and progress.',
  'signup_title': 'Create an Account | Chemology', 'signup_desc': 'Create your Chemology account with a username and password or with Google to save your chemistry study progress.',
  'app_title': 'Chemology — Student Workspace',
  'badge': '⚗️ 9th Grade Interactive Chemistry Platform — Arabic & Language Schools',
  'h1': 'Chemology',
  'lead': 'The complete digital workspace to master chemical symbols, valencies, atomic groups, and correct chemical formulas through arcade mini-games, flashcards, and exams.',
  'cta': '🚀 Launch Lab Workspace Now', 'cta_login': 'Already have an account? Log in',
  'goal_title': '🎯 Our Mission & Educational Goal',
  'goal_desc': '<strong>Chemology</strong> was engineered to transform 9th-grade chemistry memorization from tedious rote learning into an engaging, gamified <strong>Active Recall</strong> experience—empowering students to master valencies and chemical formulas with speed and confidence.',
  'goal_tag': '🏆 Built for Egyptian Arabic & Language School Science Curricula.',
  'steps_h': 'How to get started',
  'steps': [('Create your account', 'With a username or email and a password, or with Google in seconds.'),
            ('Study smarter', 'Reference tables, flashcards and a lab for building formulas.'),
            ('Test yourself', 'Exams and challenges that reveal your weak spots and track your progress.')],
  'faq_h': 'Frequently asked questions',
  'faq': [('What is Chemology?', 'Chemology is an interactive learning platform that helps 9th-grade students master chemical symbols, valencies, atomic groups and chemical formulas in a fun way.'),
          ('Who is it for?', 'It is built for 9th-grade students in Egypt and follows the Egyptian school science curriculum.'),
          ('What can I do on the platform?', 'Study with reference tables and flashcards, build formulas in the Valency Swap Lab, test yourself with four exam modes and a typo checker, play the Valency Overcharge game, and plan your time with the study timer.'),
          ('Do I need an account?', 'You need an account to save your progress and stats. Create one with a username and password, or sign in with Google in one tap.'),
          ('Does it work on phones?', 'Yes. The site is designed to work well on phones, tablets and computers.')],
  'support': 'Questions & Technical Support:', 'copyright': '© 2026 Chemology — All Rights Reserved.',
  'nav_home': 'Home', 'nav_login': 'Log In', 'nav_signup': 'Create Account', 'nav_privacy': 'Privacy Policy', 'nav_terms': 'Terms of Service',
  'consent': 'By creating an account or continuing, you agree to our {terms} and {privacy}.', 'last_updated': 'Last updated', 'contents': 'Contents', 'other_doc_terms': 'Terms of Service', 'other_doc_privacy': 'Privacy Policy',
  'lang_btn': '🇪🇬 عربي', 'lang_name': 'العربية', 'sound': '🔊 Sound', 'theme': '☀️ Light Mode',
  'skip': 'Skip to content',
  'login_h1': 'Welcome Back to Chemology', 'login_sub': 'Enter your credentials to restore your saved stats.',
  'signup_h1': 'Create a New Account', 'signup_sub': 'Create a username and password (and optionally add your email) to save your progress and stats.',
  'google_login': 'Continue with Google', 'google_signup': 'Sign up with Google', 'or': 'or',
  'lbl_user': 'Username', 'lbl_user_login': 'Username or email', 'lbl_pass': 'Password', 'ph_user': 'e.g. Ahmed Ali', 'ph_user_login': 'Username or name@example.com',
  'lbl_email': 'Email (optional)', 'ph_email': 'name@example.com', 'email_hint': 'Add your email to be able to recover your password later. With an email the password needs at least 6 characters.',
  'forgot': 'Forgot password?', 'resend_verify': 'Resend verification email', 'settings_title': 'Settings',
  'btn_login': 'Log In & Enter ➡️', 'btn_signup': 'Create Account & Enter ➡️',
  'sw_to_signup': 'No account yet?', 'sw_to_signup_a': 'Create one',
  'sw_to_login': 'Already have an account?', 'sw_to_login_a': 'Log in',
  'back': '🏠 Back to Home', 'show_pw': 'Show password', 'agree_terms': 'I agree to the Terms of Service and Privacy Policy', 'agree_html': 'I agree to the {terms} and the {privacy}',
  'aside_tag': '9th-grade chemistry practice platform', 'aside_points': ['Flashcards, exams and games to master elements and valencies', 'Your progress and stats are saved to your account', 'Works on phones, tablets and computers'], 'agree_error': 'You must agree to the Terms of Service to create an account',
  'noscript': 'This website needs JavaScript to work.',
  'alt_name': 'كميولوجي', 'og_alt': 'Chemology — Interactive Chemistry Platform',
 }
}

# Landing page (2026-12 redesign "copper sulfate"): texts used only by landing(). FAQ, steps and feature titles still come from T / I18N.
# tools: (symbol html, corner charge, back/touch label, feature-title key in I18N, description, deep-link section)
LP = {
 'en': {
  'sub': 'Interactive chemistry practice for 9th grade: element symbols, valency and chemical formulas.',
  'pause': 'Pause', 'play': 'Play', 'next': 'Next compound',
  'track': ['Ions', 'Swap the valencies', 'Formula'],
 },
 'ar': {
  'sub': 'منصة تفاعلية لمذاكرة كيمياء الصف الثالث الإعدادي: رموز العناصر والتكافؤ والصيغ الكيميائية.',
  'pause': 'إيقاف', 'play': 'تشغيل', 'next': 'المركب التالي',
  'track': ['الأيونات', 'تبادل التكافؤات', 'الصيغة'],
 },
}
# Valency swap stage + "Try it yourself" (2026-12): NEW microcopy, pending the owner's approval. {n} = number of ions and groups in the lab's data.
ST = {
 'en': {
  'slogan': ('Swap the valencies.', 'Nail the formula.'),
  'try_h': 'Try it yourself', 'try_hint': 'Pick one positive ion and one negative ion.',
  'try_pos': 'Positive ions', 'try_neg': 'Negative ions',
  'try_more': 'The full lab has all {n} ions and atomic groups.',
  'one': '1 is not written', 'simplify': 'Simplify: {g}',
  'desc': '{c} ion {cs} and {a} ion {as} swap charges to form {f}, {n}.',
 },
 'ar': {
  'slogan': ('بدّل التكافؤات،', 'وأتقن الصيغة.'),
  'try_h': 'جرّبها بنفسك', 'try_hint': 'اختر أيونًا موجبًا وأيونًا سالبًا.',
  'try_pos': 'أيونات موجبة', 'try_neg': 'أيونات سالبة',
  'try_more': 'في المختبر الكامل كل الـ{n} أيونًا ومجموعة ذرية.',
  'one': 'الرقم 1 لا يُكتب', 'simplify': 'نختصر: {g}',
  'desc': 'أيون {c} {cs} وأيون {a} {as} يتبادلان الشحنات فيكوّنان {f}، {n}.',
 },
}
# number of ions and atomic groups the Formula Lab offers (the core pool of 02-curriculum-data.js)
LAB_COUNT = read('app/02-curriculum-data.js').split('const chemistryData = [', 1)[1].split('// ===== ADVANCED TIER', 1)[0].count('makeItem(')
MENISCUS = '<svg class="lp-meniscus" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 90 L0 30 C 360 92, 1080 92, 1440 30 L1440 90 Z"/></svg>'

EYE_SVG = '''<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'''
GOOGLE_SVG = ('<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>'
              '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>'
              '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>'
              '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>')

# ------------------------------------------------------------------ helpers
def page_path(lang, page):          # site-relative path (no leading slash)
    return f'{lang}/' if page == 'index' else f'{lang}/{page}/'
def abs_url(lang, page):
    return f'{SITE_URL}/{page_path(lang, page)}'

# Content-Security-Policy (delivered as a <meta> tag, so it works on any static host). Set CSP = '' to switch it off if something breaks.
# 'unsafe-inline' is needed because the pages still use inline onclick="..." handlers and style="..." attributes.
# What it still blocks: scripts from any other site, plugins/objects, <base> hijacking, forms posting elsewhere, requests to unknown servers.
CSP = "; ".join([
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://www.gstatic.com https://apis.google.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "media-src 'self' blob: data:",
    "connect-src 'self' https://*.googleapis.com https://m3ml-zra.firebaseapp.com",
    "frame-src https://m3ml-zra.firebaseapp.com https://accounts.google.com https://content.googleapis.com",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
])

# Cross-document View Transition between the landing page and sign-up / log-in. Progressive enhancement only: browsers
# without it just navigate, there is no JavaScript fallback, and reduced motion turns it off. Both pages must opt in.
VIEW_TRANSITION = ('<style>@media (prefers-reduced-motion: no-preference){@view-transition{navigation:auto}'
                   '::view-transition-old(root){animation:.22s cubic-bezier(.4,0,1,1) both vt-out}'
                   '::view-transition-new(root){animation:.32s cubic-bezier(.22,1,.36,1) .04s both vt-in}'
                   '@keyframes vt-out{to{opacity:0;transform:translateY(-12px)}}'
                   '@keyframes vt-in{from{opacity:0;transform:translateY(16px)}}}</style>')

def head(lang, page, title, desc, robots, extra_ld=None, root_assets='/'):
    other = OTHER[lang]
    og_img = f'{SITE_URL}/assets/img/og-image.png'
    h = []
    h.append('<!DOCTYPE html>')
    h.append(f'<html lang="{lang}" dir="{DIR[lang]}">')
    h.append('<head>')
    h.append('<meta charset="UTF-8">')
    if CSP: h.append(f'<meta http-equiv="Content-Security-Policy" content="{CSP}">')
    h.append('<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover">')
    h.append('<meta name="color-scheme" content="dark light">')
    h.append('<meta name="theme-color" content="#0f172a">')
    h.append(f'<title>{esc(title)}</title>')
    h.append(f'<meta name="description" content="{esc(desc)}">')
    h.append(f'<meta name="robots" content="{robots}">')
    h.append(f'<link rel="canonical" href="{abs_url(lang, page)}">')
    h.append(f'<link rel="alternate" hreflang="{lang}" href="{abs_url(lang, page)}">')
    h.append(f'<link rel="alternate" hreflang="{other}" href="{abs_url(other, page)}">')
    h.append(f'<link rel="alternate" hreflang="x-default" href="{SITE_URL}/">')
    h.append('<meta property="og:type" content="website">')
    h.append('<meta property="og:site_name" content="Chemology | كميولوجي">')
    h.append(f'<meta property="og:title" content="{esc(title)}">')
    h.append(f'<meta property="og:description" content="{esc(desc)}">')
    h.append(f'<meta property="og:url" content="{abs_url(lang, page)}">')
    h.append(f'<meta property="og:locale" content="{LOCALE[lang]}">')
    h.append(f'<meta property="og:locale:alternate" content="{LOCALE[other]}">')
    h.append(f'<meta property="og:image" content="{og_img}">')
    h.append('<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">')
    h.append(f'<meta property="og:image:alt" content="{esc(T[lang]["og_alt"])}">')
    h.append('<meta name="twitter:card" content="summary_large_image">')
    h.append(f'<meta name="twitter:title" content="{esc(title)}">')
    h.append(f'<meta name="twitter:description" content="{esc(desc)}">')
    h.append(f'<meta name="twitter:image" content="{og_img}">')
    h.append(f'<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="{root_assets}assets/img/favicon-48.png" sizes="48x48" type="image/png">')
    h.append(f'<link rel="icon" href="{root_assets}assets/img/icon-192.png" sizes="192x192" type="image/png">')
    h.append(f'<link rel="apple-touch-icon" href="{root_assets}assets/img/apple-touch-icon.png">')
    h.append(f'<link rel="manifest" href="{root_assets}site.webmanifest">')
    # preload the fonts this page needs so text never shows in the fallback font first (URLs must match the @font-face urls exactly)
    _fonts = (['recombo-nbp-square', 'jakarta-var', 'firacode-var'] if lang == 'en'
              else ['plexar-regular', 'plexar-semibold', 'plexar-bold', 'firacode-var'])
    for _f in _fonts:
        h.append(f'<link rel="preload" href="/assets/fonts/{_f}.woff" as="font" type="font/woff" crossorigin>')
    h.append(css_links(root_assets))
    if page in ('index', 'login', 'signup'): h.append(VIEW_TRANSITION)   # landing <-> sign-up / log-in only
    h.append("<script>try{if(localStorage.getItem('chem_theme')==='light')document.documentElement.classList.add('light-theme')}catch(e){}</script>")
    if page == 'index':   # landing: hide the pieces of the ordered entrance before the first paint; shown anyway if landing.js never starts
        h.append("<script>try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.classList.add('lp-anim');"
                 "setTimeout(function(){if(!window.__lpSeq)d.classList.remove('lp-anim')},5000)}}catch(e){}</script>")
    for ld in (extra_ld or []):
        h.append('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>')
    h.append('</head>')
    return '\n'.join(h)

# Runs right after the landing theme button, so a light-mode visit never paints "Light Mode" + sun first
# (common.js sets the same label later, from the end of the page). No emoji here: iconify_html would rewrite it.
def theme_btn_fix(lang):
    dark = 'الوضع الداكن' if lang == 'ar' else 'Dark Mode'   # the label common.js applyTheme() uses
    return ('<script>(function(){try{if(!document.documentElement.classList.contains("light-theme"))return;'
            'var b=document.getElementById("onboarding-theme-btn"),i=b.querySelector("img"),l=b.querySelector(".lp-lbl");'
            'if(i)i.src=i.src.replace("sun.png","night.png");if(l)l.textContent="' + dark + '";}catch(e){}})()</script>')

BODY_OPEN = '''<body data-page="{page}" data-assets="{assets}">
<script>try{{if(localStorage.getItem('chem_theme')==='light')document.body.classList.add('light-theme')}}catch(e){{}}</script>
<a class="skip-link" href="#main">{skip}</a>
<noscript><p style="position:relative;z-index:5;text-align:center;padding:12px;background:#b91c1c;color:#fff;font-weight:800">{noscript}</p></noscript>
<div id="lab-bg" aria-hidden="true"></div>
'''

TOP_IMG = '<img class="brand-img" src="/assets/img/logo-64.png" srcset="/assets/img/logo-128.png 2x" width="30" height="30" alt="">'
def top_controls(lang, page):
    t = T[lang]; o = OTHER[lang]
    return (f'<header class="site-topbar">\n'
            f'<a class="top-brand" href="/{lang}/">{TOP_IMG}<span>{t["brand"]}</span></a>\n'
            f'<div id="onboarding-top-controls" class="floating-top-controls">\n'
            f'  <a id="onboarding-lang-btn" class="secondary-btn" href="/{o}/{"" if page=="index" else page+"/"}" hreflang="{o}" lang="{o}">{t["lang_btn"]}</a>\n'
            f'  <button id="onboarding-sound-btn" class="secondary-btn" type="button" onclick="toggleSound()">{t["sound"]}</button>\n'
            f'  <button id="onboarding-theme-btn" class="secondary-btn" type="button" onclick="toggleTheme()">{t["theme"]}</button>\n'
            f'</div>\n</header>')

def footer(lang):
    t = T[lang]
    return (f'<footer class="site-footer">\n'
            f'  <div>{t["copyright"]}</div>\n'
            f'  <nav class="footer-links" aria-label="Footer"><a href="/{lang}/">{t["nav_home"]}</a><a href="/{lang}/login/">{t["nav_login"]}</a><a href="/{lang}/signup/">{t["nav_signup"]}</a><a href="/{lang}/privacy/">{t["nav_privacy"]}</a><a href="/{lang}/terms/">{t["nav_terms"]}</a></nav>\n'
            f'  <a href="mailto:{SUPPORT_EMAIL}" class="footer-support-link" title="{t["support"]}" aria-label="{t["support"]} {SUPPORT_EMAIL}">✉️ {SUPPORT_EMAIL}</a>\n'
            f'</footer>')

def script_tags(names, assets='/assets'):
    return '\n'.join(f'<script src="{assets}/js/{n}.js?v={VER}"></script>' for n in names)

# ------------------------------------------------------------------ pages
def landing(lang):
    t = T[lang]; d = I18N[lang]
    ld = [
      {"@context": "https://schema.org", "@type": "WebSite", "name": "Chemology", "alternateName": "كميولوجي", "url": abs_url(lang, 'index'), "inLanguage": lang},
      {"@context": "https://schema.org", "@type": "WebApplication", "name": t['brand'], "url": abs_url(lang, 'index'),
       "description": t['land_desc'], "applicationCategory": "EducationalApplication", "operatingSystem": "Any",
       "inLanguage": lang, "audience": {"@type": "EducationalAudience", "educationalRole": "student"}},
      {"@context": "https://schema.org", "@type": "FAQPage",
       "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in t['faq']]},
    ]
    p = LP[lang]; o = OTHER[lang]
    tools = ''.join(
        f'<li class="lp-rv" style="--i:{i - 1}"><a class="lp-tool" data-go="{go}" href="/{lang}/login/?go={go}">'
        f'<span class="lp-ico" aria-hidden="true">{ic}</span><h3>{esc(d[f"feat_{i}_t"])}</h3><p>{esc(d[f"feat_{i}_d"])}</p></a></li>'
        for i, ic, go in zip(range(1, 5), ['🎮', '⚗️', '🃏', '📝'], ['game', 'lab', 'cards', 'exams']))
    steps = ''.join(
        f'<li class="lp-rv" style="--i:{n - 1}"><span class="lp-atom" aria-hidden="true">{n}</span>' + ('<span class="lp-bond" aria-hidden="true"></span>' if n < 3 else '') +
        f'<h3>{esc(a)}</h3><p>{esc(b)}</p></li>' for n, (a, b) in enumerate(t['steps'], 1))
    faq = ''.join(f'<details class="lp-rv" style="--i:{i}"><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for i, (q, a) in enumerate(t['faq']))
    h = head(lang, 'index', t['land_title'], t['land_desc'], 'index,follow,max-image-preview:large', ld)
    return f'''{h}
{BODY_OPEN.format(page='landing', assets='/assets', skip=t['skip'], noscript=t['noscript'])}
<header class="lp-bar">
    <a class="lp-brand" href="/{lang}/">{TOP_IMG}<span>{t["brand"]}</span></a>
    <div class="lp-ctl">
      <a id="onboarding-lang-btn" href="/{o}/" hreflang="{o}" lang="{o}"><span aria-hidden="true">{t["lang_btn"].split(" ", 1)[0]}</span><span class="lp-lbl">{t["lang_btn"].split(" ", 1)[1]}</span></a>
      <button id="onboarding-sound-btn" type="button" onclick="toggleSound()"><span aria-hidden="true">🔊</span><span class="lp-lbl">{t["sound"].split(" ", 1)[1]}</span></button>
      <button id="onboarding-theme-btn" type="button" onclick="toggleTheme()"><span aria-hidden="true">☀️</span><span class="lp-lbl">{t["theme"].split(" ", 1)[1]}</span></button>
    </div>
</header>
{theme_btn_fix(lang)}
<main id="main">
{hero_v2(lang)}
<section class="lp-band lp-band-steps" aria-labelledby="steps-h">
  <div class="lp-in"><h2 id="steps-h" class="lp-rv">{esc(t['steps_h'])}</h2><ol class="lp-steps" id="lp-steps">{steps}</ol></div>
  {MENISCUS}
</section>
<section class="lp-band lp-band-tools" aria-labelledby="tools-h">
  <div class="lp-in lp-tools-wrap">
    <div class="lp-mission lp-rv"><h2 id="tools-h">{esc(t['goal_title'])}</h2><p>{t['goal_desc']}</p><p class="lp-tag">{esc(t['goal_tag'])}</p></div>
    <ul class="lp-tools">{tools}</ul>
  </div>
  {MENISCUS}
</section>
<section class="lp-band lp-band-faq" aria-labelledby="faq-h">
  <div class="lp-in"><h2 id="faq-h" class="lp-rv">{esc(t['faq_h'])}</h2><div class="lp-faq">{faq}</div></div>
</section>
</main>
<footer class="lp-foot">{MENISCUS}
  <span>{esc(t['copyright'])}</span>
  <nav aria-label="Footer"><a href="/{lang}/">{t["nav_home"]}</a><a href="/{lang}/login/">{t["nav_login"]}</a><a href="/{lang}/signup/">{t["nav_signup"]}</a><a href="/{lang}/privacy/">{t["nav_privacy"]}</a><a href="/{lang}/terms/">{t["nav_terms"]}</a></nav>
  <a class="lp-mail" href="mailto:{SUPPORT_EMAIL}" title="{t["support"]}" aria-label="{t["support"]} {SUPPORT_EMAIL}">✉️ {SUPPORT_EMAIL}</a>
</footer>
{script_tags(['common', 'landing', 'curriculum', 'swap-stage'])}
</body>
</html>
'''

def hero_v2(lang):
    """Landing hero, 2026-12: copy | the valency swap stage (+ Try it yourself). Driven by swap-stage.js."""
    t = T[lang]; d = I18N[lang]; p = LP[lang]; st = ST[lang]
    cap = 'الأيونات تتحد حتى تتعادل الشحنات.' if lang == 'ar' else 'Ions pair up until their charges cancel.'
    steps = ''.join(f'<li><button type="button" data-step="{i}">{esc(s)}</button></li>' for i, s in enumerate(p['track']))
    return f'''<div class="lp-hero-wrap">
  <div class="lp-lattice" aria-hidden="true"><svg id="lp-lattice" focusable="false"></svg></div>
  <section class="lp-hero v2" aria-labelledby="lp-h1">
    <div class="lp-hero-copy">
      <h1 id="lp-h1">{esc(t['h1'])}</h1>
      <p class="lp-sub">{esc(p['sub'])}</p>
      <p class="lp-slogan"><span class="c">{esc(ST[lang]['slogan'][0])}</span> <span class="a">{esc(ST[lang]['slogan'][1])}</span></p>
      <div class="lp-actions">
        <a class="lp-btn-main" id="hero-start-btn" href="/{lang}/signup/">{esc(t['cta'])}</a>
        <a class="lp-btn-text" id="hero-login-link" href="/{lang}/login/">{esc(t['cta_login'])}</a>
      </div>
    </div>
    <div class="sw-col">
      <div class="sw" id="sw" tabindex="0" role="group" aria-label="{esc(cap)}" aria-describedby="sw-desc" aria-keyshortcuts="Space ArrowLeft ArrowRight"
           data-one="{esc(st['one'])}" data-simplify="{esc(st['simplify'])}" data-desc="{esc(st['desc'])}">
        <div class="sw-head"><p class="sw-cap">{esc(cap)}</p>
          <div class="sw-ctl">
            <button type="button" id="lp-pause" aria-pressed="false" data-pause="{esc(p['pause'])}" data-play="{esc(p['play'])}"><img id="lp-pause-ico" src="/assets/icons/pause.png" alt="" width="16" height="16"><span class="lp-lbl" id="lp-pause-lbl">{esc(p['pause'])}</span></button>
            <button type="button" id="lp-next"><img src="/assets/icons/skip.png" alt="" width="16" height="16"><span class="lp-lbl">{esc(p['next'])}</span></button>
          </div>
        </div>
        <div class="sw-floor" id="sw-floor" dir="ltr" aria-hidden="true"></div>
        <ol class="sw-steps">{steps}</ol>
        <div class="sw-bar" aria-hidden="true"><i id="sw-bar"></i></div>
        <p class="sw-sr" id="sw-desc"></p>
        <p class="sw-sr" id="sw-live" aria-live="polite"></p>
      </div>
      <div class="sw-try" id="sw-try">
        <h2 class="sw-try-h">{esc(st['try_h'])}</h2>
        <p class="sw-try-hint">{esc(st['try_hint'])}</p>
        <div class="sw-picks">
          <div><span class="sw-pick-l" id="sw-pick-cl">{esc(st['try_pos'])}</span><div class="sw-pick" id="sw-pick-c" role="group" aria-labelledby="sw-pick-cl"></div></div>
          <div><span class="sw-pick-l" id="sw-pick-al">{esc(st['try_neg'])}</span><div class="sw-pick" id="sw-pick-a" role="group" aria-labelledby="sw-pick-al"></div></div>
        </div>
        <p class="sw-more" id="sw-more" aria-live="polite"><span>{esc(st['try_more'].replace('{n}', str(LAB_COUNT)))}</span><a class="sw-more-btn" href="/{lang}/signup/">{esc(t['cta'])}</a></p>
      </div>
    </div>
    <p class="lp-fit">{esc(d['trust_1'])}</p>
  </section>
</div>'''

def consent_line(lang, key='consent'):
    t = T[lang]
    return t[key].replace('{terms}', f'<a href="/{lang}/terms/" target="_blank" rel="noopener">{esc(t["nav_terms"])}</a>').replace('{privacy}', f'<a href="/{lang}/privacy/" target="_blank" rel="noopener">{esc(t["nav_privacy"])}</a>')

def auth_page(lang, mode):
    t = T[lang]
    title = t[f'{mode}_title']; desc = t[f'{mode}_desc']
    other_mode = 'signup' if mode == 'login' else 'login'
    sw_text = t['sw_to_signup'] if mode == 'login' else t['sw_to_login']
    sw_link = t['sw_to_signup_a'] if mode == 'login' else t['sw_to_login_a']
    autocomplete = 'current-password' if mode == 'login' else 'new-password'
    h = head(lang, mode, title, desc, 'noindex,follow')
    email_field = (f'''
        <div class="auth-field">
          <label for="auth-email">{esc(t['lbl_email'])}</label>
          <input type="email" id="auth-email" name="email" dir="ltr" placeholder="{esc(t['ph_email'])}" autocomplete="email" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next">
          <p class="auth-note" style="margin:8px 0 0">{esc(t['email_hint'])}</p>
        </div>''' if mode == 'signup' else '')
    forgot_row = (f'<div class="forgot-row"><a href="#" id="forgot-link">{esc(t["forgot"])}</a></div>' if mode == 'login' else '')
    forgot_row += f'<div class="forgot-row" id="resend-row" hidden><a href="#" id="resend-link">{esc(t["resend_verify"])}</a></div>'
    aside_items = ''.join(f'<li>{esc(x)}</li>' for x in t['aside_points'])
    terms_box = (f'''<div class="auth-checkbox" id="terms-checkbox-wrap">
          <input type="checkbox" id="agree-terms-checkbox" name="agree_terms">
          <label for="agree-terms-checkbox">{consent_line(lang, 'agree_html')}</label>
        </div>
        <div id="checkbox-error" class="feedback-msg feedback-wrong" role="alert"></div>''' if mode == 'signup' else '')
    consent_p = '' if mode == 'signup' else f'<p class="auth-consent">{consent_line(lang)}</p>'
    return f'''{h}
{BODY_OPEN.format(page=mode, assets='/assets', skip=t['skip'], noscript=t['noscript'])}
{top_controls(lang, mode)}
<div id="Onboarding-wrapper">
<main id="main" style="width:100%;display:flex;justify-content:center;">
  <div id="auth-screen" class="auth-wide">
    <aside class="auth-aside" aria-hidden="false">
      <a class="auth-aside-brand" href="/{lang}/"><img class="brand-img" src="/assets/img/logo-64.png" srcset="/assets/img/logo-128.png 2x" width="40" height="40" alt=""><span>{esc(t['brand'])}</span></a>
      <p class="auth-aside-tag">{esc(t['aside_tag'])}</p>
      <ul class="auth-aside-list">{aside_items}</ul>
    </aside>
    <div class="auth-card screen-animate">
      <a class="auth-brand" href="/{lang}/"><img class="brand-img" src="/assets/img/logo-64.png" srcset="/assets/img/logo-128.png 2x" width="30" height="30" alt=""> {esc(t['brand'])}</a>
      <h1 class="auth-title">{esc(t[mode + '_h1']).replace('Chemology', '<span class="brand-word">Chemology</span>')}</h1>
      <p class="auth-subtitle">{esc(t[mode + '_sub'])}</p>

      <button type="button" id="google-btn" class="google-btn">{GOOGLE_SVG}<span>{esc(t['google_login'] if mode == 'login' else t['google_signup'])}</span></button>
      <div class="auth-divider"><span>{esc(t['or'])}</span></div>

      <form id="auth-form" novalidate>
        <div class="auth-field">
          <label for="auth-username">{esc(t['lbl_user_login'] if mode == 'login' else t['lbl_user'])}</label>
          <input type="text" id="auth-username" name="username" placeholder="{esc(t['ph_user_login'] if mode == 'login' else t['ph_user'])}" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next">
        </div>{email_field}
        <div class="auth-field">
          <label for="auth-password">{esc(t['lbl_pass'])}</label>
          <div class="pw-wrap">
            <input type="password" id="auth-password" name="password" placeholder="••••••••" autocomplete="{autocomplete}" enterkeyhint="go">
            <button type="button" id="pw-toggle" class="pw-toggle" aria-label="{esc(t['show_pw'])}">{EYE_SVG}</button>
          </div>
        </div>
        {forgot_row}
        <div id="auth-error" class="feedback-msg feedback-wrong" role="alert" aria-live="polite"></div>
        <div id="auth-info" class="auth-info" role="status" aria-live="polite"></div>
        {terms_box}
        <button type="submit" id="auth-submit-btn" class="primary-btn auth-submit">{esc(t['btn_' + mode])}</button>
      </form>

      {consent_p}
      <p class="auth-switch">{esc(sw_text)} <a href="/{lang}/{other_mode}/">{esc(sw_link)}</a></p>
      <a class="secondary-btn auth-back" id="btn-back-landing" href="/{lang}/">{esc(t['back'])}</a>
    </div>
  </div>
</main>
{footer(lang)}
</div>
{script_tags(['common', 'auth'])}
</body>
</html>
'''


def legal_html(lang, kind):
    """Render Privacy / Terms body from legal_content.py"""
    d = LEGAL[lang][kind]
    rep = lambda s: s.replace('{site}', SITE_URL).replace('{email}', f'<a href="mailto:{SUPPORT_EMAIL}">{SUPPORT_EMAIL}</a>').replace('{date}', long_date(lang))
    # auto-link bare URLs
    linkify = lambda s: re.sub(r'(?<![">])(https://[^\s<)]+[^\s<).,;])', r'<a href="\1" target="_blank" rel="noopener noreferrer">\1</a>', s)
    fmt = lambda s: linkify(rep(s))
    toc, body = [], []
    for i, (h, blocks) in enumerate(d['sections'], 1):
        toc.append(f'<li><a href="#s{i}">{esc(h)}</a></li>')
        part = [f'<section id="s{i}" class="legal-sec"><h2><span class="legal-num">{i}</span>{esc(h)}</h2>']
        for blk in blocks:
            if isinstance(blk, list):
                part.append('<ul>' + ''.join(f'<li>{fmt(x)}</li>' for x in blk) + '</ul>')
            else:
                part.append(f'<p>{fmt(blk)}</p>')
        part.append('</section>')
        body.append(''.join(part))
    return d, fmt(d['intro']), ''.join(toc), '\n'.join(body)

def legal_page(lang, kind):
    t = T[lang]; o = OTHER[lang]
    d, intro, toc, body = legal_html(lang, kind)
    other_kind = 'terms' if kind == 'privacy' else 'privacy'
    ld = [{"@context": "https://schema.org", "@type": "WebPage", "name": d['title'], "url": abs_url(lang, kind),
           "inLanguage": lang, "isPartOf": {"@type": "WebSite", "name": "Chemology", "url": SITE_URL + '/'}}]
    h = head(lang, kind, f"{d['title']} | Chemology — كميولوجي", d['desc'], 'index,follow', extra_ld=ld)
    return f'''{h}
{BODY_OPEN.format(page=kind, assets='/assets', skip=t['skip'], noscript=t['noscript'])}
{top_controls(lang, kind)}
<div id="Onboarding-wrapper">
<main id="main" class="legal-main">
  <article class="legal-card screen-animate">
    <a class="auth-brand" href="/{lang}/"><img class="brand-img" src="/assets/img/logo-64.png" srcset="/assets/img/logo-128.png 2x" width="30" height="30" alt=""> {esc(t['brand'])}</a>
    <h1 class="legal-title">{esc(d['title'])}</h1>
    <p class="legal-updated">{esc(t['last_updated'])}: {long_date(lang)}</p>
    <p class="legal-intro">{intro}</p>
    <nav class="legal-toc" aria-label="{esc(t['contents'])}"><strong>{esc(t['contents'])}</strong><ol>{toc}</ol></nav>
    {body}
    <div class="legal-actions">
      <a class="primary-btn" href="/{lang}/">{esc(t['nav_home'])}</a>
      <a class="secondary-btn" href="/{lang}/{other_kind}/">{esc(t['other_doc_' + other_kind])}</a>
    </div>
  </article>
</main>
{footer(lang)}
</div>
{script_tags(['common'])}
</body>
</html>
'''

def prerender(app_html, lang):
    """Fill data-i18n elements with the page language so the app page never flashes the wrong language."""
    d = I18N[lang]
    def sub(m):
        tag, pre, key, post = m.group(1), m.group(2), m.group(3), m.group(4)
        if not d.get(key): return m.group(0)
        return f'<{tag}{pre}data-i18n="{key}"{post}>{html.escape(d[key], quote=False)}</{tag}>'
    return re.sub(r'<(\w+)([^>]*?)data-i18n="([^"]+)"([^>]*)>(.*?)</\1>', sub, app_html, flags=re.S)

def app_page(lang):
    t = T[lang]
    body = prerender(read('app_body.html'), lang).replace('{support_email}', esc(SUPPORT_EMAIL))
    body = body.replace('<!--NAVBAR-->', SC.navbar(lang, 'app'))
    h = head(lang, 'app', t['app_title'], t['land_desc'], 'noindex,nofollow')
    return f'''{h}
{BODY_OPEN.format(page='app', assets='/assets', skip=t['skip'], noscript=t['noscript'])}
{body}
{script_tags(['common'] + APP_MODULES)}
</body>
</html>
'''

def app_footer(lang):
    t = T[lang]
    return (f'<footer class="site-footer" style="max-width:1268px;margin:10px auto 30px">\n'
            f'  <div>{t["copyright"]}</div>\n'
            f'  <nav class="footer-links" aria-label="Footer"><a href="/{lang}/privacy/">{t["nav_privacy"]}</a><a href="/{lang}/terms/">{t["nav_terms"]}</a></nav>\n'
            f'  <a href="mailto:{SUPPORT_EMAIL}" class="footer-support-link" title="{t["support"]}">✉️ {SUPPORT_EMAIL}</a>\n</footer>')

def settings_page(lang):
    t = T[lang]
    h = head(lang, 'settings', SC.S[lang]['page_title'], t['land_desc'], 'noindex,nofollow')
    return f'''{h}
{BODY_OPEN.format(page='settings', assets='/assets', skip=t['skip'], noscript=t['noscript'])}
<div id="app-workspace" style="display:none">
{SC.navbar(lang, 'settings')}
{SC.settings_main(lang)}
{app_footer(lang)}
</div>
{script_tags(['common', 'settings'])}
</body>
</html>
'''

def reset_page(lang):
    t = T[lang]
    h = head(lang, 'reset', SC.R[lang]['title'], t['land_desc'], 'noindex,nofollow')
    return f'''{h}
{BODY_OPEN.format(page='reset', assets='/assets', skip=t['skip'], noscript=t['noscript'])}
{top_controls(lang, 'reset')}
<div id="Onboarding-wrapper">
<main id="main" style="width:100%;display:flex;justify-content:center;">
{SC.reset_card(lang)}
</main>
{footer(lang)}
</div>
{script_tags(['common', 'reset'])}
</body>
</html>
'''

def reset_forwarder():
    # Firebase e-mail links can point to ONE address (https://SITE/reset/). It forwards to the visitor's language, keeping ?mode=&oobCode=
    return f'''<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Chemology</title><meta name="robots" content="noindex,nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<script>(function(){{var q=location.search,l='';try{{l=new URLSearchParams(q).get('lang')||''}}catch(e){{}}
if(l!=='ar'&&l!=='en'){{try{{l=localStorage.getItem('chem_lang')||''}}catch(e){{}}}}
if(l!=='ar'&&l!=='en')l=((navigator.language||'en').toLowerCase().indexOf('ar')===0)?'ar':'en';
location.replace('../'+l+'/reset/'+q+location.hash);}})();</script></head>
<body><p><a href="/en/reset/">English</a> · <a href="/ar/reset/">العربية</a></p></body></html>
'''

def gateway():
    ar, en = T['ar'], T['en']
    ld = [{"@context": "https://schema.org", "@type": "WebSite", "name": "Chemology", "alternateName": "كميولوجي", "url": SITE_URL + '/'}]
    h = ['<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8">',
         '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">',
         '<meta name="color-scheme" content="dark light"><meta name="theme-color" content="#0f172a">',
         '<title>Chemology | كميولوجي</title>',
         f'<meta name="description" content="{esc(en["land_desc"])} — {esc(ar["land_desc"])}">',
         '<meta name="robots" content="index,follow">',
         f'<link rel="canonical" href="{SITE_URL}/">',
         f'<link rel="alternate" hreflang="ar" href="{abs_url("ar", "index")}">',
         f'<link rel="alternate" hreflang="en" href="{abs_url("en", "index")}">',
         f'<link rel="alternate" hreflang="x-default" href="{SITE_URL}/">',
         '<meta property="og:type" content="website"><meta property="og:site_name" content="Chemology | كميولوجي">',
         '<meta property="og:title" content="Chemology | كميولوجي">',
         f'<meta property="og:description" content="{esc(en["land_desc"])}">',
         f'<meta property="og:url" content="{SITE_URL}/">',
         f'<meta property="og:image" content="{SITE_URL}/assets/img/og-image.png">',
         '<meta name="twitter:card" content="summary_large_image">',
         '<link rel="icon" href="/favicon.ico" sizes="any">', '<link rel="icon" href="assets/img/favicon-48.png" sizes="48x48" type="image/png">',
         '<link rel="icon" href="assets/img/icon-192.png" sizes="192x192" type="image/png">',
         '<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">',
         '<link rel="manifest" href="site.webmanifest">',
         css_links('')]
    for l in ld: h.append('<script type="application/ld+json">' + json.dumps(l, ensure_ascii=False) + '</script>')
    h.append('''<script>
/* Returning visitors go straight to the language they used last time (saved as chem_lang by every language page).
   First-time visitors and crawlers stay here and pick a language with the links below (they work without JavaScript). */
(function(){try{var s=localStorage.getItem('chem_lang');if(s!=='ar'&&s!=='en')return;
document.documentElement.style.visibility='hidden';location.replace(s+'/');}catch(e){}})();
</script></head>''')
    h.append(f'''<body data-page="gateway" data-assets="assets"><div id="lab-bg" aria-hidden="true"></div>
<div id="Onboarding-wrapper"><main class="gateway-card">
<h1><img class="brand-img" src="assets/img/logo-64.png" srcset="assets/img/logo-128.png 2x" width="30" height="30" alt=""> <span class="brand-word">Chemology</span> | كميولوجي</h1>
<p>{esc(en['land_desc'])}</p>
<p lang="ar" dir="rtl">{esc(ar['land_desc'])}</p>
<div class="gateway-links"><a class="primary-btn" href="ar/" hreflang="ar" lang="ar">🇪🇬 العربية</a><a class="primary-btn" href="en/" hreflang="en" lang="en">🇬🇧 English</a></div>
</main></div>
<script>document.documentElement.style.visibility='visible';</script>
</body></html>''')
    return '\n'.join(h)

def not_found():
    return f'''<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>404 | Chemology — كميولوجي</title><meta name="robots" content="noindex,nofollow">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/assets/img/favicon-48.png" sizes="48x48" type="image/png">{css_links('/')}</head>
<body><div id="Onboarding-wrapper"><main class="gateway-card">
<h1>404</h1><p>Page not found — الصفحة غير موجودة</p>
<div class="gateway-links"><a class="primary-btn" href="/ar/">🇪🇬 الصفحة الرئيسية</a><a class="primary-btn" href="/en/">🇬🇧 Home</a></div>
</main></div></body></html>
'''

def sitemap():
    def alts(page):
        return (f'    <xhtml:link rel="alternate" hreflang="ar" href="{abs_url("ar", page)}"/>\n'
                f'    <xhtml:link rel="alternate" hreflang="en" href="{abs_url("en", page)}"/>\n'
                f'    <xhtml:link rel="alternate" hreflang="x-default" href="{SITE_URL}/"/>\n')
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    entries = [(f'{SITE_URL}/', '1.0'), (abs_url('ar', 'index'), '1.0'), (abs_url('en', 'index'), '1.0')]
    for loc, pr in entries:
        out.append(f'  <url>\n    <loc>{loc}</loc>\n    <lastmod>{TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>{pr}</priority>\n{alts("index")}  </url>')
    for page in LEGAL_PAGES:
        for lang in LANGS:
            out.append(f'  <url>\n    <loc>{abs_url(lang, page)}</loc>\n    <lastmod>{TODAY}</lastmod>\n    <changefreq>yearly</changefreq>\n    <priority>0.3</priority>\n{alts(page)}  </url>')
    out.append('</urlset>\n')
    return '\n'.join(out)

def redirect_stub(lang, page):
    to = f'{page}/'                      # relative: the stub lives in /{lang}/ next to the {page}/ folder
    canon = f'/{lang}/{page}/'
    return (f'<!DOCTYPE html><html lang="{lang}"><head><meta charset="UTF-8"><title>Redirecting…</title>'
            f'<meta name="robots" content="noindex"><link rel="canonical" href="{SITE_URL}{canon}">'
            f'<meta http-equiv="refresh" content="0;url={to}"><script>location.replace("{to}"+location.search+location.hash)</script></head>'
            f'<body><a href="{to}">{to}</a></body></html>')

def robots():
    return (f'User-agent: *\nAllow: /\nDisallow: /ar/app/\nDisallow: /en/app/\nDisallow: /ar/app.html\nDisallow: /en/app.html\nDisallow: /ar/settings/\nDisallow: /en/settings/\nDisallow: /ar/reset/\nDisallow: /en/reset/\nDisallow: /reset/\n\nSitemap: {SITE_URL}/sitemap.xml\n')

def manifest():
    return json.dumps({
        "name": "Chemology — كميولوجي", "short_name": "Chemology", "description": T['en']['land_desc'],
        "start_url": "./", "scope": "./", "display": "standalone", "background_color": "#0f172a", "theme_color": "#0f172a",
        "icons": [{"src": "assets/img/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
                  {"src": "assets/img/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
                  {"src": "assets/img/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]
    }, ensure_ascii=False, indent=2)

# ------------------------------------------------------------------ build
def main():
    # css
    shutil.rmtree(os.path.join(ROOT, 'assets/css'), ignore_errors=True)
    for n in CSS_FILES:
        write(f'assets/css/{n}.css', read(f'css/{n}.css'))
    # js
    for n in ['common', 'auth', 'landing', 'settings', 'reset', 'swap-stage']:
        write(f'assets/js/{n}.js', read(f'{n}.js'))
    write('assets/js/curriculum.js', read('app/02-curriculum-data.js'))   # the lab's ion data, for the landing stage (the app loads its own copy)
    # app page: one file per feature (tools/src/app/*.js), loaded in numeric order
    shutil.rmtree(os.path.join(ROOT, 'assets/js/app'), ignore_errors=True)
    for n in APP_MODULES:
        write(f'assets/js/{n}.js', read(f'{n}.js'))
    stale = os.path.join(ROOT, 'assets/js/app.js')
    if os.path.exists(stale): os.remove(stale)
    # pages
    for lang in LANGS:
        write(f'{lang}/index.html', landing(lang))
        write(f'{lang}/login/index.html', auth_page(lang, 'login'))
        write(f'{lang}/signup/index.html', auth_page(lang, 'signup'))
        write(f'{lang}/app/index.html', app_page(lang))
        write(f'{lang}/settings/index.html', settings_page(lang))
        write(f'{lang}/reset/index.html', reset_page(lang))
        for kind in LEGAL_PAGES:
            write(f'{lang}/{kind}/index.html', legal_page(lang, kind))
        for pg in ['login', 'signup', 'app'] + list(LEGAL_PAGES):
            write(f'{lang}/{pg}.html', redirect_stub(lang, pg))
    write('index.html', gateway())
    write('reset/index.html', reset_forwarder())
    write('404.html', not_found())
    write('sitemap.xml', sitemap())
    write('robots.txt', robots())
    write('site.webmanifest', manifest())
    print('built OK ->', ROOT)

if __name__ == '__main__':
    main()
