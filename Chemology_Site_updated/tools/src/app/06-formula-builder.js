/* Chemology app module: Interactive formula builder
   Loaded in numeric order after common.js; all modules share one global scope. */
// --- 5B. INTERACTIVE FORMULA BUILDER ENGINE ---
const subscriptDigits = { 1: "", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉" };
function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }


/* The lab lists every ion of the core pool; items with `labVariants` (iron, copper) are split into one choice per ion,
   e.g. Fe -> "Fe#2" (Iron(II)) and "Fe#3" (Iron(III)). Variants copy the base item and override valency / charge / names. */
function getLabItems() {
    const out = [];
    coreCurriculumPool.forEach(i => {
        if (!i.labVariants) { out.push(i); return; }
        i.labVariants.forEach(v => out.push(Object.assign({}, i, {
            id: i.symbol + '#' + v.val, name: v.name, arName: v.ar, valNum: v.val, valency: VALENCY_BY_NUMBER[v.val], charge: v.charge,
            displaySymbol: ionString(i.symbol, v.charge), alias: { en: v.alias[0], ar: v.alias[1] }
        })));
    });
    return out;
}

function populateFormulaBuilder() {
    const cationSelect = document.getElementById('builder-cation');
    const anionSelect = document.getElementById('builder-anion');
    if (!cationSelect || !anionSelect) return;

    // the lab covers the normal (9th-grade) curriculum: every positive / negative ion of the core pool
    const cations = getLabItems().filter(i => i.charge > 0);
    const anions = getLabItems().filter(i => i.charge < 0);

    const prevCat = cationSelect.value || 'Na';
    const prevAn = anionSelect.value || 'CO3';

    cationSelect.innerHTML = cations.map(c => {
        const labelName = getItemFullName(c);
        return `<option value="${escapeHTML(c.id)}">${escapeHTML(c.displaySymbol)} — ${escapeHTML(labelName)} [${c.valNum}]</option>`;
    }).join('');

    anionSelect.innerHTML = anions.map(a => {
        const labelName = currentLang === 'ar' ? (a.arAnionName || a.arName) : (a.anionName || a.name);
        return `<option value="${escapeHTML(a.id)}">${escapeHTML(a.displaySymbol)} — ${escapeHTML(labelName)} [${a.valNum}]</option>`;
    }).join('');

    cationSelect.value = prevCat;
    anionSelect.value = prevAn;
    updateFormulaBuilder();
}

function updateFormulaBuilder() {
    const catId = document.getElementById('builder-cation').value;
    const anId = document.getElementById('builder-anion').value;
    const cat = getLabItems().find(i => i.id === catId);
    const an = getLabItems().find(i => i.id === anId);
    if (!cat || !an) return;

    const catClean = cat.cleanSub || cat.symbol;
    const anClean = an.cleanSub || an.symbol;

    const divisor = gcd(cat.valNum, an.valNum);
    const subCat = an.valNum / divisor;
    const subAn = cat.valNum / divisor;

    const formatPart = (item, cleanSym, sub) => {
        if (sub === 1) return cleanSym;
        if (item.isPoly) return `(${cleanSym})${subscriptDigits[sub]}`;
        return `${cleanSym}${subscriptDigits[sub]}`;
    };

    const finalFormula = (cat.id === 'H' && an.id === 'OH')
        ? 'H₂O'
        : `${formatPart(cat, catClean, subCat)}${formatPart(an, anClean, subAn)}`;

    const enCompoundName = (cat.id === 'H' && an.id === 'OH')
        ? 'Water (Hydrogen Hydroxide)'
        : `${cat.name} ${an.anionName || an.name}`;
    const arCompoundName = (cat.id === 'H' && an.id === 'OH')
        ? 'الماء (هيدروكسيد الهيدروجين)'
        : `${an.arAnionName || an.arName} ${cat.arName}`;

    document.getElementById('b-step-symbols').innerText = `${catClean}   +   ${anClean}`;
    document.getElementById('b-step-names').innerText = currentLang === 'ar'
        ? `${cat.arName} + ${an.arAnionName || an.arName}`
        : `${cat.name} + ${an.anionName || an.name}`;
    document.getElementById('b-step-valencies').innerText = divisor > 1
        ? `${cat.valNum} : ${an.valNum}  ➔  ${cat.valNum / divisor} : ${an.valNum / divisor}`
        : `${cat.valNum}   :   ${an.valNum}`;
    document.getElementById('b-step-ratio').innerText = currentLang === 'ar'
        ? `${valencyArMap[cat.valency]} و ${valencyArMap[an.valency]}`
        : `${cat.valency} & ${an.valency}`;
    document.getElementById('b-step-swap').innerText = `${catClean}${subscriptDigits[subCat] || '₁'}   ⇄   ${an.isPoly ? `(${anClean})` : anClean}${subscriptDigits[subAn] || '₁'}`;
    document.getElementById('b-final-formula').innerText = finalFormula;
    document.getElementById('b-final-name').innerText = currentLang === 'ar' ? arCompoundName : enCompoundName;
}
