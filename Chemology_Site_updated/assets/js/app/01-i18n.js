/* ==========================================================================
   Chemology — APP page (dashboard, study, exams, game, study timer, tutorial)
   Requires common.js. Language is fixed per page (ar/en folders).
   ========================================================================== */

const valencyArMap = {
    "Monovalent": "أحادي التكافؤ",
    "Divalent": "ثنائي التكافؤ",
    "Trivalent": "ثلاثي التكافؤ",
    "Tetravalent": "رباعي التكافؤ",
    "Pentavalent": "خماسي التكافؤ",
    "Hexavalent": "سداسي التكافؤ"
};

const typeArMap = {
    "Essential Element": "عنصر كيميائي أساسي",
    "Atomic Group": "مجموعة ذرية",
    "Chemical Element": "عنصر كيميائي"
};

const uiTranslations = {
    ar: {
        trust_1: "✅ مطابق لمنهج كتاب العلوم المدرسي المصري",
        trust_2: "🎮 يتضمن تحدي فرط الشحنة",
        trust_3: "☁️ حفظ سحابي ومحلي فوري للتقدم والإحصائيات",
        feat_1_t: "تحدي فرط الشحنة",
        feat_1_d: "تحدي أركيد سريع لمدة 60 ثانية لفرز الأيونات، وبناء السلاسل المتتالية (Combos)، واستخدام وسائل المساعدة المعملية (Power-ups).",
        feat_2_t: "مختبر تبادل التكافؤات",
        feat_2_d: "محاكي بصري خطوة بخطوة لتبادل التكافؤات وتكوين الصيغ الكيميائية.",
        feat_3_t: "بطاقات التذكر",
        feat_3_d: "استعراض تفاعلي لـ 30 عنصراً وأيوناً ومجموعة ذرية مع خوارزمية للتركيز على نقاط الضعف.",
        feat_4_t: "4 أنماط للاختبارات ومؤقت للمذاكرة",
        feat_4_d: "اختبارات شاملة مع مكتشف أخطاء إملائية ومؤقت مذاكرة قابل للتخصيص.",
        footer_support_lbl: "للاستفسارات والدعم الفني:",
        nav_dash: "لوحة التحكم", nav_study: "المذاكرة والبطاقات", nav_train: "الاختبارات", nav_game: "فرط الشحنة", nav_pomo: "مؤقت المذاكرة",
        nav_dash_s: "الرئيسية", nav_study_s: "المذاكرة", nav_train_s: "الاختبارات", nav_game_s: "اللعبة", nav_pomo_s: "المؤقت",
        btn_tour: "جولة تعليمية", btn_logout: "خروج",
        dash_exams_done: "اختبارات مكتملة",
        qa_title: "تابع من حيث توقفت",
        qa_exam_d: "اختبارات بمستويات مختلفة",
        qa_cards_d: "اقلب البطاقات التذكر",
        qa_tables_d: "جداول العناصر والمجموعات الذرية",
        qa_builder_d: "ركّب الصيغ بنفسك",
        qa_game_d: "لعبة سريعة لتثبيت التكافؤات",
        qa_timer_d: "نظّم وقت مذاكرتك",
        btn_practice_weak: "ذاكر نقاط ضعفك الآن ⚡",
        tip_title: "💡 نصيحة اليوم",
        dash_sub: "تابع إتقانك لمنهج علوم الصف الثالث الإعدادي وإحصائيات التذكر النشط.",
        btn_reset: "تصفير الإحصائيات", btn_play_reactor: "العب فرط الشحنة", btn_start_exam: "ابدأ اختباراً الآن ⚡",
        stat_streak: "أعلى سلسلة صحيحة", stat_answered: "إجمالي الأسئلة المجابة", stat_accuracy: "نسبة الدقة الإجمالية", stat_reactor_best: "أعلى نقاط بالمفاعل",
        focus_title: "⚠️ عناصر ومجموعات ذرية تحتاج للتركيز",
        focus_desc: "العناصر التي تخطئ فيها أثناء الاختبارات أو داخل فرط الشحنة تظهر هنا، وسنكرر لك أسئلتها حتى تتقنها.",
        vault_card_title: "🃏 البطاقات والجداول ومختبر الصيغ",
        vault_card_desc: "تصفح العناصر الأساسية والمجموعات الذرية المقررة بكتاب العلوم، وركّب الصيغ الكيميائية، أو تدرب بالبطاقات.",
        btn_open_study: "افتح خزنة المذاكرة ⬅️", btn_open_game: "ادخل لعبة 🎮 فرط الشحنة",
        study_title: "📚 خزنة المذاكرة والبطاقات التفاعلية",
        study_sub: "احفظ جداول العناصر والمجموعات الذرية المقررة، أو اقلب البطاقات، أو جرب مختبر تبادل التكافؤات.",
        sub_tables: "الجداول المرجعية", sub_cards: "بطاقات التذكر", sub_builder: "مختبر الصيغ الكيميائية",
        flt_all: "كل التكافؤات", flt_mono: "أحادي التكافؤ (1)", flt_di: "ثنائي التكافؤ (2)", flt_tri: "ثلاثي التكافؤ (3)", flt_tetra: "رباعي التكافؤ (4)", flt_penta: "خماسي التكافؤ (5)", flt_hexa: "سداسي التكافؤ (6)",
        tbl_essential: "⚡ العناصر الكيميائية الأساسية", tbl_groups: "🧪 المجموعات الذرية المقررة", tbl_master: "🌍 جميع العناصر الكيميائية (الجدول المرجعي الشامل)",
        th_name: "اسم العنصر", th_gname: "اسم المجموعة الذرية", th_sym: "الرمز", th_form: "الصيغة الكيميائية", th_ion: "الأيون / الشحنة", th_tier: "التصنيف", th_val: "التكافؤ",
        deck_core: "المنهج الأساسي (31)", deck_ess: "العناصر الأساسية (20)", deck_grp: "المجموعات الذرية (11)",
        deck_adv: "🔥 عناصر إضافية ومتقدمة (13)", deck_all: "🌍 كل العناصر (33)", deck_weak: "⚠️ تحتاج للتركيز",
        fc_flip_hint: "المسافة / اضغط لقلب البطاقة", fc_deal_hint: "⬅️ / ➡️ اسحب أو اضغط للتنقل",
        btn_fc_prev: "➡️ البطاقة السابقة", btn_fc_shuf: "🔀 خلط البطاقات", btn_fc_next: "البطاقة التالية ⬅️",
        builder_head: "⚗️ مختبر تبادل التكافؤات التفاعلي (طريقة المقص)",
        builder_desc: "اختر الشق الموجب (الأيون الموجب: فلز أو مجموعة الأمونيوم) والشق السالب (الأيون السالب: لافلز أو مجموعة ذرية سالبة) لتشاهد خطوات كتابة الصيغة الكيميائية الصحيحة كما في كتاب العلوم.",
        lbl_cation: "١. الشق الموجب — الأيون الموجب (فلز / NH₄⁺)", lbl_anion: "٢. الشق السالب — الأيون السالب (لافلز / مجموعة ذرية)",
        step1_title: "خطوة ١ • كتابة الرموز الكيميائية", step2_title: "خطوة ٢ • كتابة التكافؤ والاختصار", step3_title: "خطوة ٣ • تبديل التكافؤات (المقص)",
        step3_sub: "الواحد لا يُكتب، والمجموعة الذرية توضع بين قوسين عند التكرار",
        final_compound_lbl: "الصيغة الكيميائية النهائية للمركب",
        train_title: "📝 مركز التدريب والاختبارات المعملية",
        train_sub: "اختر أحد أنماط الاختبارات الأربعة بالأسفل. أكمل جميع الأسئلة للحصول على تقرير درجاتك المعملي.",
        m1_badge: "نمط ٠١ • اختيار من متعدد", m1_title: "إتقان التكافؤات", m1_desc: "اختبار اختيار من متعدد سريع يختبر التكافؤ الأحادي والثنائي والثلاثي للعناصر الأساسية والمجموعات الذرية المقررة.",
        m1_s1: "📋 15 سؤالاً لكل اختبار", m1_s2: "⚡ اختيار سريع بالأزرار (1، 2، 3)", m1_s3: "🎯 يغطي المنهج الأساسي لكتاب العلوم", m1_btn: "ابدأ اختبار التكافؤات ⬅️",
        m2_badge: "نمط ٠٢ • استدعاء كتابي", m2_title: "الرموز والأسماء الكيميائية", m2_desc: "اختبار كتابي شامل للعناصر الأساسية والمجموعات الذرية لتحويل الأسماء العربية أو الإنجليزية إلى رموز والعكس.",
        m2_s1: "📋 15 سؤالاً لكل اختبار", m2_s2: "⌨️ إجابة كتابية (3 محاولات لكل سؤال)", m2_s3: "🧠 مصحح أخطاء إملائية", m2_btn: "ابدأ الاختبار الكتابي ⬅️",
        m3_badge: "نمط ٠٣ • محاكاة شاملة", m3_title: "الاختبار الشامل المختلط", m3_desc: "محاكاة كاملة لمنهج الصف الثالث الإعدادي تجمع بين الرموز والأسماء والتكافؤات لجميع العناصر والمجموعات الذرية.",
        m3_s1: "📋 20 سؤالاً لكل اختبار", m3_s2: "🔀 مزيج متوازن من جميع أنواع الأسئلة", m3_s3: "🏆 شهادة إتقان المعمل الأساسي", m3_btn: "ابدأ الاختبار الشامل (20 س) ⬅️",
        m4_badge: "نمط ٠٤ • المستوى المتقدم", m4_title: "تحدي جميع العناصر (30 عنصراً)", m4_desc: "التحدي الأقوى للمتفوقين! يختبر جميع العناصر والأيونات الـ 33 في قاعدة البيانات المتقدمة، بما فيها الأيونات متغيرة التكافؤ (الحديد والنحاس) واللافلزات وأشباه الفلزات والعناصر المشعة والثقيلة.",
        m4_s1: "📋 25 سؤالاً لكل اختبار", m4_s2: "🌍 قاعدة بيانات متقدمة من 30 عنصراً وأيوناً", m4_s3: "🔥 يشمل التكافؤ الرباعي (4) والخماسي (5) والسداسي (6) والمتغير", m4_btn: "ابدأ الاختبار المتقدم 🔥",
        btn_quit_exam: "✖ إنهاء الاختبار", btn_submit: "إرسال",
        game_title: "🎮 تحدي فرط الشحنة (Overcharge)",
        game_sub: "ثبّت استقرار المفاعل النووي خلال 60 ثانية عبر تحديد التكافؤ أو الرمز الصحيح للعناصر والمجموعات الذرية بأقصى سرعة!",
        hud_score: "النقاط الحالية", hud_combo: "مضاعف السلسلة", hud_time: "الوقت / الدروع", hud_best: "أعلى رقم قياسي",
        game_ready_title: "هل أنت مستعد لتشغيل المفاعل؟",
        game_ready_desc: "ستظهر لك ذرات ومجموعات ذرية متتالية. اختر التكافؤ أو الرمز الصحيح قبل نفاد الوقت! كل 4 إجابات متتالية ترفع مضاعف النقاط (2x ثم 4x ثم 8x).",
        btn_launch_reactor: "⚡ تشغيل المفاعل الآن (60 ثانية)",
        pwr_freeze_lbl: "تجميد بالنيتروجين (+7 ثوانٍ)", pwr_hint_lbl: "كاشف طيفي (حذف إجابتين)", pwr_double_lbl: "شحنة مضاعفة (2x للسؤال)",
        pomo_title: "⏱️ مؤقت المذاكرة لتنظيم الوقت", pomo_sub: "حافظ على تركيزك مع جلسات مذاكرة منظمة. يستمر المؤقت في العمل حتى أثناء أدائك للاختبارات أو اللعب.",
        pomo_focus_btn: "🧠 جلسة تركيز", pomo_short_btn: "☕ استراحة قصيرة", pomo_long_btn: "🔋 استراحة طويلة",
        pomo_completed_lbl: "جلسات التركيز المكتملة:", pomo_reset_btn: "🔄 إعادة ضبط", pomo_skip_btn: "⏭ تخطي المرحلة",
        pomo_cust_title: "⚙️ تخصيص المؤقت", pomo_cust_sub: "اضبط أوقات المذاكرة والراحة (بالدقائق).",
        pomo_lbl_f: "مدة التركيز (دقيقة)", pomo_lbl_s: "استراحة قصيرة (دقيقة)", pomo_lbl_l: "استراحة طويلة (دقيقة)", pomo_lbl_int: "استراحة طويلة بعد (جلسات)",
        pomo_auto_lbl: "بدء المرحلة التالية تلقائياً عند انتهاء الوقت", pomo_save_btn: "💾 حفظ وتطبيق الإعدادات",
        res_sub: "إليك تفاصيل أدائك في الاختبار:", res_passed: "إجابات صحيحة", res_missed: "إجابات خاطئة", res_streak: "أعلى سلسلة بالجلسة",
        res_btn_hub: "🏠 مركز الاختبارات", res_btn_retake: "🔄 إعادة الاختبار"
    },
    en: {
        trust_1: "✅ Aligned with Egyptian 9th Grade Science Curriculum",
        trust_2: "🎮 Includes Valency Overcharge Arcade Mini-Game",
        trust_3: "☁️ Instant Cloud & Local Progress Sync",
        feat_1_t: "Valency Overcharge Blitz Game",
        feat_1_d: "Fast-paced 60s arcade challenge to classify ions, build combos, and deploy lab power-ups.",
        feat_2_t: "Valency Swap Formula Lab",
        feat_2_d: "Step-by-step visual simulator for cross-multiplying valencies into correct formulas.",
        feat_3_t: "Memory Flashcards",
        feat_3_d: "Interactive 30-card deck with weak-spot practice.",
        feat_4_t: "4 Exam Modes & Study Timer",
        feat_4_d: "Comprehensive tests with typo detection plus a customizable focus timer.",
        footer_support_lbl: "Questions & Technical Support:",
        nav_dash: "Dashboard", nav_study: "Study & Cards", nav_train: "Exams", nav_game: "Valency Overcharge", nav_pomo: "Study Timer",
        nav_dash_s: "Home", nav_study_s: "Study", nav_train_s: "Exams", nav_game_s: "Game", nav_pomo_s: "Focus",
        btn_tour: "Tour", btn_logout: "Log Out",
        dash_exams_done: "Exams completed",
        qa_title: "Jump back in",
        qa_exam_d: "Quizzes at several levels",
        qa_cards_d: "Flip memory cards",
        qa_tables_d: "Element & atomic-group tables",
        qa_builder_d: "Build formulas yourself",
        qa_game_d: "A fast arcade game for valencies",
        qa_timer_d: "Plan focused study sessions",
        btn_practice_weak: "Practice your weak spots ⚡",
        tip_title: "💡 Tip of the day",
        dash_sub: "Track your 9th-grade chemistry mastery and active recall metrics.",
        btn_reset: "Reset Stats", btn_play_reactor: "Play Valency Overcharge", btn_start_exam: "Start An Exam ⚡",
        stat_streak: "Highest Streak", stat_answered: "Total Questions Answered", stat_accuracy: "Overall Accuracy", stat_reactor_best: "Overcharge High Score",
        focus_title: "⚠️ Elements & Groups Needing Focus",
        focus_desc: "Items you miss during exams or inside the Valency Overcharge appear here and are prioritized until you master them.",
        vault_card_title: "🃏 Flashcards, Tables & Formula Lab",
        vault_card_desc: "Browse the Essential Elements, Atomic Groups, build chemical compounds, or drill with flashcards.",
        btn_open_study: "Open Study Vault ➡️", btn_open_game: "Enter Valency Overcharge 🎮",
        study_title: "📚 Study Vault & Flashcards",
        study_sub: "Memorize the Essential & Complete Element tables, flip flashcards, or test valency swapping.",
        sub_tables: "Reference Tables", sub_cards: "Flashcards", sub_builder: "Formula Builder",
        flt_all: "All Valencies", flt_mono: "Monovalent (1)", flt_di: "Divalent (2)", flt_tri: "Trivalent (3)", flt_tetra: "Tetravalent (4)", flt_penta: "Pentavalent (5)", flt_hexa: "Hexavalent (6)",
        tbl_essential: "⚡ Essential Elements", tbl_groups: "🧪 Atomic Groups", tbl_master: "🌍 All Chemical Elements (Complete Master Table)",
        th_name: "Element Name", th_gname: "Group Name", th_sym: "Symbol", th_form: "Formula", th_ion: "Ion / Charge", th_tier: "Tier", th_val: "Valency",
        deck_core: "Core Curriculum (31)", deck_ess: "Essential Elements (20)", deck_grp: "Atomic Groups (11)",
        deck_adv: "🔥 Advanced Elements (13)", deck_all: "🌍 All Elements (33)", deck_weak: "⚠️ Needs Focus",
        fc_flip_hint: "SPACE / TAP TO FLIP", fc_deal_hint: "⬅️ / ➡️ SWIPE OR TAP TO DEAL",
        btn_fc_prev: "⬅️ Previous", btn_fc_shuf: "🔀 Shuffle Deck", btn_fc_next: "Deal Next ➡️",
        builder_head: "⚗️ Interactive Valency Swap Lab",
        builder_desc: "Select a Positive Ion (Cation) and a Negative Ion (Anion) to see how their valencies cross over to form a balanced 9th-grade chemical compound.",
        lbl_cation: "1. Positive Ion (Metal / NH₄⁺)", lbl_anion: "2. Negative Ion (Non-Metal / Atomic Group)",
        step1_title: "Step 1 • Write Symbols", step2_title: "Step 2 • Valencies & Simplify", step3_title: "Step 3 • Swap Subscripts",
        step3_sub: "Subscript 1 is omitted; polyatomic groups use parentheses",
        final_compound_lbl: "Final Balanced Chemical Formula",
        train_title: "📝 Training & Exam Hub",
        train_sub: "Select one of the 4 specialized exam modes below. Complete all questions to receive your lab grade.",
        m1_badge: "Mode 01 • Multiple Choice", m1_title: "Valency Mastery", m1_desc: "Rapid-fire multiple-choice exam testing Monovalent, Divalent, and Trivalent charges for Essential Elements & Groups.",
        m1_s1: "📋 15 Questions per exam", m1_s2: "⚡ Valency MCQs Only (Keys 1, 2, 3)", m1_s3: "🎯 Core 9th-grade curriculum pool", m1_btn: "Start Valency Exam ➡️",
        m2_badge: "Mode 02 • Written Recall", m2_title: "Symbols & Names", m2_desc: "Pure typing exam covering Essential Elements and Atomic Groups. Convert names to symbols and symbols back to names.",
        m2_s1: "📋 15 Questions per exam", m2_s2: "⌨️ Text Input Only (3 attempts each)", m2_s3: "🧠 Typo-tolerant answers", m2_btn: "Start Written Exam ➡️",
        m3_badge: "Mode 03 • Core Simulation", m3_title: "Comprehensive Mix", m3_desc: "Full 9th-grade core test combining symbols, names, and valencies across all Essential Elements and Atomic Groups.",
        m3_s1: "📋 20 Questions per exam", m3_s2: "🔀 Mix of All Question Types", m3_s3: "🏆 Core Lab Mastery certification", m3_btn: "Start 20-Q Mix Exam ➡️",
        m4_badge: "Mode 04 • Advanced Tier", m4_title: "Advanced All-Elements", m4_desc: "The ultimate challenge! Tests all 30 elements and ions in the Advanced Exam Database, including variable-valency ions (iron, copper), non-metals, metalloids, and radioactive & heavy metals.",
        m4_s1: "📋 25 Questions per exam", m4_s2: "🌍 Full 30-Item Advanced Database", m4_s3: "🔥 Includes Tetra (4), Penta (5), Hexa (6) & variable valency", m4_btn: "Start Advanced Exam 🔥",
        btn_quit_exam: "✖ Quit Exam", btn_submit: "Submit",
        game_title: "🎮 Valency Overcharge Blitz (Mini-Game)",
        game_sub: "Keep the reactor stable for 60 seconds by matching the correct valency or symbol as fast as you can!",
        hud_score: "Current Score", hud_combo: "Combo Multiplier", hud_time: "Time / Shields", hud_best: "High Score",
        game_ready_title: "Ready to Start Valency Overcharge?",
        game_ready_desc: "Atoms and atomic groups will spawn rapidly. Pick the matching valency or formula before time runs out! Every 4 streak boosts your multiplier (2x, 4x, 8x).",
        btn_launch_reactor: "⚡ Start Overcharge Now (60s)",
        pwr_freeze_lbl: "Liquid Nitrogen (+7s)", pwr_hint_lbl: "Spectrometer (50/50)", pwr_double_lbl: "Overcharge (2x Points)",
        pomo_title: "⏱️ Customizable Study Timer", pomo_sub: "Stay sharp with structured study intervals. The timer keeps running even while you take exams.",
        pomo_focus_btn: "🧠 Focus Session", pomo_short_btn: "☕ Short Break", pomo_long_btn: "🔋 Long Break",
        pomo_completed_lbl: "Completed Focus Sessions:", pomo_reset_btn: "🔄 Reset", pomo_skip_btn: "⏭ Skip Phase",
        pomo_cust_title: "⚙️ Timer Customization", pomo_cust_sub: "Tailor your study and rest intervals (in minutes).",
        pomo_lbl_f: "Focus Duration (Min)", pomo_lbl_s: "Short Break (Min)", pomo_lbl_l: "Long Break (Min)", pomo_lbl_int: "Long Break After (Sessions)",
        pomo_auto_lbl: "Auto-start next phase when timer hits 00:00", pomo_save_btn: "💾 Save & Apply Settings",
        res_sub: "Here is your performance breakdown:", res_passed: "Passed", res_missed: "Missed", res_streak: "Session Streak",
        res_btn_hub: "🏠 Training Hub", res_btn_retake: "🔄 Retake Exam"
    }
};

// Syncs light-theme class and colorScheme on BOTH <html> and <body> so mobile browsers never force-dark it

function applyLanguage() {
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;

    setDrawerItem(document.getElementById('workspace-lang-btn'), currentLang === 'ar' ? '🇬🇧' : '🇪🇬', currentLang === 'ar' ? 'English' : 'عربي');
    document.getElementById('workspace-brand-title').innerText = currentLang === 'ar' ? 'كميولوجي' : 'Chemology';

    if (currentLang === 'ar') {
        document.title = 'كميولوجي — منصة الطالب';
        document.getElementById('workspace-copyright-text').innerText = '© 2026 كميولوجي — جميع الحقوق محفوظة.';
        document.getElementById('table-search-input').placeholder = 'ابحث بالاسم أو الرمز الكيميائي (مثل: صوديوم، خارصين، Na، SO4)...';
        document.getElementById('answer-input').placeholder = 'اكتب إجابتك الكيميائية هنا...';
    } else {
        document.title = 'Chemology — Student Workspace';
        document.getElementById('workspace-copyright-text').innerText = '© 2026 Chemology — All Rights Reserved.';
        document.getElementById('table-search-input').placeholder = 'Search name or symbol (e.g., Sodium, Zinc, Na, SO4)...';
        document.getElementById('answer-input').placeholder = 'Type your chemical answer...';
    }

    baseDocTitle = document.title;
    const dict = uiTranslations[currentLang];
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) el.innerText = dict[key];
    });

    document.querySelectorAll('.mc-btn').forEach(btn => {
        const val = btn.getAttribute('data-val');
        const labelSpan = btn.querySelector('.mc-label');
        const hintSpan = btn.querySelector('.key-hint');
        const numMap = VALENCY_NUMBER;
        const keyMap = VALENCY_NUMBER;
        if (labelSpan && val) {
            labelSpan.innerText = currentLang === 'ar'
                ? `${valencyArMap[val]} (${numMap[val]})`
                : `${val} (${numMap[val]})`;
        }
        if (hintSpan && val) {
            hintSpan.innerText = currentLang === 'ar'
                ? `[اضغط ${keyMap[val]}]`
                : `[Press ${keyMap[val]}]`;
        }
    });

    applyTheme();
    updateSoundButtons();
    updateDashboardUI();
    renderStudyTables();
    updateFlashcardUI();
    populateFormulaBuilder();
    if (typeof updateReactorHUD === 'function') updateReactorHUD();
    if (isTutorialActive) renderTutorialStep();
}

function toggleLanguage() {
    // Languages are separate pages now: go to the same page in the other language.
    flushCloudSync();
    safeSetStorage('chem_lang', OTHER_LANG);
    location.href = SITE_BASE + OTHER_LANG + '/app/';
}
