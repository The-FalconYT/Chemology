/* SITE_BASE = absolute URL of the folder that contains /assets, /ar and /en (e.g. https://host/ or https://host/chemology/).
   Derived from where THIS script was loaded from, so every link the scripts build works at a domain root and in any sub-folder. */
const SITE_BASE = (function () {
    try { const el = document.querySelector('script[src*="assets/js/common.js"]'); if (el && el.src) return el.src.replace(/assets\/js\/common\.js.*$/, ''); } catch (e) {}
    return (typeof location !== 'undefined' && location.origin ? location.origin : '') + '/';
})();
/* ==========================================================================
   Chemology — shared code (loaded on EVERY page: landing, login, signup, app)
   Storage, password hashing, cloud sync, theme, sound, floating background.
   ========================================================================== */

const DEV_MODE = false;

// ---- Icon pack: mapped emoji are shown as bundled images (/assets/icons). A MutationObserver converts every text node, so
// ---- any innerText/textContent/innerHTML assignment anywhere in the site is covered. Unmapped emoji stay as text.
const ICON_MAP = {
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
};
const ICON_KEYS = Object.keys(ICON_MAP).sort((a, b) => b.length - a.length);
const ICON_RE = new RegExp(ICON_KEYS.join('|'), 'g');
const ICON_SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, SELECT: 1, TITLE: 1, NOSCRIPT: 1 };
function escHTML(str) { return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function iconImgHTML(name) { return '<img class="site-icon" src="' + SITE_BASE + 'assets/icons/' + name + '.png" alt="" draggable="false">'; }
function iconifyHTML(str) {
    if (str == null) return '';
    return escHTML(str).replace(ICON_RE, m => iconImgHTML(ICON_MAP[m]));
}
function inLabBg(el) { return !!(el && el.closest && el.closest('#lab-bg')); }
function iconifyTextNode(node) {
    const par = node.parentNode;
    if (!par || ICON_SKIP[par.nodeName]) return;
    if (par.nodeType === 1 && inLabBg(par)) return; // floating background symbols stay as colored text, not icon images
    const txt = node.nodeValue;
    ICON_RE.lastIndex = 0;
    if (!txt || !ICON_RE.test(txt)) return;
    ICON_RE.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0, m;
    while ((m = ICON_RE.exec(txt))) {
        if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
        const img = document.createElement('img');
        img.className = 'site-icon'; img.alt = ''; img.draggable = false;
        img.src = SITE_BASE + 'assets/icons/' + ICON_MAP[m[0]] + '.png';
        frag.appendChild(img);
        last = m.index + m[0].length;
    }
    if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
    par.replaceChild(frag, node);
}
function iconifyTree(root) {
    if (!root) return;
    if (root.nodeType === 3) { iconifyTextNode(root); return; }
    if (root.nodeType !== 1 || ICON_SKIP[root.nodeName]) return;
    if (root.id === 'lab-bg' || inLabBg(root)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const list = []; let n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(iconifyTextNode);
}
(function startIconObserver() {
    function start() {
        iconifyTree(document.body);
        new MutationObserver(muts => {
            muts.forEach(m => {
                if (m.type === 'characterData') iconifyTextNode(m.target);
                else m.addedNodes.forEach(iconifyTree);
            });
        }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

// ---- Page language: fixed per page (<html lang="ar|en">). Languages are separate pages now. ----
const PAGE_LANG = document.documentElement.lang === 'en' ? 'en' : 'ar';
const OTHER_LANG = PAGE_LANG === 'ar' ? 'en' : 'ar';
const ASSETS = SITE_BASE + 'assets';   // absolute URL of the assets folder wherever the site is hosted (sounds are loaded from here)

// ---- Cloud (Firebase). The web API key is NOT a secret; what protects data is the Firestore rules (see README). ----
const FIREBASE_CONFIG = {
    enabled: true,
    projectId: "m3ml-zra",
    apiKey: "AIzaSyB8_4tKtAZcokJ_oj3Y4Lr6PIIQJNaKE5I",
    authDomain: "m3ml-zra.firebaseapp.com"   // needed for Google sign-in (Firebase default domain)
};
const FIREBASE_SDK_VERSION = '10.12.5';
// Firestore collection that holds the accounts. Your existing accounts live in "dharrah_users" (the earlier name of the site),
// so the site keeps using it. The Firestore rules (README section 2) must use this same name.
const FIRESTORE_COLLECTION = 'dharrah_users';

// Escapes text before it is placed inside an innerHTML string (names, e-mails, anything typed by a user or loaded from the cloud).
function escapeHTML(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function safeGetStorage(key, fallback = null) {
    try {
        const val = localStorage.getItem(key);
        return val !== null ? val : fallback;
    } catch (e) {
        return fallback;
    }
}

function safeSetStorage(key, val) {
    try {
        localStorage.setItem(key, val);
    } catch (e) {}
}

function safeRemoveStorage(key) {
    try {
        localStorage.removeItem(key);
    } catch (e) {}
}

function safeParseJSON(str, fallback) {
    if (!str) return fallback;
    try {
        return JSON.parse(str);
    } catch (e) {
        return fallback;
    }
}


// --- Password hashing: passwords are never stored or uploaded in plain text anymore ---
// Pure-JS SHA-256 (works on http/file too, identical result on every device), salted with the username.
const sha256Hex = (() => {
    const primes = [];
    for (let n = 2; primes.length < 64; n++) if (primes.every(p => n % p)) primes.push(n);
    const frac = x => Math.floor((x - Math.floor(x)) * 4294967296);
    const K = primes.map(p => frac(Math.cbrt(p)));
    const H0 = primes.slice(0, 8).map(p => frac(Math.sqrt(p)));
    const w = new Uint32Array(64);
    return function (str) {
        const bytes = new TextEncoder().encode(str);
        const l = bytes.length, nb = ((l + 9 + 63) >> 6) << 6;
        const buf = new Uint8Array(nb); buf.set(bytes); buf[l] = 0x80;
        const dv = new DataView(buf.buffer);
        dv.setUint32(nb - 8, Math.floor((l * 8) / 4294967296)); dv.setUint32(nb - 4, (l * 8) >>> 0);
        let h = H0.slice();
        for (let o = 0; o < nb; o += 64) {
            for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
            for (let i = 16; i < 64; i++) {
                const a = w[i - 15], b = w[i - 2];
                const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
                const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
                w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
            }
            let [a, b, c, d, e, f, g, hh] = h;
            for (let i = 0; i < 64; i++) {
                const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
                const t1 = (hh + S1 + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
                const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
                const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
                hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
            }
            h = [h[0] + a, h[1] + b, h[2] + c, h[3] + d, h[4] + e, h[5] + f, h[6] + g, h[7] + hh].map(x => x | 0);
        }
        return h.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
    };
})();

// ---- Firebase SDK loader (only used for Google sign-in) ----
function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
        if (document.querySelector('script[data-src="' + src + '"]')) return resolve();
        const s = document.createElement('script');
        s.src = src; s.async = true; s.setAttribute('data-src', src);
        s.onload = () => resolve();
        s.onerror = () => reject(new Error('Failed to load ' + src));
        document.head.appendChild(s);
    });
}
let _fbAuthPromise = null;
function getFirebaseAuth() {
    if (_fbAuthPromise) return _fbAuthPromise;
    _fbAuthPromise = (async () => {
        const base = 'https://www.gstatic.com/firebasejs/' + FIREBASE_SDK_VERSION + '/';
        if (!window.firebase) await loadScriptOnce(base + 'firebase-app-compat.js');
        if (!(window.firebase && window.firebase.auth)) await loadScriptOnce(base + 'firebase-auth-compat.js');
        if (!firebase.apps.length) {
            firebase.initializeApp({ apiKey: FIREBASE_CONFIG.apiKey, authDomain: FIREBASE_CONFIG.authDomain, projectId: FIREBASE_CONFIG.projectId });
        }
        return firebase.auth();
    })();
    _fbAuthPromise.catch(() => { _fbAuthPromise = null; });
    return _fbAuthPromise;
}
// Account keys: "g_<uid>" = a Firebase Authentication user (signed in with Google OR with email + password; the prefix
// is kept for backward compatibility with existing Google accounts and so the Firestore rules need no change).
// Username accounts are Firebase Authentication users too (synthetic e-mail), so every account key starts with g_.
function isFirebaseKey(userKey) { return (userKey || '').indexOf('g_') === 0; }
const RESERVED_PREFIX = 'g_';
// Username accounts are Firebase Authentication accounts with a synthetic e-mail (no mailbox exists, so no reset mail).
// Safe ASCII names are used as-is; any other name (Arabic, spaces...) is replaced by its SHA-256 so the address stays valid.
// firestore.rules recomputes exactly this value, so keep both in step.
const USERNAME_EMAIL_DOMAIN = 'users.chemology.app';
function synthEmail(userKey) {
    const k = String(userKey || '').toLowerCase();
    return (/^[a-z0-9][a-z0-9_-]{0,39}$/.test(k) ? k : sha256Hex(k)) + '@' + USERNAME_EMAIL_DOMAIN;
}
function isSynthEmail(e) { return typeof e === 'string' && e.toLowerCase().slice(-(USERNAME_EMAIL_DOMAIN.length + 1)) === '@' + USERNAME_EMAIL_DOMAIN; }
// Firebase needs 6+ characters; the site enforces 6+ for new accounts, shorter input is padded only as a safety net.
function fbPassword(pw) { pw = String(pw || ''); return pw.length >= 6 ? pw : pw + '~chemology'; }
// Returns a fresh ID token for signed-in Firebase users (used to write to Firestore as that user), else null.
async function getGoogleIdToken(userKey, force) {
    if (!force && !isFirebaseKey(userKey)) return null;       // force: use the signed-in user's token even for an old document key
    try {
        const auth = await getFirebaseAuth();
        const user = await new Promise(resolve => {
            const t = setTimeout(() => resolve(auth.currentUser), 4000);
            const off = auth.onAuthStateChanged(u => { clearTimeout(t); off(); resolve(u); });
        });
        return user ? await user.getIdToken() : null;
    } catch (e) { return null; }
}

// ---- Cloud sync (Firestore REST). Google users send their ID token; username users send nothing extra. ----
function firestoreDocUrl(userKey) {
    return 'https://firestore.googleapis.com/v1/projects/' + FIREBASE_CONFIG.projectId + '/databases/(default)/documents/' + FIRESTORE_COLLECTION + '/' + encodeURIComponent(userKey) + '?key=' + FIREBASE_CONFIG.apiKey;
}
// Returns true (saved), 'exists' (createOnly and the document is already taken) or false (network / permission problem).
// Last cloud problem as text (e.g. "403 PERMISSION_DENIED" or "network") so a failed save can say WHY
let lastCloudError = '';
function cloudHint() {
    if (!lastCloudError) return '';
    // 403 = the Firestore security rules refused the request (owner: publish the rules from README section 2)
    return ' [' + lastCloudError + (/^403/.test(lastCloudError) ? ' — Firestore rules' : '') + ']';
}
const SYNC_WARN_TEXT = {
    ar: 'تعذّر حفظ تقدمك على السحابة، لكنه محفوظ على هذا الجهاز. سنحاول مرة أخرى تلقائياً.',
    en: 'Your progress could not be saved to the cloud, but it is saved on this device. We will try again automatically.'
};
let _syncWarned = false;
function showSyncWarning() {
    if (_syncWarned || !document.body) return;
    _syncWarned = true;
    const d = document.createElement('div');
    d.id = 'sync-warning'; d.className = 'sync-warning'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite');
    d.textContent = SYNC_WARN_TEXT[PAGE_LANG] + cloudHint();
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'sync-warning-close'; x.textContent = '✕';
    x.setAttribute('aria-label', PAGE_LANG === 'ar' ? 'إغلاق' : 'Dismiss');
    x.addEventListener('click', () => { d.remove(); });
    d.appendChild(x);
    document.body.appendChild(d);
    setTimeout(() => { if (d.parentNode) d.remove(); }, 12000);
    setTimeout(() => { _syncWarned = false; }, 120000);   // may warn again after 2 minutes if it keeps failing
}
async function syncAccountToCloud(userKey, userData, opts) {
    opts = opts || {};
    if (!FIREBASE_CONFIG.enabled || !FIREBASE_CONFIG.projectId) return true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    try {
        const headers = { 'Content-Type': 'application/json' };
        const token = await getGoogleIdToken(userKey);
        if (token) headers['Authorization'] = 'Bearer ' + token;
        const payload = {
            fields: {
                displayName: { stringValue: String(userData.displayName || userKey) },
                provider: { stringValue: String(userData.provider || "password") },
                email: { stringValue: String(userData.email || "") },
                highestStreak: { integerValue: Number(userData.highestStreak || 0) },
                totalAnswers: { integerValue: Number(userData.totalAnswers || 0) },
                totalCorrect: { integerValue: Number(userData.totalCorrect || 0) },
                examsCompleted: { integerValue: Number(userData.examsCompleted || 0) },
                reactorHighScore: { integerValue: Number(userData.reactorHighScore || 0) },
                weakNamesJson: { stringValue: JSON.stringify(userData.weakNames || []) },
                hasSeenTutorial: { booleanValue: Boolean(userData.hasSeenTutorial) },
                loginName: { stringValue: String(userData.loginName || "") }
            }
        };
        const url = firestoreDocUrl(userKey) + (opts.createOnly ? '&currentDocument.exists=false' : '');
        const res = await fetch(url, { method: 'PATCH', headers: headers, body: JSON.stringify(payload), signal: controller.signal, keepalive: !opts.createOnly });
        if (res.ok) { lastCloudError = ''; return true; }
        if (opts.createOnly && (res.status === 409 || res.status === 400 || res.status === 412)) return 'exists';
        let st = ''; try { const j = await res.json(); st = (j.error && j.error.status) || ''; } catch (e) {}
        lastCloudError = res.status + (st ? ' ' + st : '');
        console.warn('Cloud sync failed:', lastCloudError);
        if (!opts.createOnly) showSyncWarning();
        return false;
    } catch (err) {
        console.warn("Cloud sync fallback to LocalStorage:", err);
        lastCloudError = 'network';
        if (!opts.createOnly) showSyncWarning();
        return false;
    } finally {
        clearTimeout(timeoutId);
    }
}
// Reads a user's saved profile from Firestore.
// Returns the profile, or null ONLY when the cloud really has no document for this user (HTTP 404 / no fields).
// Any other failure (offline, timeout, 429, 5xx, 401/403, bad JSON) THROWS an error with code 'auth/network-request-failed'.
// Why: finishFirebaseLogin() treats null as "brand-new user" and writes a zeroed profile to the cloud, so returning
// null on a network failure let a login on a new device overwrite the student's saved progress with zeros.
function cloudReadError(detail) {
    const e = new Error('Could not read the saved profile from the cloud (' + detail + ')');
    e.code = 'auth/network-request-failed';
    return e;
}
async function fetchAccountFromCloud(userKey) {
    if (!FIREBASE_CONFIG.enabled || !FIREBASE_CONFIG.projectId) return null;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    let doc;
    try {
        const headers = {};
        const token = await getGoogleIdToken(userKey);
        if (token) headers['Authorization'] = 'Bearer ' + token;
        const res = await fetch(firestoreDocUrl(userKey), { headers: headers, signal: controller.signal });
        if (res.status === 404) return null;                       // the only case that means "no saved progress"
        if (!res.ok) throw cloudReadError('HTTP ' + res.status);
        doc = await res.json();
    } catch (err) {
        if (err && err.code === 'auth/network-request-failed') throw err;
        throw cloudReadError(err && err.name === 'AbortError' ? 'timeout' : ((err && err.message) || 'network'));
    } finally {
        clearTimeout(timeoutId);
    }
    if (!doc || !doc.fields) return null;
    const f = doc.fields;
    return {
            displayName: f.displayName ? f.displayName.stringValue : userKey,
            provider: f.provider ? f.provider.stringValue : "password",
            email: f.email ? f.email.stringValue : "",
            highestStreak: f.highestStreak ? parseInt(f.highestStreak.integerValue) : 0,
            totalAnswers: f.totalAnswers ? parseInt(f.totalAnswers.integerValue) : 0,
            totalCorrect: f.totalCorrect ? parseInt(f.totalCorrect.integerValue) : 0,
            examsCompleted: f.examsCompleted ? parseInt(f.examsCompleted.integerValue) : 0,
            reactorHighScore: f.reactorHighScore ? parseInt(f.reactorHighScore.integerValue) : 0,
            weakNames: f.weakNamesJson ? safeParseJSON(f.weakNamesJson.stringValue, []) : [],
            hasSeenTutorial: f.hasSeenTutorial ? Boolean(f.hasSeenTutorial.booleanValue) : false,
            loginName: f.loginName ? f.loginName.stringValue : ''
    };
}

// Removes the cloud document (used when a username changes or an account is deleted). Returns true on success.
async function deleteAccountFromCloud(userKey, force) {
    if (!FIREBASE_CONFIG.enabled || !FIREBASE_CONFIG.projectId) return true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    try {
        const headers = {};
        const token = await getGoogleIdToken(userKey, force);
        if (token) headers['Authorization'] = 'Bearer ' + token;
        const res = await fetch(firestoreDocUrl(userKey), { method: 'DELETE', headers: headers, signal: controller.signal });
        if (res.ok || res.status === 404) return true;
        let st = ''; try { const j = await res.json(); st = (j.error && j.error.status) || ''; } catch (e) {}
        lastCloudError = res.status + (st ? ' ' + st : '');
        return false;
    } catch (err) { lastCloudError = 'network'; return false; }
    finally { clearTimeout(timeoutId); }
}

// ---- Friendly messages for Firebase Authentication errors (email / password flows) ----
const FB_ERR = {
    ar: {
        'auth/invalid-email': '⚠️ صيغة البريد الإلكتروني غير صحيحة.',
        'auth/email-already-in-use': '❌ هذا البريد مسجّل بالفعل. سجّل دخولك به بدلاً من إنشاء حساب جديد.',
        'auth/weak-password': '⚠️ كلمة المرور ضعيفة. استخدم 6 أحرف أو أرقام على الأقل.',
        'auth/wrong-password': '❌ كلمة المرور غير صحيحة! حاول مرة أخرى.',
        'auth/invalid-credential': '❌ البريد أو كلمة المرور غير صحيحة.',
        'auth/invalid-login-credentials': '❌ البريد أو كلمة المرور غير صحيحة.',
        'auth/user-not-found': '❌ لا يوجد حساب بهذا البريد.',
        'auth/user-disabled': '⚠️ تم إيقاف هذا الحساب.',
        'auth/too-many-requests': '⚠️ محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.',
        'auth/network-request-failed': '⚠️ تعذّر الاتصال بالخادم. تحقق من الإنترنت وحاول مرة أخرى.',
        'auth/operation-not-allowed': '⚠️ تسجيل الدخول بالبريد وكلمة المرور غير مفعّل بعد. (على صاحب الموقع تفعيل Email/Password في Firebase ← Authentication ← Sign-in method.)',
        'auth/configuration-not-found': '⚠️ خدمة Authentication غير مُجهّزة بعد في المشروع. (Firebase ← Authentication ← Get started.)',
        'auth/unauthorized-domain': '⚠️ هذا العنوان غير مُصرّح به في Firebase ← Authentication ← Settings ← Authorized domains.',
        'auth/expired-action-code': '⚠️ انتهت صلاحية الرمز. اطلب رسالة جديدة.',
        'auth/invalid-action-code': '⚠️ الرمز غير صحيح أو تم استخدامه من قبل. اطلب رسالة جديدة.',
        'auth/requires-recent-login': '⚠️ لأسباب أمنية، سجّل الدخول من جديد ثم أعد المحاولة.',
        'auth/popup-closed-by-user': '⚠️ تم إغلاق نافذة التأكيد قبل إكمالها.',
        'auth/popup-blocked': '⚠️ تم حظر النافذة المنبثقة. اسمح بالنوافذ المنبثقة لهذا الموقع ثم أعد المحاولة.',
        'auth/missing-email': '⚠️ اكتب البريد الإلكتروني أولاً.',
        'auth/user-mismatch': '⚠️ هذا ليس نفس الحساب المسجَّل به حالياً.',
        'chem/wrong-account': '⚠️ هذا ليس نفس الحساب المسجَّل به حالياً.',
        fallback: '⚠️ حدث خطأ غير متوقع. حاول مرة أخرى.'
    },
    en: {
        'auth/invalid-email': '⚠️ That email address doesn’t look right.',
        'auth/email-already-in-use': '❌ This email is already registered. Log in with it instead of creating a new account.',
        'auth/weak-password': '⚠️ Password is too weak. Use at least 6 characters.',
        'auth/wrong-password': '❌ Incorrect password! Please try again.',
        'auth/invalid-credential': '❌ Incorrect email or password.',
        'auth/invalid-login-credentials': '❌ Incorrect email or password.',
        'auth/user-not-found': '❌ No account uses this email.',
        'auth/user-disabled': '⚠️ This account has been disabled.',
        'auth/too-many-requests': '⚠️ Too many attempts. Please wait a moment and try again.',
        'auth/network-request-failed': '⚠️ Could not reach the server. Check your connection and try again.',
        'auth/operation-not-allowed': '⚠️ Email/password sign-in is not enabled yet. (Site owner: enable Email/Password in Firebase → Authentication → Sign-in method.)',
        'auth/configuration-not-found': '⚠️ Authentication is not set up in the project yet. (Firebase → Authentication → Get started.)',
        'auth/unauthorized-domain': '⚠️ This web address is not authorized. (Firebase → Authentication → Settings → Authorized domains.)',
        'auth/expired-action-code': '⚠️ This code has expired. Request a new email.',
        'auth/invalid-action-code': '⚠️ This code is invalid or was already used. Request a new email.',
        'auth/requires-recent-login': '⚠️ For security, please log in again and retry.',
        'auth/popup-closed-by-user': '⚠️ The confirmation window was closed before finishing.',
        'auth/popup-blocked': '⚠️ The pop-up was blocked. Allow pop-ups for this site and try again.',
        'auth/missing-email': '⚠️ Enter your email address first.',
        'auth/user-mismatch': '⚠️ That is not the account you are currently signed in with.',
        'chem/wrong-account': '⚠️ That is not the account you are currently signed in with.',
        fallback: '⚠️ Something went wrong. Please try again.'
    }
}[PAGE_LANG];
function fbErrorMessage(err) {
    const c = (err && err.code) || '';
    if (FB_ERR[c]) return FB_ERR[c];
    if (err && /Failed to load/.test(err.message || '')) return FB_ERR['auth/network-request-failed'];
    return FB_ERR.fallback + (c ? ' [' + c + ']' : '');
}
// Sends Firebase's password-reset / verification e-mails. The link comes back to our login page when Firebase allows it.
async function sendResetEmail(auth, email) {
    auth.languageCode = PAGE_LANG;
    try { await auth.sendPasswordResetEmail(email, { url: SITE_BASE + PAGE_LANG + '/login/' }); }
    catch (e) { if (e && /continue-uri/.test(e.code || '')) await auth.sendPasswordResetEmail(email); else throw e; }
}
async function sendVerificationEmail(user) {
    try { firebase.auth().languageCode = PAGE_LANG; } catch (e) {}
    try { await user.sendEmailVerification({ url: SITE_BASE + PAGE_LANG + '/login/' }); }
    catch (e) { if (e && /continue-uri/.test(e.code || '')) await user.sendEmailVerification(); else throw e; }
}
// Recovery e-mail: Firebase mails a link to the NEW address; the account's e-mail only changes after that link is opened.
async function sendVerifyBeforeUpdate(user, newEmail) {
    try { firebase.auth().languageCode = PAGE_LANG; } catch (e) {}
    try { await user.verifyBeforeUpdateEmail(newEmail, { url: SITE_BASE + PAGE_LANG + '/login/' }); }
    catch (e) { if (e && /continue-uri/.test(e.code || '')) await user.verifyBeforeUpdateEmail(newEmail); else throw e; }
}
function validRecoveryEmail(v) { return looksLikeEmail(v) && !isSynthEmail(v); }
// Email validation good enough for a form (Firebase does the real check)
function looksLikeEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v || ''); }

// ---- Show / hide password buttons (.pw-toggle next to an <input>) ----
const PW_EYE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const PW_EYE_OFF = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M17.94 17.94A10.9 10.9 0 0 1 12 19C5.6 19 2 12 2 12a18.7 18.7 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.4 10.4 0 0 1 12 4c6.4 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12A3 3 0 1 1 9.88 9.88"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';
function bindPwToggles(root) {
    (root || document).querySelectorAll('.pw-toggle').forEach(btn => {
        if (btn.dataset.bound) return; btn.dataset.bound = '1';
        const showLbl = btn.getAttribute('aria-label') || '';
        const hideLbl = PAGE_LANG === 'ar' ? 'إخفاء كلمة المرور' : 'Hide password';
        btn.addEventListener('click', () => {
            const inp = btn.parentElement.querySelector('input'); if (!inp) return;
            const show = inp.type === 'password';
            inp.type = show ? 'text' : 'password';
            btn.innerHTML = show ? PW_EYE_OFF : PW_EYE;
            btn.setAttribute('aria-label', show ? hideLbl : showLbl);
        });
    });
}

// --- FLOATING LAB BACKGROUND ---
const labSymbols = ["🧪", "🔬", "🧬", "⚗️", "H₂O", "SO₄²⁻", "Na⁺", "Cl⁻", "CO₃²⁻", "Fe³⁺", "PO₄³⁻", "OH⁻", "NH₄⁺", "Mg²⁺", "Al³⁺", "Ca²⁺"];
const labBg = document.getElementById('lab-bg');
// The landing page draws its own ionic lattice, so it skips the floating symbols.
const IS_LANDING = typeof document !== 'undefined' && !!document.body && document.body.dataset.page === 'landing';
if (labBg && !IS_LANDING) {
    const bgCount = window.matchMedia('(max-width: 768px)').matches ? 8 : 18;
    for (let i = 0; i < bgCount; i++) {
        const el = document.createElement('div');
        el.className = 'floating-chem';
        el.innerText = labSymbols[i % labSymbols.length];
        el.style.left = `${Math.random() * 96}%`;
        el.style.fontSize = `${Math.floor(Math.random() * 22) + 20}px`;
        el.style.animationDuration = `${Math.floor(Math.random() * 14) + 12}s`;
        el.style.animationDelay = `-${Math.floor(Math.random() * 20)}s`;
        labBg.appendChild(el);
    }
}

// ---- Shared state ----
let currentTheme = safeGetStorage('chem_theme', 'dark');
let currentLang = PAGE_LANG;                      // fixed per page
safeSetStorage('chem_lang', PAGE_LANG);           // remembered so the root page can redirect returning visitors
let soundEnabled = safeGetStorage('chem_sound', 'on') !== 'off';
let accounts = safeParseJSON(safeGetStorage('chem_accounts'), {});
let currentUser = safeGetStorage('chem_currentUser', null);

// Only Firebase accounts count: an old username-only session must log in once more, which moves it to Firebase Authentication.
function hasValidSession() { return !!(currentUser && isFirebaseKey(currentUser) && accounts[currentUser]); }

// Menu rows are <span icon><span label>; JS rewrites them through this helper so they stay aligned
function setDrawerItem(el, ico, label) { if (el) el.innerHTML = '<span class="drawer-ico">' + ico + '</span><span class="drawer-txt">' + label + '</span>'; }

// Landing top-bar buttons keep the label in its own span so phones can show the icon alone (label stays for screen readers).
function setTopBtn(el, ico, label) {
    if (!el) return;
    if (IS_LANDING) {
        const spans = el.querySelectorAll(':scope > span:not(.lp-bondfx)');
        if (spans.length === 2) { spans[0].textContent = ico; spans[1].textContent = label; }   // keeps the click ripple alive
        else el.innerHTML = '<span aria-hidden="true">' + ico + '</span><span class="lp-lbl">' + label + '</span>';
    }
    else el.innerText = ico + ' ' + label;
}

function applyTheme() {
    const isLight = (currentTheme === 'light');
    document.documentElement.classList.toggle('light-theme', isLight);
    document.body.classList.toggle('light-theme', isLight);
    document.documentElement.style.colorScheme = isLight ? 'only light' : 'dark';
    let tc = document.querySelector('meta[name="theme-color"]');
    if (!tc) { tc = document.createElement('meta'); tc.name = 'theme-color'; document.head.appendChild(tc); }
    tc.content = isLight ? '#ffffff' : '#0f172a';
    document.body.style.colorScheme = isLight ? 'only light' : 'dark';

    const obBtn = document.getElementById('onboarding-theme-btn');
    const wsBtn = document.getElementById('workspace-theme-btn');
    if (isLight) {
        setTopBtn(obBtn, '🌙', currentLang === 'ar' ? 'الوضع الداكن' : 'Dark Mode');
        setDrawerItem(wsBtn, '🌙', currentLang === 'ar' ? 'داكن' : 'Dark');
    } else {
        setTopBtn(obBtn, '☀️', currentLang === 'ar' ? 'الوضع الفاتح' : 'Light Mode');
        setDrawerItem(wsBtn, '☀️', currentLang === 'ar' ? 'فاتح' : 'Light');
    }
}

function toggleTheme() {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    safeSetStorage('chem_theme', currentTheme);
    applyTheme();
}

function flagInputError(inputEl, cardSelector) {
    playSFX('wrong');
    if (inputEl) {
        inputEl.classList.add('input-error');
        inputEl.addEventListener('input', () => inputEl.classList.remove('input-error'), { once: true });
        inputEl.focus();
    }
    const card = document.querySelector(cardSelector);
    if (card) {
        card.classList.remove('shake');
        void card.offsetWidth;
        card.classList.add('shake');
        setTimeout(() => card.classList.remove('shake'), 320);
    }
}

// --- 2. PASS FANFARE (synth) — the ONLY synthesized sound left.
// Plays when the student scores 70% or more on an exam. All other sounds are your mp3 files below.
let audioCtx = null;
function playPassFanfare() {
    if (!soundEnabled) return;
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        const fanfareNotes = [
            { freq: 523.25, delay: 0.00, dur: 0.14, type: 'triangle', vol: 0.16 },
            { freq: 659.25, delay: 0.11, dur: 0.14, type: 'triangle', vol: 0.16 },
            { freq: 783.99, delay: 0.22, dur: 0.14, type: 'triangle', vol: 0.17 },
            { freq: 1046.50, delay: 0.34, dur: 0.16, type: 'triangle', vol: 0.18 },
            { freq: 783.99, delay: 0.48, dur: 0.12, type: 'triangle', vol: 0.15 },
            { freq: 1046.50, delay: 0.60, dur: 0.75, type: 'triangle', vol: 0.18 },
            { freq: 1318.51, delay: 0.60, dur: 0.75, type: 'sine', vol: 0.14 },
            { freq: 783.99, delay: 0.60, dur: 0.75, type: 'sine', vol: 0.14 },
            { freq: 523.25, delay: 0.60, dur: 0.75, type: 'triangle', vol: 0.12 }
        ];
        fanfareNotes.forEach(n => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = n.type;
            osc.frequency.setValueAtTime(n.freq, now + n.delay);
            gain.gain.setValueAtTime(0.001, now + n.delay);
            gain.gain.linearRampToValueAtTime(n.vol, now + n.delay + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0008, now + n.delay + n.dur);
            osc.connect(gain); gain.connect(audioCtx.destination);
            osc.start(now + n.delay);
            osc.stop(now + n.delay + n.dur + 0.02);
        });
    } catch (e) {}
}

// Your mp3 files (beep, correct, flip, wrong), embedded in this file so no extra files are needed.
const USE_MP3_SFX = true;
const SFX_VOLUME = 0.8;
const SFX_FILES = {
    beep: ASSETS + '/sounds/beep.mp3',
    correct: ASSETS + '/sounds/correct.mp3',
    flip: ASSETS + '/sounds/flip.mp3',
    wrong: ASSETS + '/sounds/wrong.mp3'
};
const sfxBank = {};
// Web Audio engine: decodes the embedded mp3s once, then plays them instantly.
// The audio context is unlocked on the first tap/click/key (required by browsers, especially iOS/Safari).
const sfxBuffers = {};
function getAudioCtx() {
    if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
    }
    return audioCtx;
}
function decodeSFX() {
    const ctx = getAudioCtx();
    if (!ctx || typeof fetch !== 'function') return;
    Object.keys(SFX_FILES).forEach(k => {
        if (sfxBuffers[k]) return;
        fetch(SFX_FILES[k])
            .then(r => { if (!r.ok) throw new Error('sfx ' + r.status); return r.arrayBuffer(); })
            .then(ab => new Promise((res, rej) => { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); }))
            .then(buf => { sfxBuffers[k] = buf; })
            .catch(() => { /* e.g. file:// — the HTMLAudio fallback below still plays the sound */ });
    });
}
function unlockAudio() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const go = () => { decodeSFX(); };
    if (ctx.state === 'suspended') { ctx.resume().then(go).catch(go); } else { go(); }
}
function preloadSFX() {
    if (!USE_MP3_SFX) return;
    // HTMLAudio fallback (used only if Web Audio is unavailable or not ready yet)
    if (typeof Audio !== 'undefined') {
        Object.keys(SFX_FILES).forEach(k => {
            try {
                const a = new Audio();
                a.preload = 'auto';
                const entry = { audio: a, ok: false, failed: false };
                a.addEventListener('canplay', () => { entry.ok = true; }, { once: true });
                a.addEventListener('error', () => { entry.failed = true; });
                a.src = SFX_FILES[k];
                sfxBank[k] = entry;
            } catch (e) {}
        });
    }
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(ev =>
        document.addEventListener(ev, unlockAudio, { passive: true })
    );
}

function playSFX(type) {
    if (!soundEnabled) return;
    if (type === 'congrats') {
        playPassFanfare();
    } else {
        let played = false;
        const ctx = getAudioCtx();
        const buf = sfxBuffers[type];
        if (ctx && buf) {
            try {
                if (ctx.state === 'suspended') ctx.resume();
                const src = ctx.createBufferSource();
                const gain = ctx.createGain();
                gain.gain.value = SFX_VOLUME;
                src.buffer = buf;
                src.connect(gain); gain.connect(ctx.destination);
                src.start(0);
                played = true;
            } catch (e) {}
        }
        if (!played) {
            const en = sfxBank[type];
            if (en && !en.failed) {
                try {
                    const node = en.audio.cloneNode();
                    node.volume = SFX_VOLUME;
                    const p = node.play();
                    if (p && p.catch) p.catch(() => {});
                } catch (e) {}
            }
        }
    }
    if (navigator.vibrate) {
        if (type === 'wrong') navigator.vibrate(70);
        else if (type === 'correct') navigator.vibrate(25);
    }
}

function updateSoundButtons() {
    const onTxt = currentLang === 'ar' ? '🔊 الصوت' : '🔊 Sound';
    const offTxt = currentLang === 'ar' ? '🔇 صامت' : '🔇 Muted';
    const ob = document.getElementById('onboarding-sound-btn');
    if (ob) { const txt = soundEnabled ? onTxt : offTxt; setTopBtn(ob, txt.split(' ')[0], txt.slice(txt.indexOf(' ') + 1)); }
    const sfxLbl = soundEnabled ? (currentLang === 'ar' ? 'الصوت' : 'Sound') : (currentLang === 'ar' ? 'صامت' : 'Muted');
    setDrawerItem(document.getElementById('workspace-sound-btn'), soundEnabled ? '🔊' : '🔇', sfxLbl);
}

function toggleSound() {
    soundEnabled = !soundEnabled;
    safeSetStorage('chem_sound', soundEnabled ? 'on' : 'off');
    updateSoundButtons();
}


// ---- Slide-out menu (hamburger). Used by the app page and the settings page. ----
let _drawerReturnFocus = null;
function toggleNavMenu(force) {
    const drawer = document.getElementById('nav-drawer');
    const bd = document.getElementById('nav-backdrop');
    const btn = document.getElementById('nav-menu-btn');
    if (!drawer || !bd || !btn) return;
    const open = (typeof force === 'boolean') ? force : !drawer.classList.contains('open');
    if (open === drawer.classList.contains('open')) return;
    drawer.classList.toggle('open', open);
    bd.classList.toggle('open', open);
    btn.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('drawer-open', open);
    if (open) {
        _drawerReturnFocus = document.activeElement;
        const first = drawer.querySelector('.drawer-item, .drawer-close');
        if (first) setTimeout(() => first.focus({ preventScroll: true }), 60);
    } else if (_drawerReturnFocus && _drawerReturnFocus.focus) {
        try { _drawerReturnFocus.focus({ preventScroll: true }); } catch (e) {}
        _drawerReturnFocus = null;
    }
}
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') toggleNavMenu(false);
    if (e.key === 'Tab') {   // keep keyboard focus inside the open drawer
        const d = document.getElementById('nav-drawer');
        if (!d || !d.classList.contains('open')) return;
        const f = d.querySelectorAll('a[href], button:not([disabled])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
});

// Fills the name / e-mail / avatar block at the top of the drawer
function fillDrawerUser() {
    const acc = currentUser && accounts[currentUser];
    const nm = document.getElementById('drawer-user-name'), em = document.getElementById('drawer-user-sub'), av = document.getElementById('drawer-avatar');
    if (!acc || !nm) return;
    const name = acc.displayName || currentUser;
    nm.innerText = name;
    if (em) em.innerText = acc.email || (acc.provider === 'google' ? 'Google' : '');
    if (av) av.innerText = (name.trim().charAt(0) || '?').toUpperCase();
}

// Boot for every page
applyTheme();
updateSoundButtons();
preloadSFX();

/* Reimagined theme: ambient pointer light + spotlight inside cards (skipped on touch / reduced motion). */
(function () {
    if (typeof document === 'undefined' || !document.body || !window.matchMedia) return;
    if (IS_LANDING) return;   // the landing page has no pointer light
    const glow = document.createElement('div');
    glow.className = 'ambient-light'; glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const SEL = '.hero-stage,.goal-card,.feature-mini-card,.step-card,.faq-list details';
    let raf = 0, x = 0, y = 0, tgt = null, card = null;
    window.addEventListener('pointermove', e => {
        x = e.clientX; y = e.clientY; tgt = e.target;
        if (raf) return;
        raf = requestAnimationFrame(() => {
            raf = 0;
            const st = document.documentElement.style;
            st.setProperty('--mx', x + 'px'); st.setProperty('--my', y + 'px');
            const c = tgt && tgt.closest ? tgt.closest(SEL) : null;
            if (card && card !== c) { card.style.removeProperty('--px'); card.style.removeProperty('--py'); }
            card = c;
            if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--px', (x - r.left) + 'px'); c.style.setProperty('--py', (y - r.top) + 'px'); }
        });
    }, { passive: true });
})();
