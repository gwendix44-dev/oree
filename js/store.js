// Orée — couche de données. Seule porte d'entrée pour lire et écrire.
// IndexedDB en écriture différée, état en mémoire, événements de changement.

const DB_NAME = 'oree';
const DB_VERSION = 1;
const STORE = 'collections';

export const COLLECTIONS = [
  'tasks', 'priorities', 'habits', 'habitLogs', 'events', 'reminders',
  'transactions', 'goals', 'steps', 'health', 'journal', 'moods', 'bankAccounts', 'pots',
];

export const WIDGETS_VERSION = 2;
export const DEFAULT_WIDGETS = [
  { id: 'activity', visible: true, size: 'l' },
  { id: 'water', visible: true, size: 's' },
  { id: 'sleep', visible: true, size: 's' },
  { id: 'priorities', visible: true, size: 'm' },
  { id: 'agenda', visible: true, size: 'm' },
  { id: 'finance', visible: true, size: 'm' },
  { id: 'tasks', visible: true, size: 'm' },
  { id: 'habits', visible: true, size: 'm' },
  { id: 'weight', visible: true, size: 's' },
  { id: 'reminders', visible: true, size: 's' },
  { id: 'goals', visible: true, size: 'm' },
  { id: 'week', visible: true, size: 'm' },
];

const DEFAULT_SETTINGS = {
  name: '',
  lang: 'fr',
  theme: 'light',
  waterGoal: 2000,
  widgets: DEFAULT_WIDGETS,
  widgetsVersion: WIDGETS_VERSION,
  onboarded: false,
  budgets: {},          // { catégorie: plafond mensuel en centimes }
  categoryRules: {},    // { libellé normalisé: catégorie } appris des corrections
  bank: { repo: 'gwendix44-dev/oree-data', lastPull: null, updatedAt: null, validUntil: null, status: null, errors: [] },
};

const state = { settings: { ...DEFAULT_SETTINGS }, secrets: {} };
COLLECTIONS.forEach((c) => (state[c] = []));

const listeners = new Set();
let db = null;
let memoryOnly = false;
const dirty = new Set();
let flushTimer = null;

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbGet(key) {
  return new Promise((resolve, reject) => {
    const r = db.transaction(STORE).objectStore(STORE).get(key);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

function idbPutMany(entries) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const os = tx.objectStore(STORE);
    entries.forEach(([k, v]) => os.put(v, k));
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

export async function init() {
  try {
    db = await openDB();
    for (const c of COLLECTIONS) state[c] = (await idbGet(c)) || [];
    const s = await idbGet('settings');
    state.settings = mergeSettings(s);
    state.secrets = (await idbGet('secrets')) || {};
  } catch (e) {
    console.warn('IndexedDB indisponible, données en mémoire seulement', e);
    memoryOnly = true;
  }
}

function mergeSettings(s) {
  const merged = { ...DEFAULT_SETTINGS, ...(s || {}) };
  merged.bank = { ...DEFAULT_SETTINGS.bank, ...(s?.bank || {}) };
  // Nouvelle grille de widgets (v2) : on repart de la disposition par défaut.
  if ((merged.widgetsVersion || 1) < WIDGETS_VERSION) {
    merged.widgets = DEFAULT_WIDGETS.map((w) => ({ ...w })); merged.widgetsVersion = WIDGETS_VERSION;
    if (merged.theme === 'auto') merged.theme = 'light'; // nouveau design : thème clair par défaut
  }
  // Ajoute les widgets apparus dans une nouvelle version, sans perdre l'ordre choisi.
  const known = new Set(merged.widgets.map((w) => w.id));
  DEFAULT_WIDGETS.forEach((w) => { if (!known.has(w.id)) merged.widgets.push({ ...w }); });
  merged.widgets = merged.widgets.filter((w) => DEFAULT_WIDGETS.some((d) => d.id === w.id));
  return merged;
}

function schedule(key) {
  dirty.add(key);
  if (memoryOnly) return;
  clearTimeout(flushTimer);
  flushTimer = setTimeout(flush, 120);
}

export async function flush() {
  if (memoryOnly || !dirty.size) return;
  const entries = [...dirty].map((k) => [k, state[k]]);
  dirty.clear();
  await idbPutMany(entries);
}

window.addEventListener('pagehide', () => { flush(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

function emit(detail) { listeners.forEach((fn) => fn(detail)); }
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

// Lecture : jamais les éléments supprimés.
export function all(col) { return state[col].filter((r) => !r.deletedAt); }
export function get(col, id) { return state[col].find((r) => r.id === id && !r.deletedAt); }

export function add(col, data) {
  const now = new Date().toISOString();
  const rec = { id: uid(), createdAt: now, updatedAt: now, deletedAt: null, demo: false, ...data };
  state[col] = [...state[col], rec];
  schedule(col);
  emit({ col, type: 'add', id: rec.id });
  return rec;
}

export function update(col, id, patch) {
  const now = new Date().toISOString();
  state[col] = state[col].map((r) => (r.id === id ? { ...r, ...patch, updatedAt: now } : r));
  schedule(col);
  emit({ col, type: 'update', id });
}

// Ajoute ou met à jour un élément dont l'identifiant vient de l'extérieur (banque).
// Ne déclenche qu'un seul événement pour tout un lot.
export function upsertMany(col, records) {
  const now = new Date().toISOString();
  const index = new Map(state[col].map((r, i) => [r.id, i]));
  const next = [...state[col]];
  records.forEach((data) => {
    const i = index.get(data.id);
    if (i == null) { index.set(data.id, next.length); next.push({ createdAt: now, updatedAt: now, deletedAt: null, demo: false, ...data }); }
    else next[i] = { ...next[i], ...data, updatedAt: now };
  });
  state[col] = next;
  schedule(col);
  emit({ col, type: 'upsert' });
}

export function replaceAll(col, records) {
  state[col] = records;
  schedule(col);
  emit({ col, type: 'replace' });
}

export function remove(col, id) {
  update(col, id, { deletedAt: new Date().toISOString() });
}

export function settings() { return state.settings; }
export function setSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  schedule('settings');
  emit({ col: 'settings', type: 'update' });
}

// Secrets de cet appareil (jeton GitHub, phrase secrète) : jamais exportés.
export const secrets = () => state.secrets;
export function setSecrets(patch) {
  state.secrets = { ...state.secrets, ...patch };
  Object.keys(state.secrets).forEach((k) => { if (!state.secrets[k]) delete state.secrets[k]; });
  schedule('secrets');
  emit({ col: 'secrets', type: 'update' });
}

// Données de démonstration : toujours marquées demo:true, supprimables d'un coup.
export function hasDemo() { return COLLECTIONS.some((c) => state[c].some((r) => r.demo && !r.deletedAt)); }
export function clearDemo() {
  COLLECTIONS.forEach((c) => {
    if (state[c].some((r) => r.demo)) { state[c] = state[c].filter((r) => !r.demo); schedule(c); }
  });
  emit({ col: '*', type: 'clear-demo' });
}

// Sauvegarde : export / import JSON complet.
export function exportAll() {
  const data = { app: 'oree', version: 1, exportedAt: new Date().toISOString(), settings: state.settings };
  COLLECTIONS.forEach((c) => (data[c] = state[c]));
  return data;
}

export function importAll(data) {
  if (!data || data.app !== 'oree') throw new Error('invalid');
  COLLECTIONS.forEach((c) => { state[c] = Array.isArray(data[c]) ? data[c] : []; schedule(c); });
  state.settings = mergeSettings(data.settings);
  schedule('settings');
  emit({ col: '*', type: 'import' });
}

export function resetAll() {
  COLLECTIONS.forEach((c) => { state[c] = []; schedule(c); });
  state.settings = { ...DEFAULT_SETTINGS, widgets: DEFAULT_WIDGETS.map((w) => ({ ...w })) };
  state.secrets = {};
  schedule('settings'); schedule('secrets');
  emit({ col: '*', type: 'reset' });
}
