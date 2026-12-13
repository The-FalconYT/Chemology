/* Chemology app module: Study timer
   Loaded in numeric order after common.js; all modules share one global scope. */
// --- 7. CUSTOMIZABLE STUDY TIMER SYSTEM ---
let pomoSettings = safeParseJSON(safeGetStorage('chem_pomoSettings'), {
    focusMin: 25,
    shortMin: 5,
    longMin: 15,
    longInterval: 4,
    autoStart: false
});

let pomoPhase = 'focus';
let pomoTotalSeconds = pomoSettings.focusMin * 60;
let pomoRemainingSeconds = pomoTotalSeconds;
let pomoRunning = false;
let pomoInterval = null;
let pomoCompletedFocusCount = 0;

function initPomoUI() {
    document.getElementById('set-focus-min').value = pomoSettings.focusMin;
    document.getElementById('set-short-min').value = pomoSettings.shortMin;
    document.getElementById('set-long-min').value = pomoSettings.longMin;
    document.getElementById('set-long-interval').value = pomoSettings.longInterval;
    document.getElementById('set-auto-start').checked = pomoSettings.autoStart;
    resetPomoTimer();
}

function formatTime(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function updatePomoDisplay() {
    const formatted = formatTime(pomoRemainingSeconds);
    document.getElementById('pomo-clock-display').innerText = formatted;

    const pct = pomoTotalSeconds > 0 ? (pomoRemainingSeconds / pomoTotalSeconds) * 100 : 0;
    document.getElementById('pomo-progress-bar').style.width = `${pct}%`;

    const pill = document.getElementById('nav-pomo-pill');
    if (pomoRunning) {
        pill.style.display = 'inline-block';
        pill.innerText = `⏱️ ${formatted}`;
        document.title = `${formatted} · ${baseDocTitle}`;
    } else {
        pill.style.display = 'none';
        document.title = baseDocTitle;
    }
}

function switchPomoPhase(phase) {
    clearInterval(pomoInterval);
    pomoRunning = false;
    pomoPhase = phase;

    document.querySelectorAll('.pomo-mode-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`pomo-tab-${phase}`).classList.add('active');
    document.getElementById('pomo-start-btn').innerText = currentLang === 'ar' ? '▶ بدء المؤقت' : '▶ Start Timer';

    if (phase === 'focus') {
        pomoTotalSeconds = pomoSettings.focusMin * 60;
        document.getElementById('pomo-status-label').innerText = currentLang === 'ar' ? '🧠 جلسة تركيز عميق' : '🧠 Deep Focus Session';
    } else if (phase === 'short') {
        pomoTotalSeconds = pomoSettings.shortMin * 60;
        document.getElementById('pomo-status-label').innerText = currentLang === 'ar' ? '☕ استراحة شحن قصيرة' : '☕ Short Recharge Break';
    } else {
        pomoTotalSeconds = pomoSettings.longMin * 60;
        document.getElementById('pomo-status-label').innerText = currentLang === 'ar' ? '🔋 استراحة استشفاء طويلة' : '🔋 Long Recovery Break';
    }

    pomoRemainingSeconds = pomoTotalSeconds;
    updatePomoDisplay();
}

let pomoEndTime = 0;

// Timestamp based: stays accurate when the tab is throttled or the phone screen sleeps
function pomoTick() {
    if (!pomoRunning) return;
    const left = Math.max(0, Math.ceil((pomoEndTime - Date.now()) / 1000));
    if (left !== pomoRemainingSeconds) {
        pomoRemainingSeconds = left;
        updatePomoDisplay();
    }
    if (left <= 0) completePomoPhase();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) pomoTick(); });

function togglePomoTimer() {
    const btn = document.getElementById('pomo-start-btn');
    if (pomoRunning) {
        pomoRemainingSeconds = Math.max(0, Math.ceil((pomoEndTime - Date.now()) / 1000));
        clearInterval(pomoInterval);
        pomoRunning = false;
        btn.innerText = currentLang === 'ar' ? '▶ استئناف المؤقت' : '▶ Resume Timer';
        updatePomoDisplay();
    } else {
        pomoRunning = true;
        pomoEndTime = Date.now() + pomoRemainingSeconds * 1000;
        btn.innerText = currentLang === 'ar' ? '⏸ إيقاف مؤقت' : '⏸ Pause Timer';
        updatePomoDisplay();
        clearInterval(pomoInterval);
        pomoInterval = setInterval(pomoTick, 250);
    }
}

function completePomoPhase() {
    clearInterval(pomoInterval);
    pomoRunning = false;
    playSFX('beep');
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);

    if (pomoPhase === 'focus') {
        pomoCompletedFocusCount++;
        document.getElementById('pomo-session-count').innerText = pomoCompletedFocusCount;
        if (pomoCompletedFocusCount % pomoSettings.longInterval === 0) {
            switchPomoPhase('long');
        } else {
            switchPomoPhase('short');
        }
    } else {
        switchPomoPhase('focus');
    }

    if (pomoSettings.autoStart) {
        togglePomoTimer();
    }
}

function resetPomoTimer() {
    switchPomoPhase(pomoPhase);
}

function skipPomoPhase() {
    // Skipping must NOT count as a completed focus session (it used to) and doesn't ring the alarm
    if (pomoPhase === 'focus') {
        switchPomoPhase((pomoCompletedFocusCount + 1) % pomoSettings.longInterval === 0 ? 'long' : 'short');
    } else {
        switchPomoPhase('focus');
    }
}

function savePomoSettings() {
    const fEl = document.getElementById('set-focus-min');
    const sEl = document.getElementById('set-short-min');
    const lEl = document.getElementById('set-long-min');
    const iEl = document.getElementById('set-long-interval');
    const msg = document.getElementById('pomo-save-msg');

    [fEl, sEl, lEl, iEl].forEach(el => el.classList.remove('input-error'));

    const fMin = parseInt(fEl.value, 10);
    const sMin = parseInt(sEl.value, 10);
    const lMin = parseInt(lEl.value, 10);
    const lInt = parseInt(iEl.value, 10);

    if (isNaN(fMin) || fMin < 1 || fMin > 120) {
        msg.className = 'feedback-msg feedback-wrong';
        msg.innerText = currentLang === 'ar' ? '❌ خطأ: مدة التركيز يجب أن تكون بين 1 و 120 دقيقة!' : '❌ Error: Focus duration must be between 1 and 120 minutes!';
        flagInputError(fEl, '.pomo-settings-card');
        return;
    }
    if (isNaN(sMin) || sMin < 1 || sMin > 30) {
        msg.className = 'feedback-msg feedback-wrong';
        msg.innerText = currentLang === 'ar' ? '❌ خطأ: الاستراحة القصيرة يجب أن تكون بين 1 و 30 دقيقة!' : '❌ Error: Short break must be between 1 and 30 minutes!';
        flagInputError(sEl, '.pomo-settings-card');
        return;
    }
    if (isNaN(lMin) || lMin < 1 || lMin > 60) {
        msg.className = 'feedback-msg feedback-wrong';
        msg.innerText = currentLang === 'ar' ? '❌ خطأ: الاستراحة الطويلة يجب أن تكون بين 1 و 60 دقيقة!' : '❌ Error: Long break must be between 1 and 60 minutes!';
        flagInputError(lEl, '.pomo-settings-card');
        return;
    }
    if (isNaN(lInt) || lInt < 1 || lInt > 10) {
        msg.className = 'feedback-msg feedback-wrong';
        msg.innerText = currentLang === 'ar' ? '❌ خطأ: عدد الجلسات يجب أن يكون بين 1 و 10!' : '❌ Error: Sessions interval must be between 1 and 10!';
        flagInputError(iEl, '.pomo-settings-card');
        return;
    }

    const auto = document.getElementById('set-auto-start').checked;
    pomoSettings = { focusMin: fMin, shortMin: sMin, longMin: lMin, longInterval: lInt, autoStart: auto };
    safeSetStorage('chem_pomoSettings', JSON.stringify(pomoSettings));

    switchPomoPhase(pomoPhase);
    playSFX('correct');
    msg.className = 'feedback-msg feedback-correct';
    msg.innerText = currentLang === 'ar' ? '✅ تم حفظ وتطبيق إعدادات مؤقت المذاكرة!' : '✅ Study timer settings saved & applied!';
    setTimeout(() => { msg.innerText = ''; }, 2500);
}
