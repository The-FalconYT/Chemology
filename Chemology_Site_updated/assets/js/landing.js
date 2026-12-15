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
        const W = 1600, H = 900, G = 52;
        // the grid is ONE path (not ~1100 <line>s): far cheaper to repaint while the stage animates on top of it
        let d = '', s = '';
        const gw = Math.floor(W / G) * G, gh = Math.floor(H / G) * G;
        for (let y = 0; y <= H; y += G) d += 'M0 ' + y + 'H' + gw;
        for (let x = 0; x <= W; x += G) d += 'M' + x + ' 0V' + gh;
        s += '<path class="grid" d="' + d + '"/>';
        for (let y = 0, r = 0; y <= H; y += G, r++) for (let x = 0, c = 0; x <= W; x += G, c++) {
            s += (r + c) % 2
                ? '<circle class="dot a" cx="' + x + '" cy="' + y + '" r="4"/>'
                : '<circle class="dot c" cx="' + x + '" cy="' + y + '" r="6"/>';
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

    /* ---- one ordered entrance for the whole page ----
       Every step starts only when the step before it has finished, and each section waits for the section above it:
         title, line, slogan, buttons, curriculum line -> stage card (then the ions start, swap-stage.js)
         -> "How to get started" -> card 1 -> its bond draws to where "2" sits -> card 2 -> bond -> card 3
         -> mission -> the four tools -> FAQ heading -> each question.
       A section waits until it is scrolled to. One that is off-screen when its turn comes just appears, so it never holds up the
       section being read. Only opacity and transform move (GPU). Reduced motion / no JS: everything is simply there. */
    const html = document.documentElement;
    window.__lpSeq = true;
    const stageIn = () => { if (window.__lpStageIn) return; window.__lpStageIn = true; document.dispatchEvent(new Event('lp:stage-in')); };
    const seqOn = html.classList.contains('lp-anim') && !still && 'IntersectionObserver' in window && !!Element.prototype.animate;
    if (!seqOn) { html.classList.remove('lp-anim'); stageIn(); }
    else (function () {
        const OUT = 'cubic-bezier(.22, 1, .36, 1)', POP = 'cubic-bezier(.34, 1.56, .64, 1)', DRAW = 'cubic-bezier(.65, 0, .35, 1)';
        const q = (sel, el) => [...(el || document).querySelectorAll(sel)];
        // a step: run() starts its animations, end() leaves the final state (also used to skip it)
        const rise = (el, ms, dy, ease) => el && {
            el,
            run: () => { el.style.opacity = '1'; return [el.animate([{ opacity: 0, transform: 'translateY(' + dy + 'px)' }, { opacity: 1, transform: 'none' }], { duration: ms, easing: ease || OUT })]; },
            end: () => { el.style.opacity = '1'; }
        };
        const card = li => {   // a step card fades up while its numbered atom pops in place, right where the bond arrived
            const atom = li.querySelector('.lp-atom'), r = rise(li, 520, 14);
            return {
                el: li,
                run: () => { const as = r.run(); if (atom) { atom.style.opacity = '1'; as.push(atom.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: POP })); } return as; },
                end: () => { r.end(); if (atom) atom.style.opacity = '1'; }
            };
        };
        const bond = el => el && {
            run: () => {
                const v = el.offsetHeight > el.offsetWidth, k = v ? 'scaleY' : 'scaleX';   // phones: the bond runs down the cards' edge
                el.classList.add('on');
                return [el.animate([{ transform: k + '(0)' }, { transform: k + '(1)' }], { duration: 900, easing: DRAW })];
            },
            end: () => el.classList.add('on')
        };
        const copy = q('.lp-hero-copy > *'), col = document.querySelector('.lp-hero .sw-col');
        // owner's timing: the name 1s, then the line 1s, then "Swap the valencies." 0.5s, then "Nail the formula." 0.5s, then the rest as before.
        // A gentler curve on the long ones, so the movement visibly fills its whole duration.
        const EVEN = 'cubic-bezier(.33, 1, .68, 1)';
        const [h1, sub, slogan, ...restCopy] = copy;
        const half = slogan && [...slogan.children];   // the two halves of the slogan, each its own step
        const heroSteps = [rise(h1, 1000, 30, EVEN), rise(sub, 1000, 22, EVEN)];
        if (half && half.length === 2) {
            const c = rise(half[0], 500, 18), a = rise(half[1], 500, 18);
            heroSteps.push({ el: slogan, run: () => { slogan.style.opacity = '1'; return c.run(); }, end: () => { slogan.style.opacity = '1'; c.end(); } }, a);
        } else heroSteps.push(rise(slogan, 460, 22));
        restCopy.forEach(el => heroSteps.push(rise(el, 460, 22)));
        heroSteps.push(rise(document.querySelector('.lp-hero .lp-fit'), 420, 16));
        const colStep = rise(col, 700, 34);
        if (colStep) heroSteps.push({ el: col, run: colStep.run, end: () => { colStep.end(); stageIn(); } });   // the ions start once the card has landed
        const stepsSec = document.querySelector('.lp-band-steps'), cards = q('.lp-steps > li');
        const stepSteps = [rise(stepsSec && stepsSec.querySelector('h2'), 520, 22)];
        cards.forEach(li => { stepSteps.push(card(li)); stepSteps.push(bond(li.querySelector('.lp-bond'))); });
        const toolsSec = document.querySelector('.lp-band-tools');
        const toolSteps = [rise(toolsSec && toolsSec.querySelector('.lp-mission'), 560, 24)].concat(q('.lp-tools > li', toolsSec).map(li => rise(li, 440, 22)));
        const faqSec = document.querySelector('.lp-band-faq');
        const faqSteps = [rise(faqSec && faqSec.querySelector('h2'), 480, 22)].concat(q('.lp-faq > details', faqSec).map(d => rise(d, 360, 16)));
        const groups = [
            { el: document.querySelector('.lp-hero-wrap'), steps: heroSteps, trig: true },
            { el: stepsSec, steps: stepSteps }, { el: toolsSec, steps: toolSteps }, { el: faqSec, steps: faqSteps }
        ].filter(g => g.el).map(g => Object.assign({ trig: false }, g, { steps: g.steps.filter(Boolean) }));
        // anything a group does not animate (a stray .lp-rv) is shown with it
        groups.forEach(g => { g.rest = q('.lp-rv', g.el).filter(el => !g.steps.some(s => s.el === el)); });

        let at = 0, cur = [], wake = null;
        const later = i => groups.slice(i + 1).some(g => g.trig);
        // measured now, not from the observer's last report: on tall screens two sections enter in the same frame
        const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
        const skipping = i => later(i) && !inView(groups[i].el);
        const nudge = () => {
            if (cur.length && skipping(at)) cur.forEach(a => a.finish());   // scrolled away mid-section: land it now
            if (wake) { const w = wake; wake = null; w(); }
        };
        const byEl = new Map(groups.map(g => [g.el, g]));
        const visIO = new IntersectionObserver(nudge);   // wakes the runner when a section leaves or enters the screen
        const trigIO = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { byEl.get(e.target).trig = true; trigIO.unobserve(e.target); } }); nudge(); },
            { rootMargin: '0px 0px -22% 0px' });   // a section starts once its top is well into the screen
        groups.forEach((g, i) => { visIO.observe(g.el); if (i) trigIO.observe(g.el); });

        async function run() {
            const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
            await Promise.race([fonts, new Promise(r => setTimeout(r, 700))]);   // no text reflow under a moving line
            for (at = 0; at < groups.length; at++) {
                const g = groups[at];
                while (!g.trig && !later(at)) await new Promise(r => { wake = r; });
                g.rest.forEach(el => { el.style.opacity = '1'; });
                for (const s of g.steps) {
                    if (skipping(at)) { s.end(); continue; }
                    cur = s.run();
                    await Promise.all(cur.map(a => a.finished.catch(() => {})));
                    cur = []; s.end();
                }
            }
            visIO.disconnect(); trigIO.disconnect();
        }
        run().catch(() => { html.classList.remove('lp-anim'); stageIn(); });   // never leave the page hidden
    })();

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
