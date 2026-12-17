import { linearRegression, niceTickStep, smoothSplinePath, formatNumber } from './math.js';
import { t, normalizeNumericInput } from './i18n.js';
import { detectPnLinearRegion } from './experiments.js';

/**
 * Computes nice domain bounds and ticks for an axis, optionally ensuring 0 and intercept points fit.
 */
function computeAxisScale(values, { includeZero = true, extraValues = [], targetTicks = 6 }) {
  const all = [...values, ...extraValues].filter((v) => Number.isFinite(v));
  if (all.length === 0) {
    return { min: 0, max: 10, step: 2, ticks: [0, 2, 4, 6, 8, 10] };
  }
  let rawMin = Math.min(...all);
  let rawMax = Math.max(...all);
  if (includeZero) {
    rawMin = Math.min(0, rawMin);
    rawMax = Math.max(0, rawMax);
  }
  if (Math.abs(rawMax - rawMin) < 1e-9) {
    rawMin -= 1;
    rawMax += 1;
  }
  const span = rawMax - rawMin;
  const paddedMin = rawMin === 0 ? 0 : rawMin - span * 0.08;
  const paddedMax = rawMax === 0 ? 0 : rawMax + span * 0.08;
  const step = niceTickStep(paddedMax - paddedMin, targetTicks);

  const min = Math.floor(paddedMin / step) * step;
  const max = Math.ceil(paddedMax / step) * step;
  const ticks = [];
  const count = Math.round((max - min) / step);
  for (let i = 0; i <= Math.min(count, 20); i++) {
    ticks.push(Number((min + i * step).toPrecision(10)));
  }
  return { min, max, step, ticks };
}

function formatTick(val) {
  if (Math.abs(val) < 1e-10) return '0';
  if (Math.abs(val) >= 1000 || (Math.abs(val) > 0 && Math.abs(val) < 0.01)) {
    return val.toExponential(1);
  }
  return Number(val.toFixed(4)).toString();
}

/**
 * Builds the pure SVG markup for millimeter graph paper + data + regression + intercepts.
 */
export function buildMillimeterGraphSvg(state, isDark = false) {
  const W = 680;
  const H = 460;
  const pad = { top: 28, right: 32, bottom: 54, left: 64 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const validPts = state.points
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
    .map((p, idx) => ({ ...p, idx }));
  const sortedPts = [...validPts].sort((a, b) => a.x - b.x);

  // Regression calculation (either full dataset or selected P-N steep region)
  let fitPoints = validPts;
  let pnMinV = state.pnRange?.minV ?? 0.5;
  let pnMaxV = state.pnRange?.maxV ?? 1.0;

  if (state.pnMode) {
    fitPoints = validPts.filter((p) => p.x >= pnMinV - 1e-9 && p.x <= pnMaxV + 1e-9 && p.x > 0);
  }

  const reg = linearRegression(fitPoints);
  const hasLine = Number.isFinite(reg.slope) && Number.isFinite(reg.intercept);

  // Include intercepts in scale if extendToAxes is enabled and intercepts are reasonable
  const extraX = [];
  const extraY = [];
  const xs = validPts.map((p) => p.x);
  const ys = validPts.map((p) => p.y);
  const dataSpanX = xs.length ? Math.max(...xs) - Math.min(...xs, 0) : 1;
  const dataSpanY = ys.length ? Math.max(...ys) - Math.min(...ys, 0) : 1;

  if (hasLine && (state.showBestFit || state.pnMode) && state.extendToAxes) {
    if (Number.isFinite(reg.xIntercept) && Math.abs(reg.xIntercept) <= Math.max(10, dataSpanX * 3.5)) {
      extraX.push(reg.xIntercept);
    }
    if (
      !state.pnMode &&
      Number.isFinite(reg.yIntercept) &&
      Math.abs(reg.yIntercept) <= Math.max(10, dataSpanY * 3.5)
    ) {
      extraY.push(reg.yIntercept);
    }
  }

  const xScale = computeAxisScale(xs, {
    includeZero: state.includeOrigin || state.pnMode,
    extraValues: extraX,
    targetTicks: 7
  });
  const yScale = computeAxisScale(ys, {
    includeZero: state.includeOrigin || state.pnMode,
    extraValues: extraY,
    targetTicks: 6
  });

  const toSx = (x) => pad.left + ((x - xScale.min) / (xScale.max - xScale.min)) * plotW;
  const toSy = (y) => pad.top + plotH - ((y - yScale.min) / (yScale.max - yScale.min)) * plotH;

  const paperBg = isDark ? '#0f172a' : '#fcfbf6';
  const minorGrid = isDark ? 'rgba(45, 212, 191, 0.10)' : 'rgba(15, 118, 110, 0.13)';
  const midGrid = isDark ? 'rgba(45, 212, 191, 0.18)' : 'rgba(15, 118, 110, 0.23)';
  const majorGrid = isDark ? 'rgba(45, 212, 191, 0.30)' : 'rgba(15, 118, 110, 0.40)';
  const axisColor = isDark ? '#e2e8f0' : '#0f172a';
  const textColor = isDark ? '#cbd5e1' : '#334155';
  const pointColor = isDark ? '#2dd4bf' : '#0f766e';
  const fitColor = isDark ? '#fbbf24' : '#d97706';
  const connectColor = isDark ? '#60a5fa' : '#2563eb';
  const smoothColor = isDark ? '#38bdf8' : '#0284c7';

  const gridLines = [];

  // Millimeter minor & major vertical grid lines (5 subdivisions per major tick)
  for (let i = 0; i < xScale.ticks.length - 1; i++) {
    const t0 = xScale.ticks[i];
    const t1 = xScale.ticks[i + 1];
    for (let s = 1; s < 5; s++) {
      const subVal = t0 + ((t1 - t0) * s) / 5;
      const sx = toSx(subVal);
      gridLines.push(
        `<line x1="${sx.toFixed(2)}" y1="${pad.top}" x2="${sx.toFixed(2)}" y2="${pad.top + plotH}" stroke="${minorGrid}" stroke-width="0.7" />`
      );
      // 10th subdivision (half-way subtle line)
      const subHalf = t0 + ((t1 - t0) * (s - 0.5)) / 5;
      const sxh = toSx(subHalf);
      gridLines.push(
        `<line x1="${sxh.toFixed(2)}" y1="${pad.top}" x2="${sxh.toFixed(2)}" y2="${pad.top + plotH}" stroke="${minorGrid}" stroke-width="0.35" opacity="0.7" />`
      );
    }
    const sxHalfLast = toSx(t0 + ((t1 - t0) * 4.5) / 5);
    gridLines.push(
      `<line x1="${sxHalfLast.toFixed(2)}" y1="${pad.top}" x2="${sxHalfLast.toFixed(2)}" y2="${pad.top + plotH}" stroke="${minorGrid}" stroke-width="0.35" opacity="0.7" />`
    );
  }

  for (let i = 0; i < yScale.ticks.length - 1; i++) {
    const t0 = yScale.ticks[i];
    const t1 = yScale.ticks[i + 1];
    for (let s = 1; s < 5; s++) {
      const subVal = t0 + ((t1 - t0) * s) / 5;
      const sy = toSy(subVal);
      gridLines.push(
        `<line x1="${pad.left}" y1="${sy.toFixed(2)}" x2="${pad.left + plotW}" y2="${sy.toFixed(2)}" stroke="${minorGrid}" stroke-width="0.7" />`
      );
      const subHalf = t0 + ((t1 - t0) * (s - 0.5)) / 5;
      const syh = toSy(subHalf);
      gridLines.push(
        `<line x1="${pad.left}" y1="${syh.toFixed(2)}" x2="${pad.left + plotW}" y2="${syh.toFixed(2)}" stroke="${minorGrid}" stroke-width="0.35" opacity="0.7" />`
      );
    }
    const syHalfLast = toSy(t0 + ((t1 - t0) * 4.5) / 5);
    gridLines.push(
      `<line x1="${pad.left}" y1="${syHalfLast.toFixed(2)}" x2="${pad.left + plotW}" y2="${syHalfLast.toFixed(2)}" stroke="${minorGrid}" stroke-width="0.35" opacity="0.7" />`
    );
  }

  // Major grid lines & tick labels
  const xZeroIn = xScale.min <= 0 && xScale.max >= 0;
  const yZeroIn = yScale.min <= 0 && yScale.max >= 0;
  const xAxisY = yZeroIn ? toSy(0) : pad.top + plotH;
  const yAxisX = xZeroIn ? toSx(0) : pad.left;

  const tickLabels = [];
  for (const tx of xScale.ticks) {
    const sx = toSx(tx);
    gridLines.push(
      `<line x1="${sx.toFixed(2)}" y1="${pad.top}" x2="${sx.toFixed(2)}" y2="${pad.top + plotH}" stroke="${majorGrid}" stroke-width="1" />`
    );
    const labelY = Math.min(pad.top + plotH + 17, xAxisY + 17);
    tickLabels.push(
      `<text x="${sx.toFixed(2)}" y="${labelY.toFixed(2)}" text-anchor="middle" font-size="11" font-family="JetBrains Mono, monospace" fill="${textColor}">${formatTick(tx)}</text>`
    );
  }
  for (const ty of yScale.ticks) {
    const sy = toSy(ty);
    gridLines.push(
      `<line x1="${pad.left}" y1="${sy.toFixed(2)}" x2="${pad.left + plotW}" y2="${sy.toFixed(2)}" stroke="${midGrid}" stroke-width="1" />`
    );
    if (Math.abs(ty) > 1e-10 || !xZeroIn) {
      const labelX = Math.max(pad.left - 8, yAxisX - 8);
      tickLabels.push(
        `<text x="${labelX.toFixed(2)}" y="${(sy + 4).toFixed(2)}" text-anchor="end" font-size="11" font-family="JetBrains Mono, monospace" fill="${textColor}">${formatTick(ty)}</text>`
      );
    }
  }

  // Axes crossing at (0,0) when in domain
  const axesSvg = `
    <line x1="${pad.left}" y1="${xAxisY.toFixed(2)}" x2="${pad.left + plotW + 8}" y2="${xAxisY.toFixed(2)}" stroke="${axisColor}" stroke-width="1.9" marker-end="url(#axisArrow)" />
    <line x1="${yAxisX.toFixed(2)}" y1="${pad.top + plotH}" x2="${yAxisX.toFixed(2)}" y2="${pad.top - 8}" stroke="${axisColor}" stroke-width="1.9" marker-end="url(#axisArrow)" />
  `;

  // Connect points / smooth curve
  const screenSorted = sortedPts.map((p) => ({ ...p, sx: toSx(p.x), sy: toSy(p.y) }));
  let curveSvg = '';
  if (state.connectPoints && screenSorted.length >= 2) {
    const ptsAttr = screenSorted.map((p) => `${p.sx.toFixed(2)},${p.sy.toFixed(2)}`).join(' ');
    curveSvg += `<polyline fill="none" stroke="${connectColor}" stroke-width="2" stroke-linejoin="round" points="${ptsAttr}" />`;
  }
  if (state.smoothCurve && screenSorted.length >= 2) {
    const d = smoothSplinePath(screenSorted);
    curveSvg += `<path d="${d}" fill="none" stroke="${smoothColor}" stroke-width="2.3" />`;
  }

  // Best-fit straight line + dashed extensions to axes
  let fitSvg = '';
  if (hasLine && (state.showBestFit || state.pnMode)) {
    const fitXs = fitPoints.map((p) => p.x);
    const minFitX = Math.min(...fitXs);
    const maxFitX = Math.max(...fitXs);

    // Solid segment over fitted points
    const sx1 = toSx(minFitX);
    const sy1 = toSy(reg.slope * minFitX + reg.intercept);
    const sx2 = toSx(maxFitX);
    const sy2 = toSy(reg.slope * maxFitX + reg.intercept);

    fitSvg += `<line x1="${sx1.toFixed(2)}" y1="${sy1.toFixed(2)}" x2="${sx2.toFixed(2)}" y2="${sy2.toFixed(2)}" stroke="${fitColor}" stroke-width="2.4" />`;

    if (state.extendToAxes) {
      // Extend line across plot clip box with dashed style
      const extMinX = Math.max(xScale.min, Math.min(0, reg.xIntercept || xScale.min, minFitX));
      const extMaxX = Math.min(xScale.max, Math.max(0, reg.xIntercept || xScale.max, maxFitX));
      const ex1 = toSx(extMinX);
      const ey1 = toSy(reg.slope * extMinX + reg.intercept);
      const ex2 = toSx(extMaxX);
      const ey2 = toSy(reg.slope * extMaxX + reg.intercept);

      fitSvg += `<line x1="${ex1.toFixed(2)}" y1="${ey1.toFixed(2)}" x2="${ex2.toFixed(2)}" y2="${ey2.toFixed(2)}" stroke="${fitColor}" stroke-width="1.8" stroke-dasharray="6 5" clip-path="url(#plotClip)" />`;

      // Mark x-intercept if inside domain
      if (Number.isFinite(reg.xIntercept) && reg.xIntercept >= xScale.min && reg.xIntercept <= xScale.max) {
        const ix = toSx(reg.xIntercept);
        const iy = toSy(0);
        fitSvg += `
          <circle cx="${ix.toFixed(2)}" cy="${iy.toFixed(2)}" r="5" fill="${fitColor}" stroke="${paperBg}" stroke-width="1.5" />
          <text x="${ix.toFixed(2)}" y="${(iy - 10).toFixed(2)}" text-anchor="middle" font-size="11" font-weight="700" font-family="JetBrains Mono, monospace" fill="${fitColor}">${state.pnMode ? 'Vγ=' : 'x₀='}${formatNumber(reg.xIntercept, 2)}</text>
        `;
      }
      // Mark y-intercept if not P-N mode and inside domain
      if (!state.pnMode && Number.isFinite(reg.yIntercept) && reg.yIntercept >= yScale.min && reg.yIntercept <= yScale.max) {
        const ix = toSx(0);
        const iy = toSy(reg.yIntercept);
        fitSvg += `
          <circle cx="${ix.toFixed(2)}" cy="${iy.toFixed(2)}" r="5" fill="${fitColor}" stroke="${paperBg}" stroke-width="1.5" />
          <text x="${(ix + 10).toFixed(2)}" y="${(iy + 4).toFixed(2)}" text-anchor="start" font-size="11" font-weight="700" font-family="JetBrains Mono, monospace" fill="${fitColor}">y₀=${formatNumber(reg.yIntercept, 2)}</text>
        `;
      }
    }
  }

  // Data markers
  const markersSvg = validPts
    .map((p) => {
      const sx = toSx(p.x);
      const sy = toSy(p.y);
      const inPnRegion = state.pnMode && p.x >= pnMinV - 1e-9 && p.x <= pnMaxV + 1e-9 && p.x > 0;
      const fill = inPnRegion ? fitColor : pointColor;
      const radius = inPnRegion ? 5.6 : 4.8;
      return `<circle class="graph-pt" data-idx="${p.idx}" data-x="${p.x}" data-y="${p.y}" cx="${sx.toFixed(2)}" cy="${sy.toFixed(2)}" r="${radius}" fill="${fill}" stroke="${paperBg}" stroke-width="1.8" />`;
    })
    .join('');

  // Axis Titles
  const xTitle = state.xUnit ? `${state.xLabel} (${state.xUnit})` : state.xLabel;
  const yTitle = state.yUnit ? `${state.yLabel} (${state.yUnit})` : state.yLabel;

  const pnBadges = state.pnMode
    ? `
      <text x="${pad.left + plotW * 0.78}" y="${pad.top + 18}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${pointColor}">Forward (+V)</text>
      <text x="${pad.left + plotW * 0.22}" y="${pad.top + 18}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${textColor}">Reverse (−V)</text>
    `
    : '';

  const svgMarkup = `
    <svg class="graph-svg" dir="ltr" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Millimeter graph paper plot">
      <defs>
        <marker id="axisArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L0,6 L7,3 z" fill="${axisColor}" />
        </marker>
        <clipPath id="plotClip">
          <rect x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" />
        </clipPath>
      </defs>
      <rect x="0" y="0" width="${W}" height="${H}" rx="10" fill="${paperBg}" />
      <rect x="${pad.left}" y="${pad.top}" width="${plotW}" height="${plotH}" fill="none" stroke="${majorGrid}" stroke-width="1.2" />
      ${gridLines.join('\n')}
      ${axesSvg}
      ${tickLabels.join('\n')}
      <g clip-path="url(#plotClip)">
        ${curveSvg}
        ${fitSvg}
      </g>
      ${markersSvg}
      ${pnBadges}
      <text x="${pad.left + plotW / 2}" y="${H - 12}" text-anchor="middle" font-size="13" font-weight="700" font-family="Cairo, system-ui, sans-serif" fill="${axisColor}">${escapeXml(xTitle)}</text>
      <text transform="translate(18, ${pad.top + plotH / 2}) rotate(-90)" text-anchor="middle" font-size="13" font-weight="700" font-family="Cairo, system-ui, sans-serif" fill="${axisColor}">${escapeXml(yTitle)}</text>
    </svg>
  `;

  return {
    svgMarkup,
    reg,
    xScale,
    yScale,
    pad,
    W,
    H,
    plotW,
    plotH
  };
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Exports an SVG element to a crisp 2x PNG download.
 */
export function exportSvgToPng(svgEl, filename = 'physics-graph.png', bgColor = '#fcfbf6') {
  if (!svgEl) return false;
  const clone = svgEl.cloneNode(true);
  clone.setAttribute('width', '1360');
  clone.setAttribute('height', '920');
  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(clone);
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1360;
    canvas.height = 920;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);

    canvas.toBlob((pngBlob) => {
      if (!pngBlob) return;
      const dlUrl = URL.createObjectURL(pngBlob);
      const a = document.createElement('a');
      a.href = dlUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(dlUrl), 1000);
    }, 'image/png');
  };
  img.src = url;
  return true;
}

/**
 * Mounts an interactive Graph Lab controller into a container element.
 * Supports both standalone full-editor mode and embedded practice/exam mode.
 */
export function mountGraphLab(container, initialConfig, { lang, isDark, standalone = false, hideExport = false, onToast = () => {} }) {
  const state = {
    xLabel: initialConfig?.xLabel || 'X',
    yLabel: initialConfig?.yLabel || 'Y',
    xUnit: initialConfig?.xUnit || '',
    yUnit: initialConfig?.yUnit || '',
    points: (initialConfig?.points || []).map((p) => ({ x: p.x, y: p.y })),
    connectPoints: initialConfig?.connectPoints ?? false,
    showBestFit: initialConfig?.showBestFit ?? true,
    smoothCurve: initialConfig?.smoothCurve ?? false,
    extendToAxes: initialConfig?.extendToAxes ?? true,
    includeOrigin: initialConfig?.includeOrigin ?? true,
    pnMode: initialConfig?.pnMode ?? false,
    pnRange: initialConfig?.pnRange ? { ...initialConfig.pnRange } : detectPnLinearRegion(initialConfig?.points || [])
  };

  function getForwardBounds() {
    const fwd = state.points.filter((p) => Number.isFinite(p.x) && p.x > 0).map((p) => p.x);
    if (fwd.length === 0) return { min: 0, max: 1, step: 0.05 };
    return {
      min: Math.min(...fwd),
      max: Math.max(...fwd),
      step: 0.05
    };
  }

  function render() {
    const built = buildMillimeterGraphSvg(state, isDark);
    const reg = built.reg;
    const fwdBounds = getForwardBounds();

    const statsHtml = `
      <div class="stats-strip">
        <div class="stat-pill">
          <small>${t(lang, 'statSlope')}</small>
          <strong data-stat="slope">${Number.isFinite(reg.slope) ? formatNumber(reg.slope, 4) : '—'}</strong>
        </div>
        <div class="stat-pill">
          <small>${t(lang, 'statYInt')}</small>
          <strong data-stat="yint">${Number.isFinite(reg.yIntercept) ? formatNumber(reg.yIntercept, 3) : '—'}</strong>
        </div>
        <div class="stat-pill">
          <small>${t(lang, 'statXInt')}</small>
          <strong data-stat="xint">${Number.isFinite(reg.xIntercept) ? formatNumber(reg.xIntercept, 3) : '—'}</strong>
        </div>
        <div class="stat-pill">
          <small>${t(lang, 'statR2')}</small>
          <strong data-stat="r2">${Number.isFinite(reg.r2) ? formatNumber(reg.r2, 4) : '—'}</strong>
        </div>
      </div>
    `;

    const pnControlsHtml = state.pnMode
      ? `
        <div class="pn-region-box">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <strong>${t(lang, 'pnRegionTitle')}</strong>
            <button type="button" class="btn btn-secondary btn-sm" data-action="auto-pn">${t(lang, 'pnAutoBtn')}</button>
          </div>
          <div class="range-pair">
            <label>
              <span style="font-size:0.84rem;font-weight:700;">${t(lang, 'pnFromV')} <span class="mono">${formatNumber(state.pnRange.minV, 2)} V</span></span>
              <input type="range" min="${fwdBounds.min}" max="${fwdBounds.max}" step="${fwdBounds.step}" value="${state.pnRange.minV}" data-pn="minV" />
            </label>
            <label>
              <span style="font-size:0.84rem;font-weight:700;">${t(lang, 'pnToV')} <span class="mono">${formatNumber(state.pnRange.maxV, 2)} V</span></span>
              <input type="range" min="${fwdBounds.min}" max="${fwdBounds.max}" step="${fwdBounds.step}" value="${state.pnRange.maxV}" data-pn="maxV" />
            </label>
          </div>
          <div style="margin-top:8px;font-size:0.9rem;">
            ${t(lang, 'pnEstimatedV')} <strong class="mono">${Number.isFinite(reg.xIntercept) ? formatNumber(reg.xIntercept, 3) + ' V' : '—'}</strong>
          </div>
        </div>
      `
      : '';

    const editorHtml = standalone
      ? `
        <div class="card">
          <div class="grid-2" style="margin-bottom:12px;">
            <label>
              <span class="kv-label">${t(lang, 'xAxisLabel')}</span>
              <input type="text" class="field-input" data-meta="xLabel" value="${escapeAttr(state.xLabel)}" />
            </label>
            <label>
              <span class="kv-label">${t(lang, 'yAxisLabel')}</span>
              <input type="text" class="field-input" data-meta="yLabel" value="${escapeAttr(state.yLabel)}" />
            </label>
            <label>
              <span class="kv-label">${t(lang, 'xUnitLabel')}</span>
              <input type="text" class="field-input" data-meta="xUnit" value="${escapeAttr(state.xUnit)}" />
            </label>
            <label>
              <span class="kv-label">${t(lang, 'yUnitLabel')}</span>
              <input type="text" class="field-input" data-meta="yUnit" value="${escapeAttr(state.yUnit)}" />
            </label>
          </div>

          <div class="table-scroll" style="margin-bottom:10px;">
            <table class="lab-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>${escapeAttr(state.xLabel)} (${escapeAttr(state.xUnit || 'X')})</th>
                  <th>${escapeAttr(state.yLabel)} (${escapeAttr(state.yUnit || 'Y')})</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${state.points
                  .map(
                    (p, idx) => `
                  <tr>
                    <td>${idx + 1}</td>
                    <td><input type="text" inputmode="decimal" class="xy-table-input" data-pt-idx="${idx}" data-pt-axis="x" value="${Number.isFinite(p.x) ? p.x : ''}" /></td>
                    <td><input type="text" inputmode="decimal" class="xy-table-input" data-pt-idx="${idx}" data-pt-axis="y" value="${Number.isFinite(p.y) ? p.y : ''}" /></td>
                    <td><button type="button" class="btn btn-danger btn-sm" data-del-row="${idx}" aria-label="Delete row">✕</button></td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          <div class="graph-controls-row" style="margin-bottom:12px;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="add-row">${t(lang, 'addRowBtn')}</button>
            <button type="button" class="btn btn-danger btn-sm" data-action="clear-rows">${t(lang, 'clearRowsBtn')}</button>
          </div>

          <label style="display:block;">
            <span class="kv-label">${t(lang, 'pasteCsvLabel')}</span>
            <textarea class="field-textarea" rows="3" id="gl-paste-box" placeholder="10, 29.6&#10;25, 39.4&#10;50, 57.5"></textarea>
          </label>
          <button type="button" class="btn btn-secondary btn-sm" style="margin-top:8px;" data-action="apply-paste">${t(lang, 'applyPasteBtn')}</button>
        </div>
      `
      : '';

    container.innerHTML = `
      <div class="graph-lab">
        <div class="graph-controls-row">
          <label class="toggle-chip"><input type="checkbox" data-toggle="bestfit" ${state.showBestFit ? 'checked' : ''} /> ${t(lang, 'toggleBestFit')}</label>
          <label class="toggle-chip"><input type="checkbox" data-toggle="extend" ${state.extendToAxes ? 'checked' : ''} /> ${t(lang, 'toggleExtend')}</label>
          <label class="toggle-chip"><input type="checkbox" data-toggle="connect" ${state.connectPoints ? 'checked' : ''} /> ${t(lang, 'toggleConnect')}</label>
          <label class="toggle-chip"><input type="checkbox" data-toggle="smooth" ${state.smoothCurve ? 'checked' : ''} /> ${t(lang, 'toggleSmooth')}</label>
          <label class="toggle-chip"><input type="checkbox" data-toggle="origin" ${state.includeOrigin ? 'checked' : ''} /> ${t(lang, 'toggleOrigin')}</label>
          ${standalone ? `<label class="toggle-chip"><input type="checkbox" data-toggle="pn" ${state.pnMode ? 'checked' : ''} /> ${t(lang, 'togglePN')}</label>` : ''}
          ${!hideExport ? `<button type="button" class="btn btn-secondary btn-sm" data-action="export-png">📥 ${t(lang, 'exportPngBtn')}</button>` : ''}
        </div>

        ${pnControlsHtml}

        <div class="graph-canvas-wrap">
          ${built.svgMarkup}
          <div class="graph-tooltip" style="display:none;"></div>
        </div>

        ${statsHtml}
        ${editorHtml}
      </div>
    `;

    bindEvents(built);
  }

  function bindEvents(built) {
    // Toggles
    container.querySelectorAll('[data-toggle]').forEach((el) => {
      el.addEventListener('change', (e) => {
        const key = e.target.dataset.toggle;
        if (key === 'bestfit') state.showBestFit = e.target.checked;
        if (key === 'extend') state.extendToAxes = e.target.checked;
        if (key === 'connect') state.connectPoints = e.target.checked;
        if (key === 'smooth') state.smoothCurve = e.target.checked;
        if (key === 'origin') state.includeOrigin = e.target.checked;
        if (key === 'pn') {
          state.pnMode = e.target.checked;
          if (state.pnMode) state.pnRange = detectPnLinearRegion(state.points);
        }
        render();
      });
    });

    // P-N Sliders
    container.querySelectorAll('[data-pn]').forEach((el) => {
      el.addEventListener('input', (e) => {
        const which = e.target.dataset.pn;
        const val = parseFloat(e.target.value);
        if (which === 'minV') {
          state.pnRange.minV = Math.min(val, state.pnRange.maxV - 0.05);
        } else {
          state.pnRange.maxV = Math.max(val, state.pnRange.minV + 0.05);
        }
        render();
      });
    });

    const autoPnBtn = container.querySelector('[data-action="auto-pn"]');
    if (autoPnBtn) {
      autoPnBtn.addEventListener('click', () => {
        state.pnRange = detectPnLinearRegion(state.points);
        render();
      });
    }

    // Export PNG
    const exportBtn = container.querySelector('[data-action="export-png"]');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const svgEl = container.querySelector('.graph-svg');
        const bg = isDark ? '#0f172a' : '#fcfbf6';
        exportSvgToPng(svgEl, `graph-${Date.now()}.png`, bg);
        onToast(t(lang, 'toastPngOk'));
      });
    }

    // Interactive hover / tap tooltip
    const wrap = container.querySelector('.graph-canvas-wrap');
    const svgEl = container.querySelector('.graph-svg');
    const tooltip = container.querySelector('.graph-tooltip');
    if (wrap && svgEl && tooltip) {
      const showAtEvent = (clientX, clientY, target) => {
        const rect = svgEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        if (target && target.classList && target.classList.contains('graph-pt')) {
          const px = Number(target.dataset.x);
          const py = Number(target.dataset.y);
          const cx = Number(target.getAttribute('cx'));
          const cy = Number(target.getAttribute('cy'));
          tooltip.textContent = `(${formatNumber(px, 3)}, ${formatNumber(py, 3)})`;
          tooltip.style.left = `${(cx / built.W) * rect.width + 8}px`;
          tooltip.style.top = `${(cy / built.H) * rect.height + 8}px`;
          tooltip.style.display = 'block';
          return;
        }

        const relX = ((clientX - rect.left) / rect.width) * built.W;
        const relY = ((clientY - rect.top) / rect.height) * built.H;
        if (
          relX >= built.pad.left &&
          relX <= built.pad.left + built.plotW &&
          relY >= built.pad.top &&
          relY <= built.pad.top + built.plotH
        ) {
          const dataX =
            built.xScale.min + ((relX - built.pad.left) / built.plotW) * (built.xScale.max - built.xScale.min);
          const dataY =
            built.yScale.max - ((relY - built.pad.top) / built.plotH) * (built.yScale.max - built.yScale.min);
          tooltip.textContent = `(${formatNumber(dataX, 2)}, ${formatNumber(dataY, 2)})`;
          tooltip.style.left = `${clientX - wrap.getBoundingClientRect().left}px`;
          tooltip.style.top = `${clientY - wrap.getBoundingClientRect().top}px`;
          tooltip.style.display = 'block';
        } else {
          tooltip.style.display = 'none';
        }
      };

      svgEl.addEventListener('pointermove', (e) => showAtEvent(e.clientX, e.clientY, e.target));
      svgEl.addEventListener('pointerdown', (e) => showAtEvent(e.clientX, e.clientY, e.target));
      svgEl.addEventListener('pointerleave', () => {
        tooltip.style.display = 'none';
      });
    }

    // Standalone editor bindings
    if (standalone) {
      container.querySelectorAll('[data-meta]').forEach((el) => {
        el.addEventListener('change', (e) => {
          state[e.target.dataset.meta] = e.target.value;
          render();
        });
      });

      container.querySelectorAll('[data-pt-idx]').forEach((el) => {
        el.addEventListener('change', (e) => {
          const idx = Number(e.target.dataset.ptIdx);
          const axis = e.target.dataset.ptAxis;
          const val = normalizeNumericInput(e.target.value);
          if (state.points[idx]) {
            state.points[idx][axis] = Number.isFinite(val) ? val : 0;
            render();
          }
        });
      });

      container.querySelectorAll('[data-del-row]').forEach((el) => {
        el.addEventListener('click', (e) => {
          const idx = Number(e.target.dataset.delRow);
          state.points.splice(idx, 1);
          render();
        });
      });

      const addRow = container.querySelector('[data-action="add-row"]');
      if (addRow) {
        addRow.addEventListener('click', () => {
          const last = state.points[state.points.length - 1];
          state.points.push({ x: last ? last.x + 1 : 0, y: last ? last.y + 1 : 0 });
          render();
        });
      }

      const clearRows = container.querySelector('[data-action="clear-rows"]');
      if (clearRows) {
        clearRows.addEventListener('click', () => {
          state.points = [];
          render();
        });
      }

      const applyPaste = container.querySelector('[data-action="apply-paste"]');
      if (applyPaste) {
        applyPaste.addEventListener('click', () => {
          const box = container.querySelector('#gl-paste-box');
          const lines = (box?.value || '')
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean);
          const parsed = [];
          for (const line of lines) {
            const parts = line.split(/[\s,;\t]+/).filter(Boolean);
            if (parts.length >= 2) {
              const x = normalizeNumericInput(parts[0]);
              const y = normalizeNumericInput(parts[1]);
              if (Number.isFinite(x) && Number.isFinite(y)) {
                parsed.push({ x, y });
              }
            }
          }
          if (parsed.length === 0) {
            onToast(t(lang, 'toastPasteErr'));
            return;
          }
          state.points = parsed;
          if (state.pnMode) state.pnRange = detectPnLinearRegion(state.points);
          render();
          onToast(t(lang, 'toastPasteOk'));
        });
      }
    }
  }

  render();
  return {
    updateTheme(nextDark) {
      isDark = nextDark;
      render();
    },
    setConfig(cfg) {
      Object.assign(state, cfg);
      if (state.pnMode) state.pnRange = detectPnLinearRegion(state.points);
      render();
    },
    getState() {
      return state;
    }
  };
}

function escapeAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
