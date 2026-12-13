/* Chemology app module: Student stats, cloud sync scheduling, workspace entry, logout, reset
   Loaded in numeric order after common.js; all modules share one global scope. */
let baseDocTitle = document.title;
let selectedExamType = 'mix';
let examTotalQuestions = 15;
let examCurrentQuestionNum = 0;
let examCorrectCount = 0;
let examBestStreak = 0;

let currentQuestion = null;
let lastQuestion = null; 
let currentMode = ""; 
let expectedAnswer = "";
let streak = 0;
let attemptsLeft = 3;
let isQuestionResolved = false; 
let isQuizActive = false;
let isFlashcardsActive = false;
let isAnimatingCard = false;
let isTutorialActive = false;
let justSwipedCard = false;

let recentCorrectHistory = []; 
let highestStreak = 0;
let totalAnswers = 0;
let totalCorrect = 0;
let examsCompleted = 0;
let reactorHighScore = 0;
let weakQuestions = [];


function loadUserStats() {
    if (!currentUser || !accounts[currentUser]) return;
    const userData = accounts[currentUser];
    highestStreak = userData.highestStreak || 0;
    totalAnswers = userData.totalAnswers || 0;
    totalCorrect = userData.totalCorrect || 0;
    examsCompleted = userData.examsCompleted || 0;
    reactorHighScore = userData.reactorHighScore || 0;
    const savedWeak = Array.isArray(userData.weakNames) ? userData.weakNames : [];
    weakQuestions = chemistryData.filter(q => savedWeak.includes(q.name));
}

function saveStats() {
    if (!currentUser || !accounts[currentUser]) return;
    accounts[currentUser].highestStreak = highestStreak;
    accounts[currentUser].totalAnswers = totalAnswers;
    accounts[currentUser].totalCorrect = totalCorrect;
    accounts[currentUser].examsCompleted = examsCompleted;
    accounts[currentUser].reactorHighScore = reactorHighScore;
    accounts[currentUser].weakNames = weakQuestions.map(q => q.name);
    safeSetStorage('chem_accounts', JSON.stringify(accounts));
    scheduleCloudSync();
}

// Local save is instant; the cloud upload is batched (was: one network request per answer)
let cloudSyncTimer = null;
function scheduleCloudSync() {
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(flushCloudSync, 3000);
}
function flushCloudSync() {
    if (cloudSyncTimer === null) return;
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = null;
    if (currentUser && accounts[currentUser]) syncAccountToCloud(currentUser, accounts[currentUser]);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) flushCloudSync(); });
window.addEventListener('pagehide', flushCloudSync);


let isReturningSession = false;

function enterWorkspace() {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
    }
    document.getElementById('app-workspace').style.display = 'flex';
    window.scrollTo(0, 0);
    fillDrawerUser();

    renderStudyTables();
    initFlashcards();
    populateFormulaBuilder();
    updateDashboardUI();
    try { history.replaceState({ sec: 'dashboard' }, ''); } catch (e) {}
    switchSection('dashboard', { silent: true });

    const userObj = currentUser && accounts[currentUser];
    if (userObj && !userObj.hasSeenTutorial) {
        setTimeout(() => startTutorial(false), 450);
    }
}

function logoutUser() {
    if (isTutorialActive) endTutorial();
    flushCloudSync();
    toggleNavMenu(false);
    if (typeof stopReactorGame === 'function') stopReactorGame();
    isQuizActive = false;
    isFlashcardsActive = false;
    currentUser = null;
    safeRemoveStorage('chem_currentUser');
    streak = 0;
    try { if (window.firebase && firebase.apps && firebase.apps.length) firebase.auth().signOut(); } catch (e) {}
    // Back to the landing page (same language)
    location.href = SITE_BASE + PAGE_LANG + '/';
}

function resetStats() {
    const confirmMsg = currentLang === 'ar'
        ? 'هل أنت متأكد من تصفير جميع إحصائياتك؟'
        : 'Are you sure you want to reset all your stats?';
    if (!confirm(confirmMsg)) return;
    highestStreak = 0; totalAnswers = 0; totalCorrect = 0; examsCompleted = 0; reactorHighScore = 0; weakQuestions = []; streak = 0;
    saveStats();
    updateDashboardUI();
}
