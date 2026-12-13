/* Chemology app module: Page boot (runs after every other app module is loaded)
   Loaded in numeric order after common.js; all modules share one global scope. */
// Initial Boot (the app page requires a signed-in student)
initPomoUI();
applyLanguage();
if (!hasValidSession()) {
    location.replace(SITE_BASE + PAGE_LANG + '/login/' + location.search);
} else {
    isReturningSession = accounts[currentUser].isReturning === true;
    loadUserStats();
    enterWorkspace();
    openDeepLink();
}

// Landing-page feature cards link here as /app/?go=game|lab|cards|exams
function openDeepLink() {
    let go = '';
    try { go = new URLSearchParams(location.search).get('go') || ''; } catch (e) {}
    if (!go) return;
    if (go === 'settings') { location.replace(SITE_BASE + PAGE_LANG + '/settings/'); return; }
    if (go === 'game') switchSection('minigame', { silent: true });
    else if (go === 'study') switchSection('study', { silent: true });
    else if (go === 'timer') switchSection('pomodoro', { silent: true });
    else if (go === 'tour') { switchSection('dashboard', { silent: true }); setTimeout(() => startTutorial(true), 450); }
    else if (go === 'lab') { switchSection('study', { silent: true }); switchStudySubView('builder'); }
    else if (go === 'cards') { switchSection('study', { silent: true }); switchStudySubView('cards'); }
    else if (go === 'exams') switchSection('training', { silent: true });
    try { history.replaceState({ sec: 'dashboard' }, '', location.pathname); } catch (e) {}
}
