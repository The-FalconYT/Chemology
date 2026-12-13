// Core logic tests — run with:  node tests/core.test.js     (no dependencies; Node 18+)
// They load the real browser scripts inside a sandbox with a fake DOM, so a refactor that breaks core logic is caught.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const ROOT = path.join(__dirname, '..');
let passed = 0, failed = 0;
function test(name, fn) { try { fn(); passed++; console.log('  ok  ' + name); } catch (e) { failed++; console.log('FAIL  ' + name + '\n      ' + e.message); } }

// ---- fake browser environment -------------------------------------------------------------
function fakeEl() {
    const el = new Proxy(function () {}, {
        get: (t, k) => {
            if (k === Symbol.toPrimitive) return () => '';
            if (k === 'classList') return { add() {}, remove() {}, toggle() {}, contains: () => false };
            if (k === 'style' || k === 'dataset') return {};
            if (k === 'children' || k === 'childNodes') return [];
            if (['value', 'innerText', 'innerHTML', 'textContent', 'id', 'className'].includes(k)) return '';
            if (k === 'querySelectorAll') return () => [];
            if (k === 'getAttribute') return () => null;
            return fakeEl();
        },
        set: () => true, apply: () => fakeEl()
    });
    return el;
}
function makeSandbox(lang) {
    const store = {};
    const doc = { documentElement: { lang: lang || 'en', classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, getAttribute: () => null, style: {} }, head: fakeEl(), body: fakeEl(), title: '',
        getElementById: () => fakeEl(), querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => fakeEl(), hidden: false };
    const win = { addEventListener() {}, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }, scrollTo() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
    const ctx = { document: doc, window: win, localStorage: win.localStorage, console, TextEncoder, URLSearchParams, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
        location: { search: '', protocol: 'https:', href: '', replace() {} }, history: { replaceState() {} }, navigator: { userAgent: '' }, AudioContext: undefined, Audio: function () { return fakeEl(); },
        fetch: async () => { throw new Error('no network in tests'); }, AbortController, MutationObserver: function () { return { observe() {} }; }, requestAnimationFrame: () => 0, getComputedStyle: () => ({ display: 'none' }) };
    ctx.self = ctx.globalThis = win; Object.assign(win, ctx);
    return vm.createContext(ctx);
}
function load(ctx, rel) { vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), ctx, { filename: rel }); }
// top-level let/const are not properties of the context, so read them through the context
const get = (ctx, expr) => vm.runInContext(expr, ctx);

console.log('common.js');
const ctx = makeSandbox('en'); load(ctx, 'assets/js/common.js');
test('sha256 matches the official test vector for "abc"', () => assert.strictEqual(get(ctx, 'sha256Hex("abc")'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'));
test('sha256 handles the empty string and Arabic text', () => {
    assert.strictEqual(get(ctx, 'sha256Hex("")'), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    assert.strictEqual(get(ctx, 'sha256Hex("كيمياء")'), crypto().createHash('sha256').update('كيمياء').digest('hex'));
});
function crypto() { return require('crypto'); }
test('escapeHTML neutralises markup and quotes', () => {
    assert.strictEqual(get(ctx, 'escapeHTML(`<img src=x onerror="a()">&\'`)'), '&lt;img src=x onerror=&quot;a()&quot;&gt;&amp;&#39;');
    assert.strictEqual(get(ctx, 'escapeHTML(null)'), '');
});
test('looksLikeEmail accepts real addresses and rejects junk', () => {
    for (const ok of ['a@b.co', 'sara.ali@gmail.com']) assert.strictEqual(get(ctx, `looksLikeEmail(${JSON.stringify(ok)})`), true);
    for (const bad of ['', 'sara', 'a@b', '@x.com', 'a b@c.com']) assert.strictEqual(get(ctx, `looksLikeEmail(${JSON.stringify(bad)})`), false);
});
test('safeParseJSON falls back on bad input instead of throwing', () => { assert.strictEqual(JSON.stringify(get(ctx, 'safeParseJSON("{bad", {x:1})')), '{"x":1}'); });
test('usernames starting with g_ are reserved for Firebase accounts', () => { assert.strictEqual(get(ctx, 'isFirebaseKey("g_abc")'), true); assert.strictEqual(get(ctx, 'isFirebaseKey("sara")'), false); });
test('Firestore document URL encodes the user key', () => assert.ok(get(ctx, 'firestoreDocUrl("a/b")').includes('a%2Fb')));

console.log('app modules');
const modules = fs.readdirSync(path.join(ROOT, 'assets/js/app')).filter(f => f.endsWith('.js')).sort();
const app = makeSandbox('en'); load(app, 'assets/js/common.js');
let bootError = null;
for (const m of modules) { if (m.startsWith('11-boot')) break; try { load(app, 'assets/js/app/' + m); } catch (e) { bootError = m + ': ' + e.message; break; } }
test('all app modules (up to boot) load in order without errors', () => assert.strictEqual(bootError, null));
test('every app module is syntactically valid', () => { for (const m of modules) new vm.Script(fs.readFileSync(path.join(ROOT, 'assets/js/app', m), 'utf8'), { filename: m }); });
const data = bootError ? [] : get(app, 'chemistryData');
const VAL = { Monovalent: 1, Divalent: 2, Trivalent: 3, Tetravalent: 4, Pentavalent: 5, Hexavalent: 6 };
test('curriculum: every item has name, symbol, display symbol and a known valency', () => {
    assert.ok(data.length > 0);
    for (const i of data) { assert.ok(i.name && i.symbol && i.displaySymbol, JSON.stringify(i)); assert.ok(i.valency in VAL, 'bad valency on ' + i.name); }
});
test('curriculum: valNum agrees with the valency label', () => { for (const i of data) if ('valNum' in i) assert.strictEqual(i.valNum, VAL[i.valency], i.name); });
test('curriculum: no duplicate name+symbol pairs', () => { const seen = new Set(); for (const i of data) { const k = i.name + '|' + i.symbol; assert.ok(!seen.has(k), 'duplicate ' + k); seen.add(k); } });
test('curriculum: Arabic names exist for every item', () => { for (const i of data) assert.ok(i.arName && i.arName.length > 0, 'missing arName: ' + i.name); });
// ---- curriculum data vs. the two source PDFs ----------------------------------------------------
const J = (expr) => JSON.parse(get(app, 'JSON.stringify(' + expr + ')'));
const bySym = (pool) => J(pool + '.map(i => i.symbol)');
// the 30 elements of the owner's list (Detailed Review 2026-10-31)
const ALL_ADV_SYMBOLS = ['K','Na','Li','H','Ag','Cl','Br','Ba','Ca','Mg','Zn','Fe','Sn','Pb','Cu','Hg','O','S','Al','Au','Pt','Co','Cd','Po','N','P','Sb','As','C','W'];
const GROUPS_11 = ['OH','NO3','NO2','HCO3','ClO3','CN','NH4','CO3','SO4','SO3','PO4'];
const NORMAL_ELEMENTS = ['K','Na','Li','Ba','Ca','Mg','Al','Zn','Fe','Sn','Pb','H','Cu','Hg','Ag','Cl','Br','O','S'];
const itemExpr = (id) => `chemistryData.find(i => i.id === ${JSON.stringify(id)})`;
const vals = (id, adv) => J(`getItemValencyNames(${itemExpr(id)}, ${adv})`);

test('data: pool sizes (normal core 30 = 19 elements + 11 groups, all-elements 30, 11 extended-only)', () => {
    assert.strictEqual(J('coreCurriculumPool.length'), 30);
    assert.strictEqual(J('coreCurriculumPool.filter(i => i.isEssential).length'), 19);
    assert.strictEqual(J('allElementsPool.length'), 30);
    assert.strictEqual(J("chemistryData.filter(i => i.type === 'Chemical Element').length"), 11);
    assert.strictEqual(J("chemistryData.filter(i => i.type === 'Atomic Group').length"), 11);
});
test('data: the advanced pool covers exactly the 30 elements of the owner list', () => {
    assert.deepStrictEqual([...new Set(bySym('allElementsPool'))].sort(), [...ALL_ADV_SYMBOLS].sort());
});
test('data: the normal pool covers the textbook elements (no Pt, Au, N) and the 11 atomic groups', () => {
    const ess = J('chemistryData.filter(i => i.isEssential).map(i => i.symbol)');
    assert.deepStrictEqual([...new Set(ess)].sort(), [...NORMAL_ELEMENTS].sort());
    assert.deepStrictEqual(J("chemistryData.filter(i => i.type === 'Atomic Group').map(i => i.symbol)"), GROUPS_11);
});
test('data: ids are unique; iron and copper are single rows with variable valency', () => {
    const ids = J('chemistryData.map(i => i.id)'); assert.strictEqual(new Set(ids).size, ids.length);
    const names = J('chemistryData.map(i => i.name)'); assert.strictEqual(new Set(names).size, names.length);
    assert.deepStrictEqual(['Fe','Cu'].map(id => J(itemExpr(id) + '.displaySymbol')), ['Fe²⁺','Cu²⁺']);
    assert.deepStrictEqual(J(`getItemIons(${itemExpr('Fe')}, false)`), ['Fe²⁺','Fe³⁺']);    // iron is variable in the normal tier too
    assert.deepStrictEqual(J(`getItemIons(${itemExpr('Cu')}, false)`), ['Cu²⁺']);           // copper: normal tier = Cu(II) only
    assert.deepStrictEqual(J(`getItemIons(${itemExpr('Cu')}, true)`), ['Cu²⁺','Cu⁺']);
    assert.strictEqual(J("chemistryData.some(i => i.symbol === 'I')"), false);                // iodine removed
});
test('data: valencies match the databases (primary + extra valencies in the advanced context only)', () => {
    const expectPrimary = { K:1, Na:1, Li:1, H:1, Ag:1, Cl:1, Br:1, Ba:2, Ca:2, Mg:2, Zn:2, Fe:2, Sn:2, Pb:2, Cu:2, Hg:2, O:2, S:2, Al:3, N:3, P:3, Sb:3, As:3, Co:2, Cd:2, Pt:2, Po:2, Au:1, C:4, W:6,
        OH:1, NO3:1, NO2:1, HCO3:1, ClO3:1, CN:1, NH4:1, CO3:2, SO4:2, SO3:2, PO4:3 };
    for (const id in expectPrimary) assert.strictEqual(J(itemExpr(id) + '.valNum'), expectPrimary[id], id);
    assert.deepStrictEqual(vals('Pb', false), ['Divalent']);                       // textbook: Pb is divalent
    assert.deepStrictEqual(vals('Pb', true), ['Divalent', 'Tetravalent']);         // advanced DB: 2, 4
    assert.deepStrictEqual(vals('S', true), ['Divalent', 'Tetravalent', 'Hexavalent']);
    assert.deepStrictEqual(vals('N', true), ['Trivalent', 'Pentavalent']);
    assert.deepStrictEqual(vals('Hg', true), ['Divalent', 'Monovalent']);
    assert.deepStrictEqual(vals('Au', true), ['Monovalent', 'Trivalent']);
    assert.deepStrictEqual(vals('Co', true), ['Divalent', 'Trivalent']);
    assert.deepStrictEqual(vals('W', true), ['Hexavalent']);
    assert.deepStrictEqual(vals('Fe', false), ['Divalent', 'Trivalent']);          // iron: 2 or 3 in both tiers
    assert.deepStrictEqual(vals('Cu', false), ['Divalent']);
    assert.deepStrictEqual(vals('Cu', true), ['Divalent', 'Monovalent']);
});
test('data: ion charge size equals the valency (carbon is covalent: no ion)', () => {
    for (const i of data) {
        if (i.covalent) { assert.strictEqual(i.charge, 0, i.name); continue; }
        assert.strictEqual(Math.abs(i.charge), i.valNum, i.name);
        for (const m of (i.moreVals || [])) if (m.charge !== null) assert.strictEqual(Math.abs(m.charge), m.valNum, i.name + ' extra');
    }
    assert.strictEqual(J(itemExpr('C') + '.displaySymbol'), 'C');
});
test('data: display ions show the right sign and superscript', () => {
    assert.strictEqual(J(itemExpr('Cl') + '.displaySymbol'), 'Cl⁻');
    assert.strictEqual(J(itemExpr('O') + '.displaySymbol'), 'O²⁻');
    assert.strictEqual(J(itemExpr('PO4') + '.displaySymbol'), 'PO₄³⁻');
    assert.strictEqual(J(itemExpr('NH4') + '.displaySymbol'), 'NH₄⁺');
    assert.strictEqual(J(itemExpr('W') + '.displaySymbol'), 'W⁶⁺');
    assert.deepStrictEqual(J(`getItemIons(${itemExpr('Pb')}, true)`), ['Pb²⁺', 'Pb⁴⁺']);
    assert.deepStrictEqual(J(`getItemIons(${itemExpr('As')}, true)`), ['As³⁻', 'As³⁺']);
    assert.deepStrictEqual(J(`getItemIons(${itemExpr('Pb')}, false)`), ['Pb²⁺']);
});
test('answers: symbols are accepted with any charge notation, but a wrong charge number is rejected', () => {
    const ok = (id, a) => get(app, `symbolAnswerMatches(${JSON.stringify(a)}, ${itemExpr(id)})`);
    for (const a of ['Fe', 'fe', 'Fe2+', 'Fe+2', 'Fe²⁺', 'Fe 2+', 'Fe3+', 'Fe³⁺']) assert.strictEqual(ok('Fe', a), true, a);
    assert.strictEqual(ok('Fe', 'Fe4+'), false); assert.strictEqual(ok('Cu', 'Cu1+'), false);   // wrong charge number is rejected (Cu+ only in the advanced exam)
    for (const a of ['SO4', 'SO₄', 'SO₄²⁻', 'SO42-', 'so4 2-']) assert.strictEqual(ok('SO4', a), true, a);
    for (const a of ['NH4', 'NH₄⁺', 'NH4+']) assert.strictEqual(ok('NH4', a), true, a);
    assert.strictEqual(ok('Na', 'Na+'), true); assert.strictEqual(ok('Na', 'K'), false); assert.strictEqual(ok('C', 'C'), true);
});
test('answers: names accept trivial names, anion names, Arabic and bracket / space variations', () => {
    const names = (id) => J(`getAcceptedNames(${itemExpr(id)}).map(compactAnswer)`);
    for (const a of ['Iron', 'الحديد', 'Iron(II)', 'iron (ii)', 'Iron II', 'Ferrous', 'Ferric', 'حديد ثنائي', 'حديدوز', 'Iron(2)']) assert.ok(names('Fe').includes(get(app, `compactAnswer(${JSON.stringify(a)})`)), a);
    for (const a of ['Chlorine', 'Chloride', 'كلور', 'كلوريد']) assert.ok(names('Cl').includes(get(app, `compactAnswer(${JSON.stringify(a)})`)), a);
    for (const a of ['Sulfur', 'Sulphur']) assert.ok(names('S').includes(get(app, `compactAnswer(${JSON.stringify(a)})`)), a);
    for (const a of ['Zinc', 'الخارصين', 'الزنك']) assert.ok(names('Zn').includes(get(app, `compactAnswer(${JSON.stringify(a)})`)), a);
    for (const a of ['Copper', 'Copper(II)', 'Cupric', 'نحاسيك', 'النحاس']) assert.ok(names('Cu').includes(get(app, `compactAnswer(${JSON.stringify(a)})`)), a);
    for (const a of ['Magnesium', 'الماغنسيوم', 'المغنسيوم']) assert.ok(names('Mg').includes(get(app, `compactAnswer(${JSON.stringify(a)})`)), a);
});
test('formula lab: iron is split into Fe(II) / Fe(III) choices, copper stays Cu(II)', () => {
    assert.strictEqual(J(`getLabItems().find(i => i.id === 'Fe#3').valNum`), 3);
    assert.strictEqual(J(`getLabItems().filter(i => i.symbol === 'Fe').length`), 2);
    assert.strictEqual(J(`getLabItems().filter(i => i.symbol === 'Cu').length`), 1);
    assert.strictEqual(J(`getLabItems().find(i => i.id === 'Fe#3').displaySymbol`), 'Fe³⁺');
});
test('translations: Arabic and English UI dictionaries have the same keys', () => {
    const t = get(app, 'uiTranslations'); const ar = Object.keys(t.ar).sort(), en = Object.keys(t.en).sort();
    assert.deepStrictEqual(ar.filter(k => !en.includes(k)), [], 'in ar but not en'); assert.deepStrictEqual(en.filter(k => !ar.includes(k)), [], 'in en but not ar');
});
test('spelling check is an edit distance: 1 typo = 1, a different word is far away', () => {
    assert.strictEqual(get(app, 'checkSpellingError("sodium","sodiun")'), 1);
    assert.strictEqual(get(app, 'checkSpellingError("sodium","sodium")'), 0);
    assert.ok(get(app, 'checkSpellingError("sodium","potassium")') > 2);
});
test('spelling normaliser accepts alternative English and Arabic spellings', () => {
    assert.strictEqual(get(app, 'normalizeChemSpelling("Aluminium")'), get(app, 'normalizeChemSpelling("aluminum")'));
    assert.strictEqual(get(app, 'normalizeChemSpelling("ألمنيوم")'), get(app, 'normalizeChemSpelling("الومنيوم")'));
});
test('ion charge stripping keeps the formula and drops the charge', () => assert.strictEqual(get(app, 'stripIonCharges("SO₄²⁻")'), 'SO4'));

console.log('username accounts (Firebase Authentication with synthetic e-mail)');
const nodeCrypto = require('crypto');
test('synthEmail: safe ASCII names are used as-is, other names are SHA-256 hashed (Arabic included)', () => {
    assert.strictEqual(get(ctx, 'synthEmail("Sara_9")'), 'sara_9@users.chemology.app');
    for (const n of ['سارة', 'sara ali', 'a.b', 'x'.repeat(41)])
        assert.strictEqual(get(ctx, 'synthEmail(' + JSON.stringify(n) + ')'), nodeCrypto.createHash('sha256').update(n.toLowerCase(), 'utf8').digest('hex') + '@users.chemology.app');
});
test('synthEmail always passes the e-mail check and is recognised by isSynthEmail', () => {
    for (const n of ['sara', 'سارة', 'a b']) { const e = get(ctx, 'synthEmail(' + JSON.stringify(n) + ')'); assert.strictEqual(get(ctx, 'looksLikeEmail(' + JSON.stringify(e) + ')'), true); assert.strictEqual(get(ctx, 'isSynthEmail(' + JSON.stringify(e) + ')'), true); }
    assert.strictEqual(get(ctx, 'isSynthEmail("sara@gmail.com")'), false);
});
test('fbPassword: 6+ characters unchanged, shorter ones padded to a valid Firebase password', () => {
    assert.strictEqual(get(ctx, 'fbPassword("secret1")'), 'secret1');
    for (const p of ['1', 'abc', 'abcde']) assert.ok(get(ctx, 'fbPassword(' + JSON.stringify(p) + ')').length >= 6);
});
test('recovery e-mail must be a real address, never the synthetic domain', () => {
    assert.strictEqual(get(ctx, 'validRecoveryEmail("sara@gmail.com")'), true);
    for (const bad of ['', 'sara', 'sara@users.chemology.app', 'SARA@Users.Chemology.App']) assert.strictEqual(get(ctx, 'validRecoveryEmail(' + JSON.stringify(bad) + ')'), false);
});
test('profile sync/fetch carry the login name', () => {
    assert.ok(/loginName/.test(fs.readFileSync(path.join(ROOT, 'assets/js/common.js'), 'utf8').split('async function syncAccountToCloud')[1].split('async function lookupAccountInCloud')[0]));
});
test('old username sessions are no longer valid', () => {
    const c = makeSandbox('en'); load(c, 'assets/js/common.js');
    vm.runInContext('accounts = {sara:{displayName:"Sara"}, g_u1:{displayName:"U"}}; currentUser = "sara";', c);
    assert.strictEqual(get(c, 'hasValidSession()'), false);
    vm.runInContext('currentUser = "g_u1";', c);
    assert.strictEqual(get(c, 'hasValidSession()'), true);
});

console.log('username login flow (fake Firebase)');
function authSandbox() {
    const c = makeSandbox('en'); load(c, 'assets/js/common.js');
    try { load(c, 'assets/js/auth.js'); } catch (e) { return { err: e }; }
    return { c };
}
const AS = authSandbox();
test('auth.js loads in the sandbox', () => { if (AS.err) throw AS.err; });
async function flow(setup, user, pw) {
    const c = AS.c;
    vm.runInContext(setup + `
      var _log = { created: [], deleted: [], synced: {}, delDocs: [], err: '', started: null, userDeleted: false };
      var _users = _users || {};
      getFirebaseAuth = async () => ({
        signInWithEmailAndPassword: async (em, p) => { const u = _users[em]; if (!u) { const e = new Error('x'); e.code = 'auth/invalid-credential'; throw e; } if (u.pw !== p) { const e = new Error('x'); e.code = 'auth/invalid-credential'; throw e; } return { user: { uid: u.uid, email: em, displayName: u.name || '', updateProfile: async () => {}, delete: async () => {} } }; },
        createUserWithEmailAndPassword: async (em, p) => { if (_users[em]) { const e = new Error('x'); e.code = 'auth/email-already-in-use'; throw e; } _users[em] = { uid: 'U' + (_log.created.length + 1), pw: p }; _log.created.push(em); return { user: { uid: _users[em].uid, email: em, displayName: '', updateProfile: async () => {}, delete: async () => { _log.userDeleted = true; delete _users[em]; } } }; }
      });
      fetchAccountFromCloud = async k => (typeof _cloudLegacy !== 'undefined' && _cloudLegacy[k]) || null;
      syncAccountToCloud = async (k, d) => { if (typeof _syncFail !== 'undefined' && _syncFail) return false; _log.synced[k] = d; return true; };
      deleteAccountFromCloud = async k => { _log.delDocs.push(k); return true; };
      startSession = k => { _log.started = k; };
      setAuthError = m => { _log.err = m; };
    `, c);
    await vm.runInContext(`loginWithUsername(${JSON.stringify(user)}, ${JSON.stringify(user.toLowerCase())}, ${JSON.stringify(pw)}, document.createElement('i'), document.createElement('i'))`, c);
    return JSON.parse(vm.runInContext('JSON.stringify(_log)', c));
}
(async () => {
    if (AS.err) return;
    let r = await flow('accounts = {}; _users = {"sara@users.chemology.app":{uid:"A1",pw:"secret123"}}; _syncFail = false;', 'Sara', 'secret123');
    test('existing Firebase username account logs in and gets its login name stored', () => { assert.deepStrictEqual(r.created, []); assert.strictEqual(r.synced.g_A1.loginName, 'Sara'); assert.ok(!('password' in r.synced.g_A1)); });
    r = await flow('accounts = {}; _users = {"sara@users.chemology.app":{uid:"A1",pw:"secret123"}}; _syncFail = false;', 'Sara', 'wrongpass');
    test('wrong password: refused, nothing created', () => { assert.deepStrictEqual(r.created, []); assert.strictEqual(r.started, null); assert.ok(r.err); });
    r = await flow('accounts = {}; _users = {}; _syncFail = false;', 'nobody', 'secret1');
    test('unknown username: refused, nothing created', () => { assert.deepStrictEqual(r.created, []); assert.strictEqual(r.started, null); assert.ok(r.err); });
    r = await flow('accounts = {sara:{displayName:"Sara",provider:"password"}}; _users = {}; _syncFail = false;', 'sara', 'abc123');
    test('old local-only account no longer logs in or creates anything', () => { assert.deepStrictEqual(r.created, []); assert.strictEqual(r.started, null); assert.ok(r.err); });
    console.log('\n' + passed + ' passed, ' + failed + ' failed');
    process.exit(failed ? 1 : 0);
})();
