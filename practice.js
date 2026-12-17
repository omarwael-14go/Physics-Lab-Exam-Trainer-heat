import { EXPERIMENTS, getExperimentById } from '../experiments.js';
import { t } from '../i18n.js';
import { generateRandomSeed } from '../math.js';
import { mountGraphLab } from '../graph.js';
import {
  renderDiagramCard,
  renderResultsSheet,
  renderAnswerInputs,
  evaluateExperimentAnswers,
  renderFeedbackBlock
} from './shared.js';

export function renderPracticeView(container, ctx) {
  const { lang, isDark, routeParams, onPracticeSubmit, onToast } = ctx;

  const initialMode = routeParams?.mode === 'graph' ? 'graph' : 'nograph';
  const initialExp = routeParams?.expId ? getExperimentById(routeParams.expId) : null;

  const localState = {
    mode: initialExp ? (initialExp.hasGraph ? 'graph' : 'nograph') : initialMode,
    expId: initialExp ? initialExp.id : initialMode === 'graph' ? 'H7' : 'H1',
    datasetMode: 'preset-0', // 'preset-0' | 'preset-1' | 'preset-2' | 'random'
    seed: '',
    dataset: null,
    userInputs: {},
    evaluation: null
  };

  function getFilteredExperiments() {
    return EXPERIMENTS.filter((e) => (localState.mode === 'graph' ? e.hasGraph : !e.hasGraph));
  }

  function loadDataset(mode, customSeed = null) {
    const exp = getExperimentById(localState.expId);
    localState.datasetMode = mode;
    localState.userInputs = {};
    localState.evaluation = null;

    if (mode.startsWith('preset-')) {
      const idx = Number(mode.split('-')[1]) || 0;
      const preset = exp.presets[idx] || exp.presets[0];
      localState.dataset = structuredClone(preset);
      localState.seed = preset.seed;
    } else {
      const seed = customSeed || generateRandomSeed(exp.id);
      localState.seed = seed;
      localState.dataset = exp.generateDataset(seed);
    }
  }

  loadDataset('preset-0');

  function render() {
    const list = getFilteredExperiments();
    if (!list.some((e) => e.id === localState.expId)) {
      localState.expId = list[0].id;
      loadDataset('preset-0');
    }
    const exp = getExperimentById(localState.expId);
    const displayData = exp.prepareDisplayData(localState.dataset);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${localState.mode === 'graph' ? '📈' : '🧮'} ${t(lang, 'practiceTitle')}</h1>
        </div>
        <div class="segmented" role="tablist">
          <button type="button" class="segmented-btn ${localState.mode === 'nograph' ? 'active' : ''}" data-mode="nograph">${t(lang, 'tabNoGraph')}</button>
          <button type="button" class="segmented-btn ${localState.mode === 'graph' ? 'active' : ''}" data-mode="graph">${t(lang, 'tabGraph')}</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:14px;">
        <div style="font-weight:700;font-size:0.88rem;color:var(--text-muted);margin-bottom:8px;">${t(lang, 'chooseExp')}</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${list
            .map(
              (item) => `
            <button type="button" class="btn btn-sm ${item.id === exp.id ? 'btn-primary' : 'btn-secondary'}" data-pick-exp="${item.id}">
              ${item.id} • ${item.shortName[lang]}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div>
            <span class="badge ${exp.lab === 'heat' ? 'badge-elec' : 'badge-optics'}">${exp.code} • ${exp.id}</span>
            <h2 style="margin:6px 0 0;font-size:1.15rem;">${exp.name[lang]}</h2>
          </div>
          <span class="seed-chip" title="Dataset seed">${t(lang, 'seedLabel')} ${localState.seed}</span>
        </div>

        <div class="dataset-bar">
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <button type="button" class="btn btn-sm ${localState.datasetMode === 'preset-0' ? 'btn-primary' : 'btn-secondary'}" data-ds="preset-0">${t(lang, 'preset1')}</button>
            <button type="button" class="btn btn-sm ${localState.datasetMode === 'preset-1' ? 'btn-primary' : 'btn-secondary'}" data-ds="preset-1">${t(lang, 'preset2')}</button>
            <button type="button" class="btn btn-sm ${localState.datasetMode === 'preset-2' ? 'btn-primary' : 'btn-secondary'}" data-ds="preset-2">${t(lang, 'preset3')}</button>
            <button type="button" class="btn btn-sm btn-accent" data-ds="random">🎲 ${t(lang, 'randomBtn')}</button>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <input type="text" id="seed-open-input" class="field-input" style="width:140px;min-height:36px;padding:4px 8px;font-family:var(--font-mono);font-size:0.82rem;direction:ltr;" placeholder="${exp.id}-123456" />
            <button type="button" class="btn btn-secondary btn-sm" id="btn-load-seed">${t(lang, 'loadSeedBtn')}</button>
          </div>
        </div>

        ${renderDiagramCard(exp, lang, true)}

        ${renderResultsSheet(exp, localState.dataset, lang)}

        ${exp.hasGraph ? `<div id="practice-graph-host" style="margin:14px 0;"></div>` : ''}

        <form id="practice-form" novalidate>
          ${renderAnswerInputs(exp, lang, 'pr', localState.userInputs)}
          <div id="practice-warn" class="mistake-hint" style="display:none;margin-bottom:10px;"></div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="submit" class="btn btn-primary" style="flex:1;min-width:160px;">✔ ${t(lang, 'checkBtn')}</button>
            <button type="button" class="btn btn-secondary" id="btn-reset-practice">${t(lang, 'resetBtn')}</button>
          </div>
        </form>

        <div id="practice-feedback">
          ${localState.evaluation ? renderFeedbackBlock(exp, localState.evaluation, lang) : ''}
        </div>
      </div>
    `;

    // Mount Graph Lab if this is a graph experiment
    if (exp.hasGraph && displayData.graphConfig) {
      const host = container.querySelector('#practice-graph-host');
      if (host) {
        mountGraphLab(host, displayData.graphConfig, {
          lang,
          isDark,
          standalone: false,
          onToast
        });
      }
    }

    // Bind mode switch
    container.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        localState.mode = btn.dataset.mode;
        const nextList = getFilteredExperiments();
        localState.expId = nextList[0].id;
        loadDataset('preset-0');
        render();
      });
    });

    // Bind experiment switch
    container.querySelectorAll('[data-pick-exp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        localState.expId = btn.dataset.pickExp;
        loadDataset('preset-0');
        render();
      });
    });

    // Bind dataset presets / random
    container.querySelectorAll('[data-ds]').forEach((btn) => {
      btn.addEventListener('click', () => {
        loadDataset(btn.dataset.ds);
        render();
      });
    });

    // Load by seed
    const seedBtn = container.querySelector('#btn-load-seed');
    if (seedBtn) {
      seedBtn.addEventListener('click', () => {
        const val = container.querySelector('#seed-open-input')?.value?.trim();
        if (!val) return;
        // Check if seed matches a preset
        const presetIdx = exp.presets.findIndex((p) => p.seed === val);
        if (presetIdx >= 0) {
          loadDataset(`preset-${presetIdx}`);
        } else {
          loadDataset('random', val);
        }
        onToast(t(lang, 'toastSeedCopied'));
        render();
      });
    }

    // Track input changes
    container.querySelectorAll('[data-answer-key]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        localState.userInputs[e.target.dataset.answerKey] = e.target.value;
      });
    });

    // Reset button
    container.querySelector('#btn-reset-practice')?.addEventListener('click', () => {
      localState.userInputs = {};
      localState.evaluation = null;
      render();
    });

    // Form submit / Check
    container.querySelector('#practice-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const rawMap = {};
      container.querySelectorAll('[data-answer-key]').forEach((inp) => {
        rawMap[inp.dataset.answerKey] = inp.value;
      });
      localState.userInputs = rawMap;

      const evalRes = evaluateExperimentAnswers(exp, localState.dataset, rawMap, lang);
      const warnEl = container.querySelector('#practice-warn');
      if (evalRes.hasEmpty) {
        if (warnEl) {
          warnEl.textContent = t(lang, 'emptyInputWarn');
          warnEl.style.display = 'block';
        }
        return;
      }
      if (warnEl) warnEl.style.display = 'none';

      localState.evaluation = evalRes;
      onPracticeSubmit(exp.id, evalRes.allCorrect);
      const fbEl = container.querySelector('#practice-feedback');
      if (fbEl) {
        fbEl.innerHTML = renderFeedbackBlock(exp, evalRes, lang);
        fbEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  render();
}
