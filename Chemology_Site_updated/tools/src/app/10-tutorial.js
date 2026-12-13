/* Chemology app module: Guided tour (spotlight tutorial)
   Loaded in numeric order after common.js; all modules share one global scope. */
// --- 8. INTERACTIVE SPOTLIGHT TUTORIAL SYSTEM (MOBILE-SAFE POSITIONING) ---
let currentTutorialStep = 0;

const tutorialSteps = [
    {
        section: 'dashboard',
        subView: null,
        targetId: 'welcome-header',
        enTitle: 'Welcome to Chemology!',
        enDesc: 'Your interactive 9th-grade chemistry workspace. This quick tour will walk you through every tool and game in under 45 seconds!',
        arTitle: 'مرحباً بك في كميولوجي!',
        arDesc: 'مساحة العمل التفاعلية لكيمياء الصف الثالث الإعدادي. ستأخذك هذه الجولة السريعة في استعراض كافة أدوات وألعاب المنصة!'
    },
    {
        section: 'dashboard',
        subView: null,
        targetId: 'dash-stats-grid',
        enTitle: '📊 Live Mastery & Overcharge Stats',
        enDesc: 'Monitor your highest winning streak, total questions answered, accuracy percentage, and your Valency Overcharge high score.',
        arTitle: '📊 تتبع الإتقان وأعلى النقاط',
        arDesc: 'راقب أعلى سلسلة إجابات صحيحة، إجمالي الأسئلة المجابة، نسبة الدقة، وأعلى نقاط حققتها في لعبة فرط الشحنة.'
    },
    {
        section: 'dashboard',
        subView: null,
        targetId: 'dash-focus-panel',
        enTitle: '⚠️ Smart Weakness Recovery',
        enDesc: 'Any elements or atomic groups you miss during exams or inside the mini-game are cataloged here for targeted practice.',
        arTitle: '⚠️ المعالجة الذكية لنقاط الضعف',
        arDesc: 'أي عناصر أو مجموعات ذرية تخطئ فيها أثناء الاختبارات أو داخل اللعبة يتم حفظها هنا للتركيز عليها حتى تتقنها.'
    },
    {
        section: 'study',
        subView: 'tables',
        targetId: 'study-table-controls',
        enTitle: '📋 Curriculum Reference Tables',
        enDesc: 'Browse Essential Elements, Atomic Groups, and the 30-element master table aligned with the school science book.',
        arTitle: '📋 الجداول المرجعية لكتاب العلوم',
        arDesc: 'تصفح العناصر الأساسية والمجموعات الذرية والجدول الشامل (30 عنصراً) المطابق لمصطلحات كتاب العلوم المدرسي.'
    },
    {
        section: 'study',
        subView: 'cards',
        targetId: 'fc-deck-stage',
        enTitle: '🃏 Flashcards',
        enDesc: 'Drill curriculum items with flashcards. Tap to flip between symbol and name, and swipe or tap buttons to deal cards. Each color is one valency.',
        arTitle: '🃏 بطاقات التذكر',
        arDesc: 'تدرب ببطاقات تفاعلية أنيقة. اضغط على البطاقة لقلبها، واسحب يميناً أو يساراً للتنقل بين البطاقات.'
    },
    {
        section: 'study',
        subView: 'builder',
        targetId: 'formula-builder-card',
        enTitle: '⚗️ Interactive Valency Swap Lab',
        enDesc: 'Select any positive ion and negative ion to watch their valencies cross over step-by-step into a correct chemical formula.',
        arTitle: '⚗️ مختبر تبادل التكافؤات (طريقة المقص)',
        arDesc: 'اختر أيوناً موجباً وسالباً لمشاهدة خطوات تبديل التكافؤات واختصارها وتكوين الصيغة الكيميائية الصحيحة.'
    },
    {
        section: 'training',
        subView: null,
        targetId: 'training-modes-grid',
        enTitle: '📝 4 Specialized Exam Modes',
        enDesc: 'Choose from Valency MCQs, Written Symbol Recall, Comprehensive Mix, or the Advanced 25-Question All-Elements challenge!',
        arTitle: '📝 4 أنماط اختبارات تخصصية',
        arDesc: 'اختر بين اختبار التكافؤات، الاستدعاء الكتابي، الاختبار الشامل، أو تحدي الـ 25 سؤالاً للمستوى المتقدم!'
    },
    {
        section: 'minigame',
        subView: null,
        targetId: 'reactor-arcade-box',
        enTitle: '🎮 Valency Overcharge Blitz Mini-Game',
        enDesc: 'Race against a 60-second clock to stabilize the reactor! Build up to an 8x combo multiplier and use lab power-ups to set new records.',
        arTitle: '🎮 تحدي فرط الشحنة',
        arDesc: 'تدرّب على عناصر المنهج بالبطاقات. اضغط لقلب البطاقة بين الرمز والاسم، واسحب أو استخدم الأزرار للتنقل. كل لون يمثل تكافؤاً معيناً.'
    },
    {
        section: 'pomodoro',
        subView: null,
        targetId: 'pomo-main-card',
        enTitle: '⏱️ Study Timer & Customization',
        enDesc: 'Stay focused with customizable study sessions and breaks. The timer stays active across the entire site. Good luck!',
        arTitle: '⏱️ مؤقت المذاكرة وتنظيم الوقت',
        arDesc: 'حافظ على تركيزك مع جلسات مذاكرة وفترات راحة قابلة للتخصيص بالكامل. أنت الآن جاهز تماماً للانطلاق!'
    }
];

let tutorialOrigin = 'dashboard';
let tutorialOriginSub = 'tables';

function startTutorial(manualTrigger) {
    toggleNavMenu(false);
    const activeSec = document.querySelector('.app-section.active');
    tutorialOrigin = activeSec ? activeSec.id.replace('view-', '') : 'dashboard';
    tutorialOriginSub = document.getElementById('study-builder-view').style.display === 'block' ? 'builder'
        : (document.getElementById('study-cards-view').style.display === 'block' ? 'cards' : 'tables');
    isTutorialActive = true;
    currentTutorialStep = 0;
    document.documentElement.classList.add('tour-active');
    document.getElementById('tutorial-overlay').style.display = 'block';
    renderTutorialStep();
}

function endTutorial() {
    isTutorialActive = false;
    document.documentElement.classList.remove('tour-active');
    document.getElementById('tutorial-overlay').style.display = 'none';
    if (currentUser && accounts[currentUser]) {
        accounts[currentUser].hasSeenTutorial = true;
        saveStats();
        switchStudySubView(tutorialOriginSub || 'tables');   // the tour walks through all study sub-views; put it back
        switchSection(tutorialOrigin || 'dashboard', { silent: true });
        window.scrollTo(0, 0);
    }
}

function nextTutorialStep() {
    if (currentTutorialStep < tutorialSteps.length - 1) {
        currentTutorialStep++;
        renderTutorialStep();
    } else {
        endTutorial();
    }
}

function prevTutorialStep() {
    if (currentTutorialStep > 0) {
        currentTutorialStep--;
        renderTutorialStep();
    }
}

// The user can't scroll while the tour talks (touch, wheel & keys are blocked; only the tour moves the page)
function tutorialBlockScroll(e) {
    if (!isTutorialActive) return;
    const pop = document.getElementById('tutorial-popover');
    if (pop && e.target && pop.contains(e.target) && pop.scrollHeight > pop.clientHeight + 1) return;
    if (e.cancelable) e.preventDefault();
}
document.addEventListener('touchmove', tutorialBlockScroll, { passive: false });
document.addEventListener('wheel', tutorialBlockScroll, { passive: false });

function positionTutorialElements(allowScroll) {
    if (!isTutorialActive) return;
    const step = tutorialSteps[currentTutorialStep];
    const targetEl = document.getElementById(step.targetId);
    const spotlight = document.getElementById('tutorial-spotlight');
    const popover = document.getElementById('tutorial-popover');
    if (!targetEl || !spotlight || !popover) return;

    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const isMobile = vw <= 768;
    const isFixedTarget = getComputedStyle(targetEl).position === 'fixed';

    // On phones the explanation is a bottom sheet (top sheet when the target is the bottom tab bar)
    popover.classList.toggle('tut-sheet', isMobile);
    const firstRect = targetEl.getBoundingClientRect();
    if (!firstRect.width && !firstRect.height) return;
    const sheetOnTop = isMobile && isFixedTarget && firstRect.top > vh / 2;
    popover.classList.toggle('tut-top', sheetOnTop);

    const popH = popover.getBoundingClientRect().height;
    const nav = document.querySelector('.app-navbar');
    const topLimit = (nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0) + 8;
    const bottomLimit = (isMobile && !sheetOnTop) ? (vh - popH - 20) : (vh - 8);

    let rect = firstRect;
    const pad = 8;
    if (allowScroll && !isFixedTarget) {
        // place the target inside the free area between the top bar and the explanation
        const availH = bottomLimit - topLimit;
        const wanted = Math.min(rect.height + pad * 2, availH);
        const desiredTop = topLimit + Math.max(0, (availH - wanted) / 2) + pad;
        const delta = rect.top - desiredTop;
        if (Math.abs(delta) > 2) {
            window.scrollBy(0, delta);        // instant on purpose: smooth scrolling raced with the spotlight
            rect = targetEl.getBoundingClientRect();
        }
    }

    let top = rect.top - pad;
    let bottom = rect.bottom + pad;
    top = Math.max(top, isFixedTarget ? 6 : topLimit - 6);
    bottom = Math.min(bottom, isFixedTarget ? vh - 6 : bottomLimit);
    if (bottom - top < 24) bottom = top + 24;
    const left = Math.max(6, rect.left - pad);
    const right = Math.min(vw - 6, rect.right + pad);
    const width = Math.max(24, right - left);
    const height = bottom - top;

    spotlight.style.top = `${top}px`;
    spotlight.style.left = `${left}px`;
    spotlight.style.width = `${width}px`;
    spotlight.style.height = `${height}px`;

    if (isMobile) {
        popover.style.top = '';
        popover.style.left = '';
    } else {
        const popW = popover.getBoundingClientRect().width || Math.min(390, vw - 24);
        let popLeft = left + (width / 2) - (popW / 2);
        popLeft = Math.max(12, Math.min(vw - popW - 12, popLeft));
        let popTop = top + height + 14;
        if (popTop + popH > vh - 12) {
            if (top - popH - 14 >= 12) popTop = top - popH - 14;
            else popTop = Math.max(12, vh - popH - 16);
        }
        popover.style.top = `${popTop}px`;
        popover.style.left = `${popLeft}px`;
    }
}

function renderTutorialStep() {
    const step = tutorialSteps[currentTutorialStep];

    switchSection(step.section, { silent: true });
    if (step.section === 'study' && step.subView) {
        switchStudySubView(step.subView);
    }

    const totalSteps = tutorialSteps.length;
    document.getElementById('tut-step-badge').innerText = currentLang === 'ar'
        ? `خطوة ${currentTutorialStep + 1} / ${totalSteps}`
        : `Step ${currentTutorialStep + 1} / ${totalSteps}`;

    document.getElementById('tut-skip-btn').innerText = currentLang === 'ar' ? 'تخطي الجولة ✖' : 'Skip Tour ✖';
    document.getElementById('tut-title').innerHTML = currentLang === 'ar' ? step.arTitle : step.enTitle.replace(/Chemology/g, '<span class="brand-word">Chemology</span>');   // static trusted strings
    document.getElementById('tut-desc').innerText = currentLang === 'ar' ? step.arDesc : step.enDesc;

    const prevBtn = document.getElementById('tut-prev-btn');
    prevBtn.style.display = currentTutorialStep === 0 ? 'none' : 'inline-flex';
    prevBtn.innerText = currentLang === 'ar' ? '➡️ السابق' : '⬅ Back';

    document.getElementById('tut-next-btn').innerText = currentTutorialStep === totalSteps - 1
        ? (currentLang === 'ar' ? 'إنهاء الجولة 🚀' : 'Finish Tour 🚀')
        : (currentLang === 'ar' ? 'التالي ⬅️' : 'Next ➡');

    const dotsContainer = document.getElementById('tut-dots');
    dotsContainer.innerHTML = tutorialSteps.map((_, idx) =>
        `<div class="tut-dot ${idx === currentTutorialStep ? 'active' : ''}"></div>`
    ).join('');

    // 1st pass right away, 2nd pass after the section's fade-in animation has settled
    requestAnimationFrame(() => positionTutorialElements(true));
    setTimeout(() => positionTutorialElements(true), 320);
}

window.addEventListener('resize', () => {
    if (isTutorialActive) positionTutorialElements(true);
});
