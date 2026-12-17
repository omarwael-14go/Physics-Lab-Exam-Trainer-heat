import { EXPERIMENTS, getExperimentById } from '../experiments.js';
import { t } from '../i18n.js';
import { renderKatexHtml, formatNumber } from '../math.js';
import { renderResultsSheet, renderDiagramCard } from './shared.js';

export function renderExplainView(container, ctx) {
  const { lang, routeParams, navigate } = ctx;
  const selectedId = routeParams?.expId || null;

  if (selectedId) {
    const exp = getExperimentById(selectedId);
    if (exp) {
      renderExplainDetail(container, exp, lang, navigate);
      return;
    }
  }

  const heatExps = EXPERIMENTS.filter((e) => e.lab === 'heat');
  const propExps = EXPERIMENTS.filter((e) => e.lab === 'properties');

  const renderGroup = (title, items) => `
    <section style="margin-bottom:20px;">
      <h2 style="font-size:1.1rem;margin:0 0 10px;">${title}</h2>
      <div class="grid-cards">
        ${items
          .map(
            (exp) => `
          <article class="exp-card">
            <div class="exp-card-top">
              <span class="badge ${exp.lab === 'heat' ? 'badge-elec' : 'badge-optics'}">${exp.code} • ${exp.id}</span>
              <span class="badge ${exp.hasGraph ? 'badge-graph' : 'badge-nograph'}">${exp.hasGraph ? `📈 ${t(lang, 'badgeGraph')}` : `🧮 ${t(lang, 'badgeNoGraph')}`}</span>
            </div>
            <h3>${exp.name[lang]}</h3>
            <p>${exp.objective[lang]}</p>
            <div style="margin-top:auto;display:flex;gap:8px;flex-wrap:wrap;padding-top:6px;">
              <button type="button" class="btn btn-primary btn-sm" data-open-exp="${exp.id}">${lang === 'ar' ? 'فتح الشرح' : 'Read Guide'}</button>
              <button type="button" class="btn btn-secondary btn-sm" data-practice-exp="${exp.id}">${t(lang, 'practiceThisBtn')}</button>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    </section>
  `;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">📘 ${t(lang, 'explainTitle')}</h1>
        <p class="page-subtitle">${t(lang, 'explainSubtitle')}</p>
      </div>
    </div>
    ${renderGroup(`🔥 ${t(lang, 'labHeat')}`, heatExps)}
    ${renderGroup(`⚖️ ${t(lang, 'labProperties')}`, propExps)}
  `;

  container.querySelectorAll('[data-open-exp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigate('explain', { expId: btn.dataset.openExp });
    });
  });

  container.querySelectorAll('[data-practice-exp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const exp = getExperimentById(btn.dataset.practiceExp);
      navigate('practice', { mode: exp?.hasGraph ? 'graph' : 'nograph', expId: exp?.id });
    });
  });
}

function renderExplainDetail(container, exp, lang, navigate) {
  const preset1 = exp.presets[0];
  const workedSolution = exp.solve(preset1);

  container.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
      <button type="button" class="btn btn-secondary btn-sm" id="btn-back-explain">${t(lang, 'backToList')}</button>
      <div style="display:flex;gap:6px;">
        <span class="badge ${exp.lab === 'heat' ? 'badge-elec' : 'badge-optics'}">${exp.code}</span>
        <span class="badge ${exp.hasGraph ? 'badge-graph' : 'badge-nograph'}">${exp.hasGraph ? t(lang, 'badgeGraph') : t(lang, 'badgeNoGraph')}</span>
      </div>
    </div>

    <div class="card">
      <h1 class="page-title" style="font-size:1.3rem;">${exp.name[lang]}</h1>
      <p style="margin:8px 0 0;color:var(--text-muted);"><strong>${t(lang, 'secObjective')}:</strong> ${exp.objective[lang]}</p>
    </div>

    ${renderDiagramCard(exp, lang, true)}

    <div class="card">
      <h2 style="margin:0 0 10px;font-size:1.05rem;">📐 ${t(lang, 'secFormulas')}</h2>
      ${exp.formulas
        .map(
          (f) => `
        <div style="margin-bottom:10px;">
          <div style="font-size:0.86rem;font-weight:700;color:var(--text-muted);">${f.label[lang]}</div>
          ${renderKatexHtml(f.latex, true)}
        </div>
      `
        )
        .join('')}
    </div>

    <div class="key-box" style="margin-top:14px;">
      <h3>🔑 ${t(lang, 'secSolvingKey')}</h3>
      <ul class="clean-list">
        ${exp.solvingKey[lang].map((item) => `<li>${item}</li>`).join('')}
      </ul>
    </div>

    <div class="card" style="margin-top:14px;">
      <h2 style="margin:0 0 8px;font-size:1.05rem;">🪜 ${t(lang, 'secSteps')}</h2>
      <ol class="clean-list">
        ${exp.stepsGuide[lang].map((item) => `<li>${item}</li>`).join('')}
      </ol>
    </div>

    <div class="trap-box" style="margin-top:14px;">
      <h3>⚠️ ${t(lang, 'secUnitsTraps')}</h3>
      <ul class="clean-list">
        ${exp.unitsAndTraps[lang].map((item) => `<li>${item}</li>`).join('')}
      </ul>
    </div>

    <div class="card" style="margin-top:14px;">
      <h2 style="margin:0 0 8px;font-size:1.05rem;">🚫 ${t(lang, 'secMistakes')}</h2>
      <ul class="clean-list">
        ${exp.commonMistakes[lang].map((item) => `<li>${item}</li>`).join('')}
      </ul>
    </div>

    <div class="card" style="margin-top:14px;">
      <h2 style="margin:0 0 8px;font-size:1.05rem;">✍️ ${t(lang, 'secWorkedExample')}</h2>
      ${renderResultsSheet(exp, preset1, lang)}
      <ol class="solution-steps">
        ${workedSolution.steps[lang].map((s) => `<li>${s}</li>`).join('')}
      </ol>
      <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;">
        ${exp.inputsSchema
          .map(
            (f) =>
              `<span class="badge badge-success">${f.symbol} = ${formatNumber(workedSolution.answers[f.key], f.decimals ?? 2)} ${f.unit === '—' ? '' : f.unit}</span>`
          )
          .join('')}
      </div>
    </div>

    <div style="margin-top:16px;">
      <button type="button" class="btn btn-primary btn-block" id="btn-practice-this">
        🎯 ${t(lang, 'practiceThisBtn')}
      </button>
    </div>
  `;

  container.querySelector('#btn-back-explain').addEventListener('click', () => navigate('explain'));
  container.querySelector('#btn-practice-this').addEventListener('click', () => {
    navigate('practice', { mode: exp.hasGraph ? 'graph' : 'nograph', expId: exp.id });
  });
}
