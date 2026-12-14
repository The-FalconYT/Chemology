/* Chemology: landing page. Requires common.js
   1. point the main button and the tool tiles at the right place for this visitor
   2. ionic-lattice background
   3. the valency swap stage (ions -> swap the valencies -> formula), with Pause and Next
   4. quick, once-only scroll reveal and the bonds between the steps */

(function () {
    const APP = SITE_BASE + PAGE_LANG + '/app/';
    if (!hasValidSession()) return;   // not logged in: the main button goes to sign-up, the small link to log in
    document.querySelectorAll('a.lp-tool[data-go]').forEach(a => a.setAttribute('href', APP + '?go=' + a.getAttribute('data-go')));
    const cta = document.getElementById('hero-start-btn');
    const login = document.getElementById('hero-login-link');
    if (cta) {
        cta.setAttribute('href', APP);
        cta.innerText = PAGE_LANG === 'ar' ? '📊 متابعة إلى لوحة التحكم' : '📊 Continue to Your Dashboard';   // original wording
    }
    if (login) login.hidden = true;
})();

(function () {
    const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const $ = id => document.getElementById(id);

    /* ---- ionic lattice: alternating + / - ions like a NaCl crystal, popping in from the centre ---- */
    const svg = $('lp-lattice');
    if (svg) {
        const W = 1600, H = 900, G = 52, cx = PAGE_LANG === 'ar' ? W * .28 : W * .72;
        // the grid is ONE path (not ~1100 <line>s): far cheaper to repaint while the stage animates on top of it
        let d = '', s = '';
        const gw = Math.floor(W / G) * G, gh = Math.floor(H / G) * G;
        for (let y = 0; y <= H; y += G) d += 'M0 ' + y + 'H' + gw;
        for (let x = 0; x <= W; x += G) d += 'M' + x + ' 0V' + gh;
        s += '<path class="grid" d="' + d + '"/>';
        for (let y = 0, r = 0; y <= H; y += G, r++) for (let x = 0, c = 0; x <= W; x += G, c++) {
            const d = (Math.hypot(x - cx, y - H * .4) / 2800).toFixed(2);   // centre first, the farthest ion starts by ~0.55s
            s += (r + c) % 2
                ? '<circle class="dot a" cx="' + x + '" cy="' + y + '" r="4" style="--d:' + d + 's"/>'
                : '<circle class="dot c" cx="' + x + '" cy="' + y + '" r="6" style="--d:' + d + 's"/>';
        }
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        svg.innerHTML = s;
    }

    /* ---- buttons: a tiny bond forms where you press (two ions snap together, a ring spreads) ---- */
    if (!still) document.addEventListener('pointerdown', e => {
        const btn = e.target.closest && e.target.closest('#hero-start-btn, #hero-login-link, .lp-ctl > *, .lp-stage-ctl button');
        if (!btn) return;
        const r = btn.getBoundingClientRect(), fx = document.createElement('span');
        fx.className = 'lp-bondfx'; fx.setAttribute('aria-hidden', 'true'); fx.innerHTML = '<i></i><i></i><i></i>';
        fx.style.left = (e.clientX - r.left) + 'px'; fx.style.top = (e.clientY - r.top) + 'px';
        if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative';
        btn.appendChild(fx);
        setTimeout(() => fx.remove(), 700);
    }, { passive: true });

    /* ---- reveal + bond drawing ---- */
    const rv = document.querySelectorAll('.lp-rv');
    if (still || !('IntersectionObserver' in window)) rv.forEach(el => el.classList.add('in'));
    else {
        const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
        rv.forEach(el => io.observe(el));
    }
    const steps = $('lp-steps');
    if (steps) {
        if (still || !('IntersectionObserver' in window)) steps.classList.add('seen');
        else new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { steps.classList.add('seen'); o.disconnect(); } }), { threshold: .4 }).observe(steps);
    }

    /* ---- the valency swap stage ---- */
    const eq = $('lp-eq'), cap = $('lp-cap'), track = $('lp-track'), bar = $('lp-timer'), pauseBtn = $('lp-pause'), nextBtn = $('lp-next');
    if (!eq || !cap || !track || !bar || !pauseBtn || !nextBtn) return;
    const L = PAGE_LANG === 'ar' ? 1 : 0;
    const MINUS = '−';
    /* [cation, valency, anion, valency, is a group, cation name, anion name, compound name]; ions from 02-curriculum-data.js */
    const PAIRS = [
        ['Al', 3, 'O', 2, false, ['Aluminium', 'الألومنيوم'], ['Oxide', 'أكسيد'], ['Aluminium oxide', 'أكسيد الألومنيوم']],
        ['Ca', 2, 'Cl', 1, false, ['Calcium', 'الكالسيوم'], ['Chloride', 'كلوريد'], ['Calcium chloride', 'كلوريد الكالسيوم']],
        ['Na', 1, 'SO<sub>4</sub>', 2, true, ['Sodium', 'الصوديوم'], ['Sulfate', 'كبريتات'], ['Sodium sulfate', 'كبريتات الصوديوم']],
        ['Ca', 2, 'PO<sub>4</sub>', 3, true, ['Calcium', 'الكالسيوم'], ['Phosphate', 'فوسفات'], ['Calcium phosphate', 'فوسفات الكالسيوم']]
    ];
    let k = 0, paused = false, skip = null, visible = true, gen = 0;
    const tracker = i => [...track.children].forEach((li, j) => li.classList.toggle('on', j === i));
    /* waits that freeze while paused, the tab is hidden or the stage is off-screen */
    const halted = () => paused || document.hidden || !visible;
    const wait = ms => new Promise(res => {
        let left = ms, last = performance.now();
        const g0 = gen;   // Next bumps gen: stop waiting at once so the next compound starts immediately
        const tick = now => {
            if (gen !== g0) { res(); return; }
            if (!halted()) left -= now - last;
            last = now;
            if (left <= 0) res(); else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    });
    const running = new Set();   // WAAPI animations that must stop with Pause
    const track_ = a => { running.add(a); a.finished.then(() => running.delete(a), () => running.delete(a)); if (halted()) a.pause(); return a; };
    function syncAnims() { running.forEach(a => halted() ? a.pause() : a.play()); eq.classList.toggle('paused', halted()); }

    function setPause(p) {
        paused = p;
        pauseBtn.setAttribute('aria-pressed', String(p));
        const lbl = $('lp-pause-lbl'), ico = $('lp-pause-ico');
        if (lbl) lbl.textContent = p ? pauseBtn.dataset.play : pauseBtn.dataset.pause;
        if (ico) ico.src = ico.src.replace(p ? 'pause.png' : 'play.png', p ? 'play.png' : 'pause.png');
        syncAnims();
    }
    pauseBtn.addEventListener('click', () => setPause(!paused));
    nextBtn.addEventListener('click', () => { if (skip) skip(); });
    document.addEventListener('visibilitychange', syncAnims);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; syncAnims(); }).observe(eq);

    const subN = (n, cls) => '<sub class="' + cls + '">' + (n > 1 ? n : '') + '</sub>';
    function build(p) {
        const [c, vc, a, va, grp] = p, br = grp && vc > 1, an = (br ? '(' : '') + a + (br ? ')' : '');
        eq.className = 'lp-eq pre';
        eq.innerHTML =
            '<div class="lp-ion cat"><span class="ch">' + (vc > 1 ? vc : '') + '+</span><b>' + c + '<sub class="ts"></sub></b><small>' + p[5][L] + '</small></div>' +
            '<span class="lp-plus">+</span>' +
            '<div class="lp-ion an"><span class="ch">' + (va > 1 ? va : '') + MINUS + '</span><b class="' + (a.length > 3 ? 'long' : '') + '">' + an + '<sub class="ts"></sub></b><small>' + p[6][L] + '</small></div>' +
            '<div class="lp-cmp"><b>' + c + subN(va, 's-an') + an + subN(vc, 's-cat') + '</b><small>' + p[7][L] + '</small></div>' +
            '<span class="lp-ring"></span><svg class="lp-x" focusable="false"><path class="p1"/><path class="p2"/></svg>';
        cap.textContent = '';
    }
    function equation(p) {
        const sup = n => n > 1 ? n : '';
        return '<span class="eqn"><span class="c">' + p[0] + '<sup>' + sup(p[1]) + '+</sup></span> + <span class="a">' + p[2] + '<sup>' + sup(p[3]) + MINUS + '</sup></span> &#8594; ' +
            eq.querySelector('.lp-cmp b').innerHTML + '</span>';
    }
    function finish(p) { eq.className = 'lp-eq fuse done'; tracker(2); cap.innerHTML = equation(p); }

    async function playOne(my) {
        const p = PAIRS[k++ % PAIRS.length];
        build(p); tracker(0);
        if (still) { finish(p); return; }
        await wait(60); if (my !== gen) return;
        eq.className = 'lp-eq';
        await wait(800); if (my !== gen) return;
        const chg = eq.querySelectorAll('.lp-ion .ch');
        chg.forEach(c => c.classList.add('charge'));
        await wait(900); if (my !== gen) return;
        tracker(1);
        const box = eq.getBoundingClientRect(), paths = eq.querySelectorAll('.lp-x path');
        const ts = eq.querySelectorAll('.lp-ion .ts'), targets = [ts[1], ts[0]];   // the cation's number lands on the anion, and the other way round
        const nums = [p[1], p[3]], cols = ['var(--lp-amber)', 'var(--lp-aqua)'];
        targets.forEach(t => { t.textContent = '0'; t.style.visibility = 'hidden'; });   // reserve the subscript slot so the landing point is exact
        const flights = [0, 1].map(i => {
            const r1 = chg[i].getBoundingClientRect(), r2 = targets[i].getBoundingClientRect();
            const x1 = r1.left - box.left + r1.width / 2, y1 = r1.top - box.top + r1.height / 2;
            const x2 = r2.left - box.left + r2.width / 2, y2 = r2.top - box.top + r2.height / 2;
            const lift = i ? 70 : -70, mx = (x1 + x2) / 2, my2 = (y1 + y2) / 2 + lift, len = 900;
            paths[i].setAttribute('d', 'M' + x1 + ' ' + y1 + ' Q ' + mx + ' ' + my2 + ' ' + x2 + ' ' + y2);
            paths[i].style.strokeDasharray = len; paths[i].style.strokeDashoffset = len;
            track_(paths[i].animate([{ strokeDashoffset: len, opacity: 1 }, { strokeDashoffset: 0, opacity: .95, offset: .55 }, { strokeDashoffset: 0, opacity: 0 }],
                { duration: 1500, easing: 'ease-in-out', fill: 'forwards' }));
            chg[i].style.transition = 'opacity .3s'; chg[i].style.opacity = '.3';
            const n = document.createElement('span');
            n.className = 'lp-fly'; n.textContent = nums[i]; n.style.color = cols[i];
            eq.appendChild(n);
            const w = n.offsetWidth, h = n.offsetHeight;
            n.style.left = (x1 - w / 2) + 'px'; n.style.top = (y1 - h / 2) + 'px';
            return track_(n.animate([
                { transform: 'translate(0,0) scale(1)' },
                { transform: 'translate(' + (mx - x1) + 'px,' + (my2 - y1) + 'px) scale(1.7)', offset: .5 },
                { transform: 'translate(' + (x2 - x1) + 'px,' + (y2 - y1) + 'px) scale(.85)' }
            ], { duration: 1200, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' })).finished.then(() => n, () => n);
        });
        const ns = await Promise.all(flights);
        ns.forEach(n => n.remove());
        if (my !== gen) return;
        [0, 1].forEach(i => {
            const t = targets[i];
            t.textContent = nums[i]; t.style.visibility = ''; t.classList.add('land');
            if (nums[i] === 1) track_(t.animate([{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: 1000, fill: 'forwards' }));   // 1 is never written
        });
        await wait(1100); if (my !== gen) return;   // hold: Al2 and O3 on the tiles, the point of the method
        eq.className = 'lp-eq fuse';
        await wait(480); if (my !== gen) return;
        finish(p);
        for (let i = 0; i < 12; i++) {   // reaction sparks: amber and aqua, the two charges meeting
            const d = document.createElement('span');
            d.className = 'lp-spark'; d.style.background = i % 2 ? 'var(--lp-aqua)' : 'var(--lp-amber)';
            eq.appendChild(d);
            const ang = i / 12 * Math.PI * 2, r = 90 + (i % 3) * 30;
            track_(d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 },
                { transform: 'translate(' + Math.cos(ang) * r + 'px,' + Math.sin(ang) * r * .6 + 'px) scale(.2)', opacity: 0 }],
                { duration: 800, easing: 'cubic-bezier(.2,.8,.3,1)' })).finished.then(() => d.remove(), () => d.remove());
        }
    }
    /* hold the finished compound; Next ends it early (also mid-animation), Pause freezes the timer */
    function hold(ms) {
        return new Promise(res => {
            const an = track_(bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: ms, easing: 'linear', fill: 'forwards' }));
            skip = () => { skip = null; an.cancel(); res(); };
            an.finished.then(() => { skip = null; res(); }, () => {});
        });
    }
    async function loop() {
        for (;;) {
            const my = ++gen;
            let jumped = false;
            skip = () => { jumped = true; gen++; skip = null; running.forEach(a => a.cancel()); };   // Next during the animation: jump to the next compound
            await playOne(my);
            if (jumped) continue;
            if (still) { await new Promise(r => { skip = () => { skip = null; r(); }; }); continue; }
            await hold(3800);
            const c = eq.querySelector('.lp-cmp');
            if (c) { c.style.transition = 'opacity .35s, transform .35s'; c.style.opacity = '0'; c.style.transform = 'translate(-50%,-50%) scale(.94)'; }
            await wait(380);
        }
    }
    setPause(false);
    if (still) loop(); else setTimeout(loop, 700);
})();
