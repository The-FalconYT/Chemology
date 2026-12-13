/* Chemology app module: Study vault: reference tables and flashcards
   Loaded in numeric order after common.js; all modules share one global scope. */
// --- 5. STUDY VAULT: REFERENCE TABLES, FLASHCARDS & FORMULA BUILDER ---
let currentTableValencyFilter = 'all';
let flashcardDeck = [...coreCurriculumPool];
let fcIndex = 0;
let currentFcFilter = 'core';

function switchStudySubView(subView) {
    ['tables', 'cards', 'builder'].forEach(v => {
        const btn = document.getElementById(`sub-tab-${v}`);
        if (btn) btn.classList.toggle('active', v === subView);
    });
    document.getElementById('study-tables-view').style.display = subView === 'tables' ? 'block' : 'none';
    document.getElementById('study-cards-view').style.display = subView === 'cards' ? 'block' : 'none';
    document.getElementById('study-builder-view').style.display = subView === 'builder' ? 'block' : 'none';

    isFlashcardsActive = (subView === 'cards');
    if (subView === 'tables') renderStudyTables();
    if (subView === 'cards') setFlashcardFilter(currentFcFilter);
    if (subView === 'builder') updateFormulaBuilder();
}

function setTableValencyFilter(valency) {
    currentTableValencyFilter = valency;
    ['all', ...VALENCY_ORDER].forEach(v => {
        const btn = document.getElementById(`tfilter-${v}`);
        if (btn) btn.classList.toggle('active-filter', v === valency);
    });
    renderStudyTables();
}

function renderStudyTables() {
    const searchInput = document.getElementById('table-search-input');
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();

    // adv = advanced context: the all-elements table shows every valency / ion of an element, the normal tables only the primary one
    const matchesFilter = (item, adv) => {
        const matchesValency = (currentTableValencyFilter === 'all' || getItemValencyNames(item, adv).includes(currentTableValencyFilter));
        const names = [item.name, item.arName, ...(item.altNames || []), ...(item.altArNames || []), item.symbol, ...getItemIons(item, adv)];
        const matchesSearch = query === '' || names.some(n => String(n).toLowerCase().includes(query));
        return matchesValency && matchesSearch;
    };

    const essentialItems = chemistryData.filter(i => i.isEssential && matchesFilter(i, false));
    const groupItems = chemistryData.filter(i => i.type === ATOMIC_GROUP && matchesFilter(i, false));
    const allElementsItems = chemistryData.filter(i => i.type !== ATOMIC_GROUP && matchesFilter(i, true));

    document.getElementById('essential-count-badge').innerText = currentLang === 'ar' ? `${essentialItems.length} عنصراً` : `${essentialItems.length} Items`;
    document.getElementById('groups-count-badge').innerText = currentLang === 'ar' ? `${groupItems.length} مجموعات` : `${groupItems.length} Items`;
    document.getElementById('all-elements-count-badge').innerText = currentLang === 'ar' ? `${allElementsItems.length} عنصراً` : `${allElementsItems.length} Elements`;

    const emptyMsg = currentLang === 'ar' ? 'لا توجد نتائج مطابقة.' : 'No matching items found.';
    const covalentLabel = currentLang === 'ar' ? 'تساهمي' : 'covalent';

    const nameCell = (item) => {
        const base = escapeHTML(getItemDisplayName(item));
        const alias = item.alias ? (currentLang === 'ar' ? item.alias.ar : item.alias.en) : '';
        return alias ? `${base} <span class="name-alias">(${escapeHTML(alias)})</span>` : base;
    };
    const ionCell = (item, adv) => {
        const ions = getItemIons(item, adv).map(escapeHTML).join(' / ');
        return `<span class="ion-list">${ions}</span>` + (item.covalent ? ` <span class="name-alias">(${covalentLabel})</span>` : '');
    };
    const valencyCell = (item, adv) => {
        const vals = getItemValencies(item, adv);
        return `<span class="val-stack">` + vals.map((v, idx) =>
            `<span class="valency-badge val-${v.valency}${idx > 0 ? ' val-extra' : ''}">${escapeHTML(getValencyDisplay(v.valency))}${vals.length > 1 ? ` (${v.valNum})` : ''}</span>`
        ).join('') + `</span>`;
    };

    const buildBasicRows = (arr) => {
        if (arr.length === 0) {
            return `<tr><td colspan="4" style="text-align:center; color: var(--text-muted); padding: 25px;">${emptyMsg}</td></tr>`;
        }
        return arr.map(item => `
            <tr>
                <td>${nameCell(item)}</td>
                <td><span class="symbol-pill sp-${escapeHTML(item.valency)}">${escapeHTML(item.symbol)}</span></td>
                <td>${ionCell(item, false)}</td>
                <td>${valencyCell(item, false)}</td>
            </tr>
        `).join('');
    };

    const buildAllElementRows = (arr) => {
        if (arr.length === 0) {
            return `<tr><td colspan="5" style="text-align:center; color: var(--text-muted); padding: 25px;">${emptyMsg}</td></tr>`;
        }
        const essLabel = currentLang === 'ar' ? '⚡ أساسي مقرر' : '⚡ Essential';
        const extLabel = currentLang === 'ar' ? '🌍 إضافي متقدم' : '🌍 Extended';
        return arr.map(item => `
            <tr>
                <td>${nameCell(item)}</td>
                <td><span class="symbol-pill sp-${escapeHTML(item.valency)}">${escapeHTML(item.symbol)}</span></td>
                <td>${ionCell(item, true)}</td>
                <td><span style="font-size: 12px; font-weight: 800; color: ${item.isEssential ? 'var(--accent-cyan)' : 'var(--text-muted)'};">${item.isEssential ? essLabel : extLabel}</span></td>
                <td>${valencyCell(item, true)}</td>
            </tr>
        `).join('');
    };

    document.getElementById('essential-table-body').innerHTML = buildBasicRows(essentialItems);
    document.getElementById('groups-table-body').innerHTML = buildBasicRows(groupItems);
    document.getElementById('all-elements-table-body').innerHTML = buildAllElementRows(allElementsItems);
}

function initFlashcards() {
    setFlashcardFilter('core');
}

function setFlashcardFilter(filterType) {
    currentFcFilter = filterType;
    ['core', 'essential', 'groups', 'advanced', 'all_elements', 'weak'].forEach(f => {
        const btn = document.getElementById(`fc-filter-${f}`);
        if (btn) btn.classList.toggle('active-filter', f === filterType);
    });

    const noticeBanner = document.getElementById('fc-notice-banner');
    noticeBanner.style.display = 'none';

    if (filterType === 'core') {
        flashcardDeck = [...coreCurriculumPool];
    } else if (filterType === 'essential') {
        flashcardDeck = chemistryData.filter(i => i.isEssential);
    } else if (filterType === 'groups') {
        flashcardDeck = chemistryData.filter(i => i.type === ATOMIC_GROUP);
    } else if (filterType === 'advanced') {
        flashcardDeck = chemistryData.filter(i => i.type === ELEMENT_EXTENDED);
    } else if (filterType === 'all_elements') {
        flashcardDeck = [...allElementsPool];
    } else if (filterType === 'weak') {
        if (weakQuestions.length > 0) {
            flashcardDeck = [...weakQuestions];
        } else {
            flashcardDeck = [...coreCurriculumPool];
            noticeBanner.style.display = 'block';
            noticeBanner.innerText = currentLang === 'ar'
                ? '🎉 لا توجد لديك عناصر ضعيفة حالياً! يتم عرض بطاقات المنهج الأساسي.'
                : '🎉 You have 0 weak items right now! Showing the Core Curriculum deck instead.';
        }
    }

    fcIndex = 0;
    const scene = document.getElementById('flashcard-scene');
    scene.classList.remove('is-flipped');
    updateFlashcardUI();
}

const FC_THEMES = VALENCY_ORDER;
const FC_LEGEND = {
    ar: { 'Monovalent': 'أحادي (1)', 'Divalent': 'ثنائي (2)', 'Trivalent': 'ثلاثي (3)', 'Tetravalent': 'رباعي (4)', 'Pentavalent': 'خماسي (5)', 'Hexavalent': 'سداسي (6)' },
    en: { 'Monovalent': 'Mono (1)', 'Divalent': 'Di (2)', 'Trivalent': 'Tri (3)', 'Tetravalent': 'Tetra (4)', 'Pentavalent': 'Penta (5)', 'Hexavalent': 'Hexa (6)' }
};

function fcElectronsAr(n) { return n === 1 ? 'إلكترونًا واحدًا' : (n === 2 ? 'إلكترونين' : (n >= 3 && n <= 10 ? `${n} إلكترونات` : `${n} إلكترونًا`)); }

/* Advanced context = the advanced decks, or any card of the weak deck that is not part of the normal curriculum.
   Only there do we show every valency of a variable-valency element. */
function isAdvCard(card) {
    return currentFcFilter === 'advanced' || currentFcFilter === 'all_elements' || card.varNormal || !(card.isEssential || card.type === ATOMIC_GROUP);
}

function fcChargeText(card) {
    const n = Math.abs(card.charge);
    const isGroup = card.type === ATOMIC_GROUP;
    const sign = card.charge > 0 ? '+' : '−';
    if (currentLang === 'ar') {
        if (card.covalent) return `عنصر تساهمي — يشارك بـ ${fcElectronsAr(card.valNum)} في الروابط ولا يكوّن أيونًا بسيطًا`;
        if (isGroup) return `مجموعة ذرية تتصرف كوحدة واحدة، شحنتها ${sign}${n}`;
        return card.charge > 0
            ? `أيون موجب — يفقد ${fcElectronsAr(n)}`
            : `أيون سالب — يكتسب ${fcElectronsAr(n)}`;
    }
    if (card.covalent) return `Covalent — shares ${card.valNum} electrons in bonds, forms no simple ion`;
    if (isGroup) return `Atomic group — acts as one unit, charge ${sign}${n}`;
    return card.charge > 0
        ? `Positive ion — loses ${n} electron${n > 1 ? 's' : ''}`
        : `Negative ion — gains ${n} electron${n > 1 ? 's' : ''}`;
}

/* "Also: Pb⁴⁺ (Tetravalent)" for the other valencies of a variable-valency element (advanced context only) */
function fcAlsoText(card) {
    const extra = getItemValencies(card, true).slice(1);
    if (extra.length === 0) return '';
    const formula = card.cleanSub || card.symbol;
    const parts = extra.map(v => {
        const m = (card.moreVals || []).find(x => x.valNum === v.valNum && x.charge !== null && x.charge !== undefined);
        const label = currentLang === 'ar' ? `${valencyArMap[v.valency]}` : `${v.valency}`;
        return m ? `${ionString(formula, m.charge)} (${label}, ${v.valNum})` : `${label} (${v.valNum})`;
    });
    return (currentLang === 'ar' ? 'تكافؤ متغير — ويظهر أيضًا: ' : 'Variable valency — also: ') + parts.join(currentLang === 'ar' ? '، ' : ', ');
}

function updateFlashcardUI() {
    if (flashcardDeck.length === 0) return;
    const card = flashcardDeck[fcIndex];
    const isAr = currentLang === 'ar';
    const adv = isAdvCard(card);
    const countText = `${fcIndex + 1} / ${flashcardDeck.length}`;

    const scene = document.getElementById('flashcard-scene');
    FC_THEMES.forEach(t => scene.classList.remove(`fc-theme-${t}`));
    scene.classList.add(`fc-theme-${card.valency}`);

    // front
    document.getElementById('fc-counter-badge').innerText = countText;
    document.getElementById('fc-front-symbol').innerText = card.displaySymbol;
    document.getElementById('fc-front-type').innerText = getTypeDisplay(card.type);
    document.getElementById('fc-front-prompt').innerText = isAr ? 'ما اسمه؟ وما تكافؤه؟' : 'Name it and give its valency';

    // back
    document.getElementById('fc-back-counter').innerText = countText;
    document.getElementById('fc-back-name').innerText = getItemFullName(card, isAr ? 'ar' : 'en');
    document.getElementById('fc-back-alt').innerText = getItemFullName(card, isAr ? 'en' : 'ar');
    document.getElementById('fc-back-symbol').innerText = card.displaySymbol;
    document.getElementById('fc-back-valency').innerText = `${getValencyDisplay(card.valency)} (${card.valNum})`;
    document.getElementById('fc-val-label').innerText = isAr ? 'التكافؤ' : 'Valency';

    const dots = document.getElementById('fc-back-dots');
    dots.innerHTML = Array.from({ length: card.valNum }, () => '<span class="fc-dot"></span>').join('');

    const also = adv ? fcAlsoText(card) : '';
    document.getElementById('fc-back-charge').innerText = fcChargeText(card) + (also ? `\n${also}` : '');

    // same valency + same charge sign = same color family, shown together to memorize as a group
    const sign = Math.sign(card.charge);
    const sibPool = adv ? chemistryData : coreCurriculumPool;
    const sibs = sibPool.filter(i => i.valency === card.valency && Math.sign(i.charge) === sign && i.id !== card.id);
    const shown = sibs.slice(0, 8).map(i => `<span class="fc-sib">${escapeHTML(i.displaySymbol)}</span>`).join('');
    const extra = sibs.length > 8 ? `<span class="fc-sib more">+${sibs.length - 8}</span>` : '';
    document.getElementById('fc-sibs-label').innerText = sibs.length === 0 ? '' : (isAr ? 'معه في نفس المجموعة (نفس التكافؤ والشحنة):' : 'Same group (valency & charge):');
    document.getElementById('fc-back-sibs').innerHTML = shown + extra;

    // legend: only the colors used by this deck; the current valency lights up only after the card is flipped
    const legend = document.getElementById('fc-legend');
    const legendThemes = FC_THEMES.filter(t => flashcardDeck.some(c => c.valency === t));
    legend.innerHTML = legendThemes.map(t =>
        `<span class="fc-legend-chip fc-theme-${t}${t === card.valency ? ' on' : ''}">${FC_LEGEND[isAr ? 'ar' : 'en'][t]}</span>`
    ).join('');
    legend.classList.toggle('reveal', scene.classList.contains('is-flipped'));
}

function flipFlashcard() {
    if (isAnimatingCard || justSwipedCard) return;
    playSFX('flip');
    const flipped = document.getElementById('flashcard-scene').classList.toggle('is-flipped');
    const lg = document.getElementById('fc-legend');
    if (lg) lg.classList.toggle('reveal', flipped);
}

function transitionToCard(newIndex, direction) {
    if (isAnimatingCard || flashcardDeck.length === 0) return;
    isAnimatingCard = true;
    playSFX('flip');

    const scene = document.getElementById('flashcard-scene');
    const inner = document.getElementById('flashcard-inner');
    const throwClass = direction === 'next' ? 'throw-left' : 'throw-right';
    const dealStartClass = direction === 'next' ? 'deal-from-right' : 'deal-from-left';

    scene.classList.add(throwClass);

    setTimeout(() => {
        inner.classList.add('flashcard-Inner-no-anim');
        scene.classList.remove('is-flipped', throwClass);
        scene.classList.add(dealStartClass);

        fcIndex = newIndex;
        updateFlashcardUI();

        void scene.offsetWidth;
        inner.classList.remove('flashcard-Inner-no-anim');
        scene.classList.remove(dealStartClass);

        setTimeout(() => {
            isAnimatingCard = false;
        }, 220);
    }, 150);
}

function nextFlashcard() {
    const nextIdx = (fcIndex + 1) % flashcardDeck.length;
    transitionToCard(nextIdx, 'next');
}

function prevFlashcard() {
    const prevIdx = (fcIndex - 1 + flashcardDeck.length) % flashcardDeck.length;
    transitionToCard(prevIdx, 'prev');
}

function shuffleFlashcards() {
    for (let i = flashcardDeck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [flashcardDeck[i], flashcardDeck[j]] = [flashcardDeck[j], flashcardDeck[i]];
    }
    transitionToCard(0, 'next');
}
