import { t, normalizeNumericInput } from '../i18n.js';
import { formatNumber, withinTolerance } from '../math.js';
import { renderExperimentDiagram } from '../diagrams.js';

export function renderDiagramCard(exp, lang, openByDefault = true) {
  const svg = renderExperimentDiagram(exp.id, lang);
  if (!svg) return '';
  const title = lang === 'ar' ? '📐 رسمة الجهاز والشكل التوضيحي للتجربة' : '📐 Apparatus & Ray Diagram';
  return `
    <details class="diagram-box" ${openByDefault ? 'open' : ''}>
      <summary><span>${title}</span></summary>
      ${svg}
    </details>
  `;
}

export function renderResultsSheet(exp, dataset, lang) {
  const display = exp.prepareDisplayData(dataset);
  const kvHtml = display.kvPairs?.length
    ? `<div class="kv-grid">${display.kvPairs
        .map(
          (item) => `
        <div class="kv-item">
          <span class="kv-label">${item.label[lang]}</span>
          <span class="kv-value">${item.value}</span>
        </div>
      `
        )
        .join('')}</div>`
    : '';

  const tablesHtml = display.tables?.length
    ? display.tables
        .map(
          (tbl) => `
        <div style="margin-top:10px;">
          <div style="font-weight:700;font-size:0.86rem;margin-bottom:6px;color:var(--text-muted);">${tbl.title[lang]}</div>
          <div class="table-scroll">
            <table class="lab-table">
              <thead>
                <tr>${tbl.headers.map((h) => `<th class="mono">${h}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${tbl.rows
                  .map(
                    (row) =>
                      `<tr>${row.map((cell, idx) => `<td class="${idx === 0 ? '' : 'mono'}">${cell}</td>`).join('')}</tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `
        )
        .join('')
    : '';

  return `
    <div class="results-sheet">
      <div class="results-sheet-title">
        <span>📋 ${t(lang, 'resultsSheetTitle')}</span>
        <span class="badge ${exp.lab === 'heat' ? 'badge-elec' : 'badge-optics'}">${exp.code}</span>
      </div>
      ${kvHtml}
      ${tablesHtml}
    </div>
  `;
}

export function formatToleranceBadge(tol, lang) {
  if (!tol) return '';
  if (tol.type === 'abs') {
    return lang === 'ar' ? `السماحية: ±${tol.value}` : `Tolerance: ±${tol.value}`;
  }
  return lang === 'ar' ? `السماحية: ±${tol.value}%` : `Tolerance: ±${tol.value}%`;
}

export function renderAnswerInputs(exp, lang, idPrefix = 'ans', values = {}) {
  return `
    <div style="margin-top:14px;">
      <div style="font-weight:800;font-size:0.96rem;margin-bottom:10px;">🎯 ${t(lang, 'requiredTitle')}</div>
      ${exp.inputsSchema
        .map((field) => {
          const val = values[field.key] ?? '';
          return `
          <div class="answer-group">
            <label class="answer-label" for="${idPrefix}-${field.key}">
              <span>${field.label[lang]} (<span class="ltr-inline">${field.symbol}</span>)</span>
              <span class="badge badge-nograph">${formatToleranceBadge(field.tolerance, lang)}</span>
            </label>
            <div class="input-with-unit">
              <input
                id="${idPrefix}-${field.key}"
                type="text"
                inputmode="decimal"
                autocomplete="off"
                data-answer-key="${field.key}"
                placeholder="${field.placeholder || ''}"
                value="${String(val).replace(/"/g, '&quot;')}"
              />
              <span class="unit-tag">${field.unit}</span>
            </div>
          </div>
        `;
        })
        .join('')}
    </div>
  `;
}

export function evaluateExperimentAnswers(exp, dataset, rawMap, lang) {
  const solution = exp.solve(dataset);
  const userNumMap = {};
  let hasEmpty = false;
  let allCorrect = true;

  const perField = exp.inputsSchema.map((field) => {
    const raw = rawMap[field.key] ?? '';
    const num = normalizeNumericInput(raw);
    userNumMap[field.key] = num;
    if (!Number.isFinite(num)) {
      hasEmpty = true;
      allCorrect = false;
      return {
        field,
        raw,
        userVal: NaN,
        expectedVal: solution.answers[field.key],
        ok: false,
        pctError: NaN
      };
    }
    const expectedVal = solution.answers[field.key];
    const check = withinTolerance(num, expectedVal, field.tolerance);
    if (!check.ok) allCorrect = false;
    return {
      field,
      raw,
      userVal: num,
      expectedVal,
      ok: check.ok,
      pctError: check.pctError
    };
  });

  const hints = solution.likelyMistakes ? solution.likelyMistakes(userNumMap, lang) : [];

  return {
    hasEmpty,
    allCorrect,
    perField,
    hints,
    solution
  };
}

export function renderFeedbackBlock(exp, evaluation, lang) {
  const { allCorrect, perField, hints, solution } = evaluation;
  return `
    <div class="feedback-box ${allCorrect ? 'ok' : 'err'}" data-feedback-status="${allCorrect ? 'ok' : 'err'}">
      <div class="feedback-status">
        <span>${allCorrect ? t(lang, 'statusOk') : t(lang, 'statusErr')}</span>
      </div>

      ${perField
        .map(
          (item) => `
        <div style="padding:8px 0;border-top:1px dashed var(--border-strong);font-size:0.9rem;">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
            <strong>${item.ok ? '✔' : '✘'} ${item.field.label[lang]} (<span class="ltr-inline">${item.field.symbol}</span>)</strong>
            <span class="mono">
              ${t(lang, 'yourAnswer')} ${Number.isFinite(item.userVal) ? formatNumber(item.userVal, item.field.decimals ?? 2) : '—'} |
              ${t(lang, 'correctAnswer')} ${formatNumber(item.expectedVal, item.field.decimals ?? 2)} ${item.field.unit === '—' ? '' : item.field.unit}
              ${Number.isFinite(item.pctError) ? ` (${t(lang, 'errorPct')} ${formatNumber(item.pctError, 2)}%)` : ''}
            </span>
          </div>
        </div>
      `
        )
        .join('')}

      ${hints.length
        ? hints.map((h) => `<div class="mistake-hint">💡 <strong>${t(lang, 'possibleMistake')}</strong> ${h}</div>`).join('')
        : ''}

      <div style="margin-top:12px;">
        <strong>📝 ${t(lang, 'stepByStepTitle')}</strong>
        <ol class="solution-steps">
          ${solution.steps[lang].map((s) => `<li>${s}</li>`).join('')}
        </ol>
      </div>
    </div>
  `;
}
