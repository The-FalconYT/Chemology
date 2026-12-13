# -*- coding: utf-8 -*-
"""
Chemology — markup + texts for: the hamburger drawer (navbar), the Settings page and the password-reset page.
build_site.py imports this module. Edit the texts here, then run:  python3 tools/build_site.py
Dynamic messages (errors, toasts) live in tools/src/settings.js / reset.js.
"""
import html
esc = lambda s: html.escape(s, quote=True)

EYE = ('<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" '
       'stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>')

# ----------------------------------------------------------------------------- drawer / navbar texts
NAV = {
 'ar': dict(menu='القائمة', close='إغلاق القائمة', brand='كميولوجي',
            dash='لوحة التحكم', dash_s='الرئيسية', study='المذاكرة والبطاقات', study_s='المذاكرة',
            train='الاختبارات', train_s='الاختبارات', game='فرط الشحنة', game_s='اللعبة', pomo='مؤقت المذاكرة', pomo_s='المؤقت',
            tour='جولة تعليمية', settings='الإعدادات', settings_d='الحساب وكلمة المرور والمظهر', logout='تسجيل الخروج',
            lang_i='🇬🇧', lang_t='English', sound_i='🔊', sound_t='الصوت', theme_i='☀️', theme_t='فاتح', back='العودة للوحة التحكم', pomo_title='اضغط لفتح مؤقت المذاكرة'),
 'en': dict(menu='Menu', close='Close menu', brand='Chemology',
            dash='Dashboard', dash_s='Home', study='Study & Cards', study_s='Study',
            train='Exams', train_s='Exams', game='Valency Overcharge', game_s='Game', pomo='Study Timer', pomo_s='Timer',
            tour='Guided tour', settings='Settings', settings_d='Account, password and appearance', logout='Log out',
            lang_i='🇪🇬', lang_t='عربي', sound_i='🔊', sound_t='Sound', theme_i='☀️', theme_t='Light', back='Back to dashboard', pomo_title='Open the study timer'),
}

# (tab id, section name, icon, text key, short text key, ?go= value for links from other pages)
SECTIONS = [('dashboard', 'dashboard', '📊', 'dash', 'dash_s', ''),
            ('study', 'study', '📚', 'study', 'study_s', 'study'),
            ('training', 'training', '🧪', 'train', 'train_s', 'exams'),
            ('minigame', 'minigame', '🎮', 'game', 'game_s', 'game'),
            ('pomodoro', 'pomodoro', '⏱️', 'pomo', 'pomo_s', 'timer')]


def navbar(lang, mode):
    """mode = 'app'  -> buttons that switch sections inside the app page
       mode = 'settings' -> plain links to the app page (used on the settings page)"""
    n = NAV[lang]
    out = []
    # ---- top bar
    if mode == 'app':
        out.append(f'<div class="brand-logo" onclick="switchSection(\'dashboard\')" title="{esc(n["back"])}">')
    else:
        out.append(f'<a class="brand-logo" href="/{lang}/app/" title="{esc(n["back"])}">')
    out.append('<img class="brand-img" src="/assets/img/logo-64.png" srcset="/assets/img/logo-128.png 2x" width="30" height="30" alt="">'
               f'<span id="workspace-brand-title">{esc(n["brand"])}</span>' + ('</div>' if mode == 'app' else '</a>'))
    tabs = []
    for tid, sec, ico, k, ks, go in SECTIONS:
        inner = f'<span class="nav-icon">{ico}</span><span class="nav-long">{esc(n[k])}</span><span class="nav-short">{esc(n[ks])}</span>'
        if mode == 'app':
            tabs.append(f'<button id="nav-{tid}" class="nav-tab{" active" if tid == "dashboard" else ""}" type="button" onclick="switchSection(\'{sec}\')">{inner}</button>')
        else:
            href = f'/{lang}/app/' + (f'?go={go}' if go else '')
            tabs.append(f'<a id="nav-{tid}" class="nav-tab" href="{href}">{inner}</a>')
    nav = ['<nav class="app-navbar" aria-label="Main navigation">'] + out
    nav.append('<div class="nav-links" id="nav-links-group">' + ''.join(tabs) + '</div>')
    if mode == 'app':
        nav.append(f'<div id="nav-pomo-pill" onclick="switchSection(\'pomodoro\')" title="{esc(n["pomo_title"])}">⏱️ 25:00</div>')
    nav.append(f'<button id="nav-menu-btn" class="burger-btn" type="button" onclick="toggleNavMenu()" aria-label="{esc(n["menu"])}" '
               f'aria-expanded="false" aria-controls="nav-drawer"><span class="burger-lines" aria-hidden="true"><i></i><i></i><i></i></span></button>')
    nav.append('</nav>')

    # ---- drawer (kept OUTSIDE <nav>: the navbar has backdrop-filter, which would trap a fixed child)
    items = []
    for tid, sec, ico, k, ks, go in SECTIONS:
        if mode == 'app':
            items.append(f'<button type="button" class="drawer-item{" active" if tid == "dashboard" else ""}" data-sec="{sec}" onclick="switchSection(\'{sec}\')">'
                         f'<span class="drawer-ico">{ico}</span><span class="drawer-txt">{esc(n[k])}</span></button>')
        else:
            href = f'/{lang}/app/' + (f'?go={go}' if go else '')
            items.append(f'<a class="drawer-item" data-sec="{sec}" href="{href}"><span class="drawer-ico">{ico}</span><span class="drawer-txt">{esc(n[k])}</span></a>')
    if mode == 'app':
        tour = (f'<button type="button" id="workspace-tour-btn" class="drawer-item" onclick="toggleNavMenu(false);startTutorial(true)">'
                f'<span class="drawer-ico">🎓</span><span class="drawer-txt">{esc(n["tour"])}</span></button>')
    else:
        tour = f'<a id="workspace-tour-btn" class="drawer-item" href="/{lang}/app/?go=tour"><span class="drawer-ico">🎓</span><span class="drawer-txt">{esc(n["tour"])}</span></a>'
    cur = ' aria-current="page"' if mode == 'settings' else ''
    settings = (f'<a class="drawer-item{" active" if mode == "settings" else ""}" href="/{lang}/settings/"{cur}>'
                f'<span class="drawer-ico">⚙️</span><span class="drawer-txt">{esc(n["settings"])}</span></a>')
    drawer = f'''<div id="nav-drawer" class="nav-drawer" role="dialog" aria-modal="true" aria-label="{esc(n["menu"])}" aria-hidden="true">
  <div class="drawer-head">
    <a class="drawer-user" href="/{lang}/settings/" title="{esc(n["settings"])}">
      <span class="drawer-avatar" id="drawer-avatar" aria-hidden="true">?</span>
      <span class="drawer-user-txt"><b id="drawer-user-name">&nbsp;</b><small id="drawer-user-sub">&nbsp;</small></span>
    </a>
    <button type="button" class="drawer-close" onclick="toggleNavMenu(false)" aria-label="{esc(n["close"])}">✕</button>
  </div>
  <div class="drawer-list">
    {''.join(items)}
    <div class="drawer-sep"></div>
    {tour}
    {settings}
    <div class="drawer-sep"></div>
    <button type="button" id="workspace-lang-btn" class="drawer-item" onclick="toggleLanguage()"><span class="drawer-ico">{n["lang_i"]}</span><span class="drawer-txt">{esc(n["lang_t"])}</span></button>
    <button type="button" id="workspace-sound-btn" class="drawer-item" onclick="toggleSound()"><span class="drawer-ico">{n["sound_i"]}</span><span class="drawer-txt">{esc(n["sound_t"])}</span></button>
    <button type="button" id="workspace-theme-btn" class="drawer-item" onclick="toggleTheme()"><span class="drawer-ico">{n["theme_i"]}</span><span class="drawer-txt">{esc(n["theme_t"])}</span></button>
  </div>
  <div class="drawer-foot">
    <button type="button" class="drawer-item drawer-danger" onclick="logoutUser()"><span class="drawer-ico">🚪</span><span class="drawer-txt">{esc(n["logout"])}</span></button>
  </div>
</div>
<div id="nav-backdrop" onclick="toggleNavMenu(false)"></div>'''
    return '\n'.join(nav) + '\n' + drawer


# ----------------------------------------------------------------------------- settings page texts
S = {
 'ar': dict(
  title='الإعدادات', sub='أدِر حسابك وأمانك ومظهر المنصة.', page_title='الإعدادات | كميولوجي',
  rail_profile='الملف الشخصي', rail_security='الأمان', rail_prefs='المظهر', rail_account='الحساب', rail_label='أقسام الإعدادات',
  h_profile='الملف الشخصي', h_security='الأمان', h_prefs='المظهر', h_account='الحساب',
  username='اسم المستخدم', username_d='الاسم الذي يظهر لك داخل المنصة.', change='تغيير', cancel='إلغاء',
  f_newuser='اسم المستخدم الجديد', f_curpw='كلمة المرور الحالية', f_newpw='كلمة المرور الجديدة', f_confirm='تأكيد كلمة المرور الجديدة',
  f_newpw6='كلمة المرور الجديدة (6 أحرف على الأقل)', f_email='البريد الإلكتروني', f_code='الرمز الموجود في الرسالة',
  code_hint='ستجد الرمز داخل رابط الرسالة بعد oobCode= . يمكنك أيضاً لصق الرابط كاملاً هنا.',
  user_note_legacy='يتغيّر الاسم المعروض داخل المنصة فقط، أما اسم الدخول فيبقى كما هو.',
  google_note='سنطلب منك تأكيد حسابك في جوجل قبل المتابعة.',
  save_user='حفظ اسم المستخدم',
  email='البريد الإلكتروني', email_none='لم تضف بريداً إلكترونياً بعد', email_add='إضافة بريد',
  email_verified='مؤكَّد', email_unverified='غير مؤكَّد', email_resend='إرسال رسالة التأكيد',
  email_why='أضف بريداً لتتمكن من استعادة كلمة المرور. سنرسل رسالة تأكيد إلى البريد، وبعد تأكيده ينتقل حسابك إلى تسجيل الدخول بالبريد وكلمة المرور (وليس بالاسم).',
  email_save='ربط البريد بالحساب',
  login_name='اسم الدخول', login_name_d='الاسم الذي تكتبه عند تسجيل الدخول. لا يتغيّر.', recovery='بريد الاستعادة (اختياري)', recovery_d='يتيح لك استعادة كلمة المرور إذا نسيتها.',
  method='طريقة تسجيل الدخول', m_legacy='اسم مستخدم وكلمة مرور', m_email='بريد إلكتروني وكلمة مرور', m_google='جوجل',
  password='كلمة المرور', pw_legacy_d='غيّر كلمة المرور بإدخال كلمة المرور الحالية.', pw_change='تغيير كلمة المرور', pw_save='حفظ كلمة المرور',
  pw_legacy_warn='ليس لحسابك بريد إلكتروني، لذلك لا يمكن استعادة كلمة المرور إذا نسيتها. احتفظ بها في مكان آمن.',
  pw_email_d='لإعادة التعيين نرسل إلى بريدك رسالة تحتوي على رابط ورمز تأكيد.', pw_send='إرسال رسالة التأكيد',
  pw_sent='أرسلنا رسالة إلى {email}. اضغط الرابط الموجود فيها، أو الصق الرمز هنا وأدخل كلمة المرور الجديدة.',
  pw_reset='إعادة تعيين كلمة المرور', pw_resend='إعادة الإرسال',
  pw_google_d='حسابك يستخدم جوجل، وتتم إدارة كلمة المرور من حساب جوجل نفسه.',
  language='اللغة', language_d='لغة واجهة الموقع.', theme='المظهر', theme_d='الوضع الداكن أو الفاتح.', dark='داكن', light='فاتح',
  sound='المؤثرات الصوتية', sound_d='أصوات الإجابات والاختبارات.',
  logout='تسجيل الخروج', logout_d='الخروج من الحساب على هذا الجهاز.',
  reset='تصفير الإحصائيات', reset_d='يمسح الإجابات والسلاسل والنقاط. لا يمكن التراجع.', reset_btn='تصفير',
  delete='حذف الحساب', delete_d='يحذف حسابك وكل تقدمك نهائياً من هذا الجهاز ومن الخادم.', delete_btn='حذف الحساب',
  delete_warn='هذا الإجراء نهائي ولا يمكن التراجع عنه.', delete_save='حذف حسابي نهائياً',
  show_pw='إظهار كلمة المرور', method_chip='طريقة الدخول',
  forgot='نسيت كلمة المرور؟',
  forgot_note='بما أنك مسجّل الدخول على هذا الجهاز، يمكنك ضبط كلمة مرور جديدة بتأكيد بريد إلكتروني: أدخل بريدك وكلمة المرور الجديدة وسنرسل إليك رسالة تأكيد.',
  verify_note='أرسلنا رسالة تأكيد إلى {email}. اضغط الرابط الموجود فيها، ثم اضغط الزر أدناه لإتمام الربط. لن يتم تغيير حسابك قبل تأكيد البريد.',
  verify_done='لقد أكدت بريدي', verify_resend='إعادة إرسال الرسالة', verify_other='استخدام بريد آخر',
 ),
 'en': dict(
  title='Settings', sub='Manage your account, security and appearance.', page_title='Settings | Chemology',
  rail_profile='Profile', rail_security='Security', rail_prefs='Appearance', rail_account='Account', rail_label='Settings sections',
  h_profile='Profile', h_security='Security', h_prefs='Appearance', h_account='Account',
  username='Username', username_d='The name shown to you inside Chemology.', change='Change', cancel='Cancel',
  f_newuser='New username', f_curpw='Current password', f_newpw='New password', f_confirm='Confirm new password',
  f_newpw6='New password (at least 6 characters)', f_email='Email address', f_code='Code from the email',
  code_hint='The code is the part after oobCode= in the email link. You can also paste the whole link here.',
  user_note_legacy='This only changes the name shown inside Chemology. Your login username stays the same.',
  google_note='We’ll ask you to confirm with Google before continuing.',
  save_user='Save username',
  email='Email', email_none='No email added yet', email_add='Add email',
  email_verified='Verified', email_unverified='Not verified', email_resend='Send verification email',
  email_why='Add an email so you can recover your password. We’ll send a verification message to it, and once verified your account moves to email sign-in: from then on you log in with your email and password (not the username).',
  email_save='Link email to account',
  login_name='Login username', login_name_d='The name you type to log in. It does not change.', recovery='Recovery email (optional)', recovery_d='Lets you reset a forgotten password.',
  method='Sign-in method', m_legacy='Username & password', m_email='Email & password', m_google='Google',
  password='Password', pw_legacy_d='Change it by entering your current password.', pw_change='Change password', pw_save='Save password',
  pw_legacy_warn='Your account has no email, so a forgotten password can’t be recovered. Keep it somewhere safe.',
  pw_email_d='To reset it, we email you a message with a link and a verification code.', pw_send='Send verification email',
  pw_sent='We sent a message to {email}. Tap the link inside it, or paste the code here and choose a new password.',
  pw_reset='Reset password', pw_resend='Resend',
  pw_google_d='Your account signs in with Google, so your password is managed in your Google account.',
  language='Language', language_d='Language of the website.', theme='Appearance', theme_d='Dark or light mode.', dark='Dark', light='Light',
  sound='Sound effects', sound_d='Answer and exam sounds.',
  logout='Log out', logout_d='Sign out of your account on this device.',
  reset='Reset stats', reset_d='Clears your answers, streaks and scores. This can’t be undone.', reset_btn='Reset',
  delete='Delete account', delete_d='Permanently deletes your account and all progress from this device and the server.', delete_btn='Delete account',
  delete_warn='This is permanent and can’t be undone.', delete_save='Delete my account permanently',
  show_pw='Show password', method_chip='Signed in with',
  forgot='Forgot password?',
  forgot_note='Since you’re signed in on this device, you can set a new password by verifying an email: enter your email and a new password and we’ll send you a confirmation message.',
  verify_note='We sent a verification message to {email}. Tap the link inside it, then press the button below to finish. Your account isn’t changed until the email is verified.',
  verify_done='I’ve verified my email', verify_resend='Resend message', verify_other='Use a different email',
 ),
}


LTR = 'dir="ltr"'


def pw_field(t, fid, label, ac, forgot=False):
    fg = f'<button type="button" class="set-link" data-forgot>{esc(t["forgot"])}</button>' if forgot else ''
    return (f'<div class="auth-field"><label for="{fid}">{esc(label)}</label><div class="pw-wrap">'
            f'<input type="password" id="{fid}" name="{fid}" autocomplete="{ac}" placeholder="••••••••">'
            f'<button type="button" class="pw-toggle" aria-label="{esc(t["show_pw"])}">{EYE}</button></div>{fg}</div>')


def text_field(fid, label, ac, typ='text', extra=''):
    return (f'<div class="auth-field"><label for="{fid}">{esc(label)}</label>'
            f'<input type="{typ}" id="{fid}" name="{fid}" autocomplete="{ac}" autocapitalize="off" autocorrect="off" spellcheck="false" {extra}></div>')


def btns(t, save_label, danger=False):
    cls = 'primary-btn set-save' + (' set-danger-save' if danger else '')
    return (f'<div class="set-btns"><button type="submit" class="{cls}">{esc(save_label)}</button>'
            f'<button type="button" class="secondary-btn" data-cancel>{esc(t["cancel"])}</button></div>')


def row(rid, label, desc, control='', form='', value_id='', fors=''):
    f = f' data-for="{fors}"' if fors else ''
    val = f'<span class="set-val" id="{value_id}"></span>' if value_id else ''
    d = f'<span class="set-desc">{desc}</span>' if desc else ''
    return (f'<div class="set-row" id="{rid}"{f}><div class="set-row-main"><div class="set-row-txt"><b>{esc(label)}</b>{val}{d}</div>'
            f'<div class="set-row-ctl">{control}</div></div>{form}</div>')


def settings_main(lang):
    t = S[lang]
    toggle = lambda target, label, cls='secondary-btn': f'<button type="button" class="{cls} set-act" data-toggle="{target}" aria-expanded="false" aria-controls="{target}">{esc(label)}</button>'
    msg = '<div class="set-msg" role="alert" aria-live="polite"></div>'

    # ---------------- profile
    f_user = (f'<form class="set-edit" id="edit-username" hidden novalidate>{text_field("f-newuser", t["f_newuser"], "username")}'
              f'<div data-for="username email">{pw_field(t, "f-user-pw", t["f_curpw"], "current-password", True)}</div>'
              f'<p class="set-note" data-for="username">{esc(t["user_note_legacy"])}</p>{msg}{btns(t, t["save_user"])}</form>')
    r_user = row('row-username', t['username'], esc(t['username_d']), toggle('edit-username', t['change']), f_user, 'val-username')

    f_addmail = (f'<form class="set-edit" id="edit-addemail" hidden novalidate><p class="set-note">{esc(t["email_why"])}</p>'
                 f'{text_field("f-add-email", t["f_email"], "email", "email", LTR)}{pw_field(t, "f-add-pw", t["f_curpw"], "current-password")}'
                 f'{msg}{btns(t, t["email_save"])}</form>')
    r_login = row('row-login', t['login_name'], esc(t['login_name_d']), '', '', 'val-login', 'username')
    r_recovery = row('row-recovery', t['recovery'], esc(t['recovery_d']), toggle('edit-addemail', t['email_add']), f_addmail, 'val-recovery', 'username')
    resend = f'<button type="button" class="secondary-btn set-act" id="btn-resend-verify" hidden>{esc(t["email_resend"])}</button>'
    r_email_has = row('row-email', t['email'], '<span class="set-badge" id="email-badge" hidden></span>', resend, '', 'val-email', 'email google')
    r_method = row('row-method', t['method'], '', '', '', 'val-method')

    # ---------------- security
    f_pw_legacy = (f'<form class="set-edit" id="edit-pw-legacy" hidden novalidate>{pw_field(t, "f-pwl-cur", t["f_curpw"], "current-password", True)}'
                   f'{pw_field(t, "f-pwl-new", t["f_newpw"], "new-password")}{pw_field(t, "f-pwl-conf", t["f_confirm"], "new-password")}{msg}{btns(t, t["pw_save"])}</form>')
    r_pw_legacy = row('row-pw-legacy', t['password'], esc(t['pw_legacy_d']), toggle('edit-pw-legacy', t['pw_change']), f_pw_legacy, '', 'username')
    warn_legacy = f'<p class="set-callout" data-for="username">{esc(t["pw_legacy_warn"])}</p>'

    f_pw_email = (f'<form class="set-edit" id="edit-pw-email" hidden novalidate><p class="set-note" id="pw-sent-note"></p>'
                  f'{text_field("f-code", t["f_code"], "one-time-code", "text", LTR)}<p class="set-hint">{esc(t["code_hint"])}</p>'
                  f'{pw_field(t, "f-pwe-new", t["f_newpw"], "new-password")}{pw_field(t, "f-pwe-conf", t["f_confirm"], "new-password")}{msg}'
                  f'<div class="set-btns"><button type="submit" class="primary-btn set-save">{esc(t["pw_reset"])}</button>'
                  f'<button type="button" class="secondary-btn" id="btn-pw-resend">{esc(t["pw_resend"])}</button>'
                  f'<button type="button" class="secondary-btn" data-cancel>{esc(t["cancel"])}</button></div></form>')
    r_pw_email = row('row-pw-email', t['password'], esc(t['pw_email_d']),
                     f'<button type="button" class="secondary-btn set-act" id="btn-pw-send">{esc(t["pw_send"])}</button>', f_pw_email, '', 'email')
    r_pw_google = row('row-pw-google', t['password'], esc(t['pw_google_d']), '', '', '', 'google')

    # ---------------- preferences
    seg_lang = (f'<div class="seg" role="group" aria-label="{esc(t["language"])}">'
                f'<a class="seg-btn" href="/ar/settings/" hreflang="ar" lang="ar" data-lang="ar">العربية</a>'
                f'<a class="seg-btn" href="/en/settings/" hreflang="en" lang="en" data-lang="en">English</a></div>')
    seg_theme = (f'<div class="seg" role="group" aria-label="{esc(t["theme"])}">'
                 f'<button type="button" class="seg-btn" data-theme="dark">🌙 {esc(t["dark"])}</button>'
                 f'<button type="button" class="seg-btn" data-theme="light">☀️ {esc(t["light"])}</button></div>')
    sw = f'<button type="button" class="switch" id="sw-sound" role="switch" aria-checked="true" aria-label="{esc(t["sound"])}"><i></i></button>'
    r_lang = row('row-lang', t['language'], esc(t['language_d']), seg_lang)
    r_theme = row('row-theme', t['theme'], esc(t['theme_d']), seg_theme)
    r_sound = row('row-sound', t['sound'], esc(t['sound_d']), sw)

    # ---------------- account
    r_logout = row('row-logout', t['logout'], esc(t['logout_d']), f'<button type="button" class="secondary-btn set-act" onclick="logoutUser()">{esc(t["logout"])}</button>')
    r_reset = row('row-reset', t['reset'], esc(t['reset_d']), f'<button type="button" class="secondary-btn danger-btn set-act" id="btn-reset-stats">{esc(t["reset_btn"])}</button>')
    f_del = (f'<form class="set-edit" id="edit-delete" hidden novalidate><p class="set-callout set-callout-danger">{esc(t["delete_warn"])}</p>'
             f'<div data-for="username email">{pw_field(t, "f-del-pw", t["f_curpw"], "current-password", True)}</div>'
             f'<p class="set-note" data-for="google">{esc(t["google_note"])}</p>{msg}{btns(t, t["delete_save"], True)}</form>')
    r_del = row('row-delete', t['delete'], esc(t['delete_d']), toggle('edit-delete', t['delete_btn'], 'secondary-btn danger-btn'), f_del)

    sec = lambda sid, h, rows: f'<section class="set-sec" id="sec-{sid}" aria-labelledby="h-{sid}" hidden><h2 id="h-{sid}">{esc(h)}</h2><div class="set-rows">{rows}</div></section>'
    rail = ''.join(f'<a href="#{sid}" class="set-rail-link" data-sec="{sid}"><span aria-hidden="true">{ic}</span>{esc(t["rail_" + sid])}</a>'
                   for sid, ic in [('profile', '👤'), ('security', '🔐'), ('prefs', '🎛️'), ('account', '🗂️')])
    return f'''<main id="main" class="app-main settings-main">
  <header class="set-head">
    <div class="el-tile" aria-hidden="true"><small id="tile-n">0</small><b id="tile-sym">Ch</b></div>
    <div class="set-head-txt"><h1 class="set-title">{esc(t["title"])}</h1><p class="set-who" id="set-who">{esc(t["sub"])}</p></div>
    <span class="set-chip" id="set-chip" title="{esc(t["method_chip"])}"></span>
  </header>
  <div class="set-layout">
    <nav class="set-rail" aria-label="{esc(t["rail_label"])}">{rail}</nav>
    <div class="set-panels">
      {sec("profile", t["h_profile"], r_user + r_login + r_email_has + r_recovery + r_method)}
      {sec("security", t["h_security"], r_pw_legacy + warn_legacy + r_pw_email + r_pw_google)}
      {sec("prefs", t["h_prefs"], r_lang + r_theme + r_sound)}
      {sec("account", t["h_account"], r_logout + r_reset + r_del)}
    </div>
  </div>
</main>
<div id="set-toast" class="set-toast" role="status" aria-live="polite"></div>'''


# ----------------------------------------------------------------------------- reset-password page texts
R = {
 'ar': dict(title='إعادة تعيين كلمة المرور | كميولوجي', h1='إعادة تعيين كلمة المرور', loading='⏳ جاري التحقق من الرمز...',
            sub_form='اختر كلمة مرور جديدة للحساب:', sub_code='الصق الرمز الذي وصلك في رسالة البريد الإلكتروني.',
            f_code='الرمز من الرسالة', btn_code='متابعة', f_new='كلمة المرور الجديدة (6 أحرف على الأقل)', f_conf='تأكيد كلمة المرور الجديدة',
            btn_save='حفظ كلمة المرور', done_h='تم تغيير كلمة المرور ✅', done_p='يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.',
            verified_h='تم تأكيد بريدك الإلكتروني ✅', verified_p='شكراً لك! يمكنك المتابعة إلى حسابك.',
            err_h='تعذّر إكمال الطلب', login='تسجيل الدخول', again='طلب رسالة جديدة', home='الصفحة الرئيسية', show_pw='إظهار كلمة المرور'),
 'en': dict(title='Reset Password | Chemology', h1='Reset your password', loading='⏳ Checking your code...',
            sub_form='Choose a new password for:', sub_code='Paste the code from the email we sent you.',
            f_code='Code from the email', btn_code='Continue', f_new='New password (at least 6 characters)', f_conf='Confirm new password',
            btn_save='Save password', done_h='Password changed ✅', done_p='You can now log in with your new password.',
            verified_h='Email verified ✅', verified_p='Thank you! You can continue to your account.',
            err_h='We couldn’t finish that', login='Log in', again='Request a new email', home='Home', show_pw='Show password'),
}


def reset_card(lang):
    t = R[lang]
    return f'''<div id="auth-screen">
  <div class="auth-card screen-animate" id="reset-card">
    <a class="auth-brand" href="/{lang}/"><img class="brand-img" src="/assets/img/logo-64.png" srcset="/assets/img/logo-128.png 2x" width="30" height="30" alt=""> {esc(NAV[lang]["brand"])}</a>
    <h1 class="auth-title">{esc(t["h1"])}</h1>

    <p class="auth-subtitle" id="rs-loading" hidden>{esc(t["loading"])}</p>

    <form id="rs-code-form" hidden novalidate>
      <p class="auth-subtitle">{esc(t["sub_code"])}</p>
      <div class="auth-field"><label for="rs-code">{esc(t["f_code"])}</label><input type="text" id="rs-code" autocomplete="one-time-code" dir="ltr" autocapitalize="off" spellcheck="false"></div>
      <div class="feedback-msg feedback-wrong rs-err" role="alert" aria-live="polite"></div>
      <button type="submit" class="primary-btn" style="width:100%;margin-bottom:12px">{esc(t["btn_code"])}</button>
    </form>

    <form id="rs-form" hidden novalidate>
      <p class="auth-subtitle">{esc(t["sub_form"])} <b id="rs-email" dir="ltr"></b></p>
      <div class="auth-field"><label for="rs-new">{esc(t["f_new"])}</label><div class="pw-wrap"><input type="password" id="rs-new" autocomplete="new-password" placeholder="••••••••"><button type="button" class="pw-toggle" aria-label="{esc(t["show_pw"])}">{EYE}</button></div></div>
      <div class="auth-field"><label for="rs-conf">{esc(t["f_conf"])}</label><div class="pw-wrap"><input type="password" id="rs-conf" autocomplete="new-password" placeholder="••••••••"><button type="button" class="pw-toggle" aria-label="{esc(t["show_pw"])}">{EYE}</button></div></div>
      <div class="feedback-msg feedback-wrong rs-err" role="alert" aria-live="polite"></div>
      <button type="submit" class="primary-btn" style="width:100%;margin-bottom:12px">{esc(t["btn_save"])}</button>
    </form>

    <div id="rs-done" hidden>
      <h2 class="rs-h" id="rs-done-h">{esc(t["done_h"])}</h2><p class="auth-subtitle" id="rs-done-p">{esc(t["done_p"])}</p>
      <a class="primary-btn" href="/{lang}/login/" style="width:100%">{esc(t["login"])}</a>
    </div>

    <div id="rs-error" hidden>
      <h2 class="rs-h">{esc(t["err_h"])}</h2><p class="auth-subtitle feedback-wrong" id="rs-error-msg"></p>
      <a class="primary-btn" href="/{lang}/login/" style="width:100%;margin-bottom:10px">{esc(t["again"])}</a>
      <a class="secondary-btn" href="/{lang}/" style="width:100%">{esc(t["home"])}</a>
    </div>
  </div>
</div>'''
