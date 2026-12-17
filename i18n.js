/**
 * Egyptian Arabic & English localization dictionary + numeric input normalizer.
 */

export const STRINGS = {
  ar: {
    brandTitle: 'مدرب معمل الفيزياء',
    brandSubtitle: 'حرارة + خواص المادة • امتحان النتائج',
    navHome: 'الرئيسية',
    navExplain: 'الشرح',
    navPractice: 'تدريب',
    navGraph: 'الجراف',
    navExam: 'امتحان',
    cheatSheetBtn: 'القوانين',

    homeHeroTitle: 'جاهز لامتحان معمل الفيزياء؟ 🔬🔥',
    homeHeroDesc: 'الدكتور هيديك نتائج ٣ تجارب جاهزة (واحدة بجراف واتنين من غير جراف) عشوائيًا من الحرارة وخواص المادة — ومطلوب منك تحسب المطلوب وتطلع النتيجة صح.',
    homeProgressTitle: 'تقدمك لحد دلوقتي',
    statPracticed: 'تجارب اتدربت عليها',
    statSolvedCorrect: 'إجابات صح',
    statExamsTaken: 'امتحانات خلصتها',
    statBestScore: 'أعلى درجة امتحان',

    tileExplainTitle: 'شرح التجارب',
    tileExplainDesc: 'القوانين + مفتاح الحل + مثال محلول من الكراسة',
    tileNoGraphTitle: 'تدريب من غير جراف',
    tileNoGraphDesc: '٦ تجارب حسابية مباشرة (التوصيل الحراري، الحرارة النوعية، التوتر السطحي، ستوكس، فينتوري)',
    tileGraphTitle: 'تدريب بجراف',
    tileGraphDesc: '٤ تجارب رسم بياني مع ورق ملليمتري (انصهار الشمع، بويل، البندول، بوازي)',
    tileExamTitle: 'امتحان محاكاة',
    tileExamDesc: '١ جراف + ٢ من غير جراف عشوائيًا بوقت اختياري',
    tileGraphLabTitle: 'معمل الجراف الحر (Graph Lab)',
    tileGraphLabDesc: 'ارسم أي جدول X و Y، احسب الميل والتقاطعات، وصدّر الصورة PNG',
    tileCheatTitle: 'ورقة القوانين السريعة',
    tileCheatDesc: 'كل القوانين والتحويلات والفخاخ في شاشة واحدة',

    explainTitle: 'شرح التجارب',
    explainSubtitle: 'اختار التجربة عشان تشوف القانون، مفتاح الحل، والمثال المحلول',
    labHeat: 'معمل الحرارة',
    labProperties: 'معمل خواص المادة',
    badgeGraph: 'بجراف',
    badgeNoGraph: 'من غير جراف',
    backToList: '← رجوع للتجارب',
    secObjective: 'الهدف من التجربة',
    secFormulas: 'القوانين المستخدمة',
    secSolvingKey: 'مفتاح الحل (إزاي تفكر؟)',
    secSteps: 'خطوات الحل بالترتيب',
    secUnitsTraps: 'الوحدات والتحويلات المهمة',
    secMistakes: 'أخطاء شائعة خلي بالك منها',
    secWorkedExample: 'مثال محلول (من بيانات الكراسة #1)',
    practiceThisBtn: 'تدرب على التجربة دي',

    practiceTitle: 'التدريب العملي',
    tabNoGraph: 'من غير جراف (6)',
    tabGraph: 'بجراف (4)',
    chooseExp: 'اختار التجربة:',
    datasetLabel: 'مجموعة البيانات:',
    preset1: 'بيانات #1 (الكراسة)',
    preset2: 'بيانات #2',
    preset3: 'بيانات #3',
    randomBtn: 'ولّد أرقام جديدة',
    seedLabel: 'كود الأرقام (Seed):',
    loadSeedBtn: 'فتح بالكود',
    resultsSheetTitle: 'النتائج المعطاة (Results)',
    requiredTitle: 'المطلوب حسابه',
    toleranceLabel: 'السماحية المقبولة:',
    checkBtn: 'تحقق من الإجابة',
    resetBtn: 'مسح',
    statusOk: '✔ صح يا بطل!',
    statusErr: '✘ غلط — راجع الحسابات',
    yourAnswer: 'إجابتك:',
    correctAnswer: 'الإجابة الصح:',
    errorPct: 'نسبة الخطأ:',
    stepByStepTitle: 'الحل بالخطوات والتعويض:',
    possibleMistake: 'ملاحظة مهمة:',
    emptyInputWarn: 'اكتب رقم في الخانة الأول (مثال: 7.26).',

    graphLabTitle: 'معمل الجراف (ورق ملليمتري)',
    graphLabSubtitle: 'دخل قيم X و Y أو الصق جدول، وهيرسم تلقائيًا ويحسب الميل والتقاطعات',
    xAxisLabel: 'اسم محور X',
    yAxisLabel: 'اسم محور Y',
    xUnitLabel: 'وحدة X',
    yUnitLabel: 'وحدة Y',
    pasteCsvLabel: 'لصق بيانات (CSV أو مسافات — كل سطر: X Y)',
    applyPasteBtn: 'تطبيق الجدول',
    addRowBtn: '+ إضافة صف',
    clearRowsBtn: 'تفريغ',
    toggleConnect: 'توصيل النقط',
    toggleBestFit: 'أفضل خط مستقيم',
    toggleSmooth: 'منحنى ناعم',
    toggleExtend: 'مد الخط للمحاور (متقطع)',
    toggleOrigin: 'إظهار نقطة الأصل (0,0)',
    togglePN: 'وضع وصلة P-N (أمامي + عكسي)',
    exportPngBtn: 'تصدير صورة PNG',
    statSlope: 'الميل (Slope)',
    statYInt: 'تقاطع Y',
    statXInt: 'تقاطع X',
    statR2: 'معامل التحديد R²',
    pnRegionTitle: 'تحديد المنطقة الخطية الحادة لحساب Vγ (وصلة P-N)',
    pnFromV: 'من جهد V =',
    pnToV: 'إلى جهد V =',
    pnAutoBtn: 'تحديد تلقائي للجزء الحاد',
    pnEstimatedV: 'قيمة Vγ من المماس:',

    examTitle: 'امتحان محاكاة (نظام الدكتور)',
    examRuleNote: 'الامتحان بيتكوّن عشوائيًا من ٣ تجارب: واحدة بجراف + اتنين من غير جراف من الحرارة وخواص المادة.',
    timerToggleLabel: 'تشغيل مؤقت ٤٥ دقيقة',
    startExamBtn: 'ابدأ امتحان جديد',
    newExamBtn: 'امتحان جديد',
    submitExamBtn: 'تسليم الامتحان والتصحيح',
    questionLabel: 'السؤال',
    timeLeftLabel: 'الوقت المتبقي:',
    examSubmittedTitle: 'نتيجة الامتحان',
    totalScoreLabel: 'المجموع الكلي:',
    historyTitle: 'سجل الامتحانات السابقة',
    noHistoryYet: 'لسه ما امتحنتش — ابدأ أول امتحان دلوقتي!',
    clearHistoryBtn: 'مسح السجل',

    cheatTitle: 'ورقة القوانين والتحويلات',
    cheatSubtitle: 'مراجعة سريعة قبل ما تدخل الامتحان',
    cheatTrapsTitle: 'أشهر فخاخ التحويلات في المعمل',

    toastPngOk: 'تم تنزيل صورة الجراف PNG بنجاح!',
    toastSeedCopied: 'تم تحديث البيانات بالكود.',
    toastPasteOk: 'تم تحديث الجدول من النص.',
    toastPasteErr: 'تأكد إن كل سطر فيه رقمين (X و Y).',
    toastExamTimeout: 'الوقت خلص! تم تسليم الامتحان تلقائيًا.'
  },
  en: {
    brandTitle: 'Physics Lab Exam Trainer',
    brandSubtitle: 'Heat + Properties of Matter • Written Results',
    navHome: 'Home',
    navExplain: 'Explain',
    navPractice: 'Practice',
    navGraph: 'Graph Lab',
    navExam: 'Exam',
    cheatSheetBtn: 'Formulas',

    homeHeroTitle: 'Ready for the Physics Lab Exam? 🔬🔥',
    homeHeroDesc: 'You receive results for 3 random experiments (1 with a graph + 2 without a graph) across Heat & Properties of Matter — compute the required values accurately.',
    homeProgressTitle: 'Your Progress',
    statPracticed: 'Experiments Practiced',
    statSolvedCorrect: 'Correct Answers',
    statExamsTaken: 'Exams Completed',
    statBestScore: 'Best Exam Score',

    tileExplainTitle: 'Explain Experiments',
    tileExplainDesc: 'Formulas + solving key + worked PDF example',
    tileNoGraphTitle: 'Practice – No Graph',
    tileNoGraphDesc: '6 direct calculation labs (Thermal Conductivity, Specific Heat, Surface Tension, Stokes, Venturi)',
    tileGraphTitle: 'Practice – With Graph',
    tileGraphDesc: '4 graphing labs with interactive millimeter paper',
    tileExamTitle: 'Exam Simulation',
    tileExamDesc: '1 graph + 2 non-graph random questions with optional timer',
    tileGraphLabTitle: 'Standalone Graph Lab',
    tileGraphLabDesc: 'Plot any X/Y data, inspect slope & intercepts, export PNG',
    tileCheatTitle: 'Formula Cheat Sheet',
    tileCheatDesc: 'All equations and unit-conversion traps on one screen',

    explainTitle: 'Experiments Guide',
    explainSubtitle: 'Pick an experiment to review formulas, solving key, and worked example',
    labHeat: 'Heat Lab',
    labProperties: 'Properties of Matter Lab',
    badgeGraph: 'With Graph',
    badgeNoGraph: 'No Graph',
    backToList: '← Back to Experiments',
    secObjective: 'Objective',
    secFormulas: 'Formulas',
    secSolvingKey: 'Solving Key',
    secSteps: 'Step-by-Step Method',
    secUnitsTraps: 'Units & Conversions',
    secMistakes: 'Common Mistakes',
    secWorkedExample: 'Worked Example (PDF Dataset #1)',
    practiceThisBtn: 'Practice This Experiment',

    practiceTitle: 'Hands-on Practice',
    tabNoGraph: 'No Graph (6)',
    tabGraph: 'With Graph (4)',
    chooseExp: 'Choose Experiment:',
    datasetLabel: 'Dataset:',
    preset1: 'Dataset #1 (PDF)',
    preset2: 'Dataset #2',
    preset3: 'Dataset #3',
    randomBtn: 'Generate New Numbers',
    seedLabel: 'Seed:',
    loadSeedBtn: 'Load Seed',
    resultsSheetTitle: 'Given Results',
    requiredTitle: 'Required Outputs',
    toleranceLabel: 'Accepted tolerance:',
    checkBtn: 'Check Answer',
    resetBtn: 'Clear',
    statusOk: '✔ Correct!',
    statusErr: '✘ Incorrect — check your math',
    yourAnswer: 'Your answer:',
    correctAnswer: 'Expected:',
    errorPct: 'Error:',
    stepByStepTitle: 'Step-by-Step Solution:',
    possibleMistake: 'Likely mistake:',
    emptyInputWarn: 'Please enter a valid number first (e.g. 7.26).',

    graphLabTitle: 'Graph Lab (Millimeter Paper)',
    graphLabSubtitle: 'Enter or paste X & Y values to auto-plot, fit lines, read intercepts, and export PNG',
    xAxisLabel: 'X-Axis Label',
    yAxisLabel: 'Y-Axis Label',
    xUnitLabel: 'X Unit',
    yUnitLabel: 'Y Unit',
    pasteCsvLabel: 'Paste data (CSV or space-separated, one X Y pair per line)',
    applyPasteBtn: 'Apply Table',
    addRowBtn: '+ Add Row',
    clearRowsBtn: 'Clear',
    toggleConnect: 'Connect Points',
    toggleBestFit: 'Best-Fit Line',
    toggleSmooth: 'Smooth Curve',
    toggleExtend: 'Extend Line to Axes',
    toggleOrigin: 'Include Origin (0,0)',
    togglePN: 'P-N Junction Mode',
    exportPngBtn: 'Export PNG',
    statSlope: 'Slope',
    statYInt: 'Y-Intercept',
    statXInt: 'X-Intercept',
    statR2: 'R²',
    pnRegionTitle: 'Choose Linear Region for Threshold Voltage Vγ',
    pnFromV: 'From V =',
    pnToV: 'To V =',
    pnAutoBtn: 'Auto-Detect Steep Region',
    pnEstimatedV: 'Extrapolated Vγ:',

    examTitle: 'Exam Simulation',
    examRuleNote: 'Strictly follows exam rules: 1 graph experiment + 2 non-graph experiments drawn randomly from both labs.',
    timerToggleLabel: 'Enable 45-minute timer',
    startExamBtn: 'Start New Exam',
    newExamBtn: 'New Exam',
    submitExamBtn: 'Submit & Grade Exam',
    questionLabel: 'Question',
    timeLeftLabel: 'Time Left:',
    examSubmittedTitle: 'Exam Results',
    totalScoreLabel: 'Total Score:',
    historyTitle: 'Past Exam History',
    noHistoryYet: 'No exams submitted yet — start your first mock exam!',
    clearHistoryBtn: 'Clear History',

    cheatTitle: 'Formula Cheat Sheet',
    cheatSubtitle: 'Quick review of all 10 experiments & unit traps',
    cheatTrapsTitle: 'Top Unit-Conversion Traps',

    toastPngOk: 'Graph exported as PNG!',
    toastSeedCopied: 'Loaded dataset for seed.',
    toastPasteOk: 'Table updated from pasted text.',
    toastPasteErr: 'Each line must contain two valid numbers (X and Y).',
    toastExamTimeout: 'Time is up! Exam submitted automatically.'
  }
};

export function t(lang, key) {
  return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.ar[key] || key;
}

const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';
const PERSIAN_INDIC = '۰۱۲۳۴۵۶۷۸۹';

/**
 * Parses user numeric input accepting Arabic-Indic digits, Persian digits,
 * decimal commas ("," / "،"), whitespace, and scientific notation.
 */
export function normalizeNumericInput(raw) {
  if (raw === null || raw === undefined) return NaN;
  let str = String(raw).trim();
  if (!str) return NaN;

  let normalized = '';
  for (const ch of str) {
    const ai = ARABIC_INDIC.indexOf(ch);
    if (ai !== -1) {
      normalized += String(ai);
      continue;
    }
    const pi = PERSIAN_INDIC.indexOf(ch);
    if (pi !== -1) {
      normalized += String(pi);
      continue;
    }
    if (ch === '،' || ch === ',') {
      normalized += '.';
      continue;
    }
    if (ch === '−' || ch === '–') {
      normalized += '-';
      continue;
    }
    normalized += ch;
  }

  // Handle "1.5×10^-6" or "1.5*10^-6" or "1.5e-6"
  normalized = normalized
    .replace(/\s+/g, '')
    .replace(/[×xX*]10\^?\(?([+-]?\d+)\)?/g, 'e$1');

  // Guard against multiple dots or non-numeric garbage
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(normalized)) {
    return NaN;
  }
  const num = Number(normalized);
  return Number.isFinite(num) ? num : NaN;
}
