/* Chemology app module: Touch swipe + keyboard shortcuts
   Loaded in numeric order after common.js; all modules share one global scope. */
// Smooth Mobile Touch-Swipe for Flashcards (with Tap-vs-Swipe guard)
let touchStartX = 0;
let touchStartY = 0;
const fcStage = document.querySelector('.fc-deck-stage');
if (fcStage) {
    fcStage.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });
    fcStage.addEventListener('touchend', e => {
        const diffX = e.changedTouches[0].screenX - touchStartX;
        const diffY = e.changedTouches[0].screenY - touchStartY;
        if (Math.abs(diffX) > 50 && Math.abs(diffX) > Math.abs(diffY)) {
            justSwipedCard = true;
            setTimeout(() => { justSwipedCard = false; }, 280);
            if (diffX < 0) nextFlashcard();
            else prevFlashcard();
        }
    }, { passive: true });
}



window.addEventListener('keydown', function(event) {
    if (isTutorialActive) {
        if ([' ', 'PageDown', 'PageUp', 'Home', 'End', 'ArrowUp', 'ArrowDown', 'Enter'].includes(event.key)) event.preventDefault();
        if (event.key === 'Escape') endTutorial();
        else if (event.key === 'Enter') nextTutorialStep();
        else if (event.key === 'ArrowRight') {
            currentLang === 'ar' ? prevTutorialStep() : nextTutorialStep();
        } else if (event.key === 'ArrowLeft') {
            currentLang === 'ar' ? nextTutorialStep() : prevTutorialStep();
        }
        return;
    }

    // Keyboard Shortcuts (1, 2, 3, 4) for Valency Overcharge Mini-Game
    if (isReactorActive) {
        if (['1', '2', '3', '4'].includes(event.key)) {
            const idx = parseInt(event.key) - 1;
            const btns = document.querySelectorAll('.reactor-choice-btn');
            if (btns[idx] && !btns[idx].disabled) {
                const val = btns[idx].getAttribute('data-rchoice');
                handleReactorChoice(val);
            }
        }
        return;
    }

    if (isFlashcardsActive) {
        if (event.code === 'Space') {
            event.preventDefault();
            flipFlashcard();
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            nextFlashcard();
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            prevFlashcard();
        }
        return;
    }

    if (!isQuizActive) return;

    if (event.key === 'Enter') {
        event.preventDefault(); 
        if (isQuestionResolved) {
            handleNextOrSubmit(); 
        } else if (currentMode !== "askValency") {
            submitTextAnswer(); 
        }
        return;
    }

    if (!isQuestionResolved && currentMode === "askValency") {
        if (event.key === '1') processAnswer('Monovalent');
        if (event.key === '2') processAnswer('Divalent');
        if (event.key === '3') processAnswer('Trivalent');
        if (selectedExamType === 'advanced') {
            if (event.key === '4') processAnswer('Tetravalent');
            if (event.key === '5') processAnswer('Pentavalent');
            if (event.key === '6') processAnswer('Hexavalent');
        }
    }
});
