/**
 * Deterministic PRNG, statistics, regression, tolerance checking, and KaTeX rendering.
 */

export function hashString(str) {
  let h = 2166136261 >>> 0;
  const s = String(str);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seedNum) {
  let a = seedNum >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed) {
  const numericSeed = typeof seed === 'number' ? seed : hashString(seed);
  const rand = mulberry32(numericSeed);
  return {
    next: rand,
    range: (min, max) => min + (max - min) * rand(),
    int: (min, max) => Math.floor(min + (max - min + 1) * rand()),
    pick: (arr) => arr[Math.floor(rand() * arr.length)],
    noise: (pct = 0.02) => 1 + (rand() * 2 - 1) * pct
  };
}

export function generateRandomSeed(prefix = 'EXP') {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${num}`;
}

export function roundTo(value, decimals = 2) {
  if (!Number.isFinite(value)) return NaN;
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function formatNumber(value, decimals = 2) {
  if (!Number.isFinite(value)) return '—';
  const rounded = roundTo(value, decimals);
  // Trim unnecessary trailing zeros while keeping up to `decimals`
  return Number(rounded.toFixed(decimals)).toString();
}

export function percentError(measured, reference) {
  if (!Number.isFinite(measured) || !Number.isFinite(reference)) return NaN;
  if (Math.abs(reference) < 1e-12) return Math.abs(measured - reference) * 100;
  return (Math.abs(measured - reference) / Math.abs(reference)) * 100;
}

export function withinTolerance(userVal, expectedVal, tolerance) {
  if (!Number.isFinite(userVal) || !Number.isFinite(expectedVal)) {
    return { ok: false, pctError: NaN, absError: NaN };
  }
  const absError = Math.abs(userVal - expectedVal);
  const pct = percentError(userVal, expectedVal);
  if (tolerance && tolerance.type === 'abs') {
    return {
      ok: absError <= tolerance.value + 1e-9,
      pctError: pct,
      absError
    };
  }
  const pctLimit = tolerance?.value ?? 2;
  return {
    ok: pct <= pctLimit + 1e-9,
    pctError: pct,
    absError
  };
}

/**
 * Ordinary least squares linear regression: y = slope * x + intercept.
 */
export function linearRegression(points) {
  const valid = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  const n = valid.length;
  if (n < 2) {
    return {
      n,
      slope: NaN,
      intercept: NaN,
      yIntercept: NaN,
      xIntercept: NaN,
      r2: NaN
    };
  }

  let sumX = 0;
  let sumY = 0;
  for (const p of valid) {
    sumX += p.x;
    sumY += p.y;
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const p of valid) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }

  if (Math.abs(sxx) < 1e-15) {
    return {
      n,
      slope: NaN,
      intercept: NaN,
      yIntercept: NaN,
      xIntercept: NaN,
      r2: NaN
    };
  }

  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  const xIntercept = Math.abs(slope) > 1e-12 ? -intercept / slope : NaN;

  let sse = 0;
  for (const p of valid) {
    const pred = slope * p.x + intercept;
    sse += (p.y - pred) ** 2;
  }
  const r2 = syy > 1e-15 ? Math.max(0, Math.min(1, 1 - sse / syy)) : 1;

  return {
    n,
    slope,
    intercept,
    yIntercept: intercept,
    xIntercept,
    r2
  };
}

/**
 * Computes a clean tick step (1, 2, 5 * 10^k) for a given span.
 */
export function niceTickStep(span, targetTicks = 6) {
  if (!Number.isFinite(span) || span <= 0) return 1;
  const rough = span / Math.max(2, targetTicks);
  const mag = 10 ** Math.floor(Math.log10(rough));
  const norm = rough / mag;
  let step;
  if (norm <= 1.2) step = 1;
  else if (norm <= 2.4) step = 2;
  else if (norm <= 5.5) step = 5;
  else step = 10;
  return step * mag;
}

/**
 * Generates a smooth SVG path through screen-space points using Catmull-Rom splines.
 */
export function smoothSplinePath(pts) {
  if (!pts || pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].sx} ${pts[0].sy}`;
  if (pts.length === 2) return `M ${pts[0].sx} ${pts[0].sy} L ${pts[1].sx} ${pts[1].sy}`;

  let d = `M ${pts[0].sx.toFixed(2)} ${pts[0].sy.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;

    const cp1x = p1.sx + (p2.sx - p0.sx) / 6;
    const cp1y = p1.sy + (p2.sy - p0.sy) / 6;
    const cp2x = p2.sx - (p3.sx - p1.sx) / 6;
    const cp2y = p2.sy - (p3.sy - p1.sy) / 6;

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.sx.toFixed(2)} ${p2.sy.toFixed(2)}`;
  }
  return d;
}

/**
 * Renders LaTeX with KaTeX when loaded, or cleanly falls back to monospace text.
 */
export function renderKatexHtml(latex, displayMode = false) {
  if (typeof window !== 'undefined' && window.katex && typeof window.katex.renderToString === 'function') {
    try {
      const html = window.katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false
      });
      return displayMode
        ? `<div class="katex-block">${html}</div>`
        : `<span class="katex-wrap">${html}</span>`;
    } catch {
      // Fallback below
    }
  }
  const safe = String(latex).replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return displayMode
    ? `<div class="katex-block mono">${safe}</div>`
    : `<span class="ltr-inline">${safe}</span>`;
}
