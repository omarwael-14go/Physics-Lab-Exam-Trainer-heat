import { getExperimentById } from '../experiments.js';
import { t } from '../i18n.js';
import { mountGraphLab } from '../graph.js';

export function renderGraphLabView(container, ctx) {
  const { lang, isDark, onToast } = ctx;

  // Default sample (H7 PDF #1) so the user immediately sees a real physics millimeter graph
  const h5Cfg = getExperimentById('H5').prepareDisplayData(getExperimentById('H5').presets[0]).graphConfig;
  const h7Cfg = getExperimentById('H7').prepareDisplayData(getExperimentById('H7').presets[0]).graphConfig;
  const p2Cfg = getExperimentById('P2').prepareDisplayData(getExperimentById('P2').presets[0]).graphConfig;
  const p8Cfg = getExperimentById('P8').prepareDisplayData(getExperimentById('P8').presets[0]).graphConfig;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">📐 ${t(lang, 'graphLabTitle')}</h1>
        <p class="page-subtitle">${t(lang, 'graphLabSubtitle')}</p>
      </div>
    </div>

    <div class="card" style="margin-bottom:14px;">
      <div style="font-weight:700;font-size:0.86rem;color:var(--text-muted);margin-bottom:8px;">
        ${lang === 'ar' ? 'تحميل سريع لبيانات تجارب الجراف (من الكراسة):' : 'Quick-load PDF lab datasets:'}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button type="button" class="btn btn-secondary btn-sm" data-preset-gl="H5">H5: T vs t (Wax)</button>
        <button type="button" class="btn btn-secondary btn-sm" data-preset-gl="H7">H7: h vs 1/ℓ (Boyle)</button>
        <button type="button" class="btn btn-secondary btn-sm" data-preset-gl="P2">P2: T² vs ℓ (Pendulum)</button>
        <button type="button" class="btn btn-secondary btn-sm" data-preset-gl="P8">P8: V vs t (Poiseuille)</button>
      </div>
    </div>

    <div id="standalone-gl-host"></div>
  `;

  const host = container.querySelector('#standalone-gl-host');
  const controller = mountGraphLab(host, h7Cfg, {
    lang,
    isDark,
    standalone: true,
    onToast
  });

  container.querySelectorAll('[data-preset-gl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.presetGl;
      if (id === 'H5') controller.setConfig(structuredClone(h5Cfg));
      if (id === 'H7') controller.setConfig(structuredClone(h7Cfg));
      if (id === 'P2') controller.setConfig(structuredClone(p2Cfg));
      if (id === 'P8') controller.setConfig(structuredClone(p8Cfg));
    });
  });
}
