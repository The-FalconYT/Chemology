/* ==========================================================================
   Chemology — PASSWORD RESET page  (/ar/reset/  /en/reset/)
   Opened from the link in Firebase's e-mail (?mode=resetPassword&oobCode=...), or by pasting the code by hand.
   Also handles ?mode=verifyEmail so one action URL in Firebase serves both e-mails.   Requires common.js.
   ========================================================================== */
(function () {
    const RT = {
        ar: {
            noCode: 'الرمز غير موجود. الصق الرمز من رسالة البريد الإلكتروني.',
            short: '⚠️ كلمة المرور يجب أن تكون 6 أحرف على الأقل.',
            mismatch: '⚠️ كلمتا المرور غير متطابقتين.',
            unsupported: 'هذا النوع من الروابط غير مدعوم هنا.',
            checking: '⏳ جاري التحقق...',
            saving: '⏳ جاري الحفظ...'
        },
        en: {
            noCode: 'No code found. Paste the code from the email.',
            short: '⚠️ The password must be at least 6 characters.',
            mismatch: '⚠️ The two passwords don’t match.',
            unsupported: 'This kind of link isn’t supported here.',
            checking: '⏳ Checking...',
            saving: '⏳ Saving...'
        }
    }[PAGE_LANG];

    const $ = id => document.getElementById(id);
    const params = new URLSearchParams(location.search);
    const mode = params.get('mode') || '';
    let code = params.get('oobCode') || '';

    // keep the code when the visitor switches language
    const langBtn = $('onboarding-lang-btn');
    if (langBtn && location.search) langBtn.href = langBtn.getAttribute('href') + location.search;

    const panels = ['rs-loading', 'rs-code-form', 'rs-form', 'rs-done', 'rs-error'];
    function show(id) { panels.forEach(p => { const el = $(p); if (el) el.hidden = p !== id; }); }
    function showError(msg) { $('rs-error-msg').textContent = msg; show('rs-error'); }
    function setErr(form, msg) { const e = form.querySelector('.rs-err'); if (e) e.textContent = msg || ''; }
    const extractCode = v => { const m = /[?&]oobCode=([^&\s#]+)/.exec(v) || /^oobCode=([^&\s#]+)/.exec(v); return m ? decodeURIComponent(m[1]) : (v || '').trim(); };

    async function startReset() {
        show('rs-loading');
        try {
            const auth = await getFirebaseAuth();
            const email = await auth.verifyPasswordResetCode(code);
            $('rs-email').textContent = email;
            show('rs-form'); $('rs-new').focus();
        } catch (err) {
            console.warn('reset code error:', err);
            showError(fbErrorMessage(err));
        }
    }
    async function startVerify() {
        show('rs-loading');
        try {
            const auth = await getFirebaseAuth();
            await auth.applyActionCode(code);
            const changed = mode === 'verifyAndChangeEmail';
            $('rs-done-h').textContent = PAGE_LANG === 'ar' ? 'تم تأكيد بريدك الإلكتروني ✅' : 'Email verified ✅';
            $('rs-done-p').textContent = changed
                ? (PAGE_LANG === 'ar' ? 'من الآن سجّل الدخول بهذا البريد وكلمة مرورك (وليس باسم المستخدم).' : 'From now on, log in with this email and your password (not the username).')
                : (PAGE_LANG === 'ar' ? 'شكراً لك! يمكنك المتابعة إلى حسابك.' : 'Thank you! You can continue to your account.');
            show('rs-done');
        } catch (err) { showError(fbErrorMessage(err)); }
    }

    $('rs-code-form').addEventListener('submit', e => {
        e.preventDefault();
        const v = extractCode($('rs-code').value);
        if (!v) { setErr(e.currentTarget, RT.noCode); flagInputError($('rs-code'), '.auth-card'); return; }
        code = v; startReset();
    });
    $('rs-form').addEventListener('submit', async e => {
        e.preventDefault(); const f = e.currentTarget; setErr(f, '');
        const np = $('rs-new').value, cf = $('rs-conf').value;
        if (np.length < 6) { setErr(f, RT.short); flagInputError($('rs-new'), '.auth-card'); return; }
        if (np !== cf) { setErr(f, RT.mismatch); flagInputError($('rs-conf'), '.auth-card'); return; }
        const btn = f.querySelector('button[type=submit]'), old = btn.textContent;
        btn.disabled = true; btn.textContent = RT.saving;
        try {
            const auth = await getFirebaseAuth();
            await auth.confirmPasswordReset(code, np);
            show('rs-done');
        } catch (err) {
            console.warn('confirm reset error:', err);
            setErr(f, fbErrorMessage(err));
            playSFX('wrong');
        } finally { btn.disabled = false; btn.textContent = old; }
    });
    bindPwToggles(document);

    if (location.protocol === 'file:') { showError(PAGE_LANG === 'ar' ? 'هذه الصفحة تعمل فقط عندما يكون الموقع منشوراً على الإنترنت.' : 'This page only works when the site is published online.'); return; }
    if ((mode === 'verifyEmail' || mode === 'verifyAndChangeEmail') && code) startVerify();
    else if (mode && mode !== 'resetPassword') showError(RT.unsupported);
    else if (code) startReset();
    else { show('rs-code-form'); $('rs-code').focus(); }
})();
