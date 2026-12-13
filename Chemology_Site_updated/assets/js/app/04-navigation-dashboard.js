/* Chemology app module: Section navigation + dashboard
   Loaded in numeric order after common.js; all modules share one global scope. */
// --- 4. WORKSPACE SECTION NAVIGATION ---
function switchSection(sectionName, opts) {
    opts = opts || {};
    if (sectionName !== 'minigame' && typeof stopReactorGame === 'function') {
        stopReactorGame();
    }
    toggleNavMenu(false);
    document.querySelectorAll('.app-section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(tab => { tab.classList.remove('active'); tab.removeAttribute('aria-current'); });

    document.querySelectorAll('.drawer-item[data-sec]').forEach(it => {
        const on = it.getAttribute('data-sec') === sectionName;
        it.classList.toggle('active', on);
        if (on) it.setAttribute('aria-current', 'page'); else it.removeAttribute('aria-current');
    });
    const targetSec = document.getElementById(`view-${sectionName}`);
    const targetNav = document.getElementById(`nav-${sectionName}`);
    if (targetSec) targetSec.classList.add('active');
    if (targetNav) { targetNav.classList.add('active'); targetNav.setAttribute('aria-current', 'page'); }

    isQuizActive = (sectionName === 'training' && document.getElementById('quiz-arena-wrapper').style.display === 'block');
    isFlashcardsActive = (sectionName === 'study' && document.getElementById('study-cards-view').style.display === 'block');

    if (sectionName === 'dashboard') updateDashboardUI();
    if (sectionName === 'minigame' && typeof updateReactorHUD === 'function') updateReactorHUD();

    if (!opts.silent) {
        window.scrollTo(0, 0);   // a new tab always starts at the top (long pages kept the old scroll position)
        // Android/iOS back button & swipe-back now move between sections instead of leaving the site
        if (!opts.fromPop && !(history.state && history.state.sec === sectionName)) {
            try { history.pushState({ sec: sectionName }, ''); } catch (e) {}
        }
    }
}

window.addEventListener('popstate', (e) => {
    const ws = document.getElementById('app-workspace');
    if (!currentUser || !ws || ws.style.display !== 'flex') return;
    if (isTutorialActive) endTutorial();
    switchSection((e.state && e.state.sec) ? e.state.sec : 'dashboard', { fromPop: true });
});

function updateDashboardUI() {
    const userObj = (currentUser && accounts[currentUser]) ? accounts[currentUser] : null;
    const displayName = userObj ? userObj.displayName : (currentLang === 'ar' ? 'بطل الكيمياء' : 'Student');
    const showWelcomeBack = isReturningSession || (userObj && userObj.isReturning === true);

    if (currentLang === 'ar') {
        document.getElementById('welcome-header').innerText = showWelcomeBack
            ? `مرحباً بعودتك يا ${displayName}`
            : `مرحباً بك يا ${displayName}`;
    } else {
        document.getElementById('welcome-header').innerText = showWelcomeBack
            ? `Welcome back, ${displayName}`
            : `Welcome, ${displayName}`;
    }

    document.getElementById('dash-streak').innerText = highestStreak;
    document.getElementById('dash-answers').innerText = totalAnswers;
    document.getElementById('dash-highscore').innerText = reactorHighScore;
    
    const accuracy = totalAnswers === 0 ? 0 : Math.round((totalCorrect / totalAnswers) * 100);
    document.getElementById('dash-accuracy').innerText = `${accuracy}%`;
    
    const focusContainer = document.getElementById('dash-focus');
    if (weakQuestions.length === 0) {
        focusContainer.innerHTML = `<span style="color: #10b981; font-size: 18px; font-weight: 800;">${currentLang === 'ar' ? 'لا توجد نقاط ضعف! ممتاز 🎉' : 'None yet! All clear 🎉'}</span>`;
    } else {
        focusContainer.innerHTML = weakQuestions
            .map(q => `<span class="focus-badge">${escapeHTML(getItemDisplayName(q))} (${escapeHTML(q.displaySymbol)})</span>`)
            .join('');
    }

    const practiceBtn = document.getElementById('dash-practice-btn');
    if (practiceBtn) practiceBtn.style.display = weakQuestions.length > 0 ? 'inline-flex' : 'none';
    renderDashboardLevel();
    renderDashboardTip();
}

// Level system on the dashboard: based on total correct answers
const LEVELS = [
    { min: 0,   icon: '🌱', ar: 'مبتدئ',  en: 'Beginner' },
    { min: 25,  icon: '🔭', ar: 'مستكشف', en: 'Explorer' },
    { min: 75,  icon: '⚗️', ar: 'متمكّن', en: 'Skilled' },
    { min: 150, icon: '🧠', ar: 'خبير',   en: 'Expert' },
    { min: 300, icon: '🎓', ar: 'أستاذ',  en: 'Master' },
    { min: 500, icon: '👑', ar: 'أسطورة', en: 'Legend' }
];
function renderDashboardLevel() {
    const ar = currentLang === 'ar';
    let idx = 0;
    for (let i = 0; i < LEVELS.length; i++) if (totalCorrect >= LEVELS[i].min) idx = i;
    const cur = LEVELS[idx], next = LEVELS[idx + 1] || null;
    const pct = next ? Math.round(((totalCorrect - cur.min) / (next.min - cur.min)) * 100) : 100;
    const name = ar ? cur.ar : cur.en;
    const ring = document.getElementById('dash-ring');
    if (ring) { ring.style.setProperty('--p', pct); ring.setAttribute('aria-label', (ar ? 'المستوى ' : 'Level ') + (idx + 1) + ' — ' + pct + '%'); }
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    set('dash-ring-level', idx + 1);
    set('dash-ring-name', cur.icon + ' ' + name);
    set('dash-level-chip', cur.icon + ' ' + (ar ? 'المستوى ' : 'Level ') + (idx + 1) + ' · ' + name);
    set('dash-exams', examsCompleted);
    if (next) {
        const left = next.min - totalCorrect;
        set('dash-ring-note', ar
            ? `باقي ${left} إجابة صحيحة للوصول إلى «${next.ar}»`
            : `${left} more correct answer${left === 1 ? '' : 's'} to reach ${next.en}`);
    } else {
        set('dash-ring-note', ar ? 'وصلت لأعلى مستوى! 🎉' : 'You reached the top level! 🎉');
    }
}

const STUDY_TIPS = {
    ar: [
        'احفظ التكافؤات في عائلات: Na وK وAg كلها أحادية، وCa وMg وZn وBa كلها ثنائية.',
        'انطق الرمز بصوت عالٍ وأنت تقلب البطاقة، فالسماع يثبّت المعلومة أكثر.',
        'الجلسات القصيرة أفضل من الطويلة: ذاكر 25 دقيقة ثم خذ راحة 5 دقائق باستخدام مؤقت المذاكرة.',
        'عند كتابة الصيغة بادِل التكافؤات: تكافؤ كل عنصر يصبح رقمًا صغيرًا أسفل العنصر الآخر.',
        'ابدأ بمراجعة الأشياء التي أخطأت فيها، فهي أسرع طريقة لرفع نسبة دقتك.',
        'المجموعات الذرية مثل SO₄ وOH تبقى معًا كوحدة واحدة، وتوضع بين قوسين إذا احتجت أكثر من واحدة مثل Ca(OH)₂.',
        'اختبر نفسك قبل أن تعيد القراءة: محاولة التذكّر أقوى من القراءة مرة أخرى.'
    ],
    en: [
        'Learn valencies in families: Na, K and Ag are all 1, while Ca, Mg, Zn and Ba are all 2.',
        'Say the symbol out loud as you flip a card — hearing it helps it stick.',
        'Short sessions beat long ones: try 25 minutes of focus, then a 5-minute break with the study timer.',
        'When writing a formula, swap the valencies: each element\'s valency becomes the small number under the other.',
        'Review the items you got wrong first — it is the fastest way to raise your accuracy.',
        'Atomic groups like SO₄ and OH stay together as one unit; use brackets if you need more than one, e.g. Ca(OH)₂.',
        'Test yourself before you re-read: trying to recall is stronger than reading again.'
    ]
};
function renderDashboardTip() {
    const el = document.getElementById('dash-tip-text');
    if (!el) return;
    const list = STUDY_TIPS[currentLang] || STUDY_TIPS.en;
    const dayNo = Math.floor(Date.now() / 86400000);
    el.innerText = list[dayNo % list.length];
}

function openStudyTab(sub) {
    switchSection('study');
    switchStudySubView(sub);
}
function practiceWeakSpots() {
    openStudyTab('cards');
    setFlashcardFilter('weak');
}
