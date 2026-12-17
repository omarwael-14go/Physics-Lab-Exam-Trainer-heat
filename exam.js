import { getExperimentById, generateExamSpec } from '../experiments.js';
import { t } from '../i18n.js';
import { generateRandomSeed, formatNumber } from '../math.js';
import { mountGraphLab } from '../graph.js';
import {
  renderDiagramCard,
  renderResultsSheet,
  renderAnswerInputs,
  evaluateExperimentAnswers,
  renderFeedbackBlock
} from './shared.js';

export function renderExamView(container, ctx) {
  const { lang, isDark, onExamSubmit, onClearHistory, onToast } = ctx;

  // Keep exam session state on ctx so navigating or toggling theme doesn't lose progress mid-exam
  if (!ctx.examSession) {
    ctx.examSession = {
      status: 'idle', // 'idle' | 'active' | 'submitted'
      timerEnabled: true,
      secondsLeft: 45 * 60,
      startedAt: null,
      seed: '',
      questions: [], // [{ expId, dataset }]
      answers: {},   // { [qIdx]: { [key]: rawValue } }
      evaluations: null,
      timerHandle: null
    };
  }

  const sess = ctx.examSession;

  function stopTimer() {
    if (sess.timerHandle) {
      clearInterval(sess.timerHandle);
      sess.timerHandle = null;
    }
  }

  function startNewExam() {
    stopTimer();
    const seed = generateRandomSeed('EXAM');
    sess.seed = seed;
    sess.questions = generateExamSpec(seed);
    sess.answers = { 0: {}, 1: {}, 2: {} };
    sess.evaluations = null;
    sess.secondsLeft = 45 * 60;
    sess.startedAt = Date.now();
    sess.status = 'active';

    if (sess.timerEnabled) {
      sess.timerHandle = setInterval(() => {
        if (sess.status !== 'active') {
          stopTimer();
          return;
        }
        sess.secondsLeft = Math.max(0, sess.secondsLeft - 1);
        const timerEl = container.querySelector('#exam-timer-val');
        if (timerEl) {
          timerEl.textContent = formatClock(sess.secondsLeft);
          timerEl.classList.toggle('urgent', sess.secondsLeft <= 300);
        }
        if (sess.secondsLeft === 0) {
          stopTimer();
          onToast(t(lang, 'toastExamTimeout'));
          gradeAndSubmit(true);
        }
      }, 1000);
    }

    render();
  }

  function gradeAndSubmit(force = false) {
    // Harvest latest inputs from DOM if currently mounted
    container.querySelectorAll('[data-exam-q]').forEach((inp) => {
      const qIdx = Number(inp.dataset.examQ);
      const key = inp.dataset.answerKey;
      if (!sess.answers[qIdx]) sess.answers[qIdx] = {};
      sess.answers[qIdx][key] = inp.value;
    });

    const evals = sess.questions.map((q, idx) => {
      const exp = getExperimentById(q.expId);
      return evaluateExperimentAnswers(exp, q.dataset, sess.answers[idx] || {}, lang);
    });

    if (!force && evals.some((ev) => ev.hasEmpty)) {
      const warn = container.querySelector('#exam-warn');
      if (warn) {
        warn.textContent = lang === 'ar'
          ? 'في خانات لسه فاضية — تأكد إنك كتبت كل الإجابات قبل التسليم (أو اكتب 0 لو حابب تسلم).'
          : 'Some answer fields are still empty — fill all fields before submitting.';
        warn.style.display = 'block';
        warn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    stopTimer();
    sess.status = 'submitted';
    sess.evaluations = evals;

    let fieldCorrect = 0;
    let fieldTotal = 0;
    const items = evals.map((ev, idx) => {
      for (const f of ev.perField) {
        fieldTotal += 1;
        if (f.ok) fieldCorrect += 1;
      }
      return { expId: sess.questions[idx].expId, ok: ev.allCorrect };
    });

    const durationSec = sess.startedAt ? Math.round((Date.now() - sess.startedAt) / 1000) : 0;
    onExamSubmit({
      id: sess.seed,
      date: new Date().toISOString(),
      score: fieldCorrect,
      total: fieldTotal,
      expPassed: items.filter((i) => i.ok).length,
      expTotal: items.length,
      durationSec,
      items
    });

    render();
  }

  function renderHistorySection() {
    const history = ctx.storageState.examHistory || [];
    if (history.length === 0) {
      return `
        <div class="card" style="margin-top:16px;">
          <h2 style="margin:0 0 8px;font-size:1.05rem;">📜 ${t(lang, 'historyTitle')}</h2>
          <p style="margin:0;color:var(--text-muted);">${t(lang, 'noHistoryYet')}</p>
        </div>
      `;
    }

    const recent = history.slice(0, 10).reverse();
    const chartSvg = buildHistoryChartSvg(recent, isDark);

    return `
      <div class="card" style="margin-top:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <h2 style="margin:0;font-size:1.05rem;">📜 ${t(lang, 'historyTitle')}</h2>
          <button type="button" class="btn btn-danger btn-sm" id="btn-clear-history">${t(lang, 'clearHistoryBtn')}</button>
        </div>
        <div class="history-chart-wrap" style="margin-bottom:12px;">
          ${chartSvg}
        </div>
        <div class="table-scroll">
          <table class="lab-table">
            <thead>
              <tr>
                <th>#</th>
                <th>${lang === 'ar' ? 'التجارب' : 'Experiments'}</th>
                <th>${lang === 'ar' ? 'الدرجة' : 'Score'}</th>
                <th>${lang === 'ar' ? 'النسبة' : '%'}</th>
              </tr>
            </thead>
            <tbody>
              ${history
                .slice(0, 8)
                .map((h, idx) => {
                  const pct = Math.round((h.score / Math.max(1, h.total)) * 100);
                  return `
                  <tr>
                    <td>${idx + 1}</td>
                    <td class="mono">${(h.items || []).map((i) => `${i.expId}${i.ok ? '✔' : '✘'}`).join(' • ')}</td>
                    <td class="mono">${h.score} / ${h.total}</td>
                    <td class="mono"><strong>${pct}%</strong></td>
                  </tr>
                `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function render() {
    if (sess.status === 'idle') {
      container.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">📝 ${t(lang, 'examTitle')}</h1>
            <p class="page-subtitle">${t(lang, 'examRuleNote')}</p>
          </div>
        </div>

        <div class="card">
          <div style="display:flex;flex-direction:column;gap:14px;">
            <label class="toggle-chip" style="align-self:flex-start;">
              <input type="checkbox" id="chk-exam-timer" ${sess.timerEnabled ? 'checked' : ''} />
              ⏱️ ${t(lang, 'timerToggleLabel')}
            </label>
            <button type="button" class="btn btn-primary" id="btn-start-exam">🚀 ${t(lang, 'startExamBtn')}</button>
          </div>
        </div>

        ${renderHistorySection()}
      `;

      container.querySelector('#chk-exam-timer')?.addEventListener('change', (e) => {
        sess.timerEnabled = e.target.checked;
      });
      container.querySelector('#btn-start-exam')?.addEventListener('click', startNewExam);
      container.querySelector('#btn-clear-history')?.addEventListener('click', () => {
        onClearHistory();
        render();
      });
      return;
    }

    const isSubmitted = sess.status === 'submitted';
    let scoreBanner = '';
    if (isSubmitted && sess.evaluations) {
      const totalFields = sess.evaluations.reduce((s, e) => s + e.perField.length, 0);
      const okFields = sess.evaluations.reduce((s, e) => s + e.perField.filter((f) => f.ok).length, 0);
      const pct = Math.round((okFields / Math.max(1, totalFields)) * 100);
      scoreBanner = `
        <div class="card" style="border:2px solid ${pct >= 60 ? 'var(--success)' : 'var(--danger)'};margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <h2 style="margin:0;font-size:1.2rem;">🏁 ${t(lang, 'examSubmittedTitle')}</h2>
              <div style="color:var(--text-muted);font-size:0.9rem;margin-top:4px;">
                ${t(lang, 'totalScoreLabel')} <strong class="mono">${okFields} / ${totalFields} (${pct}%)</strong>
              </div>
            </div>
            <button type="button" class="btn btn-primary" id="btn-new-exam">🔄 ${t(lang, 'newExamBtn')}</button>
          </div>
        </div>
      `;
    }

    const barHtml = !isSubmitted
      ? `
        <div class="exam-bar">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span>⏱️ ${t(lang, 'timeLeftLabel')}</span>
            <span id="exam-timer-val" class="timer-badge ${sess.secondsLeft <= 300 ? 'urgent' : ''}">
              ${sess.timerEnabled ? formatClock(sess.secondsLeft) : '∞'}
            </span>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-new-exam-top">🔄 ${t(lang, 'newExamBtn')}</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-submit-exam-top">✔ ${t(lang, 'submitExamBtn')}</button>
          </div>
        </div>
      `
      : '';

    const questionsHtml = sess.questions
      .map((q, idx) => {
        const exp = getExperimentById(q.expId);
        const ev = sess.evaluations ? sess.evaluations[idx] : null;
        return `
        <section class="card" style="margin-bottom:16px;" data-exam-card="${idx}">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <span class="badge ${exp.lab === 'heat' ? 'badge-elec' : 'badge-optics'}">
              ${t(lang, 'questionLabel')} ${idx + 1} • ${exp.code} (${exp.id})
            </span>
            <span class="badge ${exp.hasGraph ? 'badge-graph' : 'badge-nograph'}">
              ${exp.hasGraph ? `📈 ${t(lang, 'badgeGraph')}` : `🧮 ${t(lang, 'badgeNoGraph')}`}
            </span>
          </div>
          <h2 style="margin:0 0 8px;font-size:1.1rem;">${exp.name[lang]}</h2>

          ${renderDiagramCard(exp, lang, true)}
          ${renderResultsSheet(exp, q.dataset, lang)}
          ${exp.hasGraph ? `<div id="exam-graph-${idx}" style="margin:12px 0;"></div>` : ''}
          ${renderAnswerInputs(exp, lang, `ex-${idx}`, sess.answers[idx] || {})}
          ${ev ? renderFeedbackBlock(exp, ev, lang) : ''}
        </section>
      `;
      })
      .join('');

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">📝 ${t(lang, 'examTitle')}</h1>
          <span class="seed-chip">${sess.seed}</span>
        </div>
      </div>

      ${scoreBanner}
      ${barHtml}
      ${questionsHtml}

      <div id="exam-warn" class="mistake-hint" style="display:none;margin-bottom:12px;"></div>

      ${!isSubmitted
        ? `<button type="button" class="btn btn-primary btn-block" id="btn-submit-exam-bottom">✔ ${t(lang, 'submitExamBtn')}</button>`
        : renderHistorySection()}
    `;

    // Mount Graph Lab for the graph question
    sess.questions.forEach((q, idx) => {
      const exp = getExperimentById(q.expId);
      if (exp.hasGraph) {
        const display = exp.prepareDisplayData(q.dataset);
        const host = container.querySelector(`#exam-graph-${idx}`);
        if (host && display.graphConfig) {
          mountGraphLab(host, display.graphConfig, {
            lang,
            isDark,
            standalone: false,
            onToast
          });
        }
      }
      // Tag inputs with question index
      const card = container.querySelector(`[data-exam-card="${idx}"]`);
      card?.querySelectorAll('[data-answer-key]').forEach((inp) => {
        inp.dataset.examQ = String(idx);
        if (isSubmitted) inp.readOnly = true;
        inp.addEventListener('input', (e) => {
          if (!sess.answers[idx]) sess.answers[idx] = {};
          sess.answers[idx][e.target.dataset.answerKey] = e.target.value;
        });
      });
    });

    container.querySelector('#btn-submit-exam-top')?.addEventListener('click', () => gradeAndSubmit(false));
    container.querySelector('#btn-submit-exam-bottom')?.addEventListener('click', () => gradeAndSubmit(false));
    container.querySelector('#btn-new-exam')?.addEventListener('click', startNewExam);
    container.querySelector('#btn-new-exam-top')?.addEventListener('click', startNewExam);
    container.querySelector('#btn-clear-history')?.addEventListener('click', () => {
      onClearHistory();
      render();
    });
  }

  render();
}

function formatClock(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function buildHistoryChartSvg(entries, isDark) {
  const W = 440;
  const H = 120;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 24;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const lineColor = isDark ? '#2dd4bf' : '#0f766e';
  const gridColor = isDark ? '#334155' : '#cbd5e1';
  const textColor = isDark ? '#cbd5e1' : '#475569';

  const pts = entries.map((e, i) => {
    const pct = (e.score / Math.max(1, e.total)) * 100;
    const x = entries.length === 1 ? padL + plotW / 2 : padL + (i / (entries.length - 1)) * plotW;
    const y = padT + plotH - (pct / 100) * plotH;
    return { x, y, pct: Math.round(pct) };
  });

  const polyline = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return `
    <svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:460px;display:block;" dir="ltr">
      <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="${gridColor}" stroke-dasharray="3 3" />
      <line x1="${padL}" y1="${padT + plotH / 2}" x2="${W - padR}" y2="${padT + plotH / 2}" stroke="${gridColor}" stroke-dasharray="3 3" />
      <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="${gridColor}" />
      <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" font-size="10" fill="${textColor}">100%</text>
      <text x="${padL - 6}" y="${padT + plotH / 2 + 4}" text-anchor="end" font-size="10" fill="${textColor}">50%</text>
      <text x="${padL - 6}" y="${padT + plotH + 4}" text-anchor="end" font-size="10" fill="${textColor}">0%</text>
      ${pts.length >= 2 ? `<polyline fill="none" stroke="${lineColor}" stroke-width="2.5" points="${polyline}" />` : ''}
      ${pts
        .map(
          (p, idx) => `
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="${lineColor}" />
        <text x="${p.x.toFixed(1)}" y="${(p.y - 7).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${textColor}">${p.pct}%</text>
        <text x="${p.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="9.5" fill="${textColor}">#${idx + 1}</text>
      `
        )
        .join('')}
    </svg>
  `;
}
