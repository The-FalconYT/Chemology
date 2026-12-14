/* Chemology: the valency swap stage ("scissors" / المقص). Requires common.js and curriculum.js (the Formula Lab's ion data).

   Every compound is computed from coreCurriculumPool, the same way the lab does it (06-formula-builder.js):
     subscript of the positive ion = valency of the negative ion and the other way round, divided by their gcd,
     brackets around an atomic group whose subscript is more than 1, name = "<cation> <anion>" / "<anion> <cation>".
   To add a compound to the loop or an ion to the picker, add its symbols to CYCLE / TRY_CAT / TRY_AN. No animation code.

   Animation: one Web Animations timeline per compound. Every element gets ONE animation that spans the whole compound
   (same duration T, keyframe offsets = phase times), so all of them share one clock:
     Pause freezes them exactly, a step button seeks them, the progress bar IS that clock.
   Only transform, opacity and stroke-dashoffset are animated. Layout is measured once per compound (and on resize). */
(function () {
    const root = document.getElementById('sw'), floor = document.getElementById('sw-floor');
    if (!root || !floor || typeof coreCurriculumPool === 'undefined' || !floor.animate) return;

    const CYCLE = [['Al', 'O'], ['Na', 'Cl'], ['Al', 'SO4'], ['Ca', 'O']];   // 2:3, 1:1, a group in brackets, simplification
    const TRY_CAT = ['Na', 'Ca', 'Al', 'NH4'], TRY_AN = ['Cl', 'O', 'SO4', 'PO4'];

    const AR = PAGE_LANG === 'ar', MINUS = '−';
    const STILL = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const SPRING = 'cubic-bezier(.34,1.45,.64,1)', OUT = 'cubic-bezier(.22,1,.36,1)';
    const $ = id => document.getElementById(id);
    const ion = s => coreCurriculumPool.find(i => i.symbol === s);
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    const T_ = root.dataset;   // microcopy from the build: one, simplify, desc

    /* ---------- the chemistry ---------- */
    function compound(c, a) {
        const vc = Math.abs(c.charge), va = Math.abs(a.charge), g = gcd(vc, va);
        const fin = { c: va / g, a: vc / g };
        return {
            c, a, vc, va, g, raw: { c: va, a: vc }, fin,
            brC: !!c.isPoly && fin.c > 1, brA: !!a.isPoly && fin.a > 1,
            tokens: fin.c * vc,   // positive charges = negative charges = fin.a * va
            cName: AR ? c.arName : c.name, aName: AR ? (a.arAnionName || a.arName) : (a.anionName || a.name),
            name: AR ? (a.arAnionName || a.arName) + ' ' + c.arName : c.name + ' ' + (a.anionName || a.name)
        };
    }
    const symHTML = i => i.symbol.replace(/(\d+)/g, '<span class="g">$1</span>');
    const chg = (n, sign) => (n > 1 ? n : '') + sign;
    const part = (i, n, cls) => (i.isPoly && n > 1 ? '(' + symHTML(i) + ')' : symHTML(i)) + (n > 1 ? '<sub class="' + cls + '">' + n + '</sub>' : '');
    const formulaHTML = k => '<span class="ic">' + part(k.c, k.fin.c, 'fa') + '</span><span class="ia">' + part(k.a, k.fin.a, 'fc') + '</span>';
    const formulaText = k => {
        const p = (i, n) => { const s = toSubscript(i.symbol); return (i.isPoly && n > 1 ? '(' + s + ')' : s) + (n > 1 ? toSubscript(String(n)) : ''); };
        return p(k.c, k.fin.c) + p(k.a, k.fin.a);
    };
    function equationHTML(k) {
        const co = n => n > 1 ? '<span class="co">' + n + '</span>' : '';
        return co(k.fin.c) + '<span class="ic">' + symHTML(k.c) + '<sup>' + chg(k.vc, '+') + '</sup></span><span class="op">+</span>' +
            co(k.fin.a) + '<span class="ia">' + symHTML(k.a) + '<sup>' + chg(k.va, MINUS) + '</sup></span><span class="op">→</span>' + formulaHTML(k);
    }
    function describe(k) {
        const low = s => AR ? s : s.toLowerCase();
        return (T_.desc || '').replace('{c}', k.cName).replace('{cs}', k.c.displaySymbol).replace('{a}', low(k.aName))
            .replace('{as}', k.a.displaySymbol).replace('{f}', formulaText(k)).replace('{n}', low(k.name));
    }

    /* ---------- the plan: phase times (ms) for one compound ---------- */
    function plan(k) {
        const one = k.g === 1 && (k.raw.c === 1 || k.raw.a === 1), simp = k.g > 1;
        const S = 1300, L = S + 1250, E = S + 1400;            // swap starts, numbers land, swap ends
        const B = S + 650;                                      // brackets open around a group while its number is still flying in
        const D = E + (one || simp ? 1000 : 0) + 100;           // bond (after the "1" / simplify note)
        const C = D + 750;                                      // charge check
        const Z = C + 250 + k.tokens * 90 + 200;                // the 0
        const R = Z + 300;                                      // name + equation
        const H = R + 450 + 2000;                               // hold to read, then exit
        const T = H + 500;
        return { one, simp, S, L, E, B, D, C, Z, R, H, T,
            study: STILL ? [S - 50, D - 60, R + 800] : [S - 50, L + 150, R + 700] };
    }

    /* ---------- timeline ---------- */
    let anims = [], T = 1, P = null, K = null, clock = null;
    function A(el, frames) {
        if (!el) return;
        frames = frames.slice().sort((x, y) => x[0] - y[0]);
        const kf = frames.map(([ms, p, e]) => Object.assign({ offset: Math.min(1, Math.max(0, ms / T)) }, p, e ? { easing: e } : {}));
        const plain = f => { const o = Object.assign({}, f); delete o.offset; delete o.easing; return o; };
        if (kf[0].offset > 0) kf.unshift(Object.assign(plain(kf[0]), { offset: 0 }));
        if (kf[kf.length - 1].offset < 1) kf.push(Object.assign(plain(kf[kf.length - 1]), { offset: 1 }));
        const an = el.animate(kf, { duration: T, fill: 'both' });
        an.pause(); anims.push(an);
        return an;
    }
    const tr = (x, y, s) => 'translate(' + (x || 0).toFixed(1) + 'px,' + (y || 0).toFixed(1) + 'px) scale(' + (s === undefined ? 1 : s) + ')';
    function cubic(p0, p1, p2, p3, u) {
        const v = 1 - u;
        return { x: v * v * v * p0.x + 3 * v * v * u * p1.x + 3 * v * u * u * p2.x + u * u * u * p3.x,
                 y: v * v * v * p0.y + 3 * v * v * u * p1.y + 3 * v * u * u * p2.y + u * u * u * p3.y };
    }
    const easeIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

    function tileHTML(i, cls, supN, sign, br) {
        return '<div class="sw-tile ' + cls + (br ? ' br' : '') + (i.isPoly ? ' grp' : '') + '"><i class="sw-fr"></i><span class="sw-c">' +
            '<span class="sw-symw">' + (br ? '<span class="sw-br l">(</span>' : '') + '<span class="sw-sym">' + symHTML(i) + '</span>' + (br ? '<span class="sw-br r">)</span>' : '') + '</span>' +
            '<span class="sw-sc"><span class="sw-sup"><b class="n">' + supN + '</b><b class="s">' + sign + '</b></span><span class="sw-sub"><b class="n"></b><b class="f"></b></span></span>' +
            '</span><small class="sw-nm"></small></div>';
    }

    function build(k, t0) {
        anims.forEach(a => a.cancel()); anims = [];
        K = k; P = plan(k); T = P.T;
        const uid = 'sw' + Math.random().toString(36).slice(2, 7);
        const pos = Array.from({ length: k.tokens }, () => '<i class="tp">+</i>').join(''), neg = Array.from({ length: k.tokens }, () => '<i class="tn">' + MINUS + '</i>').join('');
        floor.innerHTML =
            '<svg class="sw-paths" focusable="false"><defs><mask id="' + uid + 'c" maskUnits="userSpaceOnUse"><path class="mc"/></mask><mask id="' + uid + 'a" maskUnits="userSpaceOnUse"><path class="ma"/></mask></defs>' +
            '<path class="pc" mask="url(#' + uid + 'c)"/><path class="pa" mask="url(#' + uid + 'a)"/></svg>' +
            '<div class="sw-mol"><div class="sw-mf"><i class="l"></i><i class="r"></i></div>' +
            tileHTML(k.c, 'cat', k.vc, '+', k.brC) + tileHTML(k.a, 'an', k.va, MINUS, k.brA) + '</div>' +
            '<b class="sw-fly fc">' + k.vc + '</b><b class="sw-fly fa">' + k.va + '</b>' +
            '<p class="sw-note">' + (P.simp ? (T_.simplify || '').replace('{g}', '<span dir="ltr">÷ ' + k.g + '</span>') : P.one ? (T_.one || '') : '') + '</p>' +
            '<div class="sw-check"><div class="row p">' + pos + '</div><div class="row n">' + neg + '</div><b class="z">0</b></div>' +
            '<p class="sw-cname"></p><p class="sw-eq" dir="ltr">' + equationHTML(k) + '</p>';
        const q = s => floor.querySelector(s), qa = s => floor.querySelectorAll(s);
        const tC = q('.sw-tile.cat'), tA = q('.sw-tile.an');
        tC.querySelector('.sw-nm').textContent = k.cName; tA.querySelector('.sw-nm').textContent = k.aName;
        q('.sw-cname').textContent = k.name;

        /* ---- geometry (fresh DOM: nothing is transformed yet) ---- */
        const W = floor.clientWidth, sz = parseFloat(getComputedStyle(floor).fontSize);
        const wc = tC.offsetWidth, wa = tA.offsetWidth, th = tC.offsetHeight, top = tC.offsetTop;
        const G = Math.max(sz * .5, Math.min(W * .2, sz * 2.4, W - wc - wa - 8));   // the gap shrinks first on narrow screens
        const lc = (W - wc - G - wa) / 2, la = lc + wc + G, U = wc + wa, uL = W / 2 - U / 2;   // the pair (not the gap) is centred
        tC.style.left = lc + 'px'; tA.style.left = la + 'px';
        const mf = q('.sw-mf'); mf.style.left = uL + 'px'; mf.style.width = U + 'px'; mf.style.top = top + 'px'; mf.style.height = th + 'px';
        mf.querySelector('.l').style.width = wc + 'px'; mf.querySelector('.r').style.width = wa + 'px';
        const mol = q('.sw-mol'); mol.style.transformOrigin = (W / 2) + 'px ' + (top + th / 2) + 'px';
        const dxC = uL - lc, dxA = uL + wc - la;                                     // slide together: union centred
        const fr = floor.getBoundingClientRect();
        const box = el => { const r = el.getBoundingClientRect(); return { x: r.left - fr.left, y: r.top - fr.top, w: r.width, h: r.height, cx: r.left - fr.left + r.width / 2, cy: r.top - fr.top + r.height / 2 }; };
        const supC = box(tC.querySelector('.sw-sup .n')), supA = box(tA.querySelector('.sw-sup .n'));
        // reserve the landing slot with a hidden digit so the landing point is exact
        tC.querySelector('.sw-sub .n').textContent = k.raw.c; tA.querySelector('.sw-sub .n').textContent = k.raw.a;
        if (P.simp && k.fin.c > 1) tC.querySelector('.sw-sub .f').textContent = k.fin.c;
        if (P.simp && k.fin.a > 1) tA.querySelector('.sw-sub .f').textContent = k.fin.a;
        const subC = box(tC.querySelector('.sw-sub .n')), subA = box(tA.querySelector('.sw-sub .n'));
        const symC = box(tC.querySelector('.sw-sym')), symA = box(tA.querySelector('.sw-sym'));
        const bwC = k.brC ? tC.querySelector('.sw-br.r').offsetWidth * .85 : 0, bwA = k.brA ? tA.querySelector('.sw-br.r').offsetWidth * .85 : 0;
        const lpA = k.brA ? box(tA.querySelector('.sw-br.l')).x : symA.x;
        // after the bond: close the gap between "Al2" and "O3" (the visible ends of the two halves)
        const rightC = (k.fin.c > 1 ? subC.x + subC.w + bwC : symC.x + symC.w) + dxC, leftA = lpA + dxA;
        const glide = Math.max(0, (leftA - rightC - sz * .03) / 2);
        // the two flights: each number leaves its own charge and lands in the OTHER ion's subscript slot
        const lift = sz * .6;
        const p0c = { x: supC.cx, y: supC.cy }, p3c = { x: subA.cx + bwA, y: subA.cy }, p0a = { x: supA.cx, y: supA.cy }, p3a = { x: subC.cx + bwC, y: subC.cy };   // + the room the ")" takes
        const ctrl = (p0, p3) => { const dx = p3.x - p0.x; return [{ x: p0.x + dx * .3, y: p0.y - lift }, { x: p3.x - dx * .3, y: p3.y + lift * .55 }]; };
        const [c1c, c2c] = ctrl(p0c, p3c), [c1a, c2a] = ctrl(p0a, p3a);
        const dPath = (p0, c1, c2, p3) => 'M' + p0.x.toFixed(1) + ' ' + p0.y.toFixed(1) + 'C' + [c1, c2, p3].map(p => p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
        const paths = [[q('.pc'), q('.mc'), dPath(p0c, c1c, c2c, p3c)], [q('.pa'), q('.ma'), dPath(p0a, c1a, c2a, p3a)]];
        paths.forEach(([v, m, d]) => { v.setAttribute('d', d); m.setAttribute('d', d); });
        const fl = [[q('.sw-fly.fc'), supC, [p0c, c1c, c2c, p3c]], [q('.sw-fly.fa'), supA, [p0a, c1a, c2a, p3a]]];
        fl.forEach(([el, b]) => { el.style.left = b.x + 'px'; el.style.top = b.y + 'px'; });
        // charge check: + row over - row
        const ck = q('.sw-check'), ckTop = top + th + Math.max(10, sz * .18);
        ck.style.top = ckTop + 'px'; q('.sw-note').style.top = ckTop + 'px';
        const tokH = q('.sw-check .tp') ? q('.sw-check .tp').offsetHeight : 18, meet = tokH / 2;
        const cn = q('.sw-cname'); cn.style.top = (top + th - cn.offsetHeight - sz * .08) + 'px';
        q('.sw-eq').style.top = (ckTop + tokH * 3 + 8) + 'px';

        /* ---- keyframes ---- */
        const { S, L, E, B, D, C, Z, R, H } = P, ent = Math.min(W * .3, 160);
        clock = A($('sw-bar'), [[0, { transform: 'scaleX(0)' }, 'linear'], [T, { transform: 'scaleX(1)' }]]);
        A(mol, [[D + 350, { transform: 'translateY(0) scale(1)', opacity: 1 }, OUT], [D + 400, { transform: 'translateY(0) scale(1.04)', opacity: 1 }, SPRING],
            [D + 520, { transform: 'translateY(0) scale(1)', opacity: 1 }], [H, { transform: 'translateY(0) scale(1)', opacity: 1 }, OUT], [T, { transform: 'translateY(-10px) scale(1)', opacity: 0 }]]);
        [[tC, -ent, dxC], [tA, ent, dxA]].forEach(([el, from, to]) => A(el, [[0, { transform: tr(from), opacity: 0 }, SPRING], [600, { transform: tr(0), opacity: 1 }],
            [D, { transform: tr(0), opacity: 1 }, 'cubic-bezier(.5,0,.2,1)'], [D + 350, { transform: tr(to), opacity: 1 }]]));
        [[tC, glide], [tA, -glide]].forEach(([el, g]) => {
            A(el.querySelector('.sw-c'), [[D + 450, { transform: tr(0) }, OUT], [D + 700, { transform: tr(g) }]]);
            A(el.querySelector('.sw-fr'), [[D + 330, { opacity: 1 }], [D + 450, { opacity: 0 }]]);
            A(el.querySelector('.sw-nm'), [[D, { opacity: 1 }], [D + 200, { opacity: 0 }]]);
            A(el.querySelector('.sw-sup'), [[600, { transform: 'scale(1)' }, 'ease-in-out'], [825, { transform: 'scale(1.15)' }, 'ease-in-out'], [1050, { transform: 'scale(1)' }]]);
            A(el.querySelector('.sw-sup .s'), [[S, { opacity: 1 }], [S + 900, { opacity: STILL ? .3 : 0 }], [D, { opacity: STILL ? .3 : 0 }], [D + 150, { opacity: 0 }]]);
        });
        A(mf, [[D + 330, { opacity: 0 }], [D + 450, { opacity: 1 }]]);
        // the charge numbers: a valency of 1 is normally invisible ("Na+"): show the hidden 1 during the pulse
        [[tC, k.vc], [tA, k.va]].forEach(([el, v]) => A(el.querySelector('.sw-sup .n'),
            (v === 1 ? [[600, { opacity: 0 }], [800, { opacity: .9 }], [S + 100, { opacity: .9 }]] : [[S + 100, { opacity: 1 }]])
                .concat([[S + 101, { opacity: STILL ? .25 : 0 }], [D, { opacity: STILL ? .25 : 0 }], [D + 150, { opacity: 0 }]])));
        // the flights: the path draws itself just ahead of the number, then fades behind it
        paths.forEach(([v, m]) => {
            const len = m.getTotalLength();
            m.style.strokeDasharray = len + ' ' + len;
            A(m, [[S, { strokeDashoffset: len }, 'cubic-bezier(.4,0,.2,1)'], [S + 1000, { strokeDashoffset: 0 }]]);
            A(v, [[S, { opacity: 1 }], [S + 1000, { opacity: 1 }, 'ease-out'], [S + 1500, { opacity: STILL ? 1 : 0 }], [D, { opacity: STILL ? 1 : 0 }], [D + 150, { opacity: 0 }]]);
        });
        fl.forEach(([el, b, pts]) => {
            const f = [[S + 99, { transform: tr(0), opacity: 0 }], [S + 100, { transform: tr(0), opacity: 1 }]], N = 28, dur = L - S - 100;
            for (let i = 1; i <= N; i++) {
                const u = i / N, p = cubic(pts[0], pts[1], pts[2], pts[3], easeIO(u));
                f.push([S + 100 + dur * u, { transform: tr(p.x - pts[0].x, p.y - pts[0].y, 1 + .4 * Math.sin(Math.PI * u)), opacity: 1 }]);
            }
            f.push([L + 1, { transform: tr(pts[3].x - pts[0].x, pts[3].y - pts[0].y), opacity: 0 }]);
            A(el, f);
        });
        // landing in the other ion's subscript slot, then the "1 is not written" or the simplification
        [[tC, k.raw.c, k.fin.c], [tA, k.raw.a, k.fin.a]].forEach(([el, raw, fin]) => {
            const f = [[L, { transform: 'scale(1)', opacity: 0 }], [L + 1, { transform: 'scale(1.35)', opacity: 1 }, SPRING], [L + 280, { transform: 'scale(1)', opacity: 1 }]];
            if (P.simp || raw === 1) f.push([E + 300, { transform: 'scale(1)', opacity: 1 }, OUT], [E + 700, { transform: 'scale(' + (P.simp ? .6 : 1) + ')', opacity: STILL ? .3 : 0 }],
                [D, { transform: 'scale(' + (P.simp ? .6 : 1) + ')', opacity: STILL ? .3 : 0 }], [D + 150, { transform: 'scale(1)', opacity: 0 }]);
            A(el.querySelector('.sw-sub .n'), f);
            if (P.simp && fin > 1) A(el.querySelector('.sw-sub .f'), [[E + 500, { opacity: 0 }], [E + 800, { opacity: 1 }]]);
        });
        if (P.one || P.simp) A(q('.sw-note'), [[E, { transform: tr(0, 6), opacity: 0 }, OUT], [E + 200, { transform: tr(0), opacity: 1 }],
            [STILL ? D : E + 800, { transform: tr(0), opacity: 1 }], [(STILL ? D : E + 800) + 200, { transform: tr(0), opacity: 0 }]]);
        // brackets around a group whose subscript is more than 1; its subscript steps aside for the ")"
        [[tC, k.brC, bwC], [tA, k.brA, bwA]].forEach(([el, br, bw]) => {
            if (!br) return;
            el.querySelectorAll('.sw-br').forEach(b => A(b, [[B, { transform: 'scale(.5)', opacity: 0 }, SPRING], [B + 260, { transform: 'scale(1)', opacity: 1 }]]));
            A(el.querySelector('.sw-sub'), [[B, { transform: tr(0) }, SPRING], [B + 260, { transform: tr(bw) }]]);
        });
        // charge check: every + meets a -, they cancel one pair at a time, then the 0
        const tp = qa('.sw-check .tp'), tn = qa('.sw-check .tn');
        tp.forEach((p, i) => {
            const at = C + 250 + i * 90;
            [[p, meet], [tn[i], -meet]].forEach(([el, dy]) => A(el, [[C, { transform: tr(0, 0, .5), opacity: 0 }, SPRING], [C + 220, { transform: tr(0), opacity: 1 }],
                [at, { transform: tr(0), opacity: 1 }, 'ease-in'], [at + 160, { transform: tr(0, dy), opacity: 1 }], [at + 260, { transform: tr(0, dy, STILL ? 1 : .4), opacity: STILL ? 1 : 0 }],
                [H, { transform: tr(0, dy, STILL ? 1 : .4), opacity: STILL ? 1 : 0 }, OUT], [T - 100, { transform: tr(0, dy, .4), opacity: 0 }]]));
        });
        const zx = STILL ? (k.tokens * 24 - 6) / 2 + 28 : 0;   // still frames keep the pairs on screen: the 0 sits beside them
        A(q('.sw-check .z'), [[Z, { transform: tr(zx, 0, .5), opacity: 0 }, SPRING], [Z + 220, { transform: tr(zx), opacity: 1 }], [H, { transform: tr(zx), opacity: 1 }, OUT], [T - 100, { transform: tr(zx), opacity: 0 }]]);
        A(cn, [[R, { transform: tr(0, 6), opacity: 0 }, OUT], [R + 300, { transform: tr(0), opacity: 1 }], [H, { transform: tr(0), opacity: 1 }, OUT], [T - 100, { transform: tr(0), opacity: 0 }]]);
        A(q('.sw-eq'), [[R + 150, { transform: tr(0, 6), opacity: 0 }, OUT], [R + 450, { transform: tr(0), opacity: 1 }], [H, { transform: tr(0), opacity: 1 }, OUT], [T - 100, { transform: tr(0), opacity: 0 }]]);
        // the background lattice leans with the swap, very slightly
        A(document.querySelector('.lp-lattice'), [[S, { transform: tr(0) }, 'ease-in-out'], [S + 700, { transform: tr(-6, 3) }, 'ease-in-out'], [S + 1400, { transform: tr(0) }]]);

        $('sw-desc').textContent = describe(k);
        seek(t0 || 0);
    }

    /* ---------- playback ---------- */
    let userPaused = false, halted = false, raf = 0, idx = 0, mine = null, tries = 0, lastT = 0;
    const pauseBtn = $('lp-pause'), nextBtn = $('lp-next'), steps = [...root.querySelectorAll('.sw-steps button')];
    const live = $('sw-live'), more = $('sw-more');
    const now = () => clock ? (clock.currentTime || 0) : 0;
    function seek(ms) { if (!P) return; anims.forEach(a => { a.currentTime = ms; }); lastT = ms; mark(ms); }   // !P: nothing built yet (autoplay starts ~1s after load)
    function mark(t) {
        const ph = t < P.S ? 0 : t < P.D ? 1 : 2;
        steps.forEach((b, i) => { if (i === ph) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    }
    function setPaused(p) {
        userPaused = p;
        if (pauseBtn) {
            pauseBtn.setAttribute('aria-pressed', String(p));
            const lbl = $('lp-pause-lbl'), ico = $('lp-pause-ico');
            if (lbl) lbl.textContent = p ? pauseBtn.dataset.play : pauseBtn.dataset.pause;
            if (ico) ico.src = ico.src.replace(/(pause|play)\.png/, p ? 'play.png' : 'pause.png');
        }
        sync();
    }
    function sync() {
        if (!P) return;
        const go = !STILL && !userPaused && !halted;
        if (go) anims.forEach(a => a.play());
        else { const t = now(); anims.forEach(a => { a.pause(); a.currentTime = t; }); }   // pin the time: a pause alone lands a frame late
        cancelAnimationFrame(raf);
        if (go) raf = requestAnimationFrame(tick);
    }
    function tick() {
        const t = now();
        mark(t);
        if (lastT < P.D + 350 && t >= P.D + 350) click();
        if (mine && tries >= 2 && lastT < P.R && t >= P.R && more) more.classList.add('on');
        lastT = t;
        if (mine && t >= P.H) { setPaused(true); seek(P.H); return; }   // the visitor's own pair stays on screen
        if (t >= T - 1) { show(next(1), false); return; }
        raf = requestAnimationFrame(tick);
    }
    function next(d) { if (mine) { mine = null; return CYCLE[idx % CYCLE.length]; } idx = (idx + d + CYCLE.length) % CYCLE.length; return CYCLE[idx]; }
    function show(pair, announce, frame) {
        build(compound(ion(pair[0]), ion(pair[1])), 0);
        if (STILL) seek(P.study[frame === undefined ? 0 : frame]);
        else if (frame !== undefined) { if (!userPaused) setPaused(true); seek(P.study[frame]); }   // pause first: a pause lands one frame late
        else if (userPaused) seek(P.study[0]);
        if (announce && live) live.textContent = describe(K);
        sync();
    }
    // a soft click when the two ions snap together: only if the visitor switched sound ON (the stage's default is off)
    function click() {
        let on = null; try { on = localStorage.getItem('chem_sound'); } catch (e) {}
        if (on !== 'on' || typeof soundEnabled === 'undefined' || !soundEnabled) return;
        try {
            const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
            const ctx = click.ctx || (click.ctx = new AC()); if (ctx.state === 'suspended') ctx.resume();
            const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
            o.type = 'sine'; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(520, t + .05);
            g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.06, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + .07);
            o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .08);
        } catch (e) {}
    }

    if (pauseBtn) pauseBtn.addEventListener('click', () => { if (userPaused && mine && now() >= P.H - 1) mine = null; setPaused(!userPaused); });   // Play after your own pair: on with the loop
    if (nextBtn) nextBtn.addEventListener('click', () => show(next(1), true));
    steps.forEach((b, i) => b.addEventListener('click', () => {
        if (!P) show(CYCLE[0], false);   // pressed before autoplay began: build the first compound now
        if (STILL) { seek(P.study[i]); return; }
        if (!userPaused) setPaused(true);   // pause first, then seek: a pause takes effect one frame late
        seek(P.study[i]);
    }));
    root.addEventListener('keydown', e => {
        const tag = e.target.tagName;
        if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A' && !STILL) { e.preventDefault(); setPaused(!userPaused); }
        else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const fwd = (e.key === 'ArrowRight') !== AR;   // in Arabic the reading direction (and "next") is to the left
            show(next(fwd ? 1 : -1), true);
        }
    });
    document.addEventListener('visibilitychange', () => { halted = document.hidden || !onScreen; sync(); });
    let onScreen = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { onScreen = es[0].isIntersecting; halted = document.hidden || !onScreen; sync(); }, { threshold: .15 }).observe(root);
    let lastW = 0;
    if ('ResizeObserver' in window) new ResizeObserver(() => {
        const w = floor.clientWidth; if (!K || Math.abs(w - lastW) < 2) return; lastW = w;
        const t = now(); build(K, t); sync();
    }).observe(floor);

    /* ---------- try it yourself ---------- */
    const pick = { c: null, a: null };
    function chips(id, list, side) {
        const box = $(id); if (!box) return;
        box.innerHTML = list.map(s => {
            const i = ion(s); if (!i) return '';
            const n = Math.abs(i.charge), nm = side === 'c' ? (AR ? i.arName : i.name) : (AR ? (i.arAnionName || i.arName) : (i.anionName || i.name));
            return '<button type="button" class="sw-chip ' + (side === 'c' ? 'cat' : 'an') + '" aria-pressed="false" data-s="' + s + '">' +
                '<span class="f" dir="ltr">' + symHTML(i) + '<sup>' + chg(n, side === 'c' ? '+' : MINUS) + '</sup></span><span class="nm">' + nm + '</span></button>';
        }).join('');
        box.addEventListener('click', e => {
            const b = e.target.closest('.sw-chip'); if (!b) return;
            pick[side] = b.dataset.s;
            box.querySelectorAll('.sw-chip').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            if (pick.c && pick.a) {
                tries++; mine = [pick.c, pick.a];
                if (STILL) { show(mine, true, 2); if (tries >= 2 && more) more.classList.add('on'); return; }
                userPaused = false; show(mine, true); setPaused(false);
            }
        });
    }
    chips('sw-pick-c', TRY_CAT, 'c'); chips('sw-pick-a', TRY_AN, 'a');

    /* ---------- start ---------- */
    root.classList.add('sw-on');
    if (STILL) root.classList.add('sw-still');
    const start = () => { lastW = floor.clientWidth; if (!P) show(CYCLE[0], false); };   // a pair picked in the first second is kept
    // the first ions fly in only once landing.js has landed the stage card (its ordered entrance), so nothing overlaps
    const begin = () => (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start, start);
    if (STILL || window.__lpStageIn || !document.documentElement.classList.contains('lp-anim')) begin();
    else { document.addEventListener('lp:stage-in', begin, { once: true }); setTimeout(begin, 9000); }   // safety net
    window.ChemStage = { seek: ms => { if (!userPaused) setPaused(true); seek(ms); }, plan: () => P, show: (c, a) => { mine = null; show([c, a], false); }, get t() { return now(); } };   // for tests / screenshots
})();
