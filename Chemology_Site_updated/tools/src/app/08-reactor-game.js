/* Chemology app module: Valency Overcharge mini-game
   Loaded in numeric order after common.js; all modules share one global scope. */
// ============================================================================
// 6.5 MINI-GAME ENGINE: تحدي فرط الشحنة (VALENCY REACTOR BLITZ)
// ============================================================================
let isReactorActive = false;
let reactorTimer = null;
let reactorTimeLeft = 60;
let reactorEndTime = 0;
let reactorScore = 0;
let reactorComboStreak = 0;
let reactorMultiplier = 1;
let reactorLives = 3;
let reactorCurrentItem = null;
let reactorQuestionType = 'valency';
let reactorChoicesList = [];
let reactorCorrectValue = '';
let reactorDoubleActive = false;
let reactorPowerupsUsed = { freeze: false, hint: false, double: false };

function updateReactorHUD() {
    const scoreEl = document.getElementById('reactor-score');
    if (!scoreEl) return;
    scoreEl.innerText = reactorScore;
    document.getElementById('reactor-combo').innerText = `${reactorMultiplier}x`;
    const hearts = '❤️'.repeat(Math.max(0, reactorLives)) + '🖤'.repeat(Math.max(0, 3 - reactorLives));
    document.getElementById('reactor-time-text').innerText = `${reactorTimeLeft}s`;
    document.getElementById('reactor-lives-hearts').innerText = hearts;
    document.getElementById('reactor-best').innerText = reactorHighScore;

    const pct = Math.max(0, Math.min(100, (reactorTimeLeft / 60) * 100));
    document.getElementById('reactor-stability-bar').style.width = `${pct}%`;
}

function startReactorGame() {
    isReactorActive = true;
    reactorTimeLeft = 60;
    reactorScore = 0;
    reactorComboStreak = 0;
    reactorMultiplier = 1;
    reactorLives = 3;
    reactorDoubleActive = false;
    reactorPowerupsUsed = { freeze: false, hint: false, double: false };

    ['freeze', 'hint', 'double'].forEach(p => {
        const btn = document.getElementById(`pwr-${p}`);
        if (btn) btn.disabled = false;
    });

    document.getElementById('reactor-start-panel').style.display = 'none';
    document.getElementById('reactor-play-stage').style.display = 'block';
    document.getElementById('reactor-live-feedback').innerText = '';

    updateReactorHUD();
    loadNextReactorPrompt();

    clearInterval(reactorTimer);
    reactorEndTime = Date.now() + 60000;
    reactorTimer = setInterval(() => {
        if (!isReactorActive) return;
        const left = Math.max(0, Math.ceil((reactorEndTime - Date.now()) / 1000));
        if (left !== reactorTimeLeft) {
            reactorTimeLeft = left;
            updateReactorHUD();
        }
        if (left <= 0) endReactorGame('time');
    }, 250);
}

function stopReactorGame() {
    if (!isReactorActive) return;
    clearInterval(reactorTimer);
    isReactorActive = false;
    document.getElementById('reactor-play-stage').style.display = 'none';
    document.getElementById('reactor-start-panel').style.display = 'flex';
}

function loadNextReactorPrompt() {
    if (!isReactorActive) return;

    // the arcade game covers the normal curriculum only, so advanced-only weak items (variable valency) are not used here
    const reactorWeak = weakQuestions.filter(q => coreCurriculumPool.includes(q));
    if (reactorWeak.length > 0 && Math.random() < 0.35) {
        reactorCurrentItem = reactorWeak[Math.floor(Math.random() * reactorWeak.length)];
    } else {
        reactorCurrentItem = coreCurriculumPool[Math.floor(Math.random() * coreCurriculumPool.length)];
    }

    reactorQuestionType = Math.random() < 0.55 ? 'valency' : 'symbol';

    const orbSym = document.getElementById('reactor-orb-sym');
    const qTypeEl = document.getElementById('reactor-q-type');
    const qTitleEl = document.getElementById('reactor-q-title');

    if (reactorQuestionType === 'valency') {
        orbSym.innerText = reactorCurrentItem.symbol;
        qTypeEl.innerText = currentLang === 'ar'
            ? '⚡ حدّد التكافؤ الصحيح لهذا العنصر / المجموعة الذرية:'
            : '⚡ Select the correct Valency for this item:';
        qTitleEl.innerText = `${getItemDisplayName(reactorCurrentItem)} (${reactorCurrentItem.symbol})`;
        reactorCorrectValue = reactorCurrentItem.valency;

        const allValencies = ["Monovalent", "Divalent", "Trivalent", "Tetravalent"];
        const wrongVals = allValencies.filter(v => v !== reactorCorrectValue);
        wrongVals.sort(() => Math.random() - 0.5);
        reactorChoicesList = [reactorCorrectValue, ...wrongVals.slice(0, 3)];
        reactorChoicesList.sort(() => Math.random() - 0.5);
    } else {
        orbSym.innerText = '🧪';
        qTypeEl.innerText = currentLang === 'ar'
            ? '🔍 اختر الرمز الكيميائي أو الصيغة الصحيحة لـ:'
            : '🔍 Select the matching Symbol / Formula for:';
        qTitleEl.innerText = getItemDisplayName(reactorCurrentItem);
        reactorCorrectValue = reactorCurrentItem.displaySymbol;

        const wrongPool = [...new Set(coreCurriculumPool
            .filter(i => i.id !== reactorCurrentItem.id && i.displaySymbol !== reactorCurrentItem.displaySymbol)
            .map(i => i.displaySymbol))];
        wrongPool.sort(() => Math.random() - 0.5);
        reactorChoicesList = [reactorCorrectValue, ...wrongPool.slice(0, 3)];
        reactorChoicesList.sort(() => Math.random() - 0.5);
    }

    renderReactorChoices();
}

function renderReactorChoices() {
    const container = document.getElementById('reactor-choices');
    container.innerHTML = reactorChoicesList.map((choiceVal, idx) => {
        let displayLabel = choiceVal;
        if (reactorQuestionType === 'valency') {
            const numMap = VALENCY_NUMBER;
            displayLabel = currentLang === 'ar'
                ? `${valencyArMap[choiceVal]} (${numMap[choiceVal]})`
                : `${choiceVal} (${numMap[choiceVal]})`;
        }
        return `
            <button class="reactor-choice-btn" data-rchoice="${escapeHTML(choiceVal)}" onclick="handleReactorChoice('${choiceVal}')">
                <span>${escapeHTML(displayLabel)}</span>
                <span class="key-hint">[${idx + 1}]</span>
            </button>
        `;
    }).join('');
}

function handleReactorChoice(selectedVal) {
    if (!isReactorActive) return;
    const fb = document.getElementById('reactor-live-feedback');
    totalAnswers++;

    if (selectedVal === reactorCorrectValue) {
        playSFX('correct');
        totalCorrect++;
        reactorComboStreak++;
        streak++;
        if (streak > highestStreak) highestStreak = streak;

        if (reactorComboStreak >= 12) reactorMultiplier = 8;
        else if (reactorComboStreak >= 8) reactorMultiplier = 4;
        else if (reactorComboStreak >= 4) reactorMultiplier = 2;
        else reactorMultiplier = 1;

        const basePts = 100 * reactorMultiplier * (reactorDoubleActive ? 2 : 1);
        reactorScore += basePts;
        reactorDoubleActive = false;

        if (reactorScore > reactorHighScore) {
            reactorHighScore = reactorScore;
        }

        weakQuestions = weakQuestions.filter(q => q !== reactorCurrentItem);

        fb.className = 'feedback-msg feedback-correct';
        fb.innerText = currentLang === 'ar'
            ? `✅ ممتاز! +${basePts} نقطة (${getItemDisplayName(reactorCurrentItem)} : ${reactorCurrentItem.displaySymbol})`
            : `✅ Stable! +${basePts} pts (${getItemDisplayName(reactorCurrentItem)} : ${reactorCurrentItem.displaySymbol})`;

        saveStats();
        updateReactorHUD();
        loadNextReactorPrompt();
    } else {
        playSFX('wrong');
        reactorComboStreak = 0;
        reactorMultiplier = 1;
        reactorDoubleActive = false;
        reactorLives--;

        if (!weakQuestions.includes(reactorCurrentItem)) {
            weakQuestions.push(reactorCurrentItem);
        }

        const box = document.getElementById('reactor-arcade-box');
        box.classList.remove('shake');
        void box.offsetWidth;
        box.classList.add('shake');
        setTimeout(() => box.classList.remove('shake'), 320);

        fb.className = 'feedback-msg feedback-wrong';
        fb.innerText = currentLang === 'ar'
            ? `❌ خطأ! الإجابة الصحيحة لـ ${getItemDisplayName(reactorCurrentItem)} هي (${reactorCurrentItem.displaySymbol} — ${valencyArMap[reactorCurrentItem.valency]})`
            : `❌ Instability! ${getItemDisplayName(reactorCurrentItem)} is (${reactorCurrentItem.displaySymbol} — ${reactorCurrentItem.valency})`;

        saveStats();
        updateReactorHUD();

        if (reactorLives <= 0) {
            endReactorGame('lives');
        } else {
            loadNextReactorPrompt();
        }
    }
}

function useReactorPowerup(type) {
    if (!isReactorActive || reactorPowerupsUsed[type]) return;
    reactorPowerupsUsed[type] = true;
    document.getElementById(`pwr-${type}`).disabled = true;

    const fb = document.getElementById('reactor-live-feedback');
    if (type === 'freeze') {
        reactorEndTime = Math.min(reactorEndTime + 7000, Date.now() + 60000);
        reactorTimeLeft = Math.max(0, Math.ceil((reactorEndTime - Date.now()) / 1000));
        updateReactorHUD();
        fb.className = 'feedback-msg feedback-correct';
        fb.innerText = currentLang === 'ar' ? '❄️ تم تبريد المفاعل بالنيتروجين المسال (+7 ثوانٍ)!' : '❄️ Liquid Nitrogen deployed (+7 seconds)!';
    } else if (type === 'hint') {
        const buttons = Array.from(document.querySelectorAll('.reactor-choice-btn'));
        const wrongBtns = buttons.filter(b => b.getAttribute('data-rchoice') !== reactorCorrectValue);
        wrongBtns.slice(0, 2).forEach(b => {
            b.disabled = true;
            b.style.opacity = '0.25';
        });
        fb.className = 'feedback-msg feedback-warning';
        fb.innerText = currentLang === 'ar' ? '💡 الكاشف الطيفي استبعد إجابتين خاطئتين!' : '💡 Spectrometer eliminated 2 wrong answers!';
    } else if (type === 'double') {
        reactorDoubleActive = true;
        fb.className = 'feedback-msg feedback-warning';
        fb.innerText = currentLang === 'ar' ? '⚡ الشحنة المضاعفة نشطة! السؤال القادم بضعف النقاط (2x)!' : '⚡ Overcharge active! Next correct answer grants 2x points!';
    }
}

function endReactorGame(reason) {
    clearInterval(reactorTimer);
    isReactorActive = false;

    if (reactorScore > reactorHighScore) {
        reactorHighScore = reactorScore;
    }
    saveStats();
    updateReactorHUD();

    if (reactorScore >= 800) playSFX('correct');
    else playSFX('beep');

    document.getElementById('reactor-play-stage').style.display = 'none';
    document.getElementById('reactor-start-panel').style.display = 'flex';

    const titleEl = document.getElementById('reactor-menu-title');
    const descEl = document.getElementById('reactor-menu-desc');
    const btnEl = document.getElementById('reactor-launch-btn');

    if (currentLang === 'ar') {
        titleEl.innerText = reason === 'time'
            ? `⏱️ انتهى وقت المفاعل! نقاطك: ${reactorScore}`
            : `💥 نفدت دروع الحماية! نقاطك: ${reactorScore}`;
        descEl.innerText = `أعلى رقم قياسي لك في المفاعل هو ${reactorHighScore} نقطة. تم حفظ العناصر التي أخطأت بها في لوحة التحكم لمراجعتها!`;
        btnEl.innerText = '🔄 العب جولة جديدة الآن';
    } else {
        titleEl.innerText = reason === 'time'
            ? `⏱️ Time Is Up! Final Score: ${reactorScore}`
            : `💥 Shields Depleted! Final Score: ${reactorScore}`;
        descEl.innerText = `Your personal Overcharge High Score is ${reactorHighScore} pts. Any missed elements have been added to your Dashboard focus list!`;
        btnEl.innerText = '🔄 Play Another Round';
    }
}
