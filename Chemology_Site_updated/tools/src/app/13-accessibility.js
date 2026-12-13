/* Chemology app module: Accessibility helpers (ARIA state for toggle buttons, translated labels, focus handling)
   Loaded in numeric order after common.js; all modules share one global scope. */
(function () {
    // Toggle-style buttons announce their state: aria-pressed follows the visual "active" class.
    const PRESSED = '.sub-pill, [id^="tfilter-"], [id^="fc-filter-"]';
    function syncPressed(btn) {
        btn.setAttribute('aria-pressed', (btn.classList.contains('active') || btn.classList.contains('active-filter')) ? 'true' : 'false');
    }
    const buttons = document.querySelectorAll(PRESSED);
    const mo = new MutationObserver(muts => muts.forEach(m => syncPressed(m.target)));
    buttons.forEach(b => { syncPressed(b); mo.observe(b, { attributes: true, attributeFilter: ['class'] }); });

    // Screen-reader labels that used to be English-only
    const ring = document.getElementById('dash-ring');
    if (ring) ring.setAttribute('aria-label', PAGE_LANG === 'ar' ? 'تقدّم المستوى' : 'Level progress');

    // Results dialog: move focus into it when it opens, give it back when it closes
    const modal = document.getElementById('exam-results-modal');
    if (modal) {
        let opener = null;
        new MutationObserver(() => {
            const open = getComputedStyle(modal).display !== 'none';
            if (open && !modal.contains(document.activeElement)) {
                opener = document.activeElement;
                const first = modal.querySelector('button');
                if (first) first.focus();
            } else if (!open && opener && opener.focus) { try { opener.focus(); } catch (e) {} opener = null; }
        }).observe(modal, { attributes: true, attributeFilter: ['style', 'class'] });
    }
})();
