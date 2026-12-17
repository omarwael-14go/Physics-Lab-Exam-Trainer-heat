import { EXPERIMENTS } from '../experiments.js';
import { t } from '../i18n.js';

export function renderHomeView(container, ctx) {
  const { lang, storageState, navigate } = ctx;
  const practicedCount = Object.keys(storageState.practicedExps || {}).length;
  const totalCorrect = Object.values(storageState.practicedExps || {}).reduce((acc, v) => acc + (v.correct || 0), 0);
  const examsTaken = (storageState.examHistory || []).length;
  const bestPct = examsTaken
    ? Math.max(...storageState.examHistory.map((h) => Math.round((h.score / h.total) * 100)))
    : 0;

  container.innerHTML = `
    <section class="hero-card">
      <h1 class="page-title" style="color:#fff;">${t(lang, 'homeHeroTitle')}</h1>
      <p>${t(lang, 'homeHeroDesc')}</p>
    </section>

    <section class="card" style="margin-bottom:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
        <h2 style="margin:0;font-size:1.02rem;">📊 ${t(lang, 'homeProgressTitle')}</h2>
        <span class="badge badge-elec">${practicedCount} / ${EXPERIMENTS.length}</span>
      </div>
      <div class="grid-4">
        <div class="stat-pill">
          <small>${t(lang, 'statPracticed')}</small>
          <strong>${practicedCount} / ${EXPERIMENTS.length}</strong>
        </div>
        <div class="stat-pill">
          <small>${t(lang, 'statSolvedCorrect')}</small>
          <strong>${totalCorrect}</strong>
        </div>
        <div class="stat-pill">
          <small>${t(lang, 'statExamsTaken')}</small>
          <strong>${examsTaken}</strong>
        </div>
        <div class="stat-pill">
          <small>${t(lang, 'statBestScore')}</small>
          <strong>${examsTaken ? `${bestPct}%` : '—'}</strong>
        </div>
      </div>
    </section>

    <section class="grid-2">
      <button type="button" class="home-tile" data-go="explain">
        <span class="home-tile-ico">📘</span>
        <div>
          <strong>${t(lang, 'tileExplainTitle')}</strong>
          <div style="font-size:0.84rem;color:var(--text-muted);margin-top:3px;">${t(lang, 'tileExplainDesc')}</div>
        </div>
      </button>

      <button type="button" class="home-tile" data-go="practice-nograph">
        <span class="home-tile-ico">🧮</span>
        <div>
          <strong>${t(lang, 'tileNoGraphTitle')}</strong>
          <div style="font-size:0.84rem;color:var(--text-muted);margin-top:3px;">${t(lang, 'tileNoGraphDesc')}</div>
        </div>
      </button>

      <button type="button" class="home-tile" data-go="practice-graph">
        <span class="home-tile-ico">📈</span>
        <div>
          <strong>${t(lang, 'tileGraphTitle')}</strong>
          <div style="font-size:0.84rem;color:var(--text-muted);margin-top:3px;">${t(lang, 'tileGraphDesc')}</div>
        </div>
      </button>

      <button type="button" class="home-tile" data-go="exam">
        <span class="home-tile-ico">📝</span>
        <div>
          <strong>${t(lang, 'tileExamTitle')}</strong>
          <div style="font-size:0.84rem;color:var(--text-muted);margin-top:3px;">${t(lang, 'tileExamDesc')}</div>
        </div>
      </button>

      <button type="button" class="home-tile" data-go="graphlab">
        <span class="home-tile-ico">📐</span>
        <div>
          <strong>${t(lang, 'tileGraphLabTitle')}</strong>
          <div style="font-size:0.84rem;color:var(--text-muted);margin-top:3px;">${t(lang, 'tileGraphLabDesc')}</div>
        </div>
      </button>

      <button type="button" class="home-tile" data-go="cheatsheet">
        <span class="home-tile-ico">🗒️</span>
        <div>
          <strong>${t(lang, 'tileCheatTitle')}</strong>
          <div style="font-size:0.84rem;color:var(--text-muted);margin-top:3px;">${t(lang, 'tileCheatDesc')}</div>
        </div>
      </button>
    </section>
  `;

  container.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.go;
      if (target === 'practice-nograph') navigate('practice', { mode: 'nograph' });
      else if (target === 'practice-graph') navigate('practice', { mode: 'graph' });
      else navigate(target);
    });
  });
}
