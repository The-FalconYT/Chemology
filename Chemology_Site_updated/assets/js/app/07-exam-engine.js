/* Chemology app module: Exams / training hub / answer checking
   Loaded in numeric order after common.js; all modules share one global scope. */
// --- 6. EXAM ENGINE & TRAINING HUB ---
// Valencies accepted for the current valency question (several in the advanced exam for variable-valency elements, e.g. Pb: 2 and 4)
let currentAllowedValencies = [];
function launchExam(type, questionCount) {
    selectedExamType = type;
    examTotalQuestions = questionCount;
    examCurrentQuestionNum = 0;
    examCorrectCount = 0;
    examBestStreak = 0;
    streak = 0;
    document.getElementById('streak-counter').innerText = currentLang === 'ar' ? `🔥 السلسلة: 0` : `🔥 Streak: 0`;

    const quizCard = document.querySelector('.quiz-card');
    if (quizCard) quizCard.classList.remove('shake');

    const advButtons = document.querySelectorAll('.adv-mc-btn');
    advButtons.forEach(btn => {
        btn.style.display = (type === 'advanced') ? 'block' : 'none';
    });

    document.getElementById('training-hub').style.display = 'none';
    document.getElementById('quiz-arena-wrapper').style.display = 'block';
    isQuizActive = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadNextQuestion();
}

function abortExam() {
    isQuizActive = false;
    const quizCard = document.querySelector('.quiz-card');
    if (quizCard) quizCard.classList.remove('shake');
    document.getElementById('quiz-arena-wrapper').style.display = 'none';
    document.getElementById('training-hub').style.display = 'block';
    saveStats();
}

function handleNextOrSubmit() {
    if (examCurrentQuestionNum >= examTotalQuestions) {
        finishExam();
    } else {
        loadNextQuestion();
    }
}

function finishExam() {
    isQuizActive = false;
    examsCompleted++;
    saveStats();

    const pct = Math.round((examCorrectCount / examTotalQuestions) * 100);
    const missed = examTotalQuestions - examCorrectCount;

    if (pct >= 70) {
        playSFX('congrats');
    }

    let modeLabel = currentLang === 'ar' ? "الاختبار الشامل (20 س)" : "Comprehensive Mix (20 Q)";
    if (selectedExamType === 'valency') modeLabel = currentLang === 'ar' ? "إتقان التكافؤات (15 س)" : "Valency Mastery (15 Q)";
    if (selectedExamType === 'symbols_names') modeLabel = currentLang === 'ar' ? "الرموز والأسماء (15 س)" : "Symbols & Names (15 Q)";
    if (selectedExamType === 'advanced') modeLabel = currentLang === 'ar' ? "المستوى المتقدم (25 س)" : "Advanced All-Elements (25 Q)";

    let gradeTitle = currentLang === 'ar' ? "محاولة جيدة! واصل التدريب 💪" : "Solid Effort! Keep Drilling 💪";
    if (pct === 100) gradeTitle = currentLang === 'ar' ? "درجة معملية كاملة! 🏆" : "Perfect Lab Score! 🏆";
    else if (pct >= 85) gradeTitle = currentLang === 'ar' ? "إتقان استثنائي ممتاز! 🌟" : "Outstanding Mastery! 🌟";
    else if (pct >= 70) gradeTitle = currentLang === 'ar' ? "اجتياز ناجح للمعمل! 🎉" : "Congratulations! Exam Passed! 🎉";

    document.getElementById('res-exam-type').innerText = modeLabel;
    document.getElementById('res-grade-title').innerText = gradeTitle;
    document.getElementById('res-pct').innerText = `${pct}%`;
    document.getElementById('res-fraction').innerText = currentLang === 'ar'
        ? `${examCorrectCount} / ${examTotalQuestions} صحيحة`
        : `${examCorrectCount} / ${examTotalQuestions} Correct`;
    document.getElementById('res-correct-count').innerText = examCorrectCount;
    document.getElementById('res-wrong-count').innerText = missed;
    document.getElementById('res-best-streak').innerText = examBestStreak;

    document.getElementById('exam-results-modal').style.display = 'flex';
}

function closeResultsToHub() {
    document.getElementById('exam-results-modal').style.display = 'none';
    document.getElementById('quiz-arena-wrapper').style.display = 'none';
    document.getElementById('training-hub').style.display = 'block';
    updateDashboardUI();
}

function retakeCurrentExam() {
    document.getElementById('exam-results-modal').style.display = 'none';
    launchExam(selectedExamType, examTotalQuestions);
}

function normalizeChemSpelling(str) {
    return str.trim().toLowerCase()
        .replace(/ph/g, 'f')
        .replace(/aluminium/g, 'aluminum')
        .replace(/caesium/g, 'cesium')
        .replace(/sulfur/g, 'sulphur')
        .replace(/sulfate/g, 'sulphate')
        .replace(/sulfite/g, 'sulphite')
        .replace(/ألمنيوم|الالمنيوم|المونيوم/g, 'الومنيوم')
        .replace(/ماغنسيوم|الماغنسيوم/g, 'مغنسيوم')
        .replace(/^ال/, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي');
}

function stripIonCharges(str) {
    return str.trim()
        .replace(/[⁺⁻⁰¹²³⁴+-]+$/g, '')
        .replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3').replace(/₄/g, '4');
}

/* Compare answers ignoring spaces, brackets and hyphens: "Iron (II)" = "iron(ii)" = "Iron II" */
function compactAnswer(str) {
    return normalizeChemSpelling(str).replace(/[\s()\[\]\-_.,،]/g, '');
}

/* Every name that is a correct answer for an item (English + Arabic, trivial names, the anion name of a halide / oxide ...) */
function getAcceptedNames(item) {
    return [item.name, item.arName, ...(item.altNames || []), ...(item.altArNames || []), item.anionName, item.arAnionName].filter(Boolean);
}

/* Symbol answers: "Fe", "Fe2+", "Fe+2", "Fe²⁺", "SO4", "SO₄²⁻", "SO42-", "NH4+" ... are all fine.
   If the student writes a charge number it must be the right one (Fe3+ is wrong for Iron(II)). */
function symbolAnswerMatches(userAnswer, item) {
    const subs = '₀₁₂₃₄₅₆₇₈₉', sups = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    const s = userAnswer.trim()
        .replace(/[₀-₉]/g, d => String(subs.indexOf(d)))
        .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, d => String(sups.indexOf(d)))
        .replace(/⁺/g, '+').replace(/[⁻−–]/g, '-')
        .replace(/[\s^()]/g, '')
        .toLowerCase();
    const expected = item.symbol.toLowerCase();
    const useMore = item.varNormal || (typeof selectedExamType !== 'undefined' && selectedExamType === 'advanced');
    const okCharges = [Math.abs(item.charge)];
    if (useMore && item.moreVals) item.moreVals.forEach(m => { if (m.charge) okCharges.push(Math.abs(m.charge)); });
    const candidates = [{ sym: s, chg: null }];
    let m;
    if ((m = s.match(/^(.+?)[+-]$/))) candidates.push({ sym: m[1], chg: null });
    if ((m = s.match(/^(.+?)(\d)[+-]$/))) candidates.push({ sym: m[1], chg: Number(m[2]) });
    if ((m = s.match(/^(.+?)[+-](\d)$/))) candidates.push({ sym: m[1], chg: Number(m[2]) });
    return candidates.some(c => c.sym === expected && (c.chg === null || okCharges.includes(c.chg)));
}

function checkSpellingError(a, b) {
    if (a.length === 0) return b.length; if (b.length === 0) return a.length; 
    let matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i-1) == a.charAt(j-1)) matrix[i][j] = matrix[i-1][j-1];
            else matrix[i][j] = Math.min(matrix[i-1][j-1] + 1, Math.min(matrix[i][j-1] + 1, matrix[i-1][j] + 1));
        }
    }
    return matrix[b.length][a.length];
}

function triggerShake() {
    const card = document.querySelector('.quiz-card');
    if (!card) return;
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
    setTimeout(() => {
        card.classList.remove('shake');
    }, 320);
}

function showNextButton() {
    isQuestionResolved = true; 
    const nextBtn = document.getElementById('next-btn');
    nextBtn.style.display = 'inline-flex';
    
    if (examCurrentQuestionNum >= examTotalQuestions) {
        nextBtn.innerText = currentLang === 'ar' ? "إنهاء وتسليم الاختبار 🏁 (Enter)" : "Submit Test 🏁 (Enter)";
    } else {
        nextBtn.innerText = currentLang === 'ar' ? "السؤال التالي ⬅️ (Enter)" : "Next Question ➡️ (Enter)";
    }

    document.getElementById('answer-input').disabled = true;
    document.getElementById('submit-btn').disabled = true;
    document.querySelectorAll('.mc-btn').forEach(btn => btn.disabled = true);
}

function loadNextQuestion() {
    isQuestionResolved = false; 
    examCurrentQuestionNum++;

    const progressPct = ((examCurrentQuestionNum - 1) / examTotalQuestions) * 100;
    document.getElementById('exam-progress-bar').style.width = `${progressPct}%`;
    document.getElementById('exam-progress-text').innerText = currentLang === 'ar'
        ? `سؤال ${examCurrentQuestionNum} / ${examTotalQuestions}`
        : `Question ${examCurrentQuestionNum} / ${examTotalQuestions}`;

    document.getElementById('next-btn').style.display = 'none'; 
    document.getElementById('answer-input').disabled = false;
    document.getElementById('submit-btn').disabled = false;

    const activePool = (selectedExamType === 'advanced') ? allElementsPool : coreCurriculumPool;

    let availableQuestions = activePool.filter(q => q !== lastQuestion && !recentCorrectHistory.includes(q));
    if (availableQuestions.length === 0) availableQuestions = activePool.filter(q => q !== lastQuestion);
    let availableWeak = weakQuestions.filter(q => availableQuestions.includes(q));

    if (availableWeak.length > 0 && Math.random() < 0.5) {
        currentQuestion = availableWeak[Math.floor(Math.random() * availableWeak.length)];
    } else {
        currentQuestion = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
    }
    lastQuestion = currentQuestion; 

    let modeRandomizer;
    if (selectedExamType === 'valency') {
        modeRandomizer = 2;
    } else if (selectedExamType === 'symbols_names') {
        modeRandomizer = Math.floor(Math.random() * 2);
    } else {
        modeRandomizer = Math.floor(Math.random() * 3);
    }
    
    document.getElementById('question-category').innerText = getTypeDisplay(currentQuestion.type);
    document.getElementById('feedback').innerText = '';
    
    const textRow = document.getElementById('text-input-row');
    const mcRow = document.getElementById('mc-row');
    const inputField = document.getElementById('answer-input');
    const hintText = document.getElementById('hint-text');

    document.querySelectorAll('.mc-btn').forEach(btn => {
        btn.classList.remove('correct-choice', 'wrong-choice');
        btn.disabled = false;
    });

    if (modeRandomizer === 0) {
        currentMode = "askSymbol"; expectedAnswer = currentQuestion.symbol; attemptsLeft = 3;
        document.getElementById('prompt-title').innerText = currentLang === 'ar' ? `ما هو الرمز الكيميائي أو الصيغة لـ:` : `What is the chemical symbol / formula for:`;
        document.getElementById('question-name').innerText = getItemFullName(currentQuestion);
        textRow.style.display = 'flex'; mcRow.style.display = 'none'; hintText.style.display = 'block';
        hintText.innerHTML = currentLang === 'ar'
            ? `💡 نصيحة: اضغط <strong>Enter</strong> للإرسال. <span class="tries-text" id="tries-counter">المحاولات: 3</span>`
            : `💡 Tip: Hit <strong>Enter</strong> to submit. <span class="tries-text" id="tries-counter">Attempts: 3</span>`;
        inputField.value = '';
        if (window.innerWidth > 768) inputField.focus();
    } else if (modeRandomizer === 1) {
        currentMode = "askName"; expectedAnswer = currentQuestion.name; attemptsLeft = 3;
        document.getElementById('prompt-title').innerText = currentLang === 'ar' ? `ما هو اسم العنصر أو المجموعة الذرية:` : `What is the name of:`;
        document.getElementById('question-name').innerText = currentQuestion.displaySymbol; 
        textRow.style.display = 'flex'; mcRow.style.display = 'none'; hintText.style.display = 'block';
        hintText.innerHTML = currentLang === 'ar'
            ? `💡 نصيحة: اضغط <strong>Enter</strong> للإرسال. <span class="tries-text" id="tries-counter">المحاولات: 3</span>`
            : `💡 Tip: Hit <strong>Enter</strong> to submit. <span class="tries-text" id="tries-counter">Attempts: 3</span>`;
        inputField.value = '';
        if (window.innerWidth > 768) inputField.focus();
    } else {
        const isAdvExam = (selectedExamType === 'advanced');
        currentMode = "askValency"; expectedAnswer = currentQuestion.valency; attemptsLeft = 1;
        currentAllowedValencies = getItemValencyNames(currentQuestion, isAdvExam);
        // for ions named with their valency (Iron(II)) ask with the trivial name (Ferrous) so the question does not give the answer away
        const alias = currentQuestion.alias ? (currentLang === 'ar' ? currentQuestion.alias.ar : currentQuestion.alias.en) : '';
        document.getElementById('prompt-title').innerText = currentLang === 'ar' ? `ما هو تكافؤ:` : `What is the valency of:`;
        document.getElementById('question-name').innerText = `${alias || getItemDisplayName(currentQuestion)} (${currentQuestion.symbol})`;
        textRow.style.display = 'none'; mcRow.style.display = 'flex'; hintText.style.display = 'block';
        const variableNote = currentAllowedValencies.length > 1
            ? (currentLang === 'ar' ? ' ℹ️ هذا العنصر متغير التكافؤ — أي تكافؤ صحيح له يُحتسب إجابة صحيحة.' : ' ℹ️ Variable valency — any of its valencies counts as correct.')
            : '';
        hintText.innerHTML = (currentLang === 'ar'
            ? `💡 نصيحة: اختر التكافؤ الصحيح من الأزرار بالأسفل.`
            : `💡 Tip: Tap the correct valency below.`) + variableNote;
    }
}

function submitTextAnswer() {
    if (isQuestionResolved) return; 
    const input = document.getElementById('answer-input');
    const feedback = document.getElementById('feedback');
    if (input.value.trim() === '') {
        feedback.className = 'feedback-msg feedback-wrong';
        feedback.innerText = currentLang === 'ar'
            ? '⚠️ يرجى كتابة إجابتك أولاً قبل الإرسال!'
            : '⚠️ Please type an answer before submitting!';
        flagInputError(input, '.quiz-card');
        return;
    }
    input.classList.remove('input-error');
    processAnswer(input.value);
}

function processAnswer(userAnswer) {
    if (isQuestionResolved) return; 

    const feedback = document.getElementById('feedback');
    const input = document.getElementById('answer-input');
    
    let isCorrectMatch = false;
    let formattedUserAnswer = "";
    let formattedExpectedAnswer = "";
    let typoTargets = [];

    if (currentMode === "askName") {
        formattedUserAnswer = compactAnswer(userAnswer);
        formattedExpectedAnswer = compactAnswer(currentQuestion.name);
        typoTargets = getAcceptedNames(currentQuestion).map(compactAnswer);
        isCorrectMatch = typoTargets.includes(formattedUserAnswer);
    } else if (currentMode === "askSymbol") {
        formattedUserAnswer = stripIonCharges(userAnswer).toLowerCase();
        formattedExpectedAnswer = expectedAnswer.toLowerCase();
        typoTargets = [formattedExpectedAnswer];
        isCorrectMatch = symbolAnswerMatches(userAnswer, currentQuestion);
    } else {
        formattedUserAnswer = userAnswer.toLowerCase();
        formattedExpectedAnswer = expectedAnswer.toLowerCase();
        isCorrectMatch = currentAllowedValencies.includes(userAnswer);
    }

    if (currentMode === "askValency") {
        document.querySelectorAll('.mc-btn').forEach(btn => {
            const btnVal = btn.getAttribute('data-val');
            if (currentAllowedValencies.includes(btnVal)) btn.classList.add('correct-choice');
            if (btnVal === userAnswer && !isCorrectMatch) btn.classList.add('wrong-choice');
        });
    }

    if (isCorrectMatch) {
        totalAnswers++;
        totalCorrect++;
        examCorrectCount++;
        streak++;
        if (streak > highestStreak) highestStreak = streak;
        if (streak > examBestStreak) examBestStreak = streak;
        
        document.getElementById('streak-counter').innerText = currentLang === 'ar' ? `🔥 السلسلة: ${streak}` : `🔥 Streak: ${streak}`;
        feedback.className = 'feedback-msg feedback-correct';
        feedback.innerText = currentLang === 'ar'
            ? `✅ إجابة صحيحة! ${getItemDisplayName(currentQuestion)} (${currentQuestion.displaySymbol})`
            : `✅ Correct! ${getItemDisplayName(currentQuestion)} (${currentQuestion.displaySymbol})`; 
        playSFX('correct');
        
        weakQuestions = weakQuestions.filter(q => q !== currentQuestion);
        recentCorrectHistory.push(currentQuestion);
        if (recentCorrectHistory.length > 10) recentCorrectHistory.shift(); 
        
        if (examCurrentQuestionNum >= examTotalQuestions) {
            document.getElementById('exam-progress-bar').style.width = `100%`;
        }

        saveStats();
        showNextButton();
        return;
    } 

    const typoDistance = typoTargets.length
        ? Math.min(...typoTargets.map(t => checkSpellingError(formattedUserAnswer, t)))
        : Infinity;
    let allowedTypos = expectedAnswer.length >= 6 ? 2 : (expectedAnswer.length >= 4 ? 1 : 0);
    const isTypo = (typoDistance > 0 && typoDistance <= allowedTypos);

    attemptsLeft--;
    if (currentMode !== "askValency" && document.getElementById('tries-counter')) {
        document.getElementById('tries-counter').innerText = currentLang === 'ar'
            ? `المحاولات: ${attemptsLeft}`
            : `Attempts: ${attemptsLeft}`;
    }

    if (attemptsLeft > 0) {
        if (isTypo && currentMode !== "askValency") {
            feedback.className = 'feedback-msg feedback-warning';
            feedback.innerText = currentLang === 'ar'
                ? `⚠️ قريب جداً! تحقق من الإملاء وحاول مرة أخرى.`
                : `⚠️ So close! Check your spelling and try again.`;
        } else {
            triggerShake(); playSFX('wrong');
            feedback.className = 'feedback-msg feedback-wrong';
            feedback.innerText = currentLang === 'ar'
                ? `❌ إجابة خاطئة. حاول مرة أخرى!`
                : `❌ Incorrect. Try again!`;
        }
        if (currentMode !== "askValency") { input.value = ''; input.focus(); }
    } else {
        totalAnswers++;
        triggerShake(); playSFX('wrong');
        streak = 0;
        document.getElementById('streak-counter').innerText = currentLang === 'ar' ? `🔥 السلسلة: 0` : `🔥 Streak: 0`;
        feedback.className = 'feedback-msg feedback-wrong';
        
        if (currentMode === "askSymbol") {
            feedback.innerText = currentLang === 'ar'
                ? `❌ انتهت المحاولات. الرمز الصحيح هو ${currentQuestion.symbol} (${currentQuestion.displaySymbol})`
                : `❌ Out of tries. The symbol is ${currentQuestion.symbol} (${currentQuestion.displaySymbol})`;
        } else if (currentMode === "askName") {
            feedback.innerText = currentLang === 'ar'
                ? `❌ انتهت المحاولات. الاسم الصحيح هو ${getItemDisplayName(currentQuestion)}`
                : `❌ Out of tries. The name is ${getItemDisplayName(currentQuestion)}`;
        } else {
            feedback.innerText = currentLang === 'ar'
                ? `❌ إجابة خاطئة. التكافؤ الصحيح هو ${currentAllowedValencies.map(getValencyDisplay).join(' / ')} (${getItemIons(currentQuestion, selectedExamType === 'advanced').join(' / ')})`
                : `❌ Incorrect. It is ${currentAllowedValencies.map(getValencyDisplay).join(' / ')} (${getItemIons(currentQuestion, selectedExamType === 'advanced').join(' / ')})`; 
        }

        if (!weakQuestions.includes(currentQuestion)) weakQuestions.push(currentQuestion);
        if (examCurrentQuestionNum >= examTotalQuestions) {
            document.getElementById('exam-progress-bar').style.width = `100%`;
        }
        saveStats();
        showNextButton();
    }
}
