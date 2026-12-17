/**
 * Safe localStorage persistence wrapped in try/catch.
 */

const STORAGE_KEY = 'physics_lab_exam_trainer_v1';

const DEFAULT_STATE = {
  theme: 'light',
  lang: 'ar',
  practicedExps: {}, // { [expId]: { attempts: number, correct: number, lastAt: string } }
  examHistory: []    // [{ id, date, score, total, durationSec, items: [{ expId, ok }] }]
};

let memoryFallback = structuredClone(DEFAULT_STATE);

function readRaw() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(memoryFallback);
    const parsed = JSON.parse(raw);
    const merged = {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      practicedExps: parsed.practicedExps || {},
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : []
    };
    memoryFallback = structuredClone(merged);
    return merged;
  } catch {
    return structuredClone(memoryFallback);
  }
}

function writeRaw(data) {
  memoryFallback = structuredClone(data);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or file:// restrictions; memoryFallback keeps session state
  }
}

export function loadState() {
  return readRaw();
}

export function savePreference(key, value) {
  const state = readRaw();
  state[key] = value;
  writeRaw(state);
  return state;
}

export function recordPracticeAttempt(expId, allCorrect) {
  const state = readRaw();
  const prev = state.practicedExps[expId] || { attempts: 0, correct: 0, lastAt: null };
  state.practicedExps[expId] = {
    attempts: prev.attempts + 1,
    correct: prev.correct + (allCorrect ? 1 : 0),
    lastAt: new Date().toISOString()
  };
  writeRaw(state);
  return state;
}

export function recordExamResult(entry) {
  const state = readRaw();
  state.examHistory.unshift(entry);
  if (state.examHistory.length > 30) {
    state.examHistory = state.examHistory.slice(0, 30);
  }
  writeRaw(state);
  return state;
}

export function clearExamHistory() {
  const state = readRaw();
  state.examHistory = [];
  writeRaw(state);
  return state;
}
