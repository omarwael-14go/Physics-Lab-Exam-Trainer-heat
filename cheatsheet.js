import { EXPERIMENTS } from '../experiments.js';
import { t } from '../i18n.js';
import { renderKatexHtml } from '../math.js';

export function renderCheatSheetView(container, ctx) {
  const { lang, navigate } = ctx;

  const traps = lang === 'ar'
    ? [
        'التوصيل الحراري (H1): استخدم وحدات CGS بالكامل (cm, gm, sec, cal)، واحسب A = πr² ولا تبدّل (T₃ − T₄) مع (T₁ − T₂).',
        'الحرارة النوعية (H4): ماتنساش حد المسعّر (m·s) مع الماء (M·s₂) في البسط.',
        'انصهار الشمع (H5): اقرأ درجة الثبات الأفقي (Plateau) على محور Y — ما ترسمش خط مستقيم شامل!',
        'قانون بويل (H7): تقاطع Y السالب = −Pₐ (بوحدة cm Hg)، واقسم على 100 لتحويلها لمتر قبل حساب الباسكال.',
        'البندول البسيط (P2): اقسم زمن 20 ذبذبة (T₂₀) على 20 قبل التربيع، و g = 4π² / Slope.',
        'التوتر السطحي (P5): حوّل h من cm إلى m (÷ 100) و r من mm إلى m (× 10⁻³)، وماتنساش 2 في المقام.',
        'ستوكس (P7): حوّل نصف القطر r من mm إلى m (× 10⁻³) قبل التربيع في r²!',
        'بوازي (P8): الحجم V بوحدة cm³ (= 10⁻⁶ m³) — اضرب الميل في 10⁻⁶، وانتبه إن r مرفوعة للأس 4 (r⁴).',
        'مقياس فينتوري (P9): استخدم g = 980 cm/s² لما تكون r₁, r₂, h بوحدة cm!'
      ]
    : [
        'Thermal Conductivity (H1): Use consistent CGS units (cm, gm, sec, cal); compute A = πr².',
        'Specific Heat (H4): Include the calorimeter term (m·s) alongside water (M·s₂).',
        'Melting Point of Wax (H5): Read the horizontal phase-change plateau on the Y-axis.',
        "Boyle's Law (H7): Negative Y-intercept = −Pₐ (cm Hg); divide by 100 to convert to meters before Pa.",
        'Simple Pendulum (P2): Divide T₂₀ by 20 before squaring; g = 4π² / Slope.',
        'Surface Tension (P5): Convert h (cm → m) and r (mm → m); keep 2 in denominator.',
        "Stokes' Law (P7): Convert ball radius r from mm to m (× 10⁻³) before squaring!",
        "Poiseuille's Method (P8): Convert slope from cm³/s to m³/s (× 10⁻⁶), and use r⁴.",
        'Venturi Meter (P9): Use g = 980 cm/s² when r₁, r₂, h are in cm!'
      ];

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">🗒️ ${t(lang, 'cheatTitle')}</h1>
        <p class="page-subtitle">${t(lang, 'cheatSubtitle')}</p>
      </div>
    </div>

    <div class="trap-box" style="margin-bottom:16px;">
      <h3>⚠️ ${t(lang, 'cheatTrapsTitle')}</h3>
      <ul class="clean-list">
        ${traps.map((x) => `<li>${x}</li>`).join('')}
      </ul>
    </div>

    <div class="grid-2">
      ${EXPERIMENTS.map(
        (exp) => `
        <div class="card" style="margin:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
            <span class="badge ${exp.lab === 'heat' ? 'badge-elec' : 'badge-optics'}">${exp.id} • ${exp.shortName[lang]}</span>
            <span class="badge ${exp.hasGraph ? 'badge-graph' : 'badge-nograph'}">${exp.hasGraph ? t(lang, 'badgeGraph') : t(lang, 'badgeNoGraph')}</span>
          </div>
          ${exp.formulas.map((f) => renderKatexHtml(f.latex, true)).join('')}
          <div style="margin-top:8px;">
            <button type="button" class="btn btn-secondary btn-sm" data-cheat-go="${exp.id}">${t(lang, 'practiceThisBtn')}</button>
          </div>
        </div>
      `
      ).join('')}
    </div>
  `;

  container.querySelectorAll('[data-cheat-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const exp = EXPERIMENTS.find((e) => e.id === btn.dataset.cheatGo);
      navigate('practice', { mode: exp?.hasGraph ? 'graph' : 'nograph', expId: exp?.id });
    });
  });
}
