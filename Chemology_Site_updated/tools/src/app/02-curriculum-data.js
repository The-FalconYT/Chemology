/* Chemology app module: Chemistry curriculum data (elements, ions, groups) - the content a chemistry teacher should review
   Loaded in numeric order after common.js; all modules share one global scope.

   DATA SET (updated 2026-10-31 from "Chemology Detailed Review"): the 30 textbook elements + the 11 atomic groups.
   Iron and copper are ONE row each now (Fe, Cu). Iodine was removed. Variable valencies live in `more`.
   `varNormal: true` = the normal tier also teaches/accepts the extra valencies (iron: 2 or 3).
   `lab: [...]` = extra ion variants offered ONLY by the Formula Lab (e.g. Fe(II) and Fe(III) as separate choices).

   OLDER SOURCES (3rd Preparatory / 9th grade, curriculum 2026/2027)
   - NORMAL tier   ("Essential Element" + "Atomic Group")  <- "Elements & Atomic Groups Reference Guide (Corrected Master Edition)"
       Elements that have a stated valence in the textbook (reactivity series + the ions of Section 4) and the 11 atomic groups.
   - ADVANCED tier ("Chemical Element", plus every Essential Element) <- "Chemology Advanced Exam Database (Corrected Edition)"
       The 31 elements of that database. Iron and copper are stored as the 4 variable-valency ions it lists
       (Fe2+, Fe3+, Cu+, Cu2+), so the advanced table has 33 rows.
   HOW TO EDIT: change a row in the lists at the bottom. Fields of a row:
       symbol, name, ar (Arabic name), val (primary valency), charge (primary ion charge; omit for covalent),
       id (only when the symbol is not unique, e.g. Fe2 / Fe3), anion/arAnion (name of the negative ion),
       alias [English, Arabic] (older / trivial name shown in brackets, also accepted as an answer),
       alt / altAr (extra accepted spellings),
       more [{ valNum, charge|null }]  extra valencies. They are used ONLY in the advanced tier
       (the normal tier teaches the primary valency only). charge null = covalent (no simple ion).
   The exam / table / flashcard code reads only these derived fields, so no other file needs to change for a data edit. */

const SUP_DIGITS = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const SUB_DIGITS = '₀₁₂₃₄₅₆₇₈₉';
const VALENCY_BY_NUMBER = { 1: 'Monovalent', 2: 'Divalent', 3: 'Trivalent', 4: 'Tetravalent', 5: 'Pentavalent', 6: 'Hexavalent' };
const VALENCY_ORDER = ['Monovalent', 'Divalent', 'Trivalent', 'Tetravalent', 'Pentavalent', 'Hexavalent'];
const VALENCY_NUMBER = { Monovalent: 1, Divalent: 2, Trivalent: 3, Tetravalent: 4, Pentavalent: 5, Hexavalent: 6 };

function toSubscript(text) { return text.replace(/[0-9]/g, d => SUB_DIGITS[d]); }
function ionString(formula, charge) {
    if (!charge) return formula;
    const n = Math.abs(charge);
    return formula + (n > 1 ? SUP_DIGITS[n] : '') + (charge > 0 ? '⁺' : '⁻');
}

const ELEMENT_ESSENTIAL = 'Essential Element';
const ELEMENT_EXTENDED = 'Chemical Element';
const ATOMIC_GROUP = 'Atomic Group';

function makeItem(type, o) {
    const isGroup = type === ATOMIC_GROUP;
    const formula = isGroup ? toSubscript(o.symbol) : o.symbol;
    const charge = o.charge || 0;
    const item = {
        id: o.id || o.symbol,
        name: o.name,
        arName: o.ar,
        symbol: o.symbol,
        displaySymbol: ionString(formula, charge),
        type: type,
        isEssential: type === ELEMENT_ESSENTIAL,
        valency: VALENCY_BY_NUMBER[o.val],
        valNum: o.val,
        charge: charge
    };
    if (isGroup) { item.cleanSub = formula; item.isPoly = true; }
    if (o.covalent) item.covalent = true;
    if (o.anion) { item.anionName = o.anion; item.arAnionName = o.arAnion; }
    const alias = o.alias || [null, null];
    if (alias[0] || alias[1]) item.alias = { en: alias[0] || '', ar: alias[1] || '' };
    const altEn = [alias[0], ...(o.alt || [])].filter(Boolean);
    const altAr = [alias[1], ...(o.altAr || [])].filter(Boolean);
    if (altEn.length) item.altNames = altEn;
    if (altAr.length) { item.altArNames = altAr; item.altArName = altAr[0]; }
    if (o.more) item.moreVals = o.more;
    if (o.varNormal) item.varNormal = true;
    if (o.lab) item.labVariants = o.lab;
    return item;
}

const chemistryData = [
    // ===== NORMAL TIER - ESSENTIAL ELEMENTS (19): reactivity-series elements with a stated valence + the textbook anions =====
    // Monovalent
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'K',  name: 'Potassium', ar: 'البوتاسيوم', val: 1, charge: 1 }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Na', name: 'Sodium',    ar: 'الصوديوم',   val: 1, charge: 1 }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Li', name: 'Lithium',   ar: 'الليثيوم',   val: 1, charge: 1 }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'H',  name: 'Hydrogen',  ar: 'الهيدروجين', val: 1, charge: 1 }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Ag', name: 'Silver',    ar: 'الفضة',      val: 1, charge: 1 }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Cl', name: 'Chlorine',  ar: 'الكلور',     val: 1, charge: -1, anion: 'Chloride', arAnion: 'كلوريد' }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Br', name: 'Bromine',   ar: 'البروم',     val: 1, charge: -1, anion: 'Bromide',  arAnion: 'بروميد' }),
    // Divalent
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Ba', name: 'Barium',    ar: 'الباريوم',   val: 2, charge: 2 }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Ca', name: 'Calcium',   ar: 'الكالسيوم',  val: 2, charge: 2 }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Mg', name: 'Magnesium', ar: 'الماغنسيوم', val: 2, charge: 2 }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Zn', name: 'Zinc',      ar: 'الخارصين',   val: 2, charge: 2, alias: [null, 'الزنك'] }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Fe', name: 'Iron', ar: 'الحديد', val: 2, charge: 2, varNormal: true, more: [{ valNum: 3, charge: 3 }],
        alias: ['Ferrous / Ferric', 'حديدوز / حديديك'], alt: ['Iron(II)', 'Iron(III)', 'Iron(2)', 'Iron(3)', 'Ferrous', 'Ferric'], altAr: ['حديدوز', 'حديديك', 'حديد ثنائي', 'حديد ثلاثي'],
        lab: [{ val: 2, charge: 2, name: 'Iron(II)', ar: 'حديد ثنائي', alias: ['Ferrous', 'حديدوز'] }, { val: 3, charge: 3, name: 'Iron(III)', ar: 'حديد ثلاثي', alias: ['Ferric', 'حديديك'] }] }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Sn', name: 'Tin',       ar: 'القصدير',    val: 2, charge: 2, more: [{ valNum: 4, charge: 4 }] }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Pb', name: 'Lead',      ar: 'الرصاص',     val: 2, charge: 2, more: [{ valNum: 4, charge: 4 }] }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Cu', name: 'Copper', ar: 'النحاس', val: 2, charge: 2, more: [{ valNum: 1, charge: 1 }],
        alias: ['Cupric / Cuprous', 'نحاسيك / نحاسوز'], alt: ['Copper(II)', 'Copper(I)', 'Copper(2)', 'Copper(1)', 'Cupric', 'Cuprous'], altAr: ['نحاسيك', 'نحاسوز', 'نحاس ثنائي', 'نحاس أحادي'],
        lab: [{ val: 2, charge: 2, name: 'Copper(II)', ar: 'نحاس ثنائي', alias: ['Cupric', 'نحاسيك'] }] }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Hg', name: 'Mercury',   ar: 'الزئبق',     val: 2, charge: 2, more: [{ valNum: 1, charge: 1 }] }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'O',  name: 'Oxygen',    ar: 'الأكسجين',   val: 2, charge: -2, anion: 'Oxide',   arAnion: 'أكسيد' }),
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'S',  name: 'Sulfur',    ar: 'الكبريت',    val: 2, charge: -2, anion: 'Sulfide', arAnion: 'كبريتيد', alt: ['Sulphur'], more: [{ valNum: 4, charge: null }, { valNum: 6, charge: null }] }),
    // Trivalent
    makeItem(ELEMENT_ESSENTIAL, { symbol: 'Al', name: 'Aluminum',  ar: 'الألومنيوم', val: 3, charge: 3 }),

    // ===== ATOMIC GROUPS (11) - identical in both source PDFs =====
    makeItem(ATOMIC_GROUP, { symbol: 'OH',   name: 'Hydroxide',   ar: 'هيدروكسيد', val: 1, charge: -1 }),
    makeItem(ATOMIC_GROUP, { symbol: 'NO3',  name: 'Nitrate',     ar: 'نترات',     val: 1, charge: -1 }),
    makeItem(ATOMIC_GROUP, { symbol: 'NO2',  name: 'Nitrite',     ar: 'نيتريت',    val: 1, charge: -1 }),
    makeItem(ATOMIC_GROUP, { symbol: 'HCO3', name: 'Bicarbonate', ar: 'بيكربونات', val: 1, charge: -1 }),
    makeItem(ATOMIC_GROUP, { symbol: 'ClO3', name: 'Chlorate',    ar: 'كلورات',    val: 1, charge: -1 }),
    makeItem(ATOMIC_GROUP, { symbol: 'CN',   name: 'Cyanide',     ar: 'سيانيد',    val: 1, charge: -1 }),
    makeItem(ATOMIC_GROUP, { symbol: 'NH4',  name: 'Ammonium',    ar: 'أمونيوم',   val: 1, charge: 1 }),
    makeItem(ATOMIC_GROUP, { symbol: 'CO3',  name: 'Carbonate',   ar: 'كربونات',   val: 2, charge: -2 }),
    makeItem(ATOMIC_GROUP, { symbol: 'SO4',  name: 'Sulfate',     ar: 'كبريتات',   val: 2, charge: -2, alt: ['Sulphate'] }),
    makeItem(ATOMIC_GROUP, { symbol: 'SO3',  name: 'Sulfite',     ar: 'كبريتيت',   val: 2, charge: -2, alt: ['Sulphite'] }),
    makeItem(ATOMIC_GROUP, { symbol: 'PO4',  name: 'Phosphate',   ar: 'فوسفات',    val: 3, charge: -3 }),

    // ===== ADVANCED TIER - EXTRA ELEMENTS (11): only in the Advanced Exam Database =====
    // Monovalent (primary)
    makeItem(ELEMENT_EXTENDED, { symbol: 'Au', name: 'Gold',       ar: 'الذهب',     val: 1, charge: 1, more: [{ valNum: 3, charge: 3 }] }),
    // Divalent (primary)
    makeItem(ELEMENT_EXTENDED, { symbol: 'Pt', name: 'Platinum',   ar: 'البلاتين',  val: 2, charge: 2, more: [{ valNum: 4, charge: 4 }] }),
    makeItem(ELEMENT_EXTENDED, { symbol: 'Co', name: 'Cobalt',     ar: 'الكوبالت',  val: 2, charge: 2, more: [{ valNum: 3, charge: 3 }] }),
    makeItem(ELEMENT_EXTENDED, { symbol: 'Cd', name: 'Cadmium',    ar: 'الكادميوم', val: 2, charge: 2 }),
    makeItem(ELEMENT_EXTENDED, { symbol: 'Po', name: 'Polonium',   ar: 'البولونيوم', val: 2, charge: 2, alt: ['Polonium-210'], more: [{ valNum: 4, charge: 4 }] }),
    // Trivalent (primary)
    makeItem(ELEMENT_EXTENDED, { symbol: 'N',  name: 'Nitrogen',   ar: 'النيتروجين', val: 3, charge: -3, anion: 'Nitride', arAnion: 'نيتريد', more: [{ valNum: 5, charge: null }] }),
    makeItem(ELEMENT_EXTENDED, { symbol: 'P',  name: 'Phosphorus', ar: 'الفوسفور',  val: 3, charge: -3, anion: 'Phosphide', arAnion: 'فوسفيد', more: [{ valNum: 5, charge: null }] }),
    makeItem(ELEMENT_EXTENDED, { symbol: 'Sb', name: 'Antimony',   ar: 'الأنتيمون', val: 3, charge: 3, more: [{ valNum: 5, charge: null }] }),
    makeItem(ELEMENT_EXTENDED, { symbol: 'As', name: 'Arsenic',    ar: 'الزرنيخ',   val: 3, charge: -3, more: [{ valNum: 3, charge: 3 }, { valNum: 5, charge: null }] }),
    // Tetravalent (covalent: carbon shares electrons, it does not form a simple ion)
    makeItem(ELEMENT_EXTENDED, { symbol: 'C',  name: 'Carbon',     ar: 'الكربون',   val: 4, covalent: true }),
    // Hexavalent
    makeItem(ELEMENT_EXTENDED, { symbol: 'W',  name: 'Tungsten',   ar: 'التنجستين', val: 6, charge: 6 })
];

const coreCurriculumPool = chemistryData.filter(i => i.isEssential || i.type === ATOMIC_GROUP);
const allElementsPool = chemistryData.filter(i => i.type !== ATOMIC_GROUP);

// ---- helpers shared by tables, flashcards, exams ----
/* All valencies of an item. `adv` = advanced context (tables of all elements, advanced decks, advanced exam).
   In the normal context only the primary valency is used (except items flagged varNormal, e.g. iron). Primary first, no duplicates. */
function getItemValencies(item, adv) {
    const out = [{ valNum: item.valNum, valency: item.valency }];
    if ((adv || item.varNormal) && item.moreVals) {
        item.moreVals.forEach(m => {
            if (!out.some(o => o.valNum === m.valNum)) out.push({ valNum: m.valNum, valency: VALENCY_BY_NUMBER[m.valNum] });
        });
    }
    return out;
}
function getItemValencyNames(item, adv) { return getItemValencies(item, adv).map(v => v.valency); }
/* Ions to show in the "Ion / Charge" column: the primary one plus the other simple ions (covalent valencies have no ion). */
function getItemIons(item, adv) {
    const formula = item.cleanSub || item.symbol;
    const ions = [item.displaySymbol];
    if ((adv || item.varNormal) && item.moreVals) {
        item.moreVals.forEach(m => {
            if (m.charge === null || m.charge === undefined) return;
            const s = ionString(formula, m.charge);
            if (!ions.includes(s)) ions.push(s);
        });
    }
    return ions;
}
function getItemDisplayName(item) {
    return currentLang === 'ar' ? item.arName : item.name;
}
/* Name with the older / trivial name in brackets, e.g. "Iron(II) (Ferrous)" / "حديد ثنائي (حديدوز)". lang is optional (default: page language) */
function getItemFullName(item, lang) {
    const L = lang || currentLang;
    const base = L === 'ar' ? item.arName : item.name;
    const alias = item.alias ? (L === 'ar' ? item.alias.ar : item.alias.en) : '';
    return alias ? `${base} (${alias})` : base;
}
function getValencyDisplay(valency) {
    return currentLang === 'ar' ? valencyArMap[valency] : valency;
}
function getTypeDisplay(type) {
    return currentLang === 'ar' ? (typeArMap[type] || type) : type;
}
