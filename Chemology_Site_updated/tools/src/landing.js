/* Chemology — landing page: point the main button at the right place for this visitor. Requires common.js */
(function () {
    const APP = SITE_BASE + PAGE_LANG + '/app/';
    if (hasValidSession()) document.querySelectorAll('a.feature-mini-card[data-go]').forEach(a => a.setAttribute('href', APP + '?go=' + a.getAttribute('data-go')));
    const cta = document.getElementById('hero-start-btn');
    const login = document.getElementById('hero-login-link');
    if (!cta) return;
    if (hasValidSession()) {
        cta.setAttribute('href', APP);
        cta.innerText = PAGE_LANG === 'ar' ? '📊 متابعة إلى لوحة التحكم' : '📊 Continue to Your Dashboard';
        if (login) login.style.display = 'none';
    }
    /* Not logged in: the main button always goes to the SIGN-UP page (the small link beside it is for logging in). */
})();

/* Landing: one smooth, looping formula animation (ions glide in, meet, melt into the compound) + scroll reveal. */
(function () {
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const box = document.querySelector('.formula-demo');
    if (box && !still) {
        const SETS = [['Na', 1, 'Cl', 1, 'NaCl'], ['Mg', 2, 'O', 2, 'MgO'], ['Ca', 2, 'Cl', 1, 'CaCl2'], ['Al', 3, 'O', 2, 'Al2O3'], ['K', 1, 'S', 2, 'K2S']];
        const a = box.querySelector('.ion-a'), b = box.querySelector('.ion-b'), f = box.querySelector('.ion-f');
        const chip = (s, c, sg) => '<b>' + s + '</b><sup>' + (c > 1 ? c : '') + sg + '</sup>';
        const later = (fn, ms) => setTimeout(fn, ms);
        let i = -1;   // first play() => set 0 (Na + Cl)
        const play = () => {
            if (document.hidden) { later(play, 1000); return; }
            const s = SETS[i = (i + 1) % SETS.length];
            box.dataset.s = 'out';
            a.innerHTML = chip(s[0], s[1], '+'); b.innerHTML = chip(s[2], s[3], '\u2212');
            f.innerHTML = '<b>' + s[4].replace(/\d/g, d => '<sub>' + d + '</sub>') + '</b>';
            void box.offsetWidth;
            later(() => { box.dataset.s = 'in'; }, 60);
            later(() => { box.dataset.s = 'join'; }, 1100);
            later(() => { box.dataset.s = 'merge'; }, 1900);
            later(() => { box.dataset.s = 'out'; }, 5200);
            later(play, 6000);
        };
        /* Start hidden (the stage is still invisible: it slides in after the title area), and begin the combining sequence
           only once the stage has FINISHED sliding in, so the visitor sees the ions arrive and join before the result. */
        box.dataset.s = 'out';
        let started = false;
        const begin = () => { if (started) return; started = true; play(); };
        const stage = document.querySelector('.hero-stage');
        if (stage) stage.addEventListener('animationend', e => { if (e.animationName === 'heroStageIn') begin(); });
        later(begin, 2600);   // fallback if animationend never fires (stage animation ends at 1.2s delay + 1.2s = 2.4s)
    }
    /* ---- ordered reveal (Detailed Review 2026-10-31) ----
       Groups play in page order: "how to start" -> mission box + feature cards -> FAQ. A group starts only when
       (1) the hero animation is over, (2) the visitor has scrolled to it (or past it), (3) the previous group has FINISHED.
       Inside a group the items fade in one by one; each starts only after the previous one finished (STEP = fade length). */
    const HERO_MS = 2600;   // hero copy 1.2s + stage delay 1.2s + stage 1.2s = 2.4s, plus a little (see v6 block in 12-reimagined-theme.css)
    const STEP = 1000;      // must be >= the .rv transition time in css (1s)
    if (still || !('IntersectionObserver' in window)) return;
    const pick = s => [].slice.call(document.querySelectorAll(s));
    const groups = [
        pick('#steps-h, .steps-grid .step-card'),
        pick('.landing-info-grid > .goal-card, .features-showcase-grid .feature-mini-card'),
        pick('#faq-h, .faq-list details')
    ].filter(g => g.length);
    if (!groups.length) return;
    document.documentElement.classList.add('rv');
    groups.forEach(g => g.forEach(el => el.setAttribute('data-rv', '')));
    const seen = groups.map(() => false);
    let heroDone = false, busy = false, next = 0;
    function pump() {
        if (!heroDone || busy || next >= groups.length || !seen[next]) return;
        busy = true;
        const items = groups[next]; let i = 0;
        (function one() {
            if (i >= items.length) { busy = false; next++; pump(); return; }
            const el = items[i++];
            el.classList.add('in');
            setTimeout(() => { el.removeAttribute('data-rv'); el.classList.remove('in'); }, STEP + 100);
            setTimeout(one, STEP);
        })();
    }
    setTimeout(() => { heroDone = true; pump(); }, HERO_MS);
    const io = new IntersectionObserver(es => es.forEach(en => {
        const first = en.target;
        if (!en.isIntersecting && en.boundingClientRect.top >= 0) return;      // not reached yet
        const idx = groups.findIndex(g => g[0] === first);
        for (let k = 0; k <= idx; k++) seen[k] = true;                          // scrolled here => earlier groups count as reached too
        io.unobserve(first); pump();
    }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    groups.forEach(g => io.observe(g[0]));
})();
