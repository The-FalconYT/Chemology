/* ==========================================================================
   Chemology — LOGIN & SIGNUP pages (username + password, and Google sign-in)
   Requires common.js. <body data-page="login|signup">
   ========================================================================== */
const AUTH_MODE = document.body.getAttribute('data-page') === 'login' ? 'login' : 'signup';
const GO = (function () { try { const g = new URLSearchParams(location.search).get('go') || ''; return /^[a-z]{2,10}$/.test(g) ? g : ''; } catch (e) { return ''; } })();
const APP_URL = GO === 'settings' ? SITE_BASE + PAGE_LANG + '/settings/' : SITE_BASE + PAGE_LANG + '/app/' + (GO ? '?go=' + GO : '');
let isSubmittingAuth = false;

const AT = {
    ar: {
        both: '⚠️ يرجى إدخال اسم المستخدم وكلمة المرور أولاً!',
        noUser: '⚠️ يرجى كتابة اسم المستخدم.',
        shortUser: '⚠️ يجب أن يتكون اسم المستخدم من حرفين على الأقل.',
        noPass: '⚠️ يرجى كتابة كلمة المرور.',
        shortPass: '⚠️ كلمة المرور قصيرة جداً! يجب أن تكون 6 أحرف أو أرقام على الأقل.',
        checkFail: '⚠️ تعذّر التأكد من أن اسم المستخدم متاح (مشكلة اتصال). تحقق من الإنترنت وحاول مرة أخرى.',
        verifying: '⏳ جاري التحقق والدخول...',
        taken: '❌ اسم المستخدم هذا مسجل بالفعل! يمكنك تسجيل الدخول بدلاً من ذلك.',
        notFound: '❌ هذا الحساب غير موجود! تأكد من كتابة الاسم أو أنشئ حساباً جديداً.',
        wrongPass: '❌ كلمة المرور غير صحيحة! حاول مرة أخرى.',
        googleOnly: '⚠️ هذا الحساب مرتبط بجوجل. استخدم زر «المتابعة باستخدام جوجل».',
        gLoading: '⏳ جاري الاتصال بجوجل...',
        gBlocked: '⚠️ تم حظر نافذة جوجل. اسمح بالنوافذ المنبثقة لهذا الموقع ثم حاول مرة أخرى.',
        gDomain: '⚠️ هذا العنوان غير مُصرّح به لتسجيل الدخول بجوجل. (على صاحب الموقع إضافته في Firebase ← Authentication ← Settings ← Authorized domains).',
        gDisabled: '⚠️ تسجيل الدخول بجوجل غير مفعّل بعد. (على صاحب الموقع تفعيل Google في Firebase ← Authentication ← Sign-in method).',
        gNetwork: '⚠️ تعذّر الاتصال بجوجل. تحقق من الإنترنت وحاول مرة أخرى.',
        gFail: '⚠️ تعذّر تسجيل الدخول بجوجل. حاول مرة أخرى.',
        gSetup: '⚠️ خدمة تسجيل الدخول بجوجل غير مُجهّزة بعد في المشروع. (على صاحب الموقع فتح Firebase ← Authentication ← Get started ثم تفعيل Google.)',
        gKey: '⚠️ مفتاح Firebase غير صالح أو مقيّد بعناوين أخرى. (على صاحب الموقع مراجعة API key في Google Cloud ← Credentials.)',
        gStorage: '⚠️ المتصفح يمنع التخزين اللازم لتسجيل الدخول (وضع التصفح الخفي أو متصفح داخل تطبيق). افتح الموقع في Chrome أو Safari وحاول مجددًا.',
        gTooMany: '⚠️ محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.',
        gFile: '⚠️ تسجيل الدخول بجوجل يعمل فقط عندما يكون الموقع منشوراً على الإنترنت (وليس من ملف على الجهاز).',
        student: 'طالب',
        noEmailPass6: '⚠️ كلمة المرور مع البريد الإلكتروني يجب أن تكون 6 أحرف أو أرقام على الأقل.',
        longUser: '⚠️ اسم المستخدم طويل جداً (الحد الأقصى 40 حرفاً).',
        badLogin: '❌ اسم المستخدم أو كلمة المرور غير صحيحة. وإذا أضفت بريد استعادة فسجّل الدخول به بدلاً من الاسم.',
        reservedName: '⚠️ اسم المستخدم لا يمكن أن يبدأ بـ g_ — اختر اسماً آخر.',
        forgotNeedEmail: '⚠️ اكتب بريدك الإلكتروني في خانة الاسم أو البريد أولاً، ثم اضغط «نسيت كلمة المرور».',
        forgotSent: '✅ إذا كان هذا البريد مسجّلاً فقد أرسلنا إليه رسالة. افتح الرسالة واضغط الرابط، أو أدخل الرمز في صفحة استعادة كلمة المرور.',
        forgotSending: '⏳ جاري الإرسال...',
        notVerified: '⚠️ لم يتم تأكيد هذا البريد بعد. افتح الرسالة التي أرسلناها إليك واضغط رابط التأكيد، ثم سجّل دخولك.',
        verifySentSignup: '✅ تم إنشاء الحساب. أرسلنا رسالة تأكيد إلى {email}. اضغط الرابط الموجود فيها ثم سجّل دخولك. (راجع البريد المزعج أيضاً.)',
        verifyResent: '✅ أعدنا إرسال رسالة التأكيد. افتحها واضغط الرابط ثم سجّل دخولك.',
        verifyFail: '⚠️ تم إنشاء الحساب لكن تعذّر إرسال رسالة التأكيد. اضغط «إعادة إرسال رسالة التأكيد».',
        show: 'إظهار كلمة المرور', hide: 'إخفاء كلمة المرور'
    },
    en: {
        both: '⚠️ Please enter both your username and password!',
        noUser: '⚠️ Please enter your username.',
        shortUser: '⚠️ Username must be at least 2 characters long.',
        noPass: '⚠️ Please enter your password.',
        shortPass: '⚠️ Password is too short! Must be at least 6 characters.',
        checkFail: '⚠️ We could not check that the username is available (connection problem). Check your internet and try again.',
        verifying: '⏳ Verifying...',
        taken: '❌ Username is already taken! You can log in instead.',
        notFound: '❌ Account not found! Check your username or create a new account.',
        wrongPass: '❌ Incorrect password! Please try again.',
        googleOnly: '⚠️ This account uses Google. Please use the “Continue with Google” button.',
        gLoading: '⏳ Connecting to Google...',
        gBlocked: '⚠️ Google’s sign-in window was blocked. Allow pop-ups for this site and try again.',
        gDomain: '⚠️ This web address is not authorized for Google sign-in. (Site owner: add it in Firebase → Authentication → Settings → Authorized domains.)',
        gDisabled: '⚠️ Google sign-in is not enabled yet. (Site owner: enable Google in Firebase → Authentication → Sign-in method.)',
        gNetwork: '⚠️ Could not reach Google. Check your connection and try again.',
        gFail: '⚠️ Google sign-in failed. Please try again.',
        gSetup: '⚠️ Google sign-in is not set up in the project yet. (Site owner: Firebase → Authentication → Get started, then enable Google.)',
        gKey: '⚠️ The Firebase API key is invalid or restricted to other addresses. (Site owner: check the API key in Google Cloud → Credentials.)',
        gStorage: '⚠️ Your browser is blocking the storage sign-in needs (private mode or an in-app browser). Open the site in Chrome or Safari and try again.',
        gTooMany: '⚠️ Too many attempts. Please wait a moment and try again.',
        gFile: '⚠️ Google sign-in only works when the site is published online (not from a local file).',
        student: 'Student',
        noEmailPass6: '⚠️ A password used with an email must be at least 6 characters.',
        longUser: '⚠️ The username is too long (40 characters at most).',
        badLogin: '❌ Incorrect username or password. If you added a recovery email, log in with that email instead of the username.',
        reservedName: '⚠️ A username can’t start with g_ — please pick another one.',
        forgotNeedEmail: '⚠️ Type your email in the username/email box first, then press “Forgot password?”.',
        forgotSent: '✅ If this email is registered, we just sent it a message. Open it and tap the link, or enter its code on the password reset page.',
        forgotSending: '⏳ Sending...',
        notVerified: '⚠️ This email isn’t verified yet. Open the message we sent you, tap the verification link, then log in.',
        verifySentSignup: '✅ Account created. We sent a verification message to {email}. Tap the link inside it, then log in. (Check spam too.)',
        verifyResent: '✅ Verification email sent again. Open it, tap the link, then log in.',
        verifyFail: '⚠️ The account was created but the verification email could not be sent. Press “Resend verification email”.',
        show: 'Show password', hide: 'Hide password'
    }
}[PAGE_LANG];

function authEl(id) { return document.getElementById(id); }
function setAuthError(msg) { const e = authEl('auth-error'); if (e) e.innerText = msg || ''; const i = authEl('auth-info'); if (msg && i) i.innerText = ''; }
function setAuthInfo(msg) { const i = authEl('auth-info'); if (i) i.innerText = msg || ''; const e = authEl('auth-error'); if (msg && e) e.innerText = ''; }
function goToApp() { location.href = APP_URL; }

function startSession(userKey) {
    currentUser = userKey;
    safeSetStorage('chem_accounts', JSON.stringify(accounts));
    safeSetStorage('chem_currentUser', userKey);
    goToApp();
}

/* ---------------- Username + password ---------------- */
async function submitAuth() {
    if (isSubmittingAuth) return;
    const userEl = authEl('auth-username'), passEl = authEl('auth-password'), submitBtn = authEl('auth-submit-btn');
    const usernameInput = userEl.value.trim();
    const passwordInput = passEl.value;
    userEl.classList.remove('input-error'); passEl.classList.remove('input-error'); setAuthError('');
    
    // Check terms checkbox for signup
    const agreeCheckbox = authEl('agree-terms-checkbox');
    const checkboxError = authEl('checkbox-error');
    if (checkboxError) checkboxError.style.display = 'none';
    if (AUTH_MODE === 'signup' && agreeCheckbox && !agreeCheckbox.checked) {
        if (checkboxError) {
            checkboxError.innerText = PAGE_LANG === 'ar' 
                ? 'يجب أن توافق على شروط الاستخدام لإنشاء حساب'
                : 'You must agree to the Terms of Service to create an account';
            checkboxError.style.display = 'block';
        }
        return;
    }

    if (!usernameInput && !passwordInput) { setAuthError(AT.both); userEl.classList.add('input-error'); passEl.classList.add('input-error'); flagInputError(userEl, '.auth-card'); return; }
    if (!usernameInput) { setAuthError(AT.noUser); flagInputError(userEl, '.auth-card'); return; }
    if (usernameInput.length < 2) { setAuthError(AT.shortUser); flagInputError(userEl, '.auth-card'); return; }
    if (usernameInput.length > 40) { setAuthError(AT.longUser); flagInputError(userEl, '.auth-card'); return; }
    if (!passwordInput) { setAuthError(AT.noPass); flagInputError(passEl, '.auth-card'); return; }
    const emailEl = authEl('auth-email');
    const emailInput = emailEl ? emailEl.value.trim() : '';
    const emailLogin = AUTH_MODE === 'login' && usernameInput.indexOf('@') !== -1;     // login box holds an email
    const emailSignup = AUTH_MODE === 'signup' && emailInput !== '';                    // optional email on the sign-up form
    if (!emailLogin && !emailSignup && AUTH_MODE === 'signup' && passwordInput.length < 6) { setAuthError(AT.shortPass); flagInputError(passEl, '.auth-card'); return; }
    if (emailSignup) {
        if (!looksLikeEmail(emailInput)) { setAuthError(FB_ERR['auth/invalid-email']); flagInputError(emailEl, '.auth-card'); return; }
        if (passwordInput.length < 6) { setAuthError(AT.noEmailPass6); flagInputError(passEl, '.auth-card'); return; }
    }
    if (AUTH_MODE === 'signup' && !emailSignup && usernameInput.toLowerCase().indexOf(RESERVED_PREFIX) === 0) { setAuthError(AT.reservedName); flagInputError(userEl, '.auth-card'); return; }

    isSubmittingAuth = true;
    submitBtn.disabled = true;
    const originalBtnText = submitBtn.innerText;
    submitBtn.innerText = AT.verifying;
    try {
        if (emailLogin) { await loginWithEmail(usernameInput, passwordInput, userEl, passEl); return; }
        if (emailSignup) { await signupWithEmail(usernameInput, emailInput, passwordInput, emailEl, passEl); return; }
        const userKey = usernameInput.toLowerCase();
        if (userKey.indexOf(RESERVED_PREFIX) === 0 && AUTH_MODE === 'login') { setAuthError(AT.notFound); flagInputError(userEl, '.auth-card'); return; }
        if (AUTH_MODE === 'signup') await signupWithUsername(usernameInput, userKey, passwordInput, userEl, passEl);
        else await loginWithUsername(usernameInput, userKey, passwordInput, userEl, passEl);
    } finally {
        isSubmittingAuth = false;
        submitBtn.disabled = false;
        submitBtn.innerText = originalBtnText;
    }
}

/* ---------------- Username accounts = Firebase Authentication with a synthetic e-mail ---------------- */
const LOGIN_FAIL_CODES = ['auth/user-not-found', 'auth/invalid-credential', 'auth/wrong-password', 'auth/invalid-login-credentials'];
async function signupWithUsername(display, userKey, password, userEl, passEl) {
    try {
        const auth = await getFirebaseAuth();
        const cred = await auth.createUserWithEmailAndPassword(synthEmail(userKey), fbPassword(password));
        try { await cred.user.updateProfile({ displayName: display }); } catch (e) {}
        await finishFirebaseLogin(cred.user, 'username', display);
    } catch (err) {
        if (err && err.code === 'auth/email-already-in-use') { setAuthError(AT.taken); flagInputError(userEl, '.auth-card'); return; }
        console.warn('Username sign-up error:', err);
        setAuthError(fbErrorMessage(err)); flagInputError(passEl, '.auth-card');
    }
}
async function loginWithUsername(display, userKey, password, userEl, passEl) {
    let failCode = '';
    try {
        const auth = await getFirebaseAuth();
        const cred = await auth.signInWithEmailAndPassword(synthEmail(userKey), fbPassword(password));
        if (accounts[userKey] && !isFirebaseKey(userKey)) { delete accounts[userKey]; safeSetStorage('chem_accounts', JSON.stringify(accounts)); }   // stale pre-migration copy
        await finishFirebaseLogin(cred.user, 'username', display);
        return;
    } catch (err) {
        failCode = (err && err.code) || '';
        if (LOGIN_FAIL_CODES.indexOf(failCode) === -1) { console.warn('Username sign-in error:', err); setAuthError(fbErrorMessage(err)); flagInputError(passEl, '.auth-card'); return; }
    }
    setAuthError(failCode === 'auth/user-not-found' ? AT.notFound : AT.badLogin); flagInputError(passEl, '.auth-card');
}

/* ---------------- Email + password (Firebase Authentication) ---------------- */
async function loginWithEmail(email, password, userEl, passEl) {
    if (!looksLikeEmail(email)) { setAuthError(FB_ERR['auth/invalid-email']); flagInputError(userEl, '.auth-card'); return; }
    try {
        const auth = await getFirebaseAuth();
        const cred = await auth.signInWithEmailAndPassword(email.trim(), password);
        if (!cred.user.emailVerified) {            // the address must be proven to belong to the person
            await auth.signOut();
            setAuthError(AT.notVerified); showResend(true);
            return;
        }
        await finishFirebaseLogin(cred.user, 'email');
    } catch (err) {
        console.warn('Email sign-in error:', err);
        setAuthError(fbErrorMessage(err));
        flagInputError(passEl, '.auth-card');
    }
}

async function signupWithEmail(username, email, password, emailEl, passEl) {
    try {
        const auth = await getFirebaseAuth();
        const cred = await auth.createUserWithEmailAndPassword(email, password);
        try { await cred.user.updateProfile({ displayName: username }); } catch (e) {}
        let sent = true;
        try { await sendVerificationEmail(cred.user); } catch (e) { sent = false; console.warn('verification mail:', e); }
        await auth.signOut();                                        // no access until the e-mail is verified; the profile is created at first login
        passEl.value = '';
        showResend(true);
        if (sent) setAuthInfo(AT.verifySentSignup.replace('{email}', email)); else setAuthError(AT.verifyFail);
    } catch (err) {
        console.warn('Email sign-up error:', err);
        setAuthError(fbErrorMessage(err));
        flagInputError(err && err.code === 'auth/weak-password' ? passEl : emailEl, '.auth-card');
    }
}

function showResend(on) { const r = authEl('resend-row'); if (r) r.hidden = !on; }
async function resendVerification(ev) {
    if (ev) ev.preventDefault();
    const emailEl = authEl('auth-email') || authEl('auth-username'), passEl = authEl('auth-password');
    const email = emailEl.value.trim(), pw = passEl.value;
    if (!looksLikeEmail(email) || !pw) { setAuthError(AT.both); return; }
    try {
        const auth = await getFirebaseAuth();
        const cred = await auth.signInWithEmailAndPassword(email, pw);
        if (cred.user.emailVerified) { await auth.signOut(); setAuthInfo(AT.verifyResent); return; }
        await sendVerificationEmail(cred.user);
        await auth.signOut();
        setAuthInfo(AT.verifyResent);
    } catch (err) { setAuthError(fbErrorMessage(err)); }
}

async function forgotPassword(ev) {
    if (ev) ev.preventDefault();
    const userEl = authEl('auth-username');
    const email = userEl.value.trim();
    if (!looksLikeEmail(email)) { setAuthError(AT.forgotNeedEmail); flagInputError(userEl, '.auth-card'); return; }
    setAuthInfo(AT.forgotSending);
    try {
        const auth = await getFirebaseAuth();
        await sendResetEmail(auth, email);
        setAuthInfo(AT.forgotSent);
    } catch (err) {
        console.warn('Reset email error:', err);
        // Do not reveal whether an address is registered
        if (err && err.code === 'auth/user-not-found') setAuthInfo(AT.forgotSent); else setAuthError(fbErrorMessage(err));
    }
}

/* ---------------- Google sign-in (Firebase Authentication) ---------------- */
function googleErrorMessage(err) {
    const c = (err && err.code) || '';
    if (c === 'auth/popup-blocked') return AT.gBlocked;
    if (c === 'auth/unauthorized-domain') return AT.gDomain;
    if (c === 'auth/operation-not-allowed') return AT.gDisabled;
    if (c === 'auth/configuration-not-found') return AT.gSetup;
    if (c === 'auth/invalid-api-key' || c.indexOf('api-key') !== -1) return AT.gKey;
    if (c === 'auth/network-request-failed' || (!c && err && /Failed to load/.test(err.message || ''))) return AT.gNetwork;
    if (c === 'auth/web-storage-unsupported') return AT.gStorage;
    if (c === 'auth/too-many-requests') return AT.gTooMany;
    if (c === 'auth/operation-not-supported-in-this-environment') return AT.gFile;
    // Unknown problem: show the technical code so it can be diagnosed (also logged in the browser console)
    return AT.gFail + (c ? ' [' + c + ']' : '');
}

async function finishFirebaseLogin(fUser, provider, loginName) {
    const userKey = 'g_' + fUser.uid;
    const email = isSynthEmail(fUser.email) ? '' : (fUser.email || '');
    const fallbackName = fUser.displayName || (email ? email.split('@')[0] : AT.student);
    if (!accounts[userKey]) {
        const cloudAcc = await fetchAccountFromCloud(userKey);       // restore progress on a new device
        accounts[userKey] = cloudAcc || {
            displayName: fallbackName, provider: provider, email: email, loginName: provider === 'username' ? (loginName || fallbackName) : '',
            highestStreak: 0, totalAnswers: 0, totalCorrect: 0, examsCompleted: 0, reactorHighScore: 0,
            weakNames: [], hasSeenTutorial: false, isReturning: false
        };
        if (!cloudAcc) syncAccountToCloud(userKey, accounts[userKey]);
    } else {
        accounts[userKey].isReturning = true;
    }
    const acc = accounts[userKey];
    const needLogin = provider === 'username' && !acc.loginName;      // the typed username, kept so it can still be shown after the display name changes
    if (needLogin) acc.loginName = loginName || acc.displayName;
    const changed = needLogin || acc.provider !== provider || acc.email !== email;
    acc.provider = provider; acc.email = email; delete acc.password;
    if (changed) syncAccountToCloud(userKey, acc);
    startSession(userKey);
}
const finishGoogleLogin = u => finishFirebaseLogin(u, 'google');

async function signInWithGoogle() {
    const btn = authEl('google-btn');
    if (location.protocol === 'file:') { setAuthError(AT.gFile); return; }
    setAuthError('');
    btn.disabled = true;
    const label = btn.querySelector('span'); const oldLabel = label.innerText; label.innerText = AT.gLoading;
    try {
        const auth = await getFirebaseAuth();
        const provider = new firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        try {
            const result = await auth.signInWithPopup(provider);
            await finishGoogleLogin(result.user);
        } catch (err) {
            if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
                try { await auth.signInWithRedirect(provider); return; } catch (e2) { throw e2; }
            }
            if (err && (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request')) return;  // user just closed it
            throw err;
        }
    } catch (err) {
        console.warn('Google sign-in error:', err);
        setAuthError(googleErrorMessage(err));
        playSFX('wrong');
    } finally {
        btn.disabled = false;
        label.innerText = oldLabel;
    }
}

// Completes a Google sign-in that used the redirect fallback (mobile / in-app browsers)
async function checkGoogleRedirect() {
    if (location.protocol === 'file:') return;
    try {
        if (sessionStorage.getItem('chem_g_redirect') !== '1') return;
    } catch (e) {}
    try {
        const auth = await getFirebaseAuth();
        const result = await auth.getRedirectResult();
        if (result && result.user) await finishGoogleLogin(result.user);
    } catch (err) { setAuthError(googleErrorMessage(err)); }
    finally { try { sessionStorage.removeItem('chem_g_redirect'); } catch (e) {} }
}

const EYE_SVG = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYE_OFF_SVG = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M17.94 17.94A10.9 10.9 0 0 1 12 19C5.6 19 2 12 2 12a18.7 18.7 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.4 10.4 0 0 1 12 4c6.4 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12A3 3 0 1 1 9.88 9.88"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`;

/* ---------------- Wiring ---------------- */
(function init() {
    // Already signed in on this browser -> straight to the app (add ?relogin to stay on this page)
    if (hasValidSession() && location.search.indexOf('relogin') === -1) { location.replace(APP_URL); return; }

    // keep the chosen feature when switching between log in / sign up
    if (GO) document.querySelectorAll('.auth-switch a').forEach(a => { a.href = a.getAttribute('href') + '?go=' + GO; });
    const form = authEl('auth-form');
    if (form) form.addEventListener('submit', e => { e.preventDefault(); submitAuth(); });
    const g = authEl('google-btn');
    if (g) {
        g.addEventListener('click', () => { try { sessionStorage.setItem('chem_g_redirect', '1'); } catch (e) {} signInWithGoogle(); });
        // Warm up the Firebase SDK so the Google popup opens instantly (popups must start from the click itself)
        if (location.protocol !== 'file:') setTimeout(() => { getFirebaseAuth().then(checkGoogleRedirect).catch(() => {}); }, 300);
    }
    const rs = authEl('resend-link'); if (rs) rs.addEventListener('click', resendVerification);
    const fg = authEl('forgot-link');
    if (fg) fg.addEventListener('click', forgotPassword);
    const tog = authEl('pw-toggle');
    if (tog) tog.addEventListener('click', () => {
        const p = authEl('auth-password'); const show = p.type === 'password';
        p.type = show ? 'text' : 'password';
        tog.innerHTML = show ? EYE_OFF_SVG : EYE_SVG;
        tog.setAttribute('aria-label', show ? AT.hide : AT.show);
    });
})();
