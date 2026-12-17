import { t } from './i18n.js';
import {
  loadState,
  savePreference,
  recordPracticeAttempt,
  recordExamResult,
  clearExamHistory
} from './storage.js';
import { renderHomeView } from './ui/home.js';
import { renderExplainView } from './ui/explain.js';
import { renderPracticeView } from './ui/practice.js';
import { renderExamView } from './ui/exam.js';
import { renderGraphLabView } from './ui/graphlab.js';
import { renderCheatSheetView } from './ui/cheatsheet.js';

const NAV_ITEMS = [
  { id: 'home', icon: '🏠', labelKey: 'navHome' },
  { id: 'explain', icon: '📘', labelKey: 'navExplain' },
  { id: 'practice', icon: '🧮', labelKey: 'navPractice' },
  { id: 'graphlab', icon: '📐', labelKey: 'navGraph' },
  { id: 'exam', icon: '📝', labelKey: 'navExam' }
];

const appState = {
  route: 'home',
  routeParams: {},
  storageState: loadState(),
  examSession: null
};

function applyRootAttributes() {
  const { lang, theme } = appState.storageState;
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  html.dataset.theme = theme;

  const brandTitle = document.getElementById('brand-title');
  const brandSubtitle = document.getElementById('brand-subtitle');
  const cheatBtn = document.getElementById('label-cheatsheet-btn');
  const langBtn = document.getElementById('label-lang-btn');
  const themeBtn = document.getElementById('label-theme-btn');

  if (brandTitle) brandTitle.textContent = t(lang, 'brandTitle');
  if (brandSubtitle) brandSubtitle.textContent = t(lang, 'brandSubtitle');
  if (cheatBtn) cheatBtn.textContent = t(lang, 'cheatSheetBtn');
  if (langBtn) langBtn.textContent = lang === 'ar' ? 'EN' : 'عربي';
  if (themeBtn) themeBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function renderNavs() {
  const { lang } = appState.storageState;
  const desktopNav = document.getElementById('desktop-nav');
  const bottomNav = document.getElementById('bottom-nav');
  const cheatPill = document.getElementById('btn-cheatsheet');

  if (desktopNav) {
    desktopNav.innerHTML = NAV_ITEMS.map(
      (item) => `
      <button type="button" class="desktop-nav-btn ${appState.route === item.id ? 'active' : ''}" data-nav="${item.id}">
        ${item.icon} ${t(lang, item.labelKey)}
      </button>
    `
    ).join('');
  }

  if (bottomNav) {
    bottomNav.innerHTML = NAV_ITEMS.map(
      (item) => `
      <button type="button" class="bottom-nav-btn ${appState.route === item.id ? 'active' : ''}" data-nav="${item.id}">
        <span class="nav-ico" aria-hidden="true">${item.icon}</span>
        <span>${t(lang, item.labelKey)}</span>
      </button>
    `
    ).join('');
  }

  if (cheatPill) {
    cheatPill.classList.toggle('active', appState.route === 'cheatsheet');
  }

  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigate(btn.dataset.nav);
    });
  });
}

function showToast(msg) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 2600);
}

function navigate(route, params = {}) {
  appState.route = route;
  appState.routeParams = params;
  window.scrollTo({ top: 0, behavior: 'instant' });
  renderApp();
}

function renderApp() {
  applyRootAttributes();
  renderNavs();

  const main = document.getElementById('main-content');
  if (!main) return;

  const ctx = {
    lang: appState.storageState.lang,
    isDark: appState.storageState.theme === 'dark',
    storageState: appState.storageState,
    routeParams: appState.routeParams,
    examSession: appState.examSession,
    navigate,
    onToast: showToast,
    onPracticeSubmit: (expId, allCorrect) => {
      appState.storageState = recordPracticeAttempt(expId, allCorrect);
      ctx.storageState = appState.storageState;
    },
    onExamSubmit: (entry) => {
      appState.storageState = recordExamResult(entry);
      ctx.storageState = appState.storageState;
    },
    onClearHistory: () => {
      appState.storageState = clearExamHistory();
      ctx.storageState = appState.storageState;
    }
  };

  if (appState.route === 'home') renderHomeView(main, ctx);
  else if (appState.route === 'explain') renderExplainView(main, ctx);
  else if (appState.route === 'practice') renderPracticeView(main, ctx);
  else if (appState.route === 'graphlab') renderGraphLabView(main, ctx);
  else if (appState.route === 'exam') renderExamView(main, ctx);
  else if (appState.route === 'cheatsheet') renderCheatSheetView(main, ctx);
  else renderHomeView(main, ctx);

  // Sync examSession back if exam view created it
  appState.examSession = ctx.examSession;
}

function init() {
  document.getElementById('btn-lang')?.addEventListener('click', () => {
    const next = appState.storageState.lang === 'ar' ? 'en' : 'ar';
    appState.storageState = savePreference('lang', next);
    renderApp();
  });

  document.getElementById('btn-theme')?.addEventListener('click', () => {
    const next = appState.storageState.theme === 'light' ? 'dark' : 'light';
    appState.storageState = savePreference('theme', next);
    renderApp();
  });

  // Re-render once KaTeX finishes loading (since script has defer)
  window.addEventListener('load', () => {
    if (window.katex) {
      renderApp();
    }
  });

  renderApp();
}

init();
