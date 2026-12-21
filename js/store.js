// Lectio · estado persistente (localStorage para metadatos, IndexedDB para el texto de los documentos)
const KEY = 'lectio.v1';

export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const FOLDER_COLORS = [
  { c: '#FFC928', d: '#E9A800' },
  { c: '#3E86F5', d: '#2867D6' },
  { c: '#FF9F1A', d: '#E07E00' },
  { c: '#C6B3F6', d: '#A891E8' },
  { c: '#FF6B63', d: '#E24D46' },
  { c: '#3DCB82', d: '#22A765' },
  { c: '#5AC8FA', d: '#30A6DE' },
  { c: '#BFC2CB', d: '#9DA1AC' },
];

function defaults() {
  const now = Date.now();
  return {
    v: 1,
    user: { name: 'Lector' },
    settings: { rate: 1, voices: {}, pitch: {}, fontSize: 21, theme: 'light', goal: 20, layout: 'book' },
    folders: [
      { id: 'f-leer', name: 'Por leer', color: 0, emoji: '📚', createdAt: now },
      { id: 'f-estudio', name: 'Estudio', color: 1, emoji: '🧠', createdAt: now },
      { id: 'f-articulos', name: 'Artículos', color: 2, emoji: '📰', createdAt: now },
      { id: 'f-favs', name: 'Favoritos', color: 3, emoji: '⭐', createdAt: now },
    ],
    docs: [],
    words: [],
    daily: {},
    medals: {},
    counters: { lookups: 0, foldersCreated: 0, night: 0, early: 0, fast: 0, fast2: 0, ocr: 0, bestStreak: 0 },
    seeded: false,
  };
}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v === 1) {
      const d = defaults();
      return { ...d, ...s, settings: { ...d.settings, ...s.settings }, counters: { ...d.counters, ...s.counters } };
    }
  } catch {}
  return defaults();
}

export const state = load();

let timer, wiped = false;
export function save(now) {
  clearTimeout(timer);
  if (wiped) return; // tras borrar todo no se vuelve a escribir el estado viejo
  const write = () => localStorage.setItem(KEY, JSON.stringify(state));
  if (now) write(); else timer = setTimeout(write, 250);
}
addEventListener('pagehide', () => save(true));

export async function resetAll() {
  wiped = true;
  clearTimeout(timer);
  localStorage.removeItem(KEY);
  try {
    const db = await dbp();
    await new Promise((res) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').clear(); t.oncomplete = res; t.onerror = res; t.onabort = res; });
    db.close();
  } catch {}
  await new Promise((res) => { const r = indexedDB.deleteDatabase('lectio'); r.onsuccess = r.onerror = r.onblocked = () => res(); setTimeout(res, 1500); });
  try { for (const k of await caches.keys()) if (!/^lectio-v/.test(k)) await caches.delete(k); } catch {}
}

export const day = (k = dayKey()) => (state.daily[k] ??= { words: 0, secs: 0 });

export function totals() {
  let words = 0, secs = 0;
  for (const k in state.daily) { words += state.daily[k].words; secs += state.daily[k].secs; }
  return { words, secs };
}

export function streak() {
  const active = (k) => { const e = state.daily[k]; return e && (e.words > 0 || e.secs >= 30); };
  const d = new Date();
  if (!active(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (active(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  if (n > state.counters.bestStreak) state.counters.bestStreak = n;
  return n;
}

// ---------- IndexedDB clave/valor
let _db;
function dbp() {
  return (_db ??= new Promise((res, rej) => {
    const r = indexedDB.open('lectio', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
}
function tx(mode, fn) {
  return dbp().then((db) => new Promise((res, rej) => {
    const req = fn(db.transaction('kv', mode).objectStore('kv'));
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  }));
}
export const idbGet = (k) => tx('readonly', (s) => s.get(k));
export const idbSet = (k, v) => tx('readwrite', (s) => s.put(v, k));
export const idbDel = (k) => tx('readwrite', (s) => s.delete(k));
