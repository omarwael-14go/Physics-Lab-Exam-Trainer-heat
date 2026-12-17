import { makeRng, roundTo, formatNumber, linearRegression, percentError } from './math.js';

export function detectPnLinearRegion(points) {
  const forward = points
    .filter((p) => p.x > 0 && Number.isFinite(p.y))
    .sort((a, b) => a.x - b.x);
  if (forward.length < 2) return { minV: 0, maxV: 1 };
  const maxI = Math.max(...forward.map((p) => p.y));
  if (maxI <= 0) return { minV: forward[0].x, maxV: forward[forward.length - 1].x };
  let steep = forward.filter((p) => p.y >= maxI * 0.12);
  if (steep.length < 2) steep = forward.slice(-2);
  if (steep.length > 4) steep = steep.slice(-4);
  return { minV: steep[0].x, maxV: steep[steep.length - 1].x };
}

function makeGraphConfigBase({
  xLabel,
  yLabel,
  xUnit,
  yUnit,
  points,
  pnMode = false,
  pnRange = null,
  showBestFit = true,
  extendToAxes = true,
  includeOrigin = true,
  connectPoints = pnMode,
  smoothCurve = pnMode
}) {
  return {
    xLabel,
    yLabel,
    xUnit,
    yUnit,
    points,
    pnMode,
    pnRange,
    includeOrigin,
    showBestFit,
    extendToAxes,
    connectPoints,
    smoothCurve
  };
}

/**
 * Helper to detect the melting-point plateau temperature on a cooling curve (H5).
 * Finds the most frequent / longest nearly-flat plateau after cooling starts.
 */
function detectCoolingPlateau(temps) {
  if (!temps || temps.length === 0) return 59;
  let bestVal = temps[temps.length - 1];
  let bestRun = 0;
  let run = 1;
  for (let i = 1; i < temps.length; i += 1) {
    if (Math.abs(temps[i] - temps[i - 1]) <= 0.25) {
      run += 1;
      if (run >= bestRun) {
        bestRun = run;
        bestVal = temps[i];
      }
    } else {
      run = 1;
    }
  }
  return bestVal;
}

export const EXPERIMENTS = [
  // =========================================================================
  // H1 — Thermal Conductivity of a Good Conductor (Searle's Apparatus, NO graph)
  // =========================================================================
  {
    id: 'H1',
    code: 'Heat 1',
    lab: 'heat',
    hasGraph: false,
    name: {
      ar: 'تعيين معامل التوصيل الحراري لموصل جيد (جهاز سيرل)',
      en: "Coefficient of Thermal Conductivity of a Good Conductor (Searle's Apparatus)"
    },
    shortName: {
      ar: 'التوصيل الحراري (K)',
      en: 'Thermal Conductivity'
    },
    objective: {
      ar: 'تعيين معامل التوصيل الحراري K لقضيب معدني جيد التوصيل للحرارة عند الوصول لحالة الاستقرار الحراري.',
      en: 'Determine the coefficient of thermal conductivity K of a good metallic conductor at steady state.'
    },
    formulas: [
      {
        label: { ar: 'مساحة مقطع القضيب', en: 'Cross-sectional Area' },
        latex: String.raw`A = \pi r^2`
      },
      {
        label: { ar: 'معادلة الاتزان الحراري وحساب K', en: 'Steady-state Heat Balance & K' },
        latex: String.raw`m s (T_3 - T_4) = \frac{K A t (T_1 - T_2)}{d} \implies K = \frac{m s d (T_3 - T_4)}{A t (T_1 - T_2)}`
      }
    ],
    solvingKey: {
      ar: [
        'احسب مساحة مقطع القضيب A = πr² بوحدة cm² (r معطاة بالـ cm).',
        'كمية الحرارة المفقودة عبر القضيب = كمية الحرارة الممتصة بواسطة الماء في الزمن t.',
        'احسب فرق درجات حرارة الماء (T₃ − T₄) وفرق درجات حرارة القضيب (T₁ − T₂).',
        'عوض في K = m·s·d·(T₃ − T₄) / [A·t·(T₁ − T₂)] بوحدة cal·cm⁻¹·sec⁻¹·°C⁻¹.'
      ],
      en: [
        'Compute cross-sectional area A = πr² in cm² (r is given in cm).',
        'At steady state, heat conducted along the bar equals heat absorbed by flowing water in time t.',
        'Compute water temperature rise (T₃ − T₄) and bar temperature difference (T₁ − T₂).',
        'Substitute into K = m·s·d·(T₃ − T₄) / [A·t·(T₁ − T₂)] in cal·cm⁻¹·sec⁻¹·°C⁻¹.'
      ]
    },
    stepsGuide: {
      ar: [
        'احسب المساحة A = π × r² (cm²).',
        'احسب البسط: Q = m × s × d × (T₃ − T₄).',
        'احسب المقام: A × t × (T₁ − T₂).',
        'اقسم البسط على المقام لإيجاد معامل التوصيل الحراري K.'
      ],
      en: [
        'Compute area A = π × r² (cm²).',
        'Compute numerator: m × s × d × (T₃ − T₄).',
        'Compute denominator: A × t × (T₁ − T₂).',
        'Divide numerator by denominator to find K.'
      ]
    },
    unitsAndTraps: {
      ar: [
        'كل الأطوال هنا بوحدة cm و الكتلة بالـ gm والزمن بالثانية sec، عشان الناتج يطلع بوحدة cal·cm⁻¹·sec⁻¹·°C⁻¹.',
        'خلي بالك: T₁ > T₂ (درجات حرارة القضيب)، و T₃ > T₄ (T₃ الماء الخارج الساخن و T₄ الماء الداخل البارد)!'
      ],
      en: [
        'Use CGS units throughout (cm, gm, sec, cal) so K comes out in cal·cm⁻¹·sec⁻¹·°C⁻¹.',
        'Do not swap temperatures: T₁ > T₂ (bar) and T₃ > T₄ (outlet vs inlet water).'
      ]
    },
    commonMistakes: {
      ar: [
        'نسيان التربيع في A = πr² أو استخدام القطر بدل نصف القطر.',
        'تبديل (T₃ − T₄) مع (T₁ − T₂) في البسط والمقام.',
        'نسيان ضرب الزمن t (مثلاً 60 sec) في المقام.'
      ],
      en: [
        'Forgetting to square r in A = πr².',
        'Swapping (T₃ − T₄) and (T₁ − T₂) between numerator and denominator.',
        'Forgetting to multiply by time t in the denominator.'
      ]
    },
    inputsSchema: [
      {
        key: 'A',
        symbol: 'A',
        label: { ar: 'مساحة مقطع القضيب', en: 'Cross-sectional Area' },
        unit: 'cm²',
        tolerance: { type: 'percent', value: 2 },
        placeholder: '11.34',
        decimals: 2
      },
      {
        key: 'K',
        symbol: 'K',
        label: { ar: 'معامل التوصيل الحراري', en: 'Thermal Conductivity' },
        unit: 'cal·cm⁻¹·s⁻¹·°C⁻¹',
        tolerance: { type: 'percent', value: 3 },
        placeholder: '0.44',
        decimals: 2
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'H1-PDF-1',
        s: 1,
        r: 1.9,
        d: 10,
        m: 10,
        t: 60,
        T1: 93,
        T2: 81,
        T3: 61,
        T4: 25
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'H1-PRESET-2',
        s: 1,
        r: 1.8,
        d: 12,
        m: 15,
        t: 60,
        T1: 95,
        T2: 80,
        T3: 55,
        T4: 25
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'H1-PRESET-3',
        s: 1,
        r: 2.0,
        d: 10,
        m: 18,
        t: 90,
        T1: 92,
        T2: 78,
        T3: 58,
        T4: 24
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const r = roundTo(rng.range(1.6, 2.2), 1);
      const d = rng.pick([10, 12, 14]);
      const t = rng.pick([60, 90, 120]);
      const T4 = rng.int(22, 26);
      const T3 = T4 + rng.int(25, 38);
      const T2 = rng.int(75, 84);
      const T1 = T2 + rng.int(10, 18);
      const A = Math.PI * r * r;
      const K_target = rng.range(0.38, 0.92);
      const m = roundTo((K_target * A * t * (T1 - T2)) / (d * (T3 - T4)), 1);
      return { seed, s: 1, r, d, m, t, T1, T2, T3, T4 };
    },
    prepareDisplayData(d) {
      return {
        kvPairs: [
          { label: { ar: 'الحرارة النوعية للماء s', en: 'Specific heat of water s' }, value: `${d.s} cal·g⁻¹·°C⁻¹` },
          { label: { ar: 'نصف قطر القضيب r', en: 'Bar radius r' }, value: `${d.r} cm` },
          { label: { ar: 'المسافة بين الترمومترين d', en: 'Distance d' }, value: `${d.d} cm` },
          { label: { ar: 'كتلة الماء المجمّع m', en: 'Collected water mass m' }, value: `${d.m} gm` },
          { label: { ar: 'زمن التجميع t', en: 'Collection time t' }, value: `${d.t} sec` },
          { label: { ar: 'T₁ (الطرف الساخن)', en: 'T₁ (hotter point)' }, value: `${d.T1} °C` },
          { label: { ar: 'T₂ (الطرف الأبرد)', en: 'T₂ (cooler point)' }, value: `${d.T2} °C` },
          { label: { ar: 'T₃ (ماء خارج)', en: 'T₃ (water leaving)' }, value: `${d.T3} °C` },
          { label: { ar: 'T₄ (ماء داخل)', en: 'T₄ (water entering)' }, value: `${d.T4} °C` }
        ],
        tables: []
      };
    },
    solve(d) {
      const A = Math.PI * d.r * d.r;
      const dT_water = d.T3 - d.T4;
      const dT_bar = d.T1 - d.T2;
      const K = (d.m * d.s * d.d * dT_water) / (A * d.t * dT_bar);

      const steps = {
        ar: [
          `A = π r² = π × (${d.r})² = ${formatNumber(A, 2)} cm²`,
          `فرق حرارة الماء: T₃ − T₄ = ${d.T3} − ${d.T4} = ${formatNumber(dT_water, 1)} °C`,
          `فرق حرارة القضيب: T₁ − T₂ = ${d.T1} − ${d.T2} = ${formatNumber(dT_bar, 1)} °C`,
          `K = [m · s · d · (T₃ − T₄)] / [A · t · (T₁ − T₂)] = (${d.m} × ${d.s} × ${d.d} × ${dT_water}) / (${formatNumber(A, 2)} × ${d.t} × ${dT_bar}) = ${formatNumber(K, 3)} cal·cm⁻¹·s⁻¹·°C⁻¹`
        ],
        en: [
          `A = π r² = π × (${d.r})² = ${formatNumber(A, 2)} cm²`,
          `Water temp rise: T₃ − T₄ = ${d.T3} − ${d.T4} = ${formatNumber(dT_water, 1)} °C`,
          `Bar temp drop: T₁ − T₂ = ${d.T1} − ${d.T2} = ${formatNumber(dT_bar, 1)} °C`,
          `K = (${d.m} × ${d.s} × ${d.d} × ${dT_water}) / (${formatNumber(A, 2)} × ${d.t} × ${dT_bar}) = ${formatNumber(K, 3)} cal·cm⁻¹·s⁻¹·°C⁻¹`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (Number.isFinite(user.K) && percentError(user.K, 1 / K) < 5) {
          hints.push(lang === 'ar'
            ? 'يبدو إنك قلبت البسط والمقام في قانون K!'
            : 'You inverted the fraction in K!');
        }
        if (Number.isFinite(user.K) && percentError(user.K, K * d.t) < 5) {
          hints.push(lang === 'ar'
            ? 'نسيت تقسم على الزمن t في المقام!'
            : 'You forgot to divide by time t in the denominator!');
        }
        return hints;
      };

      return {
        answers: { A, K },
        intermediates: { dT_water, dT_bar },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // H4 — Specific Heat of a Solid (NO graph)
  // =========================================================================
  {
    id: 'H4',
    code: 'Heat 4',
    lab: 'heat',
    hasGraph: false,
    name: {
      ar: 'تعيين الحرارة النوعية لجسم صلب (s₁)',
      en: 'Determination of the Specific Heat of a Solid (s₁)'
    },
    shortName: {
      ar: 'الحرارة النوعية لصلب',
      en: 'Specific Heat of Solid'
    },
    objective: {
      ar: 'تعيين الحرارة النوعية s₁ لمادة صلبة باستخدام المسعّر الحراري وقانون الاتزان الحراري.',
      en: 'Determine the specific heat s₁ of a solid using calorimetry and thermal equilibrium.'
    },
    formulas: [
      {
        label: { ar: 'معادلة الاتزان الحراري', en: 'Heat Balance Equation' },
        latex: String.raw`m_1 s_1 (T - T_2) = (m s + M s_2)(T_2 - T_1)`
      },
      {
        label: { ar: 'الحرارة النوعية للصلب', en: 'Specific Heat of Solid' },
        latex: String.raw`s_1 = \frac{(m s + M s_2)(T_2 - T_1)}{m_1 (T - T_2)}`
      }
    ],
    solvingKey: {
      ar: [
        'الحرارة المفقودة من الجسم الصلب = m₁ · s₁ · (T − T₂).',
        'الحرارة المكتسبة بواسطة المسعر والماء = (m·s + M·s₂) · (T₂ − T₁).',
        'ماتنساش إن m كتلة المسعر الفارغ (وحرارته النوعية s)، و M كتلة الماء (وحرارته النوعية s₂ = 1).',
        'اقسم الحرارة المكتسبة على m₁(T − T₂) عشان تطلع s₁.'
      ],
      en: [
        'Heat lost by hot solid = m₁ · s₁ · (T − T₂).',
        'Heat gained by calorimeter + water = (m·s + M·s₂) · (T₂ − T₁).',
        'Include both calorimeter (m·s) and water (M·s₂, s₂ = 1 cal/gm·°C).',
        'Solve for s₁ = (m·s + M·s₂)(T₂ − T₁) / [m₁(T − T₂)].'
      ]
    },
    stepsGuide: {
      ar: [
        'احسب السعة الحرارية للمسعر والماء: C_total = m·s + M·s₂.',
        'اضرب في ارتفاع درجة الحرارة (T₂ − T₁) للحصول على الحرارة المكتسبة.',
        'احسب المقام: m₁ × (T − T₂).',
        'اقسم للحصول على s₁ بوحدة cal/gm·°C.'
      ],
      en: [
        'Compute total heat capacity: C_total = m·s + M·s₂.',
        'Multiply by (T₂ − T₁) to get heat gained.',
        'Compute denominator: m₁ × (T − T₂).',
        'Divide to obtain s₁ in cal/gm·°C.'
      ]
    },
    unitsAndTraps: {
      ar: [
        'الكتل بالـ gm والحرارة النوعية للماء s₂ = 1 cal/gm·°C وللمسعر s (عادةً 0.2 أو 0.09 cal/gm·°C).',
        'انتبه للفرق: (T₂ − T₁) صغير (مثلاً 4°C)، بينما (T − T₂) كبير (مثلاً 51°C أو 71°C).'
      ],
      en: [
        'Masses are in grams; s₂ = 1 cal/gm·°C for water and s for the calorimeter.',
        'Keep (T₂ − T₁) in the numerator and (T − T₂) in the denominator.'
      ]
    },
    commonMistakes: {
      ar: [
        'إهمال حد المسعّر (m·s) في البسط.',
        'الخلط بين كتلة الصلب m₁ وكتلة المسعّر m وكتلة الماء M.',
        'استخدام (T − T₁) بدل (T − T₂) في المقام.'
      ],
      en: [
        'Omitting the calorimeter term (m·s) from the numerator.',
        'Confusing solid mass m₁, calorimeter mass m, and water mass M.',
        'Using (T − T₁) instead of (T − T₂) in the denominator.'
      ]
    },
    inputsSchema: [
      {
        key: 's1',
        symbol: 's₁',
        label: { ar: 'الحرارة النوعية للصلب', en: 'Specific Heat of Solid' },
        unit: 'cal/gm·°C',
        tolerance: { type: 'percent', value: 3 },
        placeholder: '0.088',
        decimals: 3
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'H4-PDF-1',
        M: 209,
        m: 74,
        m1: 200,
        T: 80,
        T1: 25,
        T2: 29,
        s: 0.2,
        s2: 1
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'H4-PRESET-2',
        M: 180,
        m: 65,
        m1: 150,
        T: 100,
        T1: 24,
        T2: 30,
        s: 0.09,
        s2: 1
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'H4-PRESET-3',
        M: 200,
        m: 80,
        m1: 120,
        T: 100,
        T1: 23,
        T2: 31,
        s: 0.2,
        s2: 1
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const M = rng.int(160, 230);
      const m = rng.int(55, 85);
      const m1 = rng.int(120, 220);
      const T = rng.pick([80, 100]);
      const T1 = rng.int(22, 26);
      const s = rng.pick([0.09, 0.2]);
      const s2 = 1;
      const s1True = rng.range(0.08, 0.22);
      const T2 = roundTo((m1 * s1True * T + (m * s + M * s2) * T1) / (m1 * s1True + m * s + M * s2), 1);
      return { seed, M, m, m1, T, T1, T2, s, s2 };
    },
    prepareDisplayData(d) {
      return {
        kvPairs: [
          { label: { ar: 'كتلة الماء M', en: 'Mass of water M' }, value: `${d.M} gm` },
          { label: { ar: 'كتلة المسعّر الفارغ m', en: 'Mass of calorimeter m' }, value: `${d.m} gm` },
          { label: { ar: 'كتلة الجسم الصلب m₁', en: 'Mass of solid m₁' }, value: `${d.m1} gm` },
          { label: { ar: 'درجة حرارة الصلب الابتدائية T', en: 'Initial solid temp T' }, value: `${d.T} °C` },
          { label: { ar: 'درجة حرارة الغرفة T₁', en: 'Initial calorimeter temp T₁' }, value: `${d.T1} °C` },
          { label: { ar: 'درجة حرارة الاتزان النهائية T₂', en: 'Final equilibrium temp T₂' }, value: `${d.T2} °C` },
          { label: { ar: 'الحرارة النوعية للمسعر s', en: 'Calorimeter specific heat s' }, value: `${d.s} cal/gm·°C` },
          { label: { ar: 'الحرارة النوعية للماء s₂', en: 'Water specific heat s₂' }, value: `${d.s2} cal/gm·°C` }
        ],
        tables: []
      };
    },
    solve(d) {
      const C_total = d.m * d.s + d.M * d.s2;
      const heatGained = C_total * (d.T2 - d.T1);
      const denom = d.m1 * (d.T - d.T2);
      const s1 = heatGained / denom;

      const steps = {
        ar: [
          `مجموع السعة الحرارية: m·s + M·s₂ = (${d.m} × ${d.s}) + (${d.M} × ${d.s2}) = ${formatNumber(C_total, 2)} cal/°C`,
          `الحرارة المكتسبة: ${formatNumber(C_total, 2)} × (${d.T2} − ${d.T1}) = ${formatNumber(heatGained, 2)} cal`,
          `المقام: m₁(T − T₂) = ${d.m1} × (${d.T} − ${d.T2}) = ${formatNumber(denom, 2)} gm·°C`,
          `s₁ = ${formatNumber(heatGained, 2)} / ${formatNumber(denom, 2)} = ${formatNumber(s1, 3)} cal/gm·°C`
        ],
        en: [
          `Total heat capacity: m·s + M·s₂ = (${d.m} × ${d.s}) + (${d.M} × ${d.s2}) = ${formatNumber(C_total, 2)} cal/°C`,
          `Heat gained: ${formatNumber(C_total, 2)} × (${d.T2} − ${d.T1}) = ${formatNumber(heatGained, 2)} cal`,
          `Denominator: m₁(T − T₂) = ${d.m1} × (${d.T} − ${d.T2}) = ${formatNumber(denom, 2)} gm·°C`,
          `s₁ = ${formatNumber(heatGained, 2)} / ${formatNumber(denom, 2)} = ${formatNumber(s1, 3)} cal/gm·°C`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        const withoutCal = (d.M * d.s2 * (d.T2 - d.T1)) / denom;
        if (Number.isFinite(user.s1) && percentError(user.s1, withoutCal) < 2 && percentError(user.s1, s1) > 3) {
          hints.push(lang === 'ar'
            ? 'نسيت إضافة حد المسعّر (m·s) في البسط!'
            : 'You forgot to include the calorimeter term (m·s) in the numerator!');
        }
        return hints;
      };

      return {
        answers: { s1 },
        intermediates: { C_total, heatGained },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // H5 — Melting Point of Wax (Cooling Curve, WITH graph)
  // =========================================================================
  {
    id: 'H5',
    code: 'Heat 5',
    lab: 'heat',
    hasGraph: true,
    name: {
      ar: 'تعيين درجة انصهار الشمع (منحنى التبريد)',
      en: 'Melting Point of Wax (Cooling Curve)'
    },
    shortName: {
      ar: 'انصهار الشمع (M.P.)',
      en: 'Melting Point of Wax'
    },
    objective: {
      ar: 'تعيين درجة انصهار الشمع (M.P.) برسم منحنى التبريد بين درجة الحرارة T والزمن t.',
      en: 'Determine the melting point (M.P.) of wax from the cooling curve of temperature T vs time t.'
    },
    formulas: [
      {
        label: { ar: 'شرط ثبات درجة الحرارة أثناء التحول الطوري', en: 'Constant Temperature at Phase Change' },
        latex: String.raw`\text{Phase Change (Liquid} \to \text{Solid): } T = T_M = \text{constant}`
      }
    ],
    solvingKey: {
      ar: [
        'ارسم العلاقة بين درجة الحرارة T (°C) على محور Y والزمن t (min) على محور X.',
        'في البداية درجة الحرارة بتقل تدريجيًا (الطور السائل).',
        'عند مرحلة التحول من سائل لصلب، درجة الحرارة بتثبت لفترة زمنية على شكل خط أفقي (Plateau).',
        'اقرأ قيمة درجة الحرارة الثابتة على محور Y — دي هي درجة انصهار الشمع (M.P.).'
      ],
      en: [
        'Plot temperature T (°C) on Y-axis vs time t (min) on X-axis.',
        'Initially T drops in the liquid cooling phase.',
        'During solidification (phase change), T stays constant, forming a horizontal plateau.',
        'Read the plateau temperature on the Y-axis — this is the melting point (M.P.).'
      ]
    },
    stepsGuide: {
      ar: [
        'تأكد من تفعيل "توصيل النقط" و"منحنى ناعم" في الجراف لرؤية منحنى التبريد.',
        'حدد الجزء الأفقي الثابت (Phase change) على الرسم.',
        'اقرأ قيمة T المقابلة للجزء الأفقي — هي دي M.P. بوحدة °C.'
      ],
      en: [
        'Enable "Connect Points" and "Smooth Curve" to view the cooling curve.',
        'Locate the flat horizontal plateau (phase change).',
        'Read the corresponding T value on the Y-axis as M.P. (°C).'
      ]
    },
    unitsAndTraps: {
      ar: [
        'ما ترسمش خط مستقيم شامل (Best-fit line) هنا لأن المنحنى غير خطي — المطلوب قراءة الثبات الأفقي!',
        'تحذير عملي مهم: ممنوع تقليب الشمع بالترمومتر أثناء التبريد.'
      ],
      en: [
        'Do not use a linear best-fit line here — read the horizontal plateau of the cooling curve!',
        'Lab precaution: never stir the wax with the thermometer.'
      ]
    },
    commonMistakes: {
      ar: [
        'أخذ متوسط درجات الحرارة كلها بدل قراءة درجة الثبات الأفقي.',
        'عكس المحاور ووضع الزمن t على محور Y.'
      ],
      en: [
        'Averaging all temperatures instead of reading the horizontal plateau.',
        'Swapping axes by placing time t on the Y-axis.'
      ]
    },
    inputsSchema: [
      {
        key: 'mp',
        symbol: 'M.P.',
        label: { ar: 'درجة انصهار الشمع', en: 'Melting Point of Wax' },
        unit: '°C',
        tolerance: { type: 'abs', value: 1 },
        placeholder: '59',
        decimals: 1
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'H5-PDF-1',
        t_min: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15],
        T_c: [90, 89, 85, 82, 78, 75, 74, 71, 70, 69, 67, 65, 64, 63, 62, 61, 60, 60, 60, 60, 60, 60, 59, 59, 59, 59, 59, 59, 59, 59, 59]
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'H5-PRESET-2',
        t_min: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        T_c: [88, 82, 77, 72, 68, 64, 61, 57, 57, 57, 57, 57, 55, 53, 51, 49]
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'H5-PRESET-3',
        t_min: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        T_c: [92, 85, 79, 74, 70, 66, 63, 63, 63, 63, 63, 61, 59, 57, 55, 53]
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const mp = rng.int(54, 65);
      const startT = rng.int(86, 94);
      const t_min = Array.from({ length: 16 }, (_, i) => i);
      const plateauStart = rng.int(6, 8);
      const plateauEnd = plateauStart + rng.int(4, 5);
      const T_c = t_min.map((t) => {
        if (t < plateauStart) {
          const frac = t / plateauStart;
          return Math.round(startT - (startT - mp) * Math.pow(frac, 0.78));
        }
        if (t <= plateauEnd) {
          return mp;
        }
        return mp - (t - plateauEnd) * 2;
      });
      return { seed, t_min, T_c };
    },
    prepareDisplayData(d) {
      const points = d.t_min.map((t, i) => ({ x: t, y: d.T_c[i] }));
      return {
        kvPairs: [],
        tables: [
          {
            title: { ar: 'تسجيل درجة الحرارة أثناء تبريد الشمع', en: 'Wax Cooling Curve Data' },
            headers: ['t (min)', ...d.t_min.map((v) => String(v))],
            rows: [['T (°C)', ...d.T_c.map((v) => String(v))]]
          }
        ],
        graphConfig: makeGraphConfigBase({
          xLabel: 't',
          yLabel: 'T',
          xUnit: 'min',
          yUnit: '°C',
          points,
          pnMode: false,
          showBestFit: false,
          extendToAxes: false,
          includeOrigin: false,
          connectPoints: true,
          smoothCurve: true
        })
      };
    },
    solve(d) {
      const mp = detectCoolingPlateau(d.T_c);
      const steps = {
        ar: [
          'نرسم درجة الحرارة T (°C) على محور Y مقابل الزمن t (min) على محور X.',
          `نلاحظ ثبات درجة الحرارة أفقيًا (Phase Change Plateau) عند T = ${formatNumber(mp, 1)} °C.`,
          `إذن درجة انصهار الشمع: M.P. = ${formatNumber(mp, 1)} °C`
        ],
        en: [
          'Plot temperature T (°C) on Y-axis against time t (min) on X-axis.',
          `The horizontal phase-change plateau occurs at T = ${formatNumber(mp, 1)} °C.`,
          `Therefore, melting point of wax: M.P. = ${formatNumber(mp, 1)} °C`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        const avg = d.T_c.reduce((a, b) => a + b, 0) / d.T_c.length;
        if (Number.isFinite(user.mp) && Math.abs(user.mp - avg) < 1.5 && Math.abs(user.mp - mp) > 2) {
          hints.push(lang === 'ar'
            ? 'أنت حسبت متوسط كل القراءات بدل قراءة درجة الثبات الأفقي!'
            : 'You averaged all readings instead of reading the horizontal plateau!');
        }
        return hints;
      };

      return {
        answers: { mp },
        intermediates: {},
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // H7 — Boyle's Law & Atmospheric Pressure (WITH graph)
  // =========================================================================
  {
    id: 'H7',
    code: 'Heat 7',
    lab: 'heat',
    hasGraph: true,
    name: {
      ar: 'تحقيق قانون بويل وتعيين الضغط الجوي (Pₐ)',
      en: "Verification of Boyle's Law & Atmospheric Pressure (Pₐ)"
    },
    shortName: {
      ar: 'قانون بويل والضغط الجوي',
      en: "Boyle's Law & Pₐ"
    },
    objective: {
      ar: 'تحقيق قانون بويل عمليًا وتعيين قيمة الضغط الجوي Pₐ بوحدة cm Hg وبالباسكال (N/m²).',
      en: "Verify Boyle's law and determine atmospheric pressure Pₐ in cm Hg and Pascals (N/m²)."
    },
    formulas: [
      {
        label: { ar: 'معادلة الخط المستقيم', en: 'Linearized Equation' },
        latex: String.raw`P = P_a + h = \frac{c}{\ell A} \implies h = \left(\frac{c}{A}\right)\frac{1}{\ell} - P_a`
      },
      {
        label: { ar: 'التحويل إلى باسكال (N/m²)', en: 'Conversion to Pascals' },
        latex: String.raw`P_a\,(\text{Pa}) = \rho_{\text{Hg}} \cdot g \cdot h_a(\text{m}), \quad \rho_{\text{Hg}} = 13.6\times 10^3\text{ kg/m}^3`
      }
    ],
    solvingKey: {
      ar: [
        'احسب 1/ℓ بوحدة cm⁻¹ لكل قراءة.',
        'ارسم h (cm) على محور Y مقابل 1/ℓ (cm⁻¹) على محور X.',
        'مد الخط المستقيم ليقطع محور Y السالب — قيمة التقاطع السالب تساوي −Pₐ (إذن Pₐ = |y-intercept| بوحدة cm Hg).',
        'حوّل Pₐ لمتر (÷ 100) واضرب في ρ_Hg · g = 13600 × 9.8 عشان تجيب الضغط بالباسكال (أو ×10⁵ Pa).'
      ],
      en: [
        'Compute 1/ℓ in cm⁻¹ for each row.',
        'Plot h (cm) on Y-axis vs 1/ℓ (cm⁻¹) on X-axis.',
        'Extrapolate the best-fit line to the negative Y-axis: y-intercept = −Pₐ, so Pₐ = |y-intercept| in cm Hg.',
        'Convert Pₐ to meters (÷ 100) and multiply by 13600 × 9.8 to get Pa (N/m²).'
      ]
    },
    stepsGuide: {
      ar: [
        'ارسم (1/ℓ, h) وفعّل "أفضل خط مستقيم" و"مد الخط للمحاور".',
        'اقرأ تقاطع Y السالب (مثلاً −76)، إذن Pₐ = 76 cm Hg.',
        'احسب Pₐ بالباسكال: 13.6 × 10³ × 9.8 × (Pₐ / 100) واقسم على 10⁵ لو مطلوب بوحدة ×10⁵ Pa.'
      ],
      en: [
        'Plot (1/ℓ, h) with Best-Fit Line and Extend to Axes enabled.',
        'Read the negative Y-intercept (e.g. −76), so Pₐ = 76 cm Hg.',
        'Compute Pₐ in ×10⁵ Pa: 13.6 × 10³ × 9.8 × (Pₐ / 100) / 10⁵.'
      ]
    },
    unitsAndTraps: {
      ar: [
        'لازم تقسم Pₐ (cm Hg) على 100 عشان تحولها لمتر قبل ضربها في 13600 × 9.8!',
        'القراءة في الجراف لتقاطع Y بتطلع سالبة (مثلاً −76)، بس قيمة الضغط الجوي Pₐ موجبة (76 cm Hg).'
      ],
      en: [
        'Convert Pₐ from cm Hg to m Hg (÷ 100) before multiplying by ρ_Hg · g = 13600 × 9.8!',
        'The Y-intercept is negative (−Pₐ), so atmospheric pressure Pₐ = −(y-intercept) > 0.'
      ]
    },
    commonMistakes: {
      ar: [
        'نسيان تحويل cm Hg إلى m Hg عند حساب الضغط بالباسكال.',
        'كتابة Pₐ بالسالب أو أخذ تقاطع X بدل تقاطع Y.'
      ],
      en: [
        'Forgetting cm → m conversion when computing Pa.',
        'Entering a negative value for Pₐ or using the X-intercept instead of Y-intercept.'
      ]
    },
    inputsSchema: [
      {
        key: 'Pa_cmHg',
        symbol: 'Pₐ',
        label: { ar: 'الضغط الجوي (cm Hg)', en: 'Atmospheric Pressure (cm Hg)' },
        unit: 'cm Hg',
        tolerance: { type: 'percent', value: 5 },
        placeholder: '76',
        decimals: 1,
        acceptedRef: 76
      },
      {
        key: 'Pa_1e5',
        symbol: 'Pₐ',
        label: { ar: 'الضغط الجوي (× 10⁵ Pa)', en: 'Atmospheric Pressure (× 10⁵ Pa)' },
        unit: '× 10⁵ N/m²',
        tolerance: { type: 'percent', value: 5 },
        placeholder: '1.01',
        decimals: 2,
        acceptedRef: 1.013
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'H7-PDF-1',
        h_cm: [47, 43, 34, 29, 21, 12, 4],
        l_cm: [12, 13, 13.7, 14.3, 15, 16, 19]
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'H7-PRESET-2',
        h_cm: [50, 40, 30, 20, 10, 0],
        l_cm: [11.9, 12.9, 14.1, 15.6, 17.4, 19.7]
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'H7-PRESET-3',
        h_cm: [45, 36, 27, 18, 9, 2],
        l_cm: [12.4, 13.4, 14.6, 16.0, 17.6, 19.2]
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const PaTrue = rng.range(74, 78);
      const k = rng.range(1400, 1650);
      const h_cm = [48, 40, 32, 24, 16, 8];
      const l_cm = h_cm.map((h) => roundTo((k / (PaTrue + h)) * rng.noise(0.015), 1));
      return { seed, h_cm, l_cm };
    },
    prepareDisplayData(d) {
      const invL = d.l_cm.map((l) => roundTo(1 / l, 4));
      const points = invL.map((x, i) => ({ x, y: d.h_cm[i] }));
      return {
        kvPairs: [
          { label: { ar: 'كثافة الزئبق ρ_Hg', en: 'Mercury density ρ_Hg' }, value: '13.6 × 10³ kg/m³' },
          { label: { ar: 'عجلة الجاذبية g', en: 'Gravity g' }, value: '9.8 m/s²' }
        ],
        tables: [
          {
            title: { ar: 'قياسات فرق ارتفاع الزئبق h وطول عمود الهواء ℓ', en: 'Mercury Height Difference h & Air Column Length ℓ' },
            headers: ['h (cm)', ...d.h_cm.map((v) => String(v))],
            rows: [
              ['ℓ (cm)', ...d.l_cm.map((v) => String(v))],
              ['1/ℓ (cm⁻¹)', ...invL.map((v) => String(v))]
            ]
          }
        ],
        graphConfig: makeGraphConfigBase({
          xLabel: '1/ℓ',
          yLabel: 'h',
          xUnit: 'cm⁻¹',
          yUnit: 'cm',
          points,
          pnMode: false,
          showBestFit: true,
          extendToAxes: true,
          includeOrigin: true
        })
      };
    },
    solve(d) {
      const points = d.l_cm.map((l, i) => ({ x: 1 / l, y: d.h_cm[i] }));
      const reg = linearRegression(points);
      const Pa_cmHg = Math.abs(reg.yIntercept);
      const Pa_Pa = 13600 * 9.8 * (Pa_cmHg / 100);
      const Pa_1e5 = Pa_Pa / 1e5;

      const steps = {
        ar: [
          `نحسب 1/ℓ (cm⁻¹): [${points.map((p) => formatNumber(p.x, 4)).join(', ')}]`,
          `تقاطع أفضل خط مستقيم مع محور Y السالب: y-intercept = ${formatNumber(reg.yIntercept, 2)} cm`,
          `إذن الضغط الجوي: Pₐ = ${formatNumber(Pa_cmHg, 1)} cm Hg = ${formatNumber(Pa_cmHg / 100, 3)} m Hg`,
          `بالباسكال: Pₐ = 13.6×10³ × 9.8 × ${formatNumber(Pa_cmHg / 100, 3)} = ${formatNumber(Pa_Pa, 0)} Pa = ${formatNumber(Pa_1e5, 2)} × 10⁵ N/m²`
        ],
        en: [
          `Compute 1/ℓ (cm⁻¹): [${points.map((p) => formatNumber(p.x, 4)).join(', ')}]`,
          `Y-intercept of best-fit line: ${formatNumber(reg.yIntercept, 2)} cm`,
          `Atmospheric pressure: Pₐ = ${formatNumber(Pa_cmHg, 1)} cm Hg = ${formatNumber(Pa_cmHg / 100, 3)} m Hg`,
          `In Pascals: Pₐ = 13600 × 9.8 × ${formatNumber(Pa_cmHg / 100, 3)} = ${formatNumber(Pa_Pa, 0)} Pa = ${formatNumber(Pa_1e5, 2)} × 10⁵ N/m²`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (Number.isFinite(user.Pa_cmHg) && user.Pa_cmHg < 0) {
          hints.push(lang === 'ar'
            ? 'تقاطع Y سالب (−Pₐ)، اكتب قيمة Pₐ بالموجب!'
            : 'Y-intercept is −Pₐ; enter Pₐ as a positive value!');
        }
        if (Number.isFinite(user.Pa_1e5) && percentError(user.Pa_1e5, Pa_1e5 * 100) < 10) {
          hints.push(lang === 'ar'
            ? 'نسيت تقسم cm Hg على 100 لتحويلها لمتر!'
            : 'You forgot to divide cm Hg by 100 to convert to meters!');
        }
        return hints;
      };

      return {
        answers: { Pa_cmHg, Pa_1e5 },
        intermediates: { reg, Pa_Pa },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // P2 — Acceleration due to Gravity using Simple Pendulum (WITH graph)
  // =========================================================================
  {
    id: 'P2',
    code: 'Prop 2',
    lab: 'properties',
    hasGraph: true,
    name: {
      ar: 'تعيين عجلة الجاذبية الأرضية باستخدام البندول البسيط (g)',
      en: 'Acceleration due to Gravity using Simple Pendulum (g)'
    },
    shortName: {
      ar: 'البندول البسيط (g)',
      en: 'Simple Pendulum'
    },
    objective: {
      ar: 'تعيين عجلة الجاذبية الأرضية g بيانيًا من العلاقة بين مربع الزمن الدوري T² وطول البندول ℓ.',
      en: 'Determine acceleration due to gravity g graphically from T² vs pendulum length ℓ.'
    },
    formulas: [
      {
        label: { ar: 'الزمن الدوري للبندول البسيط', en: 'Period of Simple Pendulum' },
        latex: String.raw`T = \frac{T_{20}}{20} = 2\pi\sqrt{\frac{\ell}{g}} \implies T^2 = \frac{4\pi^2}{g}\,\ell`
      },
      {
        label: { ar: 'حساب عجلة الجاذبية من الميل', en: 'Gravity from Slope' },
        latex: String.raw`\text{Slope} = \frac{4\pi^2}{g} \implies g = \frac{4\pi^2}{\text{Slope}}`
      }
    ],
    solvingKey: {
      ar: [
        'اقسم زمن الـ 20 ذبذبة (T₂₀) على 20 عشان تجيب الزمن الدوري T لكل طول ℓ.',
        'ربّع T للحصول على T² (sec²).',
        'ارسم T² على محور Y مقابل ℓ (بالمتر) على محور X.',
        'هات الميل Slope = ΔT² / Δℓ، وبعدين احسب g = 4π² / Slope (≈ 9.8 m/s²).'
      ],
      en: [
        'Divide the time for 20 oscillations T₂₀ by 20 to get period T.',
        'Square T to obtain T² (sec²).',
        'Plot T² on Y-axis vs length ℓ (m) on X-axis.',
        'Find Slope = ΔT² / Δℓ, then compute g = 4π² / Slope (≈ 9.8 m/s²).'
      ]
    },
    stepsGuide: {
      ar: [
        'احسب T = T₂₀ / 20 ثم T² لكل صف.',
        'ارسم (ℓ, T²) وفعّل "أفضل خط مستقيم".',
        'اقرأ الميل Slope من الشريط العلوي.',
        'احسب g = 4π² / Slope بوحدة m/s².'
      ],
      en: [
        'Compute T = T₂₀ / 20 and T² for each row.',
        'Plot (ℓ, T²) and enable Best-Fit Line.',
        'Read the slope from the stats bar.',
        'Compute g = 4π² / Slope in m/s².'
      ]
    },
    unitsAndTraps: {
      ar: [
        'لو الطول ℓ معطى بالـ m تمام؛ لو بالـ cm اقسم على 100 الأول!',
        'ماتنساش تقسم T₂₀ على 20 قبل التربيع (التربيع بدون قسمة هيكبر T² 400 مرة!).'
      ],
      en: [
        'Ensure length ℓ is in meters before plotting.',
        'Remember to divide T₂₀ by 20 before squaring!'
      ]
    },
    commonMistakes: {
      ar: [
        'تربيع T₂₀ مباشرة بدون القسمة على 20.',
        'ضرب 4π² × Slope بدل قسمة 4π² / Slope.'
      ],
      en: [
        'Squaring T₂₀ directly without dividing by 20.',
        'Multiplying 4π² × Slope instead of dividing 4π² / Slope.'
      ]
    },
    inputsSchema: [
      {
        key: 'slope',
        symbol: 'Slope',
        label: { ar: 'ميل الخط المستقيم (T² / ℓ)', en: 'Line Slope (T² / ℓ)' },
        unit: 's²/m',
        tolerance: { type: 'percent', value: 4 },
        placeholder: '4.03',
        decimals: 2
      },
      {
        key: 'g',
        symbol: 'g',
        label: { ar: 'عجلة الجاذبية الأرضية', en: 'Acceleration due to Gravity' },
        unit: 'm/s²',
        tolerance: { type: 'percent', value: 5 },
        placeholder: '9.80',
        decimals: 2,
        acceptedRef: 9.8
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات #1 (نموذجية)', en: 'Dataset #1 (Standard)' },
        seed: 'P2-STD-1',
        l_m: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8],
        T20_s: [22.0, 25.4, 28.4, 31.1, 33.6, 35.9]
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'P2-PRESET-2',
        l_m: [0.4, 0.5, 0.6, 0.7, 0.8, 0.9],
        T20_s: [25.2, 28.3, 31.0, 33.4, 35.8, 38.0]
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'P2-PRESET-3',
        l_m: [0.35, 0.45, 0.55, 0.65, 0.75, 0.85],
        T20_s: [23.8, 27.0, 29.8, 32.4, 34.8, 37.1]
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const l_m = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8];
      const gTrue = rng.range(9.6, 10.0);
      const T20_s = l_m.map((l) => {
        const T = 2 * Math.PI * Math.sqrt(l / gTrue);
        return roundTo(20 * T * rng.noise(0.015), 1);
      });
      return { seed, l_m, T20_s };
    },
    prepareDisplayData(d) {
      const T_s = d.T20_s.map((t20) => roundTo(t20 / 20, 3));
      const T2_s2 = T_s.map((t) => roundTo(t * t, 3));
      const points = d.l_m.map((l, i) => ({ x: l, y: T2_s2[i] }));
      return {
        kvPairs: [],
        tables: [
          {
            title: { ar: 'قياسات طول البندول ℓ وزمن 20 ذبذبة T₂₀', en: 'Pendulum Length ℓ & Time for 20 Oscillations T₂₀' },
            headers: ['ℓ (m)', ...d.l_m.map((v) => String(v))],
            rows: [
              ['T₂₀ (sec)', ...d.T20_s.map((v) => String(v))],
              ['T (sec)', ...T_s.map((v) => String(v))],
              ['T² (sec²)', ...T2_s2.map((v) => String(v))]
            ]
          }
        ],
        graphConfig: makeGraphConfigBase({
          xLabel: 'ℓ',
          yLabel: 'T²',
          xUnit: 'm',
          yUnit: 's²',
          points,
          pnMode: false
        })
      };
    },
    solve(d) {
      const T2 = d.T20_s.map((t20) => (t20 / 20) ** 2);
      const points = d.l_m.map((l, i) => ({ x: l, y: T2[i] }));
      const reg = linearRegression(points);
      const slope = reg.slope;
      const g = (4 * Math.PI * Math.PI) / slope;

      const steps = {
        ar: [
          `نحسب T = T₂₀ / 20 ثم T²: [${T2.map((v) => formatNumber(v, 3)).join(', ')}]`,
          `ميل أفضل خط مستقيم (T² مقابل ℓ): Slope = ${formatNumber(slope, 3)} s²/m`,
          `g = 4π² / Slope = ${formatNumber(4 * Math.PI * Math.PI, 3)} / ${formatNumber(slope, 3)} = ${formatNumber(g, 2)} m/s²`
        ],
        en: [
          `Compute T = T₂₀ / 20 and T²: [${T2.map((v) => formatNumber(v, 3)).join(', ')}]`,
          `Best-fit slope (T² vs ℓ): Slope = ${formatNumber(slope, 3)} s²/m`,
          `g = 4π² / Slope = ${formatNumber(4 * Math.PI * Math.PI, 3)} / ${formatNumber(slope, 3)} = ${formatNumber(g, 2)} m/s²`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (Number.isFinite(user.g) && percentError(user.g, 4 * Math.PI * Math.PI * slope) < 5) {
          hints.push(lang === 'ar'
            ? 'ضربت 4π² × Slope بدل قسمة 4π² / Slope!'
            : 'You multiplied 4π² × Slope instead of dividing 4π² / Slope!');
        }
        return hints;
      };

      return {
        answers: { slope, g },
        intermediates: { reg },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // P5 — Surface Tension Using a Capillary Tube (NO graph)
  // =========================================================================
  {
    id: 'P5',
    code: 'Prop 5',
    lab: 'properties',
    hasGraph: false,
    name: {
      ar: 'تعيين التوتر السطحي لسائل باستخدام الأنبوبة الشعرية (γ)',
      en: 'Surface Tension of a Liquid Using a Capillary Tube (γ)'
    },
    shortName: {
      ar: 'التوتر السطحي (شعرية)',
      en: 'Surface Tension (Capillary)'
    },
    objective: {
      ar: 'تعيين معامل التوتر السطحي γ للماء أو لسائل عن طريق قياس ارتفاع السائل h في أنبوبة شعرية.',
      en: 'Determine the surface tension γ of a liquid by measuring its capillary rise h in a narrow tube.'
    },
    formulas: [
      {
        label: { ar: 'معادلة الاتزان والتوتر السطحي', en: 'Capillary Rise Formula' },
        latex: String.raw`2\pi r \gamma \cos\theta = \pi r^2 \rho g h \implies \gamma = \frac{\rho g h r}{2 \cos\theta}`
      }
    ],
    solvingKey: {
      ar: [
        'حوّل الارتفاع h من cm إلى m (اقسم على 100).',
        'حوّل نصف القطر r من mm إلى m (اضرب في 10⁻³).',
        'للماء في الزجاج النظيف: زاوية التلامس θ = 0° إذن cos(0°) = 1.',
        'عوض في γ = (ρ · g · h · r) / (2 cos θ) بوحدة N/m (حوالي 0.072 N/m للماء).'
      ],
      en: [
        'Convert capillary rise h from cm to m (÷ 100).',
        'Convert tube radius r from mm to m (× 10⁻³).',
        'For water in clean glass: contact angle θ = 0° so cos(0°) = 1.',
        'Compute γ = (ρ · g · h · r) / (2 cos θ) in N/m.'
      ]
    },
    stepsGuide: {
      ar: [
        'حوّل h(m) = h(cm) / 100 و r(m) = r(mm) × 10⁻³.',
        'احسب البسط: ρ × g × h × r.',
        'اقسم على 2 × cos(θ) للحصول على γ بوحدة N/m.'
      ],
      en: [
        'Convert h(m) = h(cm) / 100 and r(m) = r(mm) × 10⁻³.',
        'Compute numerator: ρ × g × h × r.',
        'Divide by 2 × cos(θ) to obtain γ in N/m.'
      ]
    },
    unitsAndTraps: {
      ar: [
        'فخ التحويلات: h بالـ cm و r بالـ mm — لازم تحول الاتنين للمتر عشان γ تطلع بوحدة N/m!',
        'ماتنساش رقم 2 في المقام: γ = ρghr / (2 cos θ).'
      ],
      en: [
        'Unit trap: h is in cm and r is in mm — convert both to meters for γ in N/m!',
        'Do not forget the factor of 2 in the denominator.'
      ]
    },
    commonMistakes: {
      ar: [
        'نسيان قسمة المقام على 2.',
        'نسيان تحويل r من mm إلى m أو h من cm إلى m.'
      ],
      en: [
        'Forgetting the factor of 2 in the denominator.',
        'Forgetting to convert r (mm → m) or h (cm → m).'
      ]
    },
    inputsSchema: [
      {
        key: 'gamma',
        symbol: 'γ',
        label: { ar: 'معامل التوتر السطحي', en: 'Surface Tension' },
        unit: 'N/m',
        tolerance: { type: 'percent', value: 3 },
        placeholder: '0.0706',
        decimals: 4
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'P5-PDF-1',
        rho: 1000,
        g: 9.8,
        theta: 0,
        h_cm: 1.6,
        r_mm: 0.9
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'P5-PRESET-2',
        rho: 1000,
        g: 9.8,
        theta: 0,
        h_cm: 2.1,
        r_mm: 0.7
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'P5-PRESET-3',
        rho: 800,
        g: 9.8,
        theta: 0,
        h_cm: 1.4,
        r_mm: 0.5
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const rho = rng.pick([1000, 800, 1050]);
      const g = 9.8;
      const theta = 0;
      const r_mm = roundTo(rng.range(0.5, 1.0), 2);
      const gammaTarget = rng.range(0.025, 0.075);
      const h_m = (2 * gammaTarget) / (rho * g * (r_mm * 1e-3));
      const h_cm = roundTo(h_m * 100, 2);
      return { seed, rho, g, theta, h_cm, r_mm };
    },
    prepareDisplayData(d) {
      return {
        kvPairs: [
          { label: { ar: 'كثافة السائل ρ', en: 'Liquid density ρ' }, value: `${d.rho} kg/m³` },
          { label: { ar: 'عجلة الجاذبية g', en: 'Gravity g' }, value: `${d.g} m/s²` },
          { label: { ar: 'زاوية التلامس θ', en: 'Contact angle θ' }, value: `${d.theta}°` },
          { label: { ar: 'ارتفاع السائل h', en: 'Capillary rise h' }, value: `${d.h_cm} cm` },
          { label: { ar: 'نصف قطر الأنبوبة r', en: 'Tube radius r' }, value: `${d.r_mm} mm` }
        ],
        tables: []
      };
    },
    solve(d) {
      const h_m = d.h_cm / 100;
      const r_m = d.r_mm * 1e-3;
      const cosT = Math.cos((d.theta * Math.PI) / 180);
      const gamma = (d.rho * d.g * h_m * r_m) / (2 * cosT);

      const steps = {
        ar: [
          `نحوّل للمتر: h = ${d.h_cm} / 100 = ${formatNumber(h_m, 4)} m ، r = ${d.r_mm} × 10⁻³ = ${formatNumber(r_m, 5)} m`,
          `γ = (ρ · g · h · r) / (2 cos θ) = (${d.rho} × ${d.g} × ${formatNumber(h_m, 4)} × ${formatNumber(r_m, 5)}) / (2 × ${formatNumber(cosT, 3)}) = ${formatNumber(gamma, 4)} N/m`
        ],
        en: [
          `Convert to meters: h = ${formatNumber(h_m, 4)} m, r = ${formatNumber(r_m, 5)} m`,
          `γ = (${d.rho} × ${d.g} × ${formatNumber(h_m, 4)} × ${formatNumber(r_m, 5)}) / (2 × ${formatNumber(cosT, 3)}) = ${formatNumber(gamma, 4)} N/m`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (Number.isFinite(user.gamma) && percentError(user.gamma, gamma * 2) < 3) {
          hints.push(lang === 'ar'
            ? 'نسيت تقسم على 2 في المقام!'
            : 'You forgot to divide by 2 in the denominator!');
        }
        return hints;
      };

      return {
        answers: { gamma },
        intermediates: { h_m, r_m },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // P6 — Surface Tension Using the Drop Weight Method (NO graph)
  // =========================================================================
  {
    id: 'P6',
    code: 'Prop 6',
    lab: 'properties',
    hasGraph: false,
    name: {
      ar: 'تعيين التوتر السطحي لسائل بطريقة وزن القطرة (Drop Weight)',
      en: 'Surface Tension Using the Drop Weight Method (γ₁)'
    },
    shortName: {
      ar: 'التوتر السطحي (وزن القطرة)',
      en: 'Drop Weight Method'
    },
    objective: {
      ar: 'تعيين التوتر السطحي لسائل مجهول γ₁ بمقارنة متوسط كتلة قطرته m₁ مع متوسط كتلة قطرة الماء m₂.',
      en: 'Determine surface tension γ₁ of an unknown liquid by comparing drop mass m₁ with water drop mass m₂.'
    },
    formulas: [
      {
        label: { ar: 'متوسط كتلة القطرة الواحدة', en: 'Average Drop Mass' },
        latex: String.raw`m_1 = \frac{M_{\text{liq}}}{N_1}, \qquad m_2 = \frac{M_{\text{water}}}{N_2}`
      },
      {
        label: { ar: 'قانون المقارنة', en: 'Drop Weight Ratio' },
        latex: String.raw`\frac{\gamma_1}{\gamma_2} = \frac{m_1}{m_2} \implies \gamma_1 = \frac{m_1}{m_2}\,\gamma_2`
      }
    ],
    solvingKey: {
      ar: [
        'اطرح كتلة الكأس الفارغ من كتلة (الكأس + السائل) عشان تجيب كتلة السائل M_liq.',
        'اقسم M_liq على عدد القطرات N₁ عشان تجيب متوسط كتلة قطرة السائل m₁.',
        'نفس الكلام للماء: اطرح كتلة الكأس الفارغ من (الكأس + الماء) واقسم على N₂ عشان تجيب m₂.',
        'عوض في γ₁ = (m₁ / m₂) × γ₂، حيث γ₂ للماء = 72 × 10⁻³ N/m.'
      ],
      en: [
        'Subtract empty beaker mass from (beaker + liquid) to get M_liq.',
        'Divide M_liq by N₁ drops to get average liquid drop mass m₁.',
        'Do the same for water to get m₂ = M_water / N₂.',
        'Compute γ₁ = (m₁ / m₂) × γ₂ (with γ₂ = 72 × 10⁻³ N/m).'
      ]
    },
    stepsGuide: {
      ar: [
        'احسب M_liq = M(beaker+liq) − M(beaker) ثم m₁ = M_liq / N₁.',
        'احسب M_water = M(beaker+water) − M(beaker) ثم m₂ = M_water / N₂.',
        'احسب γ₁ = (m₁ / m₂) × γ₂ بوحدة ×10⁻³ N/m (mN/m).'
      ],
      en: [
        'Compute M_liq and average drop mass m₁ = M_liq / N₁.',
        'Compute M_water and average drop mass m₂ = M_water / N₂.',
        'Compute γ₁ = (m₁ / m₂) × γ₂ in ×10⁻³ N/m.'
      ]
    },
    unitsAndTraps: {
      ar: [
        'الكتل في الكراسة مكتوبة بوحدة ×10⁻³ kg (يعني بالجرام)! النسبة m₁/m₂ بتلغي الوحدة طالما الاتنين بنفس الوحدة.',
        'خلي بالك: γ₂ للماء = 7.2 × 10⁻² N/m = 72 × 10⁻³ N/m.'
      ],
      en: [
        'Masses in ×10⁻³ kg equal grams; m₁/m₂ is dimensionless as long as units match.',
        'Water surface tension γ₂ = 7.2 × 10⁻² N/m = 72 × 10⁻³ N/m.'
      ]
    },
    commonMistakes: {
      ar: [
        'نسيان طرح كتلة الكأس الفارغ قبل القسمة على عدد القطرات.',
        'عكس النسبة m₂ / m₁ بدل m₁ / m₂.'
      ],
      en: [
        'Forgetting to subtract empty beaker mass before dividing by N.',
        'Inverting the ratio as m₂ / m₁ instead of m₁ / m₂.'
      ]
    },
    inputsSchema: [
      {
        key: 'm1',
        symbol: 'm₁',
        label: { ar: 'متوسط كتلة قطرة السائل (× 10⁻³ kg)', en: 'Avg Liquid Drop Mass (× 10⁻³ kg)' },
        unit: '× 10⁻³ kg',
        tolerance: { type: 'percent', value: 2 },
        placeholder: '0.020',
        decimals: 4
      },
      {
        key: 'm2',
        symbol: 'm₂',
        label: { ar: 'متوسط كتلة قطرة الماء (× 10⁻³ kg)', en: 'Avg Water Drop Mass (× 10⁻³ kg)' },
        unit: '× 10⁻³ kg',
        tolerance: { type: 'percent', value: 2 },
        placeholder: '0.0494',
        decimals: 4
      },
      {
        key: 'gamma1',
        symbol: 'γ₁',
        label: { ar: 'التوتر السطحي للسائل (× 10⁻³ N/m)', en: 'Liquid Surface Tension (× 10⁻³ N/m)' },
        unit: '× 10⁻³ N/m',
        tolerance: { type: 'percent', value: 3 },
        placeholder: '29.15',
        decimals: 2
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'P6-PDF-1',
        beaker_g: 36.78,
        beaker_liq_g: 37.78,
        N1: 50,
        beaker_water_g: 39.25,
        N2: 50,
        gamma2_mNm: 72
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'P6-PRESET-2',
        beaker_g: 35.20,
        beaker_liq_g: 36.05,
        N1: 50,
        beaker_water_g: 37.70,
        N2: 50,
        gamma2_mNm: 72
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'P6-PRESET-3',
        beaker_g: 38.10,
        beaker_liq_g: 39.42,
        N1: 60,
        beaker_water_g: 41.10,
        N2: 60,
        gamma2_mNm: 72
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const beaker_g = roundTo(rng.range(32, 40), 2);
      const N1 = rng.pick([40, 50, 60]);
      const N2 = N1;
      const m2 = rng.range(0.045, 0.055);
      const gamma1True = rng.range(22, 45);
      const m1 = m2 * (gamma1True / 72);
      const beaker_liq_g = roundTo(beaker_g + m1 * N1, 2);
      const beaker_water_g = roundTo(beaker_g + m2 * N2, 2);
      return { seed, beaker_g, beaker_liq_g, N1, beaker_water_g, N2, gamma2_mNm: 72 };
    },
    prepareDisplayData(d) {
      return {
        kvPairs: [
          { label: { ar: 'كتلة الكأس الفارغ', en: 'Empty beaker mass' }, value: `${d.beaker_g} × 10⁻³ kg` },
          { label: { ar: 'كتلة الكأس + السائل', en: 'Beaker + liquid mass' }, value: `${d.beaker_liq_g} × 10⁻³ kg` },
          { label: { ar: 'عدد قطرات السائل N₁', en: 'Number of liquid drops N₁' }, value: `${d.N1}` },
          { label: { ar: 'كتلة الكأس + الماء', en: 'Beaker + water mass' }, value: `${d.beaker_water_g} × 10⁻³ kg` },
          { label: { ar: 'عدد قطرات الماء N₂', en: 'Number of water drops N₂' }, value: `${d.N2}` },
          { label: { ar: 'التوتر السطحي للماء γ₂', en: 'Water surface tension γ₂' }, value: `${d.gamma2_mNm} × 10⁻³ N/m` }
        ],
        tables: []
      };
    },
    solve(d) {
      const M_liq = d.beaker_liq_g - d.beaker_g;
      const m1 = M_liq / d.N1;
      const M_water = d.beaker_water_g - d.beaker_g;
      const m2 = M_water / d.N2;
      const gamma1 = (m1 / m2) * d.gamma2_mNm;

      const steps = {
        ar: [
          `كتلة السائل: M_liq = ${d.beaker_liq_g} − ${d.beaker_g} = ${formatNumber(M_liq, 2)} × 10⁻³ kg`,
          `متوسط قطرة السائل: m₁ = ${formatNumber(M_liq, 2)} / ${d.N1} = ${formatNumber(m1, 4)} × 10⁻³ kg`,
          `كتلة الماء: M_water = ${d.beaker_water_g} − ${d.beaker_g} = ${formatNumber(M_water, 2)} × 10⁻³ kg`,
          `متوسط قطرة الماء: m₂ = ${formatNumber(M_water, 2)} / ${d.N2} = ${formatNumber(m2, 4)} × 10⁻³ kg`,
          `γ₁ = (m₁ / m₂) × γ₂ = (${formatNumber(m1, 4)} / ${formatNumber(m2, 4)}) × ${d.gamma2_mNm} = ${formatNumber(gamma1, 2)} × 10⁻³ N/m`
        ],
        en: [
          `Liquid mass: M_liq = ${d.beaker_liq_g} − ${d.beaker_g} = ${formatNumber(M_liq, 2)} × 10⁻³ kg`,
          `Avg liquid drop: m₁ = ${formatNumber(M_liq, 2)} / ${d.N1} = ${formatNumber(m1, 4)} × 10⁻³ kg`,
          `Water mass: M_water = ${d.beaker_water_g} − ${d.beaker_g} = ${formatNumber(M_water, 2)} × 10⁻³ kg`,
          `Avg water drop: m₂ = ${formatNumber(M_water, 2)} / ${d.N2} = ${formatNumber(m2, 4)} × 10⁻³ kg`,
          `γ₁ = (${formatNumber(m1, 4)} / ${formatNumber(m2, 4)}) × ${d.gamma2_mNm} = ${formatNumber(gamma1, 2)} × 10⁻³ N/m`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (Number.isFinite(user.gamma1) && percentError(user.gamma1, (m2 / m1) * d.gamma2_mNm) < 3) {
          hints.push(lang === 'ar'
            ? 'عكست النسبة (كتبت m₂/m₁ بدل m₁/m₂)!'
            : 'You inverted the ratio (m₂/m₁ instead of m₁/m₂)!');
        }
        return hints;
      };

      return {
        answers: { m1, m2, gamma1 },
        intermediates: { M_liq, M_water },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // P7 — Coefficient of Viscosity Using Stokes' Law (NO graph)
  // =========================================================================
  {
    id: 'P7',
    code: 'Prop 7',
    lab: 'properties',
    hasGraph: false,
    name: {
      ar: 'تعيين معامل اللزوجة لسائل باستخدام قانون ستوكس (η)',
      en: "Coefficient of Viscosity Using Stokes' Law (η)"
    },
    shortName: {
      ar: 'لزوجة السائل (ستوكس)',
      en: "Viscosity (Stokes' Law)"
    },
    objective: {
      ar: 'تعيين معامل اللزوجة η لسائل لزج (مثل الجلسرين) بقياس السرعة الحدية v_T لسقوط كرات معدنية.',
      en: 'Determine the viscosity coefficient η of a viscous liquid by measuring terminal velocity v_T of falling spheres.'
    },
    formulas: [
      {
        label: { ar: 'السرعة الحدية', en: 'Terminal Velocity' },
        latex: String.raw`v_T = \frac{d}{t}`
      },
      {
        label: { ar: 'قانون ستوكس لمعامل اللزوجة', en: "Stokes' Law Viscosity" },
        latex: String.raw`\eta = \frac{2 r^2}{9 v_T}(\rho_s - \sigma) g, \qquad \eta_{\text{avg}} = \frac{\sum \eta_i}{N}`
      }
    ],
    solvingKey: {
      ar: [
        'لكل كرة: احسب السرعة الحدية v_T = d / t (بوحدة m/s).',
        'حوّل نصف القطر r من mm إلى m (× 10⁻³) قبل ما تربع r²!',
        'احسب η لكل كرة من قانون ستوكس: η = (2 r² / 9 v_T) · (ρ_s − σ) · g.',
        'احسب المتوسط الحسابي للسرعة v_avg ومتوسط معامل اللزوجة η_avg.'
      ],
      en: [
        'For each ball, compute terminal velocity v_T = d / t (in m/s).',
        'Convert ball radius r from mm to m (× 10⁻³) before squaring!',
        'Compute η for each ball: η = (2 r² / 9 v_T) · (ρ_s − σ) · g.',
        'Report average velocity v_avg and average viscosity η_avg.'
      ]
    },
    stepsGuide: {
      ar: [
        'احسب v_T = d / t لكل كرة ثم خد المتوسط v_avg.',
        'حوّل r لكل كرة للمتر (r_mm × 10⁻³).',
        'عوض في η = (2 r² / 9 v_T) × (ρ_s − σ) × g لكل كرة.',
        'اجمع قيم η واقسم على عدد الكرات.'
      ],
      en: [
        'Compute v_T = d / t for each ball and average them for v_avg.',
        'Convert each r from mm to meters (× 10⁻³).',
        'Apply η = (2 r² / 9 v_T) × (ρ_s − σ) × g for each ball.',
        'Average the η values.'
      ]
    },
    unitsAndTraps: {
      ar: [
        'فخ قاتل: نصف القطر r معطى بالـ mm! لو نسيت تحوله لمتر (× 10⁻³) قبل التربيع، η هتطلع غلط بمقدار 10⁶!',
        'وحدة معامل اللزوجة في SI هي kg·m⁻¹·s⁻¹ (= Pa·s).'
      ],
      en: [
        'Critical trap: radius r is in mm! Convert to meters (× 10⁻³) before squaring, or η is off by 10⁶!',
        'SI unit of viscosity is kg·m⁻¹·s⁻¹ (Pa·s).'
      ]
    },
    commonMistakes: {
      ar: [
        'نسيان تحويل r من mm إلى m.',
        'جمع الكثافتين (ρ_s + σ) بدل طرحهما (ρ_s − σ).'
      ],
      en: [
        'Forgetting mm → m conversion for radius r.',
        'Adding (ρ_s + σ) instead of subtracting (ρ_s − σ).'
      ]
    },
    inputsSchema: [
      {
        key: 'v_avg',
        symbol: 'v_avg',
        label: { ar: 'متوسط السرعة الحدية', en: 'Average Terminal Velocity' },
        unit: 'm/s',
        tolerance: { type: 'percent', value: 2 },
        placeholder: '0.29',
        decimals: 3
      },
      {
        key: 'eta',
        symbol: 'η',
        label: { ar: 'متوسط معامل اللزوجة', en: 'Average Viscosity Coefficient' },
        unit: 'kg·m⁻¹·s⁻¹',
        tolerance: { type: 'percent', value: 3 },
        placeholder: '0.107',
        decimals: 3
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'P7-PDF-1',
        d_m: 0.82,
        g: 9.8,
        rho_s: 7680,
        sigma: 1260,
        balls: [
          { r_mm: 1.5, t_s: 2.86 },
          { r_mm: 1.5, t_s: 3.15 },
          { r_mm: 1.5, t_s: 2.30 },
          { r_mm: 1.5, t_s: 2.80 }
        ]
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'P7-PRESET-2',
        d_m: 0.75,
        g: 9.8,
        rho_s: 7800,
        sigma: 1260,
        balls: [
          { r_mm: 1.2, t_s: 3.60 },
          { r_mm: 1.4, t_s: 2.65 },
          { r_mm: 1.6, t_s: 2.02 },
          { r_mm: 1.8, t_s: 1.60 }
        ]
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'P7-PRESET-3',
        d_m: 0.80,
        g: 9.8,
        rho_s: 7850,
        sigma: 1260,
        balls: [
          { r_mm: 1.3, t_s: 3.40 },
          { r_mm: 1.5, t_s: 2.55 },
          { r_mm: 1.7, t_s: 1.98 },
          { r_mm: 1.9, t_s: 1.58 }
        ]
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const d_m = roundTo(rng.range(0.70, 0.90), 2);
      const g = 9.8;
      const rho_s = rng.pick([7680, 7800, 7850]);
      const sigma = 1260;
      const etaTrue = rng.range(0.85, 1.35);
      const radii = [1.2, 1.4, 1.6, 1.8];
      const balls = radii.map((r_mm) => {
        const r_m = r_mm * 1e-3;
        const vT = (2 * r_m * r_m * (rho_s - sigma) * g) / (9 * etaTrue);
        const t_s = roundTo((d_m / vT) * rng.noise(0.03), 2);
        return { r_mm, t_s };
      });
      return { seed, d_m, g, rho_s, sigma, balls };
    },
    prepareDisplayData(d) {
      return {
        kvPairs: [
          { label: { ar: 'المسافة d', en: 'Distance d' }, value: `${d.d_m} m` },
          { label: { ar: 'كثافة الكرة ρ_s', en: 'Ball density ρ_s' }, value: `${d.rho_s} kg/m³` },
          { label: { ar: 'كثافة السائل σ', en: 'Liquid density σ' }, value: `${d.sigma} kg/m³` },
          { label: { ar: 'عجلة الجاذبية g', en: 'Gravity g' }, value: `${d.g} m/s²` }
        ],
        tables: [
          {
            title: { ar: 'قياسات نصف القطر r وزمن السقوط t', en: 'Ball Radius r & Fall Time t' },
            headers: ['Ball', ...d.balls.map((_, i) => `#${i + 1}`)],
            rows: [
              ['r (mm)', ...d.balls.map((b) => String(b.r_mm))],
              ['t (sec)', ...d.balls.map((b) => String(b.t_s))]
            ]
          }
        ]
      };
    },
    solve(d) {
      const perBall = d.balls.map((b) => {
        const vT = d.d_m / b.t_s;
        const r_m = b.r_mm * 1e-3;
        const eta = (2 * r_m * r_m * (d.rho_s - d.sigma) * d.g) / (9 * vT);
        return { vT, eta };
      });
      const v_avg = perBall.reduce((s, x) => s + x.vT, 0) / perBall.length;
      const eta = perBall.reduce((s, x) => s + x.eta, 0) / perBall.length;

      const steps = {
        ar: [
          `نحسب v_T = d / t لكل كرة: [${perBall.map((x) => formatNumber(x.vT, 3)).join(', ')}] m/s → المتوسط v_avg = ${formatNumber(v_avg, 3)} m/s`,
          `نعوض في η = (2 r² / 9 v_T)(ρ_s − σ)g بعد تحويل r للمتر: [${perBall.map((x) => formatNumber(x.eta, 3)).join(', ')}]`,
          `متوسط معامل اللزوجة: η = ${formatNumber(eta, 2)} kg·m⁻¹·s⁻¹`
        ],
        en: [
          `Terminal velocities v_T = d / t: [${perBall.map((x) => formatNumber(x.vT, 3)).join(', ')}] m/s → v_avg = ${formatNumber(v_avg, 3)} m/s`,
          `Apply η = (2 r² / 9 v_T)(ρ_s − σ)g with r in meters: [${perBall.map((x) => formatNumber(x.eta, 3)).join(', ')}]`,
          `Average viscosity: η = ${formatNumber(eta, 2)} kg·m⁻¹·s⁻¹`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (Number.isFinite(user.eta) && percentError(user.eta, eta * 1e6) < 5) {
          hints.push(lang === 'ar'
            ? 'نسيت تحول نصف القطر r من mm إلى m (× 10⁻³) قبل التربيع!'
            : 'You forgot to convert r from mm to m (× 10⁻³) before squaring!');
        }
        return hints;
      };

      return {
        answers: { v_avg, eta },
        intermediates: { perBall },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // P8 — Viscosity of Water by Poiseuille's Method (WITH graph)
  // =========================================================================
  {
    id: 'P8',
    code: 'Prop 8',
    lab: 'properties',
    hasGraph: true,
    name: {
      ar: 'تعيين معامل لزوجة الماء بطريقة بوازي (Poiseuille)',
      en: "Viscosity of Water by Poiseuille's Method (η)"
    },
    shortName: {
      ar: 'لزوجة الماء (بوازي)',
      en: "Poiseuille's Method"
    },
    objective: {
      ar: 'تعيين معامل لزوجة الماء η برسم العلاقة البيانية بين حجم الماء المجمّع V والزمن t.',
      en: 'Determine the viscosity η of water graphically from collected volume V vs time t.'
    },
    formulas: [
      {
        label: { ar: 'معادلة بوازي والميل', en: "Poiseuille's Equation & Slope" },
        latex: String.raw`V = \left(\frac{\pi r^4 \rho g h}{8 \eta L}\right) t \implies \text{Slope} = \frac{\pi r^4 \rho g h}{8 \eta L}`
      },
      {
        label: { ar: 'حساب معامل اللزوجة', en: 'Viscosity Formula' },
        latex: String.raw`\eta = \frac{\pi r^4 \rho g h}{8 \cdot L \cdot \text{Slope}}`
      }
    ],
    solvingKey: {
      ar: [
        'ارسم الحجم V (بوحدة cm³) على محور Y مقابل الزمن t (sec) على محور X.',
        'احسب الميل Slope (بوحدة cm³/s)، ثم حوّله إلى m³/s بالضرب في 10⁻⁶!',
        'حوّل r و L و h من cm إلى m (÷ 100) — انتبه إن r مرفوعة للأس 4 (r⁴)!',
        'عوض في η = (π r⁴ ρ g h) / (8 L · Slope) بوحدة ×10⁻³ kg·m⁻¹·s⁻¹.'
      ],
      en: [
        'Plot volume V (cm³) on Y-axis vs time t (sec) on X-axis.',
        'Find Slope (in cm³/s) and convert to m³/s by multiplying by 10⁻⁶.',
        'Convert r, L, h from cm to meters (÷ 100) — note r is raised to the 4th power!',
        'Compute η = (π r⁴ ρ g h) / (8 L · Slope) in ×10⁻³ kg·m⁻¹·s⁻¹.'
      ]
    },
    stepsGuide: {
      ar: [
        'ارسم (t, V) وفعّل "أفضل خط مستقيم" واقرأ الميل Slope (cm³/s).',
        'حوّل الميل: Slope_SI = Slope × 10⁻⁶ m³/s.',
        'حوّل r, L, h للمتر واحسب η = (π r⁴ ρ g h) / (8 L · Slope_SI).',
        'اكتب الناتج بوحدة ×10⁻³ kg·m⁻¹·s⁻¹ (مثلاً 1.28).'
      ],
      en: [
        'Plot (t, V) with Best-Fit Line and read Slope (cm³/s).',
        'Convert Slope_SI = Slope × 10⁻⁶ m³/s.',
        'Convert r, L, h to meters and compute η = (π r⁴ ρ g h) / (8 L · Slope_SI).',
        'Express η in ×10⁻³ kg·m⁻¹·s⁻¹.'
      ]
    },
    unitsAndTraps: {
      ar: [
        'فخ الكراسة: الجدول مكتوب فيه cm³ (= 10⁻⁶ m³) — لازم تضرب الميل في 10⁻⁶ عند التعويض في SI!',
        'r مرفوعة للأس 4 (r⁴): أي خطأ بسيط في r بيكبر أربع مرات في الأس!'
      ],
      en: [
        'Volume is in cm³ (10⁻⁶ m³) — multiply slope by 10⁻⁶ for SI!',
        'Radius r is raised to the 4th power (r⁴) — convert r to meters carefully!'
      ]
    },
    commonMistakes: {
      ar: [
        'نسيان ضرب الميل في 10⁻⁶ (cm³/s → m³/s).',
        'رفع r للأس 2 بدل الأس 4.'
      ],
      en: [
        'Forgetting the 10⁻⁶ conversion from cm³/s to m³/s.',
        'Using r² instead of r⁴.'
      ]
    },
    inputsSchema: [
      {
        key: 'slope',
        symbol: 'Slope',
        label: { ar: 'ميل الخط المستقيم (V / t)', en: 'Line Slope (V / t)' },
        unit: 'cm³/s',
        tolerance: { type: 'percent', value: 4 },
        placeholder: '6.07',
        decimals: 2
      },
      {
        key: 'eta',
        symbol: 'η',
        label: { ar: 'معامل لزوجة الماء (× 10⁻³)', en: 'Water Viscosity (× 10⁻³)' },
        unit: '× 10⁻³ kg·m⁻¹·s⁻¹',
        tolerance: { type: 'percent', value: 5 },
        placeholder: '1.28',
        decimals: 2,
        acceptedRef: 1.00
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'P8-PDF-1',
        r_cm: 0.15,
        L_cm: 30,
        h_cm: 12,
        rho: 1000,
        g: 9.8,
        t_s: [10, 20, 30, 40, 50, 60],
        V_cm3: [70, 125, 195, 260, 310, 370]
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'P8-PRESET-2',
        r_cm: 0.14,
        L_cm: 28,
        h_cm: 14,
        rho: 1000,
        g: 9.8,
        t_s: [10, 20, 30, 40, 50, 60],
        V_cm3: [62, 124, 185, 248, 309, 372]
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'P8-PRESET-3',
        r_cm: 0.16,
        L_cm: 32,
        h_cm: 15,
        rho: 1000,
        g: 9.8,
        t_s: [10, 20, 30, 40, 50, 60],
        V_cm3: [115, 232, 345, 460, 578, 690]
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const r_cm = roundTo(rng.range(0.13, 0.17), 2);
      const L_cm = rng.pick([25, 30, 35]);
      const h_cm = rng.int(10, 16);
      const rho = 1000;
      const g = 9.8;
      const etaTrue = rng.range(0.95e-3, 1.15e-3);
      const r_m = r_cm / 100;
      const L_m = L_cm / 100;
      const h_m = h_cm / 100;
      const slope_m3s = (Math.PI * r_m ** 4 * rho * g * h_m) / (8 * etaTrue * L_m);
      const t_s = [10, 20, 30, 40, 50, 60];
      const V_cm3 = t_s.map((t) => Math.round(slope_m3s * 1e6 * t * rng.noise(0.025)));
      return { seed, r_cm, L_cm, h_cm, rho, g, t_s, V_cm3 };
    },
    prepareDisplayData(d) {
      const points = d.t_s.map((t, i) => ({ x: t, y: d.V_cm3[i] }));
      return {
        kvPairs: [
          { label: { ar: 'نصف قطر الأنبوبة r', en: 'Tube radius r' }, value: `${d.r_cm} cm` },
          { label: { ar: 'طول الأنبوبة L', en: 'Tube length L' }, value: `${d.L_cm} cm` },
          { label: { ar: 'فرق الارتفاع h', en: 'Height difference h' }, value: `${d.h_cm} cm` },
          { label: { ar: 'كثافة الماء ρ', en: 'Water density ρ' }, value: `${d.rho} kg/m³` },
          { label: { ar: 'عجلة الجاذبية g', en: 'Gravity g' }, value: `${d.g} m/s²` }
        ],
        tables: [
          {
            title: { ar: 'حجم الماء المجمّع V مع الزمن t', en: 'Collected Water Volume V vs Time t' },
            headers: ['t (sec)', ...d.t_s.map((v) => String(v))],
            rows: [['V (cm³)', ...d.V_cm3.map((v) => String(v))]]
          }
        ],
        graphConfig: makeGraphConfigBase({
          xLabel: 't',
          yLabel: 'V',
          xUnit: 'sec',
          yUnit: 'cm³',
          points,
          pnMode: false
        })
      };
    },
    solve(d) {
      const points = d.t_s.map((t, i) => ({ x: t, y: d.V_cm3[i] }));
      const reg = linearRegression(points);
      const slope = reg.slope; // cm³/s
      const slope_m3s = slope * 1e-6;
      const r_m = d.r_cm / 100;
      const L_m = d.L_cm / 100;
      const h_m = d.h_cm / 100;
      const eta_SI = (Math.PI * r_m ** 4 * d.rho * d.g * h_m) / (8 * L_m * slope_m3s);
      const eta = eta_SI * 1e3; // in 10^-3 kg/(m·s)

      const steps = {
        ar: [
          `ميل أفضل خط مستقيم (V مقابل t): Slope = ${formatNumber(slope, 3)} cm³/s = ${formatNumber(slope, 3)} × 10⁻⁶ m³/s`,
          `نحوّل للمتر: r = ${r_m} m ، L = ${L_m} m ، h = ${h_m} m`,
          `η = (π r⁴ ρ g h) / (8 L · Slope) = ${formatNumber(eta_SI, 5)} kg·m⁻¹·s⁻¹ = ${formatNumber(eta, 2)} × 10⁻³ kg·m⁻¹·s⁻¹`
        ],
        en: [
          `Best-fit slope (V vs t): Slope = ${formatNumber(slope, 3)} cm³/s = ${formatNumber(slope, 3)} × 10⁻⁶ m³/s`,
          `Convert to meters: r = ${r_m} m, L = ${L_m} m, h = ${h_m} m`,
          `η = (π r⁴ ρ g h) / (8 L · Slope) = ${formatNumber(eta_SI, 5)} kg·m⁻¹·s⁻¹ = ${formatNumber(eta, 2)} × 10⁻³ kg·m⁻¹·s⁻¹`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        if (Number.isFinite(user.eta) && percentError(user.eta, eta / 1e6) < 10) {
          hints.push(lang === 'ar'
            ? 'تحقق من تحويل الميل من cm³/s إلى m³/s (× 10⁻⁶)!'
            : 'Check the cm³/s → m³/s (× 10⁻⁶) conversion!');
        }
        return hints;
      };

      return {
        answers: { slope, eta },
        intermediates: { reg, eta_SI },
        steps,
        likelyMistakes
      };
    }
  },

  // =========================================================================
  // P9 — Bernoulli's Theorem and the Venturi Meter (NO graph)
  // =========================================================================
  {
    id: 'P9',
    code: 'Prop 9',
    lab: 'properties',
    hasGraph: false,
    name: {
      ar: 'تحقيق معادلة برنولي ومقياس فينتوري (Venturi Meter)',
      en: "Bernoulli's Theorem & the Venturi Meter"
    },
    shortName: {
      ar: 'مقياس فينتوري (برنولي)',
      en: 'Venturi Meter'
    },
    objective: {
      ar: 'حساب سرعة تدفق الماء v₁ ومعدل التدفق النظري Q_theo ومقارنته بمعدل التدفق الفعلي Q_actual.',
      en: 'Calculate fluid entrance velocity v₁ and compare theoretical flow rate Q_theo with actual flow rate Q_actual.'
    },
    formulas: [
      {
        label: { ar: 'مساحتا المقطع وسرعة المدخل', en: 'Areas & Entrance Velocity' },
        latex: String.raw`A_1 = \pi r_1^2, \quad A_2 = \pi r_2^2, \quad v_1 = \sqrt{\frac{2 h g}{\left(\frac{A_1}{A_2}\right)^2 - 1}}`
      },
      {
        label: { ar: 'معدل التدفق النظري والفعلي', en: 'Theoretical & Actual Flow Rate' },
        latex: String.raw`Q_{\text{theo}} = A_1 v_1, \qquad Q_{\text{actual}} = \frac{V}{t}`
      }
    ],
    solvingKey: {
      ar: [
        'احسب مساحتي المقطع A₁ = πr₁² و A₂ = πr₂² بوحدة cm².',
        'احسب سرعة الدخول v₁ = √[2hg / ((A₁/A₂)² − 1)] (استخدم g = 980 cm/s² عشان h و r بالـ cm!).',
        'احسب معدل التدفق النظري Q_theo = A₁ · v₁ بوحدة cm³/s.',
        'احسب معدل التدفق الفعلي Q_actual = V / t بوحدة cm³/s.'
      ],
      en: [
        'Compute cross-sectional areas A₁ = πr₁² and A₂ = πr₂² in cm².',
        'Compute v₁ = √[2hg / ((A₁/A₂)² − 1)] (use g = 980 cm/s² since h and r are in cm).',
        'Compute theoretical flow rate Q_theo = A₁ · v₁ in cm³/s.',
        'Compute actual flow rate Q_actual = V / t in cm³/s.'
      ]
    },
    stepsGuide: {
      ar: [
        'احسب A₁ = πr₁² و A₂ = πr₂² (cm²).',
        'احسب النسبة (A₁/A₂)² ثم عوض في قانون v₁ (cm/s).',
        'احسب Q_theo = A₁ × v₁ و Q_actual = V / t (cm³/s).'
      ],
      en: [
        'Compute A₁ = πr₁² and A₂ = πr₂² (cm²).',
        'Compute (A₁/A₂)² and solve for v₁ (cm/s).',
        'Compute Q_theo = A₁ × v₁ and Q_actual = V / t (cm³/s).'
      ]
    },
    unitsAndTraps: {
      ar: [
        'وحدات CGS متناسقة: r₁, r₂, h بالـ cm و g = 980 cm/s² و V بالـ cm³ و t بالثانية → v₁ تطلع بالـ cm/s و Q بالـ cm³/s.',
        'انتبه: في المقام بنطرح 1 من (A₁/A₂)² مش العكس!'
      ],
      en: [
        'Consistent CGS units: r₁, r₂, h in cm, g = 980 cm/s², V in cm³, t in sec → v₁ in cm/s and Q in cm³/s.',
        'In the denominator, subtract 1 from (A₁/A₂)².'
      ]
    },
    commonMistakes: {
      ar: [
        'استخدام g = 9.8 بدل 980 مع وحدات الـ cm!',
        'نسيان التربيع في (A₁/A₂)² أو نسيان الجذر التربيعي في v₁.'
      ],
      en: [
        'Using g = 9.8 instead of 980 cm/s² with cm lengths!',
        'Forgetting to square (A₁/A₂) or forgetting the square root in v₁.'
      ]
    },
    inputsSchema: [
      {
        key: 'v1',
        symbol: 'v₁',
        label: { ar: 'سرعة التدفق عند المدخل', en: 'Entrance Velocity' },
        unit: 'cm/s',
        tolerance: { type: 'percent', value: 2 },
        placeholder: '20.38',
        decimals: 2
      },
      {
        key: 'Q_theo',
        symbol: 'Q_theo',
        label: { ar: 'معدل التدفق النظري', en: 'Theoretical Flow Rate' },
        unit: 'cm³/s',
        tolerance: { type: 'percent', value: 2 },
        placeholder: '57.78',
        decimals: 2
      },
      {
        key: 'Q_actual',
        symbol: 'Q_act',
        label: { ar: 'معدل التدفق الفعلي', en: 'Actual Flow Rate' },
        unit: 'cm³/s',
        tolerance: { type: 'percent', value: 2 },
        placeholder: '46.00',
        decimals: 2
      }
    ],
    presets: [
      {
        label: { ar: 'بيانات الكراسة #1', en: 'PDF Dataset #1' },
        seed: 'P9-PDF-1',
        r1_cm: 0.95,
        r2_cm: 0.45,
        h_cm: 4,
        g_cms2: 980,
        V_cm3: 230,
        t_s: 5
      },
      {
        label: { ar: 'بيانات #2', en: 'Dataset #2' },
        seed: 'P9-PRESET-2',
        r1_cm: 1.0,
        r2_cm: 0.5,
        h_cm: 6,
        g_cms2: 980,
        V_cm3: 460,
        t_s: 6
      },
      {
        label: { ar: 'بيانات #3', en: 'Dataset #3' },
        seed: 'P9-PRESET-3',
        r1_cm: 0.9,
        r2_cm: 0.4,
        h_cm: 5,
        g_cms2: 980,
        V_cm3: 360,
        t_s: 8
      }
    ],
    generateDataset(seed) {
      const rng = makeRng(seed);
      const r1_cm = roundTo(rng.range(0.85, 1.1), 2);
      const r2_cm = roundTo(rng.range(0.38, 0.55), 2);
      const h_cm = roundTo(rng.range(3, 8), 1);
      const g_cms2 = 980;
      const A1 = Math.PI * r1_cm * r1_cm;
      const A2 = Math.PI * r2_cm * r2_cm;
      const v1 = Math.sqrt((2 * h_cm * g_cms2) / ((A1 / A2) ** 2 - 1));
      const Q_theo = A1 * v1;
      const t_s = rng.int(5, 10);
      const V_cm3 = Math.round(Q_theo * t_s * rng.range(0.80, 0.95));
      return { seed, r1_cm, r2_cm, h_cm, g_cms2, V_cm3, t_s };
    },
    prepareDisplayData(d) {
      return {
        kvPairs: [
          { label: { ar: 'نصف قطر المدخل r₁', en: 'Inlet radius r₁' }, value: `${d.r1_cm} cm` },
          { label: { ar: 'نصف قطر الاختناق r₂', en: 'Throat radius r₂' }, value: `${d.r2_cm} cm` },
          { label: { ar: 'فرق الارتفاع h', en: 'Manometer head h' }, value: `${d.h_cm} cm` },
          { label: { ar: 'عجلة الجاذبية g', en: 'Gravity g' }, value: `${d.g_cms2} cm/s²` },
          { label: { ar: 'حجم الماء المجمّع V', en: 'Collected volume V' }, value: `${d.V_cm3} cm³` },
          { label: { ar: 'زمن التجميع t', en: 'Collection time t' }, value: `${d.t_s} sec` }
        ],
        tables: []
      };
    },
    solve(d) {
      const A1 = Math.PI * d.r1_cm * d.r1_cm;
      const A2 = Math.PI * d.r2_cm * d.r2_cm;
      const ratioSq = (A1 / A2) ** 2;
      const v1 = Math.sqrt((2 * d.h_cm * d.g_cms2) / (ratioSq - 1));
      const Q_theo = A1 * v1;
      const Q_actual = d.V_cm3 / d.t_s;

      const steps = {
        ar: [
          `A₁ = π(${d.r1_cm})² = ${formatNumber(A1, 3)} cm² ، A₂ = π(${d.r2_cm})² = ${formatNumber(A2, 3)} cm²`,
          `v₁ = √[2 × ${d.h_cm} × ${d.g_cms2} / ((${formatNumber(A1 / A2, 3)})² − 1)] = ${formatNumber(v1, 2)} cm/s`,
          `Q_theo = A₁ · v₁ = ${formatNumber(A1, 3)} × ${formatNumber(v1, 2)} = ${formatNumber(Q_theo, 2)} cm³/s`,
          `Q_actual = V / t = ${d.V_cm3} / ${d.t_s} = ${formatNumber(Q_actual, 2)} cm³/s`
        ],
        en: [
          `A₁ = π(${d.r1_cm})² = ${formatNumber(A1, 3)} cm², A₂ = π(${d.r2_cm})² = ${formatNumber(A2, 3)} cm²`,
          `v₁ = √[2 × ${d.h_cm} × ${d.g_cms2} / ((${formatNumber(A1 / A2, 3)})² − 1)] = ${formatNumber(v1, 2)} cm/s`,
          `Q_theo = A₁ · v₁ = ${formatNumber(A1, 3)} × ${formatNumber(v1, 2)} = ${formatNumber(Q_theo, 2)} cm³/s`,
          `Q_actual = V / t = ${d.V_cm3} / ${d.t_s} = ${formatNumber(Q_actual, 2)} cm³/s`
        ]
      };

      const likelyMistakes = (user, lang) => {
        const hints = [];
        const v1_wrongG = Math.sqrt((2 * d.h_cm * 9.8) / (ratioSq - 1));
        if (Number.isFinite(user.v1) && percentError(user.v1, v1_wrongG) < 3) {
          hints.push(lang === 'ar'
            ? 'استخدمت g = 9.8 بدل 980 cm/s² مع وحدات الـ cm!'
            : 'You used g = 9.8 instead of 980 cm/s² with cm lengths!');
        }
        return hints;
      };

      return {
        answers: { v1, Q_theo, Q_actual },
        intermediates: { A1, A2, ratioSq },
        steps,
        likelyMistakes
      };
    }
  }
];

export function getExperimentById(id) {
  return EXPERIMENTS.find((e) => e.id === id) || null;
}

/**
 * Generates an exam strictly following the doctor's rule:
 * 1 graph experiment + 2 non-graph experiments chosen randomly from both labs combined.
 */
export function generateExamSpec(seed) {
  const rng = makeRng(seed);
  const graphPool = EXPERIMENTS.filter((e) => e.hasGraph);
  const noGraphPool = EXPERIMENTS.filter((e) => !e.hasGraph);

  const gExp = rng.pick(graphPool);
  const shuffledNoGraph = [...noGraphPool].sort(() => rng.next() - 0.5);
  const ngExp1 = shuffledNoGraph[0];
  const ngExp2 = shuffledNoGraph[1];

  const selected = [ngExp1, gExp, ngExp2];
  return selected.map((exp, idx) => ({
    expId: exp.id,
    dataset: exp.generateDataset(`${seed}-Q${idx + 1}-${exp.id}`)
  }));
}
