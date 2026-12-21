import { state, save, uid, dayKey, day, totals, streak, idbGet, idbSet, idbDel, resetAll, FOLDER_COLORS } from './store.js?v=10';
import { owl, owlFace } from './owl.js?v=10';
import { MEDALS, medalSVG, evaluateMedals } from './medals.js?v=10';
import { SAMPLES } from './samples.js?v=10';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const view = $('#view');
const fmt = (n) => n.toLocaleString('es-MX');
const pct = (d) => (d.wordCount ? Math.min(100, Math.round(((d.done ? d.wordCount : d.pos || 0) / d.wordCount) * 100)) : 0);
const rise = (i) => `class="rise" style="--i:${i}"`;
const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const IC = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 001.5.9l12-7.5a1 1 0 000-1.8l-12-7.5A1 1 0 007 4.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1.4"/><rect x="14" y="4.5" width="4" height="15" rx="1.4"/></svg>',
  rew: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 6L5 12l6 6M19 6l-6 6 6 6"/></svg>',
  fwd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 6l6 6-6 6M5 6l6 6-6 6"/></svg>',
  voice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3.5 10.5L12 4l8.5 6.5V19a1.5 1.5 0 01-1.5 1.5h-4v-6h-6v6H5A1.5 1.5 0 013.5 19z"/></svg>',
  lib: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20"/></svg>',
  dict: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.3 5 7.8 4.3 4 4.5v13.5c3.8-.2 6.3.5 8 2 1.7-1.5 4.2-2.2 8-2V4.5c-3.8-.2-6.3.5-8 2z"/><path d="M12 6.5V20"/></svg>',
  stats: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5.5A3 3 0 006.2 4.8 3 3 0 003.8 9a3.2 3.2 0 00.4 5.6A3.3 3.3 0 007.6 19a2.8 2.8 0 004.4.8z"/><path d="M12 5.5a3 3 0 015.8-.7A3 3 0 0120.2 9a3.2 3.2 0 01-.4 5.6 3.3 3.3 0 01-3.4 4.4 2.8 2.8 0 01-4.4.8z"/><path d="M12 5.5v14.3M8.2 9.2c1 .1 1.8.8 2 1.8M15.8 9.2c-1 .1-1.8.8-2 1.8M7.6 14.6c.9-.6 2-.6 2.8 0M16.4 14.6c-.9-.6-2-.6-2.8 0"/></svg>',
  pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 2.5h8l5 5V20a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 015 20V4a1.5 1.5 0 011-1.5z"/><path d="M14 2.5V8h5"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1.2-1.2"/></svg>',
  text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 6h14M5 11h14M5 16h9"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V8a5 5 0 0110 0v2h.5A1.5 1.5 0 0119 11.5v8a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 015 19.5v-8A1.5 1.5 0 016.5 10zm2 0h6V8a3 3 0 00-6 0z"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 14.6A8.6 8.6 0 019.4 3.5 8.6 8.6 0 1020.5 14.6z"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="M21 15.5l-5-5L5 20"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 5.5C5.5 4.3 8.6 4.3 11 5.8V19c-2.4-1.4-5.5-1.4-8 0zM21 5.5c-2.5-1.2-5.6-1.2-8 .3V19c2.4-1.4 5.5-1.4 8 0z"/></svg>',
  scroll: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.5h11a2 2 0 012 2V7h-4M7 3.5a2 2 0 00-2 2V18a2.5 2.5 0 002.5 2.5H18M7 3.5a2 2 0 012 2V18a2.5 2.5 0 01-2.5 2.5M9.5 9h6M9.5 12.5h6M9.5 16h4"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  word: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2.5h8l5 5V20a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 015 20V4a1.5 1.5 0 011-1.5z"/><path d="M8 11l1.3 6 2.7-5 2.7 5L16 11"/></svg>',
  sheet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 9h17M3.5 14.5h17M9.5 9v11.5"/></svg>',
  slides: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8M9 8.5v4l3.5-2z"/></svg>',
  epub: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 4.5A2 2 0 017 2.5h12v16H7a2 2 0 00-2 2z"/><path d="M5 20.5a2 2 0 002 1h12v-3"/><path d="M9 7h6"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

// ============================================================ utilidades UI
function toast(msg, ms = 2600) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = msg;
  $('#toasts').append(t);
  setTimeout(() => t.classList.add('out'), ms);
  setTimeout(() => t.remove(), ms + 400);
  return t;
}

function medalToast(m) {
  const t = document.createElement('div');
  t.className = 'toast medal-toast';
  t.innerHTML = `<div class="mt-medal">${medalSVG(m, { sparkle: false })}</div><div><small>¡Nueva medalla!</small><b>${esc(m.name)}</b></div>`;
  t.onclick = () => (location.hash = '#/logros');
  $('#toasts').append(t);
  burst(t.querySelector('.mt-medal'));
  setTimeout(() => t.classList.add('out'), 3800);
  setTimeout(() => t.remove(), 4300);
}

function checkMedals() {
  const fresh = evaluateMedals();
  if (fresh.length) { save(); fresh.forEach((m, i) => setTimeout(() => medalToast(m), i * 900)); }
}

function burst(el, n = 18) {
  const r = el.getBoundingClientRect();
  const colors = ['#FFC928', '#3E86F5', '#FF6B63', '#3DCB82', '#C6B3F6', '#FF9F1A'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.className = 'confetti';
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
    const d = 60 + Math.random() * 90;
    p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${colors[i % colors.length]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--r:${Math.random() * 540}deg`;
    document.body.append(p);
    setTimeout(() => p.remove(), 1100);
  }
}

function openSheet(html, { onMount, cls = '' } = {}) {
  const root = document.createElement('div');
  root.className = 'sheet-root';
  root.innerHTML = `<div class="sheet-backdrop"></div><div class="sheet ${cls}" role="dialog" aria-modal="true"><div class="sheet-grip"></div><button class="sheet-x" data-close aria-label="Cerrar">${IC.close}</button><div class="sheet-body">${html}</div></div>`;
  document.body.append(root);
  document.body.classList.add('sheet-open');
  requestAnimationFrame(() => root.classList.add('open'));
  const close = () => { root.classList.remove('open'); setTimeout(() => { root.remove(); if (!$('.sheet-root')) document.body.classList.remove('sheet-open'); }, 320); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => e.key === 'Escape' && close();
  document.addEventListener('keydown', onKey);
  root.querySelector('.sheet-backdrop').onclick = close;
  $$('[data-close]', root).forEach((b) => (b.onclick = close));
  onMount?.(root.querySelector('.sheet'), close);
  return close;
}

function confirmSheet(title, text, okLabel = 'Eliminar') {
  return new Promise((res) => {
    let done = false;
    const close = openSheet(`<h3 class="sh-title">${esc(title)}</h3><p class="sh-text">${esc(text)}</p>
      <div class="sh-actions"><button class="btn ghost" data-no>Cancelar</button><button class="btn danger" data-ok>${esc(okLabel)}</button></div>`, {
      onMount(s, c) {
        s.querySelector('[data-no]').onclick = () => { done = true; res(false); c(); };
        s.querySelector('[data-ok]').onclick = () => { done = true; res(true); c(); };
      },
    });
    setTimeout(() => { if (!done) {} }, 0);
    return close;
  });
}

const folderOf = (id) => state.folders.find((f) => f.id === id) || state.folders[0];
const color = (f) => FOLDER_COLORS[f?.color ?? 0];

function folderOptions(sel) {
  return state.folders.map((f) => `<option value="${f.id}" ${f.id === sel ? 'selected' : ''}>${f.emoji} ${esc(f.name)}</option>`).join('');
}

// ============================================================ texto y documentos
function detectLang(text) {
  const w = text.toLowerCase().slice(0, 6000).split(/[^a-záéíóúñü']+/);
  const es = new Set(['de', 'la', 'que', 'el', 'en', 'y', 'los', 'se', 'del', 'las', 'un', 'por', 'con', 'una', 'para', 'es', 'su', 'al', 'lo', 'como']);
  const en = new Set(['the', 'and', 'of', 'to', 'is', 'in', 'that', 'it', 'for', 'with', 'was', 'on', 'as', 'are', 'this', 'by', 'be', 'at', 'you', 'he']);
  let a = 0, b = 0;
  for (const x of w) { if (es.has(x)) a++; if (en.has(x)) b++; }
  return b > a ? 'en' : 'es';
}

async function createDoc({ title, paras, images = [], pageStarts = null, type, source, folderId, lang }) {
  const keep = [], map = [];
  paras.forEach((p, i) => { map[i] = keep.length; const t = String(p).replace(/\s+/g, ' ').trim(); if (t) keep.push(t); });
  map[paras.length] = keep.length;
  images = images.filter((im) => im.blob || im.src).slice(0, 80).map((im) => ({ ...im, at: map[Math.max(0, Math.min(paras.length, im.at | 0))] ?? keep.length }));
  let starts = pageStarts?.length ? [...new Set(pageStarts.map((k) => map[Math.max(0, Math.min(paras.length, k | 0))] ?? keep.length))] : null;
  paras = keep;
  const simp = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]+/gu, '');
  if (paras.length > 1 && title && simp(paras[0]) === simp(title)) { paras.shift(); images = images.map((im) => ({ ...im, at: Math.max(0, im.at - 1) })); if (starts) starts = [...new Set(starts.map((k) => Math.max(0, k - 1)))]; }
  if (!paras.length) throw new Error('No se encontró texto legible.');
  if (starts) { starts = starts.filter((k) => k < paras.length).sort((a, b) => a - b); if (starts[0] !== 0) starts.unshift(0); }
  const id = uid();
  const wordCount = paras.reduce((n, p) => n + p.split(' ').length, 0);
  const doc = { id, title: title || 'Sin título', type, source: source || '', folderId: folderId || state.folders[0].id, lang: lang || detectLang(paras.join(' ')), wordCount, pos: 0, createdAt: Date.now(), lastOpened: 0, done: false };
  if (starts) doc.srcPages = pageStarts.length;
  const data = { paras };
  if (images.length) data.images = images;
  if (starts) data.pages = starts;
  await idbSet('doc:' + id, data);
  state.docs.push(doc);
  save();
  checkMedals();
  return doc;
}

async function seed() {
  if (state.seeded) return;
  state.seeded = true;
  for (const s of SAMPLES) await createDoc({ ...s, type: 'text', source: 'Lectio' });
  save(true);
}

// ---------- tipos de documento
const TYPES = {
  pdf: ['PDF', 'PDF', 'pdf'], link: ['Enlace', 'WEB', 'link'], text: ['Texto', 'TXT', 'text'], image: ['Imagen', 'IMG', 'image'],
  word: ['Word', 'DOC', 'word'], sheet: ['Excel', 'XLS', 'sheet'], slides: ['Presentación', 'PPT', 'slides'], epub: ['Libro', 'EPUB', 'epub'], file: ['Archivo', 'FILE', 'text'],
};
const tinfo = (t) => { const [label, short, ic] = TYPES[t] || TYPES.text; return { label, short, ic: IC[ic] || IC.text }; };

// ---------- librerías bajo demanda (incluidas en la app, carpeta vendor/, para que funcionen sin conexión)
const vendor = (p) => new URL('vendor/' + p, document.baseURI).href;
const OFFLINE_MSG = 'Sin conexión: esta herramienta aún no está guardada en tu dispositivo. Conéctate una vez para prepararla.';
const libs = {};
function loadScript(src, global) {
  libs[src] ??= new Promise((ok, ko) => {
    if (window[global]) return ok(window[global]);
    const sc = document.createElement('script');
    sc.src = src; sc.onload = () => ok(window[global]); sc.onerror = () => { delete libs[src]; ko(new Error(OFFLINE_MSG)); };
    document.head.append(sc);
  });
  return libs[src];
}
const loadJSZip = () => loadScript(vendor('jszip.min.js'), 'JSZip');
const loadXLSX = () => loadScript(vendor('xlsx.full.min.js'), 'XLSX');
const loadMammoth = () => loadScript(vendor('mammoth.browser.min.js'), 'mammoth');

// ---------- utilidades de extracción: párrafos + imágenes en orden
const BLOCK_TXT = 'h1,h2,h3,h4,h5,h6,p,li,blockquote,pre,figcaption,dt,dd,td,th,caption';
const JUNK_IMG = /\.svg(\?|#|$)|pixel|spacer|blank\.gif|logo|icon|avatar|sprite|badge|emoji|gravatar|doubleclick|googleads|adserver|tracking|1x1/i;
async function dataUrlToBlob(u) { return (await fetch(u)).blob(); }
// recorre un HTML y saca párrafos e imágenes en el orden en que aparecen
async function htmlToBlocks(rootEl, { resolveImg, minWords = 1 } = {}) {
  const paras = [], images = [];
  const els = rootEl.querySelectorAll(BLOCK_TXT + ',img');
  for (const el of els) {
    if (el.tagName === 'IMG') {
      if (images.length >= 60) continue;
      const w = +el.getAttribute('width') || 0, h = +el.getAttribute('height') || 0;
      if ((w && w < 80) || (h && h < 80)) continue;
      try { const im = await resolveImg?.(el); if (im) images.push({ ...im, at: paras.length, alt: (el.getAttribute('alt') || '').trim().slice(0, 200) }); } catch {}
      continue;
    }
    if (el.querySelector(BLOCK_TXT)) continue; // lo leeremos en sus hijos
    if (el.closest('nav, footer, script, style, noscript, aside, form')) continue;
    const t = el.textContent.replace(/\s+/g, ' ').trim();
    if (t && t.split(' ').length >= minWords) paras.push(t);
  }
  return { paras, images };
}
const blobImage = async (b) => (b && b.size > 2500 ? { blob: b } : null);

// ---------- PDF
let pdfjs;
async function loadPdfjs() {
  if (!pdfjs) {
    try { pdfjs = await import(vendor('pdfjs/pdf.min.mjs')); } catch { throw new Error(OFFLINE_MSG); }
    pdfjs.GlobalWorkerOptions.workerSrc = vendor('pdfjs/pdf.worker.min.mjs');
  }
  return pdfjs;
}

// ---------- modo sin conexión
const LIBS_CACHE = 'lectio-libs-1';
const simdOk = (() => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch { return false; } })();
const OFFLINE_FILES = [
  ['pdfjs/pdf.min.mjs', 353], ['pdfjs/pdf.worker.min.mjs', 1376], ['jszip.min.js', 98], ['xlsx.full.min.js', 882], ['mammoth.browser.min.js', 642],
  ['tesseract/tesseract.min.js', 67], ['tesseract/worker.min.js', 124], [`tesseract/core/tesseract-core${simdOk ? '-simd' : ''}-lstm.wasm.js`, 3939],
  ['tesseract/lang/spa.traineddata.gz', 2100], ['tesseract/lang/eng.traineddata.gz', 2953],
];
const OFFLINE_MB = Math.round(OFFLINE_FILES.reduce((a, [, kb]) => a + kb, 0) / 1024);
const offline = { status: 'idle', pct: 0, listeners: new Set() };
const offlineEmit = () => offline.listeners.forEach((fn) => { try { fn(); } catch {} });
async function offlineCheck() {
  if (!('caches' in window)) return (offline.status = 'unsupported');
  const c = await caches.open(LIBS_CACHE);
  const have = await Promise.all(OFFLINE_FILES.map(([f]) => c.match(vendor(f))));
  offline.pct = Math.round((have.filter(Boolean).length / OFFLINE_FILES.length) * 100);
  if (offline.status !== 'loading') offline.status = have.every(Boolean) ? 'ready' : 'partial';
  offlineEmit();
  return offline.status;
}
async function prepareOffline() {
  if (!('caches' in window) || offline.status === 'loading') return;
  if (!navigator.onLine) { await offlineCheck(); return; }
  offline.status = 'loading'; offlineEmit();
  const c = await caches.open(LIBS_CACHE);
  const total = OFFLINE_FILES.reduce((a, [, kb]) => a + kb, 0);
  let done = 0, failed = false;
  for (const [f, kb] of OFFLINE_FILES) {
    const url = vendor(f);
    if (!(await c.match(url))) {
      try { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) throw 0; await c.put(url, r); } catch { failed = true; }
    }
    done += kb; offline.pct = Math.round((done / total) * 100); offlineEmit();
  }
  offline.status = failed ? 'partial' : 'ready';
  offlineEmit();
}
// avisos de conexión
function onNet() {
  document.body.classList.toggle('is-offline', !navigator.onLine);
  if (!navigator.onLine) toast('📴 Sin conexión. Puedes seguir leyendo: Lectio funciona sin internet.', 3800);
  else { toast('📶 Conexión recuperada', 1800); if (offline.status !== 'ready') prepareOffline(); }
}
addEventListener('online', onNet);
addEventListener('offline', onNet);

// ---------- OCR (texto dentro de imágenes)
let ocrWorker = null;
async function getOcr(onProgress) {
  // (preprocesado y parámetros afinados para texto en español e inglés)
  if (!window.Tesseract) {
    await loadScript(vendor('tesseract/tesseract.min.js'), 'Tesseract');
  }
  if (!ocrWorker) {
    onProgress?.('Preparando el lector de imágenes…');
    try {
      ocrWorker = await Tesseract.createWorker(['spa', 'eng'], 1, {
        workerPath: vendor('tesseract/worker.min.js'),
        corePath: vendor('tesseract/core'),
        langPath: vendor('tesseract/lang'),
        workerBlobURL: false,
        logger: (m) => { if (m.status === 'recognizing text') ocrWorker?._onp?.(m.progress); },
      });
    } catch (e) { ocrWorker = null; throw new Error(navigator.onLine ? 'No se pudo preparar el lector de imágenes.' : OFFLINE_MSG); }
    try { await ocrWorker.setParameters({ preserve_interword_spaces: '1', user_defined_dpi: '300', tessedit_pageseg_mode: '3' }); } catch {}
  }
  return ocrWorker;
}
// mejora la imagen antes de leerla: tamaño adecuado (~300 ppp), escala de grises,
// corrección de iluminación (sombras de fotos) y contraste
function prepForOcr(src) {
  const W0 = src.width, H0 = src.height, big = Math.max(W0, H0);
  const k = big < 1800 ? Math.min(2.5, 2000 / big) : big > 3200 ? 3200 / big : 1;
  const W = Math.round(W0 * k), H = Math.round(H0 * k);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, W, H);
  const img = ctx.getImageData(0, 0, W, H), d = img.data;
  const g = new Uint8ClampedArray(W * H);
  for (let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
  // fondo estimado: versión muy desenfocada de la imagen (si el navegador soporta filtros de canvas)
  let bg = null;
  try {
    const s = 8, sw = Math.max(1, Math.round(W / s)), sh = Math.max(1, Math.round(H / s));
    const t = document.createElement('canvas'); t.width = sw; t.height = sh;
    const tc = t.getContext('2d', { willReadFrequently: true });
    if ('filter' in tc) {
      tc.filter = `blur(${Math.max(4, Math.round(Math.min(sw, sh) / 25))}px)`;
      tc.drawImage(src, 0, 0, sw, sh);
      const bd = tc.getImageData(0, 0, sw, sh).data;
      bg = { sw, sh, s, v: new Uint8ClampedArray(sw * sh) };
      for (let i = 0, j = 0; j < bg.v.length; i += 4, j++) bg.v[j] = Math.max(bd[i], bd[i + 1], bd[i + 2]);
    }
  } catch { bg = null; }
  const hist = new Uint32Array(256);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const j = y * W + x;
    let v = g[j];
    if (bg) { const b = bg.v[Math.min(bg.sh - 1, (y / bg.s) | 0) * bg.sw + Math.min(bg.sw - 1, (x / bg.s) | 0)]; if (b > 40) v = Math.min(255, (v * 255) / b); }
    v = Math.max(0, Math.min(255, Math.round(v)));
    g[j] = v; hist[v]++;
  }
  // estira el contraste entre los percentiles 1 % y 99 %
  let lo = 0, hi = 255, acc = 0;
  const n = W * H;
  for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > n * 0.01) { lo = v; break; } }
  acc = 0;
  for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > n * 0.01) { hi = v; break; } }
  const span = Math.max(30, hi - lo);
  for (let i = 0, j = 0; j < g.length; i += 4, j++) { const v = Math.max(0, Math.min(255, ((g[j] - lo) * 255) / span)); d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  return c;
}

// limpia ruidos típicos del OCR sin tocar el contenido
const ocrClean = (t) => t
  .replace(/[|¦¬~_`^]+/g, ' ')
  .replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
  .replace(/\s+([,.;:!?%)\]»])/g, '$1')
  .replace(/([¿¡(\[«])\s+/g, '$1')
  .replace(/\s{2,}/g, ' ')
  .trim();
const junkLine = (t) => { const x = t.replace(/\s/g, ''); if (!x) return true; const letters = (x.match(/[\p{L}\p{N}]/gu) || []).length; return letters / x.length < 0.55 || (x.length <= 2 && !/^\p{L}{1,2}$/u.test(x) && !/^\d+$/.test(x)); };

async function ocrLines(img, onPct) {
  const w = await getOcr();
  w._onp = onPct;
  let data;
  try { ({ data } = await w.recognize(prepForOcr(img), { rotateAuto: true }, { text: true, blocks: true })); }
  finally { w._onp = null; }
  state.counters.ocr = (state.counters.ocr || 0) + 1;
  // reconstruye párrafos con la estructura que detecta Tesseract y descarta palabras/líneas dudosas
  if (data.blocks?.length) {
    const out = [];
    for (const bl of data.blocks) for (const pa of bl.paragraphs || []) {
      for (const ln of pa.lines || []) {
        const ws = (ln.words || []).filter((x) => x.confidence >= 35 || (/^[\p{L}\p{N}][\p{L}\p{N}.,;:!?'"()¿¡%-]*$/u.test(x.text) && x.confidence >= 15));
        const conf = ws.length ? ws.reduce((a, x) => a + x.confidence, 0) / ws.length : 0;
        const t = ocrClean(ws.map((x) => x.text).join(' '));
        if (t && conf >= 45 && !junkLine(t)) out.push(t);
      }
      out.push(''); // fin de párrafo
    }
    if (out.some(Boolean)) return out;
  }
  return (data.text || '').split('\n').map(ocrClean).filter((l) => !l || !junkLine(l));
}
async function fileToCanvas(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 3200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}

// convierte líneas sueltas en párrafos (une guiones y cortes de línea)
function lineFeeder() {
  const paras = [];
  let cur = '';
  const push = () => { if (cur.trim()) paras.push(cur.trim()); cur = ''; };
  return {
    paras,
    feed(lines, endOfPage = true) {
      const maxLen = Math.max(1, ...lines.map((l) => l.trim().length));
      for (const raw of lines) {
        const l = raw.replace(/\s+/g, ' ').trim();
        if (!l) { push(); continue; }
        if (/^\d{1,4}$/.test(l)) continue; // números de página
        if (/-$/.test(cur) && /^[a-záéíóúñü]/.test(l)) cur = cur.slice(0, -1) + l;
        else cur += (cur ? ' ' : '') + l;
        if (/[.!?:»”"]$/.test(l) && l.length < maxLen * 0.8) push();
      }
      if (endOfPage && /[.!?»”"]$/.test(cur.trim())) push();
    },
    newPage() { push(); return paras.length; }, // cada página del original empieza en un párrafo nuevo
    end() { push(); return paras; },
  };
}

async function extractPdf(file, onProgress) {
  const lib = await loadPdfjs();
  const pdf = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
  const out = lineFeeder();
  const images = [], seenImg = new Set(), pageStarts = [];
  let ocrPages = 0;
  for (let p = 1; p <= pdf.numPages; p++) {
    pageStarts.push(out.newPage());
    const page = await pdf.getPage(p);
    const tc = await page.getTextContent();
    const lines = [];
    let line = '';
    for (const it of tc.items) {
      if (!('str' in it)) continue;
      line += it.str;
      if (it.hasEOL) { lines.push(line); line = ''; }
    }
    if (line) lines.push(line);
    const chars = lines.join('').replace(/\s/g, '').length;
    // ¿la página es una imagen (escaneada o con texto dentro de imágenes)?
    let hasImage = false, imgIds = [];
    try {
      const ops = await page.getOperatorList();
      const IMG = [lib.OPS.paintImageXObject, lib.OPS.paintImageXObjectRepeat, lib.OPS.paintJpegXObject].filter(Boolean);
      ops.fnArray.forEach((f, k) => { if (IMG.includes(f)) { hasImage = true; if (typeof ops.argsArray[k]?.[0] === 'string') imgIds.push(ops.argsArray[k][0]); } });
    } catch {}
    const scanned = chars < 25 || (hasImage && chars < 200);
    if (!scanned && imgIds.length && images.length < 60) {
      for (const oid of [...new Set(imgIds)]) {
        if (seenImg.has(oid) || images.length >= 60) continue;
        seenImg.add(oid);
        try { const b = await pdfImageBlob(page, oid); if (b) images.push({ blob: b, at: out.paras.length }); } catch {}
      }
    }
    if (scanned) {
      onProgress?.(p, pdf.numPages, 'ocr', 0);
      const vp1 = page.getViewport({ scale: 1 });
      const scale = Math.min(300 / 72, 3200 / Math.max(vp1.width, vp1.height));
      const vp = page.getViewport({ scale });
      const c = document.createElement('canvas');
      c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      const o = await ocrLines(c, (k) => onProgress?.(p, pdf.numPages, 'ocr', k));
      if (o.join('').replace(/\s/g, '').length > chars) { out.feed(o); ocrPages++; }
      else out.feed(lines);
    } else out.feed(lines);
    onProgress?.(p, pdf.numPages);
  }
  const paras = out.end();
  let title = '';
  try { title = (await pdf.getMetadata())?.info?.Title || ''; } catch {}
  if (!title || title.length < 3 || /untitled|microsoft word/i.test(title)) title = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');
  return { title, paras, images, ocrPages, pageStarts };
}

// convierte un objeto de imagen de pdf.js en JPEG (omite adornos pequeños)
async function pdfImageBlob(page, oid) {
  const store = oid.startsWith('g_') ? page.commonObjs : page.objs;
  const img = await Promise.race([new Promise((r) => store.get(oid, r)), new Promise((r) => setTimeout(() => r(null), 3000))]);
  if (!img || img.width < 120 || img.height < 120 || img.width * img.height < 40000) return null;
  const k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  if (img.bitmap) ctx.drawImage(img.bitmap, 0, 0, c.width, c.height);
  else if (img.data && (img.kind === 2 || img.kind === 3)) {
    const src = document.createElement('canvas'); src.width = img.width; src.height = img.height;
    const id = src.getContext('2d').createImageData(img.width, img.height);
    if (img.kind === 3) id.data.set(img.data.subarray(0, id.data.length));
    else for (let i = 0, j = 0; j < id.data.length; i += 3, j += 4) { id.data[j] = img.data[i]; id.data[j + 1] = img.data[i + 1]; id.data[j + 2] = img.data[i + 2]; id.data[j + 3] = 255; }
    src.getContext('2d').putImageData(id, 0, 0);
    ctx.drawImage(src, 0, 0, c.width, c.height);
  } else return null;
  return new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
}

async function extractImages(files, onProgress) {
  const out = lineFeeder();
  const images = [], pageStarts = [];
  for (let i = 0; i < files.length; i++) {
    pageStarts.push(out.newPage());
    onProgress?.(i + 1, files.length, 0);
    const c = await fileToCanvas(files[i]);
    const k = Math.min(1, 1600 / Math.max(c.width, c.height));
    const small = document.createElement('canvas'); small.width = Math.round(c.width * k); small.height = Math.round(c.height * k);
    small.getContext('2d').drawImage(c, 0, 0, small.width, small.height);
    images.push({ blob: await new Promise((r) => small.toBlob(r, 'image/jpeg', 0.85)), at: out.paras.length });
    out.feed(await ocrLines(c, (k) => onProgress?.(i + 1, files.length, k)));
  }
  const title = files[0].name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ');
  return { title: files.length > 1 ? `${title} (+${files.length - 1})` : title, paras: out.end(), images, pageStarts };
}

// ---------- Word, Excel, PowerPoint, ePub, OpenDocument, texto, HTML, RTF
const baseName = (f) => f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').trim();
const extOf = (f) => (f.name.match(/\.([a-z0-9]+)$/i)?.[1] || '').toLowerCase();

async function extractDocx(file) {
  const mammoth = await loadMammoth();
  const { value } = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
  const d = new DOMParser().parseFromString(value, 'text/html');
  const r = await htmlToBlocks(d.body, { resolveImg: async (img) => (/^data:/.test(img.src) ? blobImage(await dataUrlToBlob(img.src)) : null) });
  const h = d.querySelector('h1, h2')?.textContent.trim();
  let pageStarts = null;
  try { pageStarts = await docxPageStarts(file, r.paras); } catch {}
  return { ...r, pageStarts, title: h && h.length < 120 ? h : baseName(file) };
}

// Word guarda dónde cortó cada página al guardar (w:lastRenderedPageBreak) y los saltos manuales;
// los usamos para que las páginas de la app coincidan con las del documento
async function docxPageStarts(file, paras) {
  const JSZip = await loadJSZip();
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const xml = await zip.file('word/document.xml')?.async('text');
  if (!xml) return null;
  const x = xmlDoc(xml);
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const body = x.getElementsByTagNameNS(W, 'body')[0];
  if (!body) return null;
  const nrm = (t) => t.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]+/gu, '');
  const xp = []; // { n: texto normalizado, page }
  let pg = 0, breaks = 0;
  for (const p of body.getElementsByTagNameNS(W, 'p')) {
    const brk = Math.max(p.getElementsByTagNameNS(W, 'lastRenderedPageBreak').length, [...p.getElementsByTagNameNS(W, 'br')].filter((b) => b.getAttributeNS(W, 'type') === 'page' || b.getAttribute('w:type') === 'page').length);
    const before = p.getElementsByTagNameNS(W, 'pageBreakBefore').length;
    const t = nrm([...p.getElementsByTagNameNS(W, 't')].map((n) => n.textContent).join(''));
    if (before) { pg++; breaks++; }
    // si el salto está al principio del párrafo, el párrafo ya es de la página nueva
    if (brk) { breaks += brk; pg += brk; }
    if (t) xp.push({ n: t, page: pg });
  }
  if (!breaks) return null;
  const starts = [];
  let j = 0, last = -1;
  paras.forEach((para, i) => {
    const n = nrm(para).slice(0, 40);
    if (!n) return;
    for (let k = j; k < Math.min(xp.length, j + 12); k++) if (xp[k].n.startsWith(n.slice(0, 20)) || n.startsWith(xp[k].n.slice(0, 20))) { j = k; break; }
    const page = xp[j]?.page ?? last;
    if (page !== last) { starts.push(i); last = page; }
    j++;
  });
  return starts.length > 1 ? starts : null;
}

async function extractSheet(file) {
  const X = await loadXLSX();
  const wb = X.read(await file.arrayBuffer(), { type: 'array' });
  const paras = [], pageStarts = [];
  for (const name of wb.SheetNames) {
    const rows = X.utils.sheet_to_json(wb.Sheets[name], { header: 1, blankrows: false, raw: false });
    if (!rows.length) continue;
    pageStarts.push(paras.length);
    if (wb.SheetNames.length > 1) paras.push(`Hoja ${name}.`);
    for (const row of rows.slice(0, 3000)) {
      const cells = row.map((c) => String(c ?? '').trim()).filter(Boolean);
      if (cells.length) paras.push(cells.join(', ') + (/[.!?]$/.test(cells.at(-1)) ? '' : '.'));
    }
  }
  return { title: baseName(file), paras, images: [], pageStarts };
}

const xmlDoc = (t) => new DOMParser().parseFromString(t, 'application/xml');
const zipPath = (base, rel) => { const parts = (base.replace(/[^/]*$/, '') + rel).split('/'); const out = []; for (const p of parts) { if (p === '..') out.pop(); else if (p && p !== '.') out.push(p); } return out.join('/'); };
const zipBlob = async (zip, path) => { const f = zip.file(decodeURIComponent(path)) || zip.file(path); return f ? blobImage(await f.async('blob')) : null; };

async function extractPptx(file) {
  const JSZip = await loadJSZip();
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const slides = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => +a.match(/(\d+)\.xml$/)[1] - +b.match(/(\d+)\.xml$/)[1]);
  const paras = [], images = [], pageStarts = [];
  for (const sn of slides) {
    pageStarts.push(paras.length);
    const x = xmlDoc(await zip.file(sn).async('text'));
    const relsF = zip.file(sn.replace('slides/', 'slides/_rels/') + '.rels');
    const rels = {};
    if (relsF) for (const r of xmlDoc(await relsF.async('text')).getElementsByTagName('Relationship')) rels[r.getAttribute('Id')] = r.getAttribute('Target');
    for (const b of x.getElementsByTagName('a:blip')) {
      const t = rels[b.getAttribute('r:embed')];
      if (t && images.length < 60 && !/\.(emf|wmf|svg)$/i.test(t)) { const im = await zipBlob(zip, zipPath(sn, t)); if (im) images.push({ ...im, at: paras.length }); }
    }
    for (const p of x.getElementsByTagName('a:p')) {
      const t = [...p.getElementsByTagName('a:t')].map((n) => n.textContent).join('').trim();
      if (t) paras.push(t);
    }
  }
  return { title: paras[0]?.length < 100 ? paras[0] : baseName(file), paras, images, pageStarts };
}

async function extractOdt(file) {
  const JSZip = await loadJSZip();
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const x = xmlDoc(await zip.file('content.xml').async('text'));
  const paras = [], images = [];
  for (const el of x.getElementsByTagName('*')) {
    if (el.tagName === 'text:p' || el.tagName === 'text:h') {
      if (el.getElementsByTagName('text:p').length) continue;
      const t = el.textContent.replace(/\s+/g, ' ').trim();
      if (t) paras.push(t);
    } else if (el.tagName === 'draw:image' && images.length < 60) {
      const h = el.getAttribute('xlink:href');
      if (h && !/^https?:/.test(h)) { const im = await zipBlob(zip, h); if (im) images.push({ ...im, at: paras.length }); }
    }
  }
  return { title: baseName(file), paras, images };
}

async function extractEpub(file, onProgress) {
  const JSZip = await loadJSZip();
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const opfPath = xmlDoc(await zip.file('META-INF/container.xml').async('text')).getElementsByTagName('rootfile')[0].getAttribute('full-path');
  const opf = xmlDoc(await zip.file(opfPath).async('text'));
  const items = {};
  for (const it of opf.getElementsByTagName('item')) items[it.getAttribute('id')] = it.getAttribute('href');
  const spine = [...opf.getElementsByTagName('itemref')].map((r) => items[r.getAttribute('idref')]).filter(Boolean);
  const paras = [], images = [];
  for (let k = 0; k < spine.length; k++) {
    onProgress?.(k + 1, spine.length);
    const path = zipPath(opfPath, spine[k]);
    const f = zip.file(decodeURIComponent(path)) || zip.file(path);
    if (!f) continue;
    const d = new DOMParser().parseFromString(await f.async('text'), 'text/html');
    const r = await htmlToBlocks(d.body, { resolveImg: (img) => (images.length + 1 < 60 ? zipBlob(zip, zipPath(path, img.getAttribute('src') || '')) : null) });
    r.images.forEach((im) => images.push({ ...im, at: im.at + paras.length }));
    paras.push(...r.paras);
  }
  const title = opf.getElementsByTagName('dc:title')[0]?.textContent.trim();
  return { title: title || baseName(file), paras, images };
}

function rtfToText(rtf) {
  return rtf
    .replace(/\\'([0-9a-f]{2})/gi, (_, h) => new TextDecoder('windows-1252').decode(new Uint8Array([parseInt(h, 16)])))
    .replace(/\\u(-?\d+)\??/g, (_, n) => String.fromCharCode(n < 0 ? 65536 + +n : +n))
    .replace(/\{\\\*[^{}]*\}/g, '')
    .replace(/\{\\(fonttbl|colortbl|stylesheet|info|pict)[^]*?\}\}?/g, '')
    .replace(/\\par[d]?\b ?/g, '\n\n')
    .replace(/\\line\b ?/g, '\n')
    .replace(/\\[a-z]+-?\d* ?/gi, '')
    .replace(/[{}]/g, '');
}

async function extractTextFile(file) {
  const ext = extOf(file);
  const raw = await file.text();
  if (/^html?$|^xhtml$/.test(ext)) {
    const d = new DOMParser().parseFromString(raw, 'text/html');
    const r = await htmlToBlocks(d.querySelector('article, main') || d.body, { resolveImg: async (img) => { const s = img.getAttribute('src') || ''; return /^data:/.test(s) ? blobImage(await dataUrlToBlob(s)) : /^https?:/.test(s) && !JUNK_IMG.test(s) ? { src: s } : null; } });
    return { ...r, title: d.title || baseName(file) };
  }
  if (ext === 'md' || ext === 'markdown') { const r = mdToBlocks(raw, '', 1); return { ...r, title: (raw.match(/^#\s+(.+)$/m) || [])[1] || baseName(file) }; }
  const text = ext === 'rtf' ? rtfToText(raw) : raw;
  const blocks = /\n\s*\n/.test(text) ? text.split(/\n\s*\n/) : text.split(/\n/);
  return { title: baseName(file), paras: blocks.map((b) => b.replace(/\s+/g, ' ').trim()).filter(Boolean), images: [] };
}

const FILE_ACCEPT = '.pdf,.docx,.xlsx,.xls,.xlsm,.ods,.csv,.tsv,.pptx,.odt,.odp,.epub,.txt,.md,.markdown,.rtf,.html,.htm,.xhtml,.json,image/*,application/pdf';
async function extractFile(files, status) {
  const images = files.filter((f) => /^image\//.test(f.type) || /\.(png|jpe?g|webp|gif|bmp|heic|heif|avif|tiff?)$/i.test(f.name));
  const file = files.find((f) => !images.includes(f));
  if (!file) { const r = await extractImages(images, (i, n, k) => status(`Leyendo texto de la imagen${n > 1 ? ` ${i} de ${n}` : ''}${k ? ` · ${Math.round(k * 100)}%` : ''}`)); return { ...r, type: 'image', source: images[0].name }; }
  const ext = extOf(file);
  status(`Leyendo ${file.name}…`);
  let r, type = 'file';
  if (ext === 'pdf' || file.type === 'application/pdf') {
    r = await extractPdf(file, (p, n, mode, k) => status(mode === 'ocr' ? `Leyendo la imagen de la página ${p} de ${n}${k ? ` · ${Math.round(k * 100)}%` : ''}` : `Procesando página ${p} de ${n}`));
    type = 'pdf';
  } else if (ext === 'docx') { r = await extractDocx(file); type = 'word'; }
  else if (/^(xlsx|xls|xlsm|ods|csv|tsv)$/.test(ext)) { r = await extractSheet(file); type = 'sheet'; }
  else if (ext === 'pptx') { r = await extractPptx(file); type = 'slides'; }
  else if (ext === 'odt') { r = await extractOdt(file); type = 'word'; }
  else if (ext === 'odp') { r = await extractOdt(file); type = 'slides'; }
  else if (ext === 'epub') { r = await extractEpub(file, (k, n) => status(`Leyendo capítulo ${k} de ${n}`)); type = 'epub'; }
  else if (ext === 'doc' || ext === 'ppt') throw new Error(`Los archivos .${ext} antiguos no se pueden leer. Guárdalo como .${ext}x o PDF.`);
  else if (/^(txt|md|markdown|rtf|html|htm|xhtml|json|csv|log)$/.test(ext) || /^text\//.test(file.type)) { r = await extractTextFile(file); type = 'text'; }
  else throw new Error('Ese tipo de archivo todavía no es compatible.');
  if (r.images?.some((im) => im.src)) r.images = await filterRemoteImages(r.images);
  return { ...r, type, source: file.name };
}

function pickPdf(folderId) {
  const input = $('#file-pdf');
  input.value = '';
  input.accept = FILE_ACCEPT;
  input.onchange = async () => {
    const files = [...input.files];
    if (!files.length) return;
    const t = toast(`<span class="spin"></span> Leyendo archivo…`, 600000);
    try {
      const res = await extractFile(files, (msg) => (t.innerHTML = `<span class="spin"></span> ${esc(msg)}`));
      const doc = await createDoc({ title: res.title, paras: res.paras, images: res.images, pageStarts: res.pageStarts, type: res.type, source: res.source, folderId: folderId || 'f-leer' });
      t.remove();
      const imgs = res.images?.length ? ` con ${res.images.length} ${res.images.length === 1 ? 'imagen' : 'imágenes'}` : '';
      toast(res.ocrPages ? `📄 ${tinfo(res.type).label} en tu biblioteca · ${res.ocrPages} ${res.ocrPages === 1 ? 'página leída' : 'páginas leídas'} desde imagen` : `📄 ${tinfo(res.type).label} en tu biblioteca${imgs}`, 3500);
      location.hash = '#/leer/' + doc.id;
    } catch (e) {
      t.remove();
      console.error(e);
      toast('No se pudo leer el archivo. ' + esc(e.message || ''), 5000);
    }
  };
  input.click();
}

// descarta imágenes remotas que no cargan, son pequeñas o muy alargadas
async function filterRemoteImages(images) {
  const ok = await Promise.all(images.map((im) => !im.src ? true : new Promise((res) => {
    const i = new Image();
    const t = setTimeout(() => res(true), 5000); // si tarda, la dejamos (se oculta sola si falla)
    i.referrerPolicy = 'no-referrer';
    i.onload = () => { clearTimeout(t); const w = i.naturalWidth, h = i.naturalHeight; res(w >= 120 && h >= 100 && w / h < 3.5 && h / w < 3.5); };
    i.onerror = () => { clearTimeout(t); res(false); };
    i.src = im.src;
  })));
  const kept = images.filter((_, k) => ok[k]);
  // se guardan dentro del documento (si el sitio lo permite) para verlas sin conexión
  return Promise.all(kept.map(async (im) => {
    if (!im.src) return im;
    try {
      const r = await timeoutFetch(im.src, 8000);
      const b = r.ok ? await r.blob() : null;
      if (b && /^image\//.test(b.type) && b.size > 2500 && b.size < 4e6) return { at: im.at, alt: im.alt, blob: b };
    } catch {}
    return im;
  }));
}
const timeoutFetch = (u, ms) => { const ac = new AbortController(); const t = setTimeout(() => ac.abort(), ms); return fetch(u, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ac.signal }).finally(() => clearTimeout(t)); };

// markdown → párrafos + imágenes (en orden)
function mdToBlocks(md, base = '', minWords = 4) {
  const paras = [], images = [];
  const abs = (u) => { try { return new URL(u, base || undefined).href; } catch { return /^https?:/.test(u) ? u : ''; } };
  const U = String.raw`\(\s*<?((?:[^()\s<>]|\([^()\s]*\))+)>?(?:\s+"[^"]*")?\s*\)`; // URL que admite paréntesis
  const IMG = new RegExp(String.raw`!\[([^\]]*)\]` + U, 'g');
  const LINKED_IMG = new RegExp(String.raw`\[\s*!\[[^\]]*\]` + U + String.raw`\s*\]` + U, 'g');
  const LINK = new RegExp(String.raw`\[((?:[^\[\]]|\[[^\]]*\])*)\]` + U, 'g');
  for (const block of md.replace(/```[\s\S]*?```/g, '').split(/\n\s*\n/)) {
    for (const m of block.matchAll(IMG)) {
      const src = abs(m[2]);
      if (src && /^https?:/.test(src) && !JUNK_IMG.test(src) && images.length < 40 && !images.some((x) => x.src === src)) images.push({ src, alt: m[1].replace(/^Image\s*\d+:?\s*/i, '').trim().slice(0, 200), at: paras.length });
    }
    const lines = block.split('\n').filter((l) => l.trim());
    if (lines.length && lines.filter((l) => /^\s*\|/.test(l)).length / lines.length > 0.5) continue; // tablas (fichas, infobox)
    const t = block
      .replace(LINKED_IMG, '')
      .replace(IMG, '')
      .replace(LINK, '$1')
      .replace(/\[\d+\]|\[nota \d+\]|\[cita requerida\]/gi, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/<[^>]+>/g, '')
      .replace(/^#{1,6}\s*/gm, '').replace(/^\s*[*\-+]\s+/gm, '').replace(/^\s*-{3,}\s*$/gm, '').replace(/[*_`>|]/g, '').replace(/\s+/g, ' ').trim();
    if (t && t.split(' ').length >= minWords && !/^(=+|-+)$/.test(t) && /\p{L}{3}/u.test(t) && !/\.(jpe?g|png|gif|svg|webp|tiff?)\)?\s*$/i.test(t)) paras.push(t);
  }
  return { paras, images };
}

function mdToParas(md) {
  return md
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .split(/\n\s*\n/)
    .map((b) => b.replace(/^#{1,6}\s*/gm, '').replace(/^[*\-+]\s+/gm, '').replace(/[*_`>|]/g, '').replace(/\s+/g, ' ').trim())
    .filter((b) => b.split(' ').length >= 4 && !/^(=+|-+)$/.test(b));
}

async function fetchLink(url) {
  try {
    const r = await fetch('https://r.jina.ai/' + url, { headers: { Accept: 'text/plain' } });
    if (r.ok) {
      const txt = await r.text();
      const title = (txt.match(/^Title:\s*(.+)$/m) || [])[1];
      const body = txt.split(/Markdown Content:\s*/)[1] ?? txt;
      const { paras, images } = mdToBlocks(body, url);
      if (paras.length) return { title: title || new URL(url).hostname, paras, images };
    }
  } catch {}
  const r = await fetch(url);
  const html = await r.text();
  const d = new DOMParser().parseFromString(html, 'text/html');
  const root = d.querySelector('article, main') || d.body;
  const { paras, images } = await htmlToBlocks(root, { minWords: 4, resolveImg: (img) => { try { const src = new URL(img.getAttribute('src') || '', url).href; return /^https?:/.test(src) && !JUNK_IMG.test(src) ? { src } : null; } catch { return null; } } });
  return { title: d.title || new URL(url).hostname, paras, images };
}

function addLinkSheet(folderId) {
  openSheet(`<h3 class="sh-title">Añadir enlace</h3>
    <p class="sh-text">Pega la dirección de un artículo o página web. Lectio extraerá el texto para que el búho lo lea.</p>
    <form class="sh-form" data-form>
      <input class="field" name="url" type="url" inputmode="url" placeholder="https://…" required autofocus>
      <label class="lbl">Guardar en</label>
      <select class="field" name="folder">${folderOptions(folderId || 'f-articulos')}</select>
      <button class="btn primary block" type="submit">Añadir y leer</button>
    </form>`, {
    onMount(s, close) {
      s.querySelector('[data-form]').onsubmit = async (e) => {
        e.preventDefault();
        if (!navigator.onLine) { toast('📴 Para añadir un enlace necesitas conexión. Subir archivos y leer funciona sin internet.', 4200); return; }
        const f = new FormData(e.target);
        let url = String(f.get('url')).trim();
        if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
        const btn = e.target.querySelector('button');
        btn.disabled = true;
        btn.innerHTML = '<span class="spin"></span> Extrayendo texto…';
        try {
          btn.innerHTML = '<span class="spin"></span> Extrayendo texto e imágenes…';
          const { title, paras, images: raw = [] } = await fetchLink(url);
          const images = await filterRemoteImages(raw);
          const doc = await createDoc({ title, paras, images, type: 'link', source: url, folderId: f.get('folder') });
          close();
          toast('🔗 Enlace añadido');
          location.hash = '#/leer/' + doc.id;
        } catch (err) {
          btn.disabled = false;
          btn.textContent = 'Reintentar';
          toast('No se pudo obtener el texto de ese enlace.', 3500);
        }
      };
    },
  });
}

function docMenu(doc, after) {
  openSheet(`<h3 class="sh-title">${esc(doc.title)}</h3>
    <form class="sh-form" data-form>
      <label class="lbl">Nombre</label><input class="field" name="title" value="${esc(doc.title)}">
      <label class="lbl">Carpeta</label><select class="field" name="folder">${folderOptions(doc.folderId)}</select>
      <button class="btn primary block" type="submit">Guardar cambios</button>
      <button class="btn ghost block" type="button" data-reset>Reiniciar progreso</button>
      <button class="btn danger-ghost block" type="button" data-del>Eliminar documento</button>
    </form>`, {
    onMount(s, close) {
      s.querySelector('[data-form]').onsubmit = (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        doc.title = String(f.get('title')).trim() || doc.title;
        doc.folderId = f.get('folder');
        save(); close(); after?.();
      };
      s.querySelector('[data-reset]').onclick = () => { doc.pos = 0; doc.done = false; save(); close(); after?.(); };
      s.querySelector('[data-del]').onclick = async () => {
        close();
        if (await confirmSheet('¿Eliminar documento?', `“${doc.title}” se quitará de tu biblioteca.`)) {
          state.docs = state.docs.filter((d) => d.id !== doc.id);
          idbDel('doc:' + doc.id);
          save(); after?.();
        }
      };
    },
  });
}

// ============================================================ diccionario
function cleanWiki(s) {
  return s
    .replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, '')
    .replace(/\{\{(?:plm|l\+?|l|enlace)\|(?:es\|)?([^}|]+)[^}]*\}\}/g, '$1')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/'{2,}/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s:;,.]+/, '')
    .trim();
}

async function lookupEs(w) {
  const r = await fetch(`https://es.wiktionary.org/w/api.php?action=parse&page=${encodeURIComponent(w)}&prop=wikitext&format=json&formatversion=2&origin=*&redirects=1`);
  const j = await r.json();
  const wt = j?.parse?.wikitext;
  if (!wt) return null;
  let sec = wt;
  const i = wt.search(/\{\{lengua\|es\}\}|\{\{ES(\||\}\})/);
  if (i >= 0) {
    sec = wt.slice(i);
    const n = sec.slice(12).search(/\n==\s*\{\{lengua\|(?!es)/);
    if (n > 0) sec = sec.slice(0, n + 12);
  }
  const defs = [];
  let posName = '';
  for (const line of sec.split('\n')) {
    const h = line.match(/^===+\s*\{\{([a-záéíóú ]+?)[|}]/i);
    if (h && !posName && !/^(etimología|pronunciación)/i.test(h[1])) posName = h[1];
    const m = line.match(/^;\s*\d+[^:]*:\s*(.+)/);
    if (m) {
      let d = cleanWiki(m[1]);
      const fl = m[1].match(/\{\{f\.?\s*[^|}]*\|([^|}]+)/);
      if (!d && fl) d = 'Forma de «' + fl[1] + '».';
      if (d.length > 2) defs.push({ d });
    }
    if (defs.length >= 5) break;
  }
  return defs.length ? { word: w, pos: posName, defs, src: 'Wikcionario', lang: 'es' } : null;
}

async function lookupEn(w) {
  const r = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w));
  if (!r.ok) return null;
  const j = await r.json();
  const e = j[0];
  const defs = [];
  for (const m of e.meanings || []) for (const d of m.definitions || []) if (defs.length < 5) defs.push({ d: d.definition, ex: d.example, pos: m.partOfSpeech });
  return defs.length ? { word: e.word, phonetic: e.phonetic || e.phonetics?.find((p) => p.text)?.text, pos: e.meanings?.[0]?.partOfSpeech, defs, src: 'Free Dictionary', lang: 'en' } : null;
}

const cache = new Map();
async function lookup(word, lang = 'es') {
  const w = word.toLowerCase();
  const key = lang + ':' + w;
  if (cache.has(key)) return cache.get(key);
  const order = lang === 'en' ? [lookupEn, lookupEs] : [lookupEs, lookupEn];
  let res = null;
  for (const fn of order) {
    try { res = await fn(w); } catch {}
    if (!res && fn === lookupEs && w !== word) try { res = await fn(word); } catch {}
    if (res) break;
  }
  if (res || navigator.onLine) cache.set(key, res); // sin conexión no recordamos el fallo
  return res;
}

const cleanWord = (t) => t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

// ---------- audio en segundo plano
// Un audio silencioso en bucle mantiene viva la sesión de audio cuando la app se minimiza o se apaga la
// pantalla, y permite mostrar los controles y el progreso de la lectura en la pantalla de bloqueo.
const bgAudio = (() => {
  let el = null;
  const make = () => {
    const rate = 8000, secs = 10, n = rate * secs;
    const buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    const str = (o, t) => [...t].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
    str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
    v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, n, true);
    new Uint8Array(buf, 44).fill(128);
    const a = new Audio(URL.createObjectURL(new Blob([buf], { type: 'audio/wav' })));
    a.loop = true; a.preload = 'auto'; a.setAttribute('playsinline', ''); a.volume = 1;
    return a;
  };
  const ms = navigator.mediaSession;
  const ACTIONS = ['play', 'pause', 'stop', 'previoustrack', 'nexttrack', 'seekbackward', 'seekforward', 'seekto'];
  return {
    get el() { return (el ??= make()); },
    async start() { try { el ??= make(); if (el.paused) await el.play(); } catch {} if (ms) ms.playbackState = 'playing'; },
    pause() { try { el?.pause(); } catch {} if (ms) ms.playbackState = 'paused'; },
    meta({ title, artist, album }) {
      if (!ms || !window.MediaMetadata) return;
      try { ms.metadata = new MediaMetadata({ title, artist, album, artwork: [192, 512].map((z) => ({ src: new URL(`icons/icon-${z}.png`, location.href).href, sizes: `${z}x${z}`, type: 'image/png' })) }); } catch {}
    },
    position(duration, position) {
      try { if (ms?.setPositionState && duration > 0) ms.setPositionState({ duration, position: Math.max(0, Math.min(duration, position)), playbackRate: 1 }); } catch {}
    },
    handlers(map) { if (!ms) return; for (const a of ACTIONS) { try { ms.setActionHandler(a, map?.[a] || null); } catch {} } },
    clear() { this.pause(); this.handlers(null); if (ms) { try { ms.metadata = null; ms.playbackState = 'none'; } catch {} } },
  };
})();

function speakWord(word, lang, { voice, pitch } = {}) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(word);
  u.lang = lang === 'en' ? 'en-US' : 'es-MX';
  const v = (voice && voices.find((x) => x.name === voice)) || pickVoice(lang);
  if (v) { u.voice = v; u.lang = v.lang; }
  u.pitch = pitch ?? state.settings.pitch?.[lang] ?? 1;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function wordSheet(rawWord, { lang: lang0 = 'es', doc, context, onReadFrom } = {}) {
  let lang = lang0;
  const word = cleanWord(rawWord);
  if (!word) return;
  state.counters.lookups++;
  save();
  checkMedals();
  const saved = () => state.words.find((x) => x.word.toLowerCase() === word.toLowerCase());
  openSheet(`<div class="dict-head">
      <div><span class="lang-pill">${lang.toUpperCase()}</span><h2 class="dict-word">${esc(word)}</h2><small class="dict-phon" data-phon></small></div>
      <button class="round-btn" data-say aria-label="Escuchar">${IC.speaker}</button>
    </div>
    <div class="dict-body" data-body><div class="skeleton"></div><div class="skeleton s2"></div><div class="skeleton s3"></div></div>
    ${context ? `<blockquote class="dict-ctx">“${esc(context)}”</blockquote>` : ''}
    <div class="sh-actions">
      ${onReadFrom ? '<button class="btn ghost" data-from>Leer desde aquí</button>' : ''}
      <button class="btn primary" data-save>${saved() ? '★ Guardada' : '☆ Guardar palabra'}</button>
    </div>`, {
    cls: 'dict-sheet',
    async onMount(s, close) {
      s.querySelector('[data-say]').onclick = () => speakWord(word, lang);
      const fromBtn = s.querySelector('[data-from]');
      if (fromBtn) fromBtn.onclick = () => { close(); onReadFrom(); };
      const res = await lookup(word, lang);
      const body = s.querySelector('[data-body]');
      if (res?.lang && res.lang !== lang) { lang = res.lang; s.querySelector('.lang-pill').textContent = lang.toUpperCase(); }
      if (res) {
        s.querySelector('[data-phon]').textContent = [res.phonetic, res.pos].filter(Boolean).join(' · ');
        body.innerHTML = `<ol class="defs">${res.defs.map((d, i) => `<li class="rise" style="--i:${i}">${d.pos && i && d.pos !== res.defs[i - 1].pos ? `<em>${esc(d.pos)}</em> ` : ''}${esc(d.d)}${d.ex ? `<span class="ex">${esc(d.ex)}</span>` : ''}</li>`).join('')}</ol><small class="src">Fuente: ${res.src}</small>`;
      } else if (!navigator.onLine) {
        body.innerHTML = `<p class="sh-text">📴 Sin conexión no podemos buscar el significado de “${esc(word)}”. Guárdala y búscala cuando vuelvas a tener internet; las palabras que ya consultaste sí funcionan sin conexión.</p>`;
      } else {
        body.innerHTML = `<p class="sh-text">No encontramos una definición para “${esc(word)}”. Puedes guardarla igualmente o buscarla en <a href="https://dle.rae.es/${encodeURIComponent(word.toLowerCase())}" target="_blank" rel="noopener">el diccionario de la RAE</a>.</p>`;
      }
      const btn = s.querySelector('[data-save]');
      btn.onclick = () => {
        const ex = saved();
        if (ex) {
          state.words = state.words.filter((x) => x !== ex);
          btn.textContent = '☆ Guardar palabra';
          toast('Palabra quitada de tu diccionario');
        } else {
          state.words.unshift({ id: uid(), word, lang, pos: res?.pos || '', defs: res?.defs?.slice(0, 3) || [], phonetic: res?.phonetic || '', context: context || '', docId: doc?.id || '', docTitle: doc?.title || '', at: Date.now() });
          btn.textContent = '★ Guardada';
          burst(btn, 12);
          toast('⭐ Guardada en tu diccionario');
        }
        save();
        checkMedals();
      };
    },
  });
}

// ============================================================ voces
let voices = [];
function loadVoices() { voices = speechSynthesis?.getVoices?.() || []; }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
// voces del idioma + voces multilingües (también leen español)
// voces de efectos o sintetizadores antiguos que suenan robóticas
const ROBOTIC = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Deranged|Hysterical|Pipe Organ)\b|espeak|eloquence|\bDesktop\b|\bcompact\b/i;
const voiceRank = (v) => (/natural|neural|premium|enhanced|mejorad|siri/i.test(v.name) ? 0 : /google|online/i.test(v.name) ? 1 : 2);
function voicesFor(lang) {
  const seen = new Set();
  const all = voices.filter((v) => (v.lang.toLowerCase().replace('_', '-').startsWith(lang) || /multilingual|multilingüe/i.test(v.name)) && !seen.has(v.name) && seen.add(v.name));
  const good = all.filter((v) => !ROBOTIC.test(v.name));
  return (good.length ? good : all).sort((a, b) => voiceRank(a) - voiceRank(b));
}
function pickVoice(lang) {
  if (!voices.length) loadVoices();
  const pref = state.settings.voices[lang];
  const list = voicesFor(lang);
  const usable = navigator.onLine ? list : list.filter((v) => v.localService);
  const pool = usable.length ? usable : list;
  return pool.find((v) => v.name === pref) || pool.find((v) => voiceRank(v) === 0) || pool.find((v) => v.localService) || pool[0] || null;
}

// ============================================================ router
let cleanup = null;
const NAV_VIEWS = { home: 'home', biblioteca: 'lib', diccionario: 'dict', estadisticas: 'stats', perfil: 'profile', logros: 'profile' };
const routes = [
  [/^#\/(splash)?$/, renderSplash],
  [/^#\/home$/, renderHome],
  [/^#\/biblioteca$/, renderLibrary],
  [/^#\/biblioteca\/([\w-]+)$/, renderFolder],
  [/^#\/leer\/([\w-]+)$/, renderReader],
  [/^#\/estadisticas$/, renderStats],
  [/^#\/diccionario$/, renderDictionary],
  [/^#\/perfil$/, renderProfile],
  [/^#\/logros$/, renderMedals],
];

async function route() {
  const h = location.hash || '#/';
  if (cleanup) { const c = cleanup; cleanup = null; c(); }
  $$('.sheet-root').forEach((s) => s.remove());
  document.body.classList.remove('sheet-open');
  for (const [re, fn] of routes) {
    const m = h.match(re);
    if (!m) continue;
    const name = h.split('/')[1] || 'splash';
    document.body.dataset.view = name;
    view.classList.remove('swap');
    void view.offsetWidth;
    view.classList.add('swap');
    await fn(...m.slice(1).filter((x) => x !== undefined && x !== 'splash'));
    window.scrollTo(0, 0);
    renderNav(name);
    return;
  }
  location.hash = '#/home';
}

function renderSide(name) {
  let side = $('#side');
  if (!side) { side = document.createElement('aside'); side.id = 'side'; side.setAttribute('aria-label', 'Navegación principal'); $('#nav').before(side); }
  side.hidden = name === 'splash';
  document.body.classList.toggle('has-side', name !== 'splash');
  if (side.hidden) return;
  const key = name === 'logros' ? 'medals' : NAV_VIEWS[name] || '';
  const tt = totals();
  const item = (k, href, icon, label) => `<a href="${href}" class="side-i ${key === k ? 'on' : ''}" ${key === k ? 'aria-current="page"' : ''}>${icon}<span>${label}</span></a>`;
  side.innerHTML = `<a href="#/home" class="side-brand"><img src="icons/icon.svg" alt=""><span><b>Lec</b>tio</span></a>
    <button class="side-new" data-side-new>${IC.plus}<span>Nueva lectura</span></button>
    <nav class="side-nav">
      ${item('home', '#/home', IC.home, 'Inicio')}
      ${item('lib', '#/biblioteca', IC.lib, 'Biblioteca')}
      ${item('dict', '#/diccionario', IC.dict, 'Palabras')}
      ${item('stats', '#/estadisticas', IC.stats, 'Progreso')}
      ${item('medals', '#/logros', MEDAL_IC, 'Logros')}
    </nav>
    <div class="side-today"><small>Hoy</small><b class="dot-num sm">${fmt(day().words)}</b><small>palabras leídas</small></div>
    <a href="#/perfil" class="side-user ${key === 'profile' ? 'on' : ''}"><span class="side-av">${owlFace()}</span><span><b>${esc(state.user.name)}</b><small>Nivel ${1 + Math.floor(tt.words / 2000)} · ${Object.keys(state.medals).length} medallas</small></span></a>`;
  side.querySelector('[data-side-new]').onclick = () => newReadingSheet();
}

const MEDAL_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M8 3h8l-2 6h-4zM9 9l-3 -6M15 9l3-6"/><circle cx="12" cy="15" r="6"/><path d="M12 12.2l.9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="currentColor" stroke="none"/></svg>';

function renderNav(name) {
  renderSide(name);
  const nav = $('#nav');
  const key = NAV_VIEWS[name];
  nav.hidden = !key;
  if (!key) return;
  const item = (k, href, icon, label) => `<a href="${href}" class="nav-i ${key === k ? 'on' : ''}" aria-label="${label}" ${key === k ? 'aria-current="page"' : ''}>${icon}</a>`;
  nav.innerHTML = `<div class="nav-pill">
      ${item('home', '#/home', IC.home, 'Inicio')}
      ${item('lib', '#/biblioteca', IC.lib, 'Biblioteca')}
      ${item('dict', '#/diccionario', IC.dict, 'Palabras')}
      ${item('stats', '#/estadisticas', IC.stats, 'Progreso')}
    </div>
    <a href="#/perfil" class="nav-avatar ${key === 'profile' ? 'on' : ''}" aria-label="Perfil">${owlFace()}</a>`;
}

// ============================================================ SPLASH
function renderSplash() {
  view.innerHTML = `<section class="splash">
    <div class="brand rise" style="--i:0"><img src="icons/icon.svg" alt=""><span><b>Lec</b>tio</span></div>
    <h1 class="splash-h"><b class="rise" style="--i:1">Lectura guiada</b><span class="rise" style="--i:2">con tu búho</span></h1>
    <div class="splash-owl">${owl('owl-hero')}</div>
    <p class="splash-p rise" style="--i:4">La forma fácil de leer escuchando a tu bot lector</p>
    <div class="splash-load rise" style="--i:5"><i></i></div>
  </section>`;
  const t = setTimeout(() => location.replace('#/home'), 2000);
  cleanup = () => clearTimeout(t);
}

// ============================================================ HOME
function continueDocs() {
  return state.docs.filter((d) => d.lastOpened && !d.done).sort((a, b) => b.lastOpened - a.lastOpened);
}

function ring(p, colorA, colorB = '#0001', size = 44, sw = 5) {
  const r = (size - sw) / 2, c = 2 * Math.PI * r;
  return `<svg class="ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${colorB}" stroke-width="${sw}"/><circle class="ring-v" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${colorA}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${c}" style="--off:${c * (1 - p / 100)};--c:${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`;
}

function renderHome() {
  const cont = continueDocs();
  const d = day();
  const earned = MEDALS.filter((m) => state.medals[m.id]);
  const mm = Math.floor(d.secs / 60), ss = String(d.secs % 60).padStart(2, '0');
  view.innerHTML = `<section class="home">
    <header class="home-top">
      <a href="#/perfil" class="chip-btn rise" style="--i:0">PERFIL</a>
      <div class="home-title">
        <h1 class="mega"><span class="rise" style="--i:2">LECTIO</span><span class="rise" style="--i:3">BÚHO</span></h1>
      </div>
    </header>
    <div class="home-meta rise" style="--i:4">
      <p>${state.docs.length} documentos<br>en tu biblioteca</p>
      <a href="#/logros" class="face-stack" aria-label="Logros">${(earned.length ? earned.slice(-4) : MEDALS.slice(0, 3)).map((m) => `<span class="${state.medals[m.id] ? '' : 'locked'}">${medalSVG(m, { sparkle: false })}</span>`).join('')}</a>
    </div>

    <div class="bento" aria-hidden="false">
      <i class="b b1 tile-soft pop" style="--i:1"></i>
      <i class="b b2 pill-soft pop" style="--i:2"><i class="knob"><i></i></i><i class="knob2"></i></i>
      <i class="b b3 tile-soft light pop" style="--i:3"></i>
      <i class="b b4 pill-peach pop" style="--i:4"><i class="ball"></i></i>
      <i class="b b5 stack-blue pop" style="--i:5"><i></i><i></i></i>
      <button class="b b6 circle-play pop" style="--i:6" data-new aria-label="Nueva lectura"><span class="px">NUEVA<br>LECTURA</span></button>
      <i class="b b7 pill-orange pop" style="--i:7"><i class="updown"><svg viewBox="0 0 24 24"><path d="M12 4l5 6H7zM12 20l-5-6h10z" fill="#fff"/></svg></i></i>
      <i class="b b8 pill-green pop" style="--i:8"><i class="ball dark"></i></i>
      <i class="b b9 ball-dark pop" style="--i:9"></i>
      <i class="b b10 hex-cube pop" style="--i:10"><svg viewBox="0 0 100 100"><path d="M50 4 93 28v44L50 96 7 72V28z" fill="#2F6B4F"/><path d="M50 4 93 28 50 52 7 28z" fill="#6FA88A"/><path d="M50 52v44L7 72V28z" fill="#1E4734"/></svg></i>
      <i class="b b11 mix pop" style="--i:11"><i class="half"></i><i class="diamond"></i><i class="half r"></i></i>
      <i class="b b12 tile-soft light pop" style="--i:12"></i>
    </div>

    <div class="best rise" style="--i:6"><span>Hoy</span><b class="dot-num">${fmt(d.words)} / ${String(mm).padStart(2, '0')}:${ss}</b></div>

    <section class="home-sec">
      <h3 class="sec-h rise" style="--i:7">Continúa donde lo dejaste</h3>
      ${cont.length ? `
        ${resumeCard(cont[0], 8)}
        <div class="mini-list">${cont.slice(1, 5).map((doc, i) => `
          <a class="mini-doc rise" style="--i:${9 + i}" href="#/leer/${doc.id}">
            ${ring(pct(doc), color(folderOf(doc.folderId)).c, '#0000000d', 42, 5)}
            <div class="mini-txt"><b>${esc(doc.title)}</b><small>${pct(doc)}% · ${tinfo(doc.type).label}</small></div>
            <span class="go">${IC.chev}</span>
          </a>`).join('')}</div>` : `
        <div class="empty-card rise" style="--i:8">
          <div class="empty-owl">${owlFace('#E6EEFF')}</div>
          <p>Aún no has empezado ninguna lectura. Toca <b>Nueva lectura</b> o abre un documento de tu biblioteca.</p>
          <div class="row"><a class="btn ghost sm" href="#/biblioteca">Ver biblioteca</a></div>
        </div>`}
    </section>
  </section>`;

  $('[data-new]').onclick = () => newReadingSheet();
}

function newReadingSheet() {
  openSheet(`<h3 class="sh-title">Nueva lectura</h3>
    <p class="sh-text">¿Qué quieres que lea el búho?</p>
    <div class="new-opts">
      <button class="new-opt pdf" data-o="pdf"><span>${IC.pdf}</span><b>Subir archivo</b><small>PDF, Word, Excel, PowerPoint, ePub, imágenes, texto…</small></button>
      <button class="new-opt link" data-o="link"><span>${IC.link}</span><b>Pegar enlace</b><small>Un artículo o página web</small></button>
    </div>`, {
    onMount(s, close) {
      s.querySelector('[data-o=pdf]').onclick = () => { close(); pickPdf(); };
      s.querySelector('[data-o=link]').onclick = () => { close(); setTimeout(() => addLinkSheet(), 330); };
    },
  });
}

function resumeCard(doc, i) {
  const f = folderOf(doc.folderId);
  const p = pct(doc);
  return `<a class="resume rise" style="--i:${i};--fc:${color(f).c}" href="#/leer/${doc.id}">
    <div class="resume-top"><span class="type-chip">${tinfo(doc.type).ic} ${tinfo(doc.type).label.toUpperCase()}</span><span class="px small">${f.emoji} ${esc(f.name)}</span></div>
    <h4>${esc(doc.title)}</h4>
    <div class="resume-bar"><i style="--p:${p}%"></i></div>
    <div class="resume-foot"><span class="dot-num sm">${p}%</span><small>palabra ${fmt(doc.pos || 0)} de ${fmt(doc.wordCount)}</small><span class="resume-play">${IC.play}</span></div>
  </a>`;
}

// ============================================================ BIBLIOTECA
function folderCard(f, i) {
  const docs = state.docs.filter((d) => d.folderId === f.id).sort((a, b) => (b.lastOpened || b.createdAt) - (a.lastOpened || a.createdAt));
  const c = color(f);
  const papers = docs.slice(0, 5);
  const n = papers.length;
  const rot = n === 1 ? [-3] : papers.map((_, k) => Math.round(-10 + (20 * k) / (n - 1)));
  const xs = n === 1 ? ['26%'] : papers.map((_, k) => `${Math.round((52 * k) / (n - 1))}%`);
  return `<a class="folder pop-up" style="--i:${i};--c:${c.c};--cd:${c.d}" href="#/biblioteca/${f.id}" data-fid="${f.id}">
    <div class="f-back"></div>
    <div class="f-papers">${papers.map((d, k) => `
      <div class="paper" style="--r:${rot[k]}deg;left:${xs[k]};--k:${k}">
        <i class="p-type ${d.type}">${tinfo(d.type).short}</i><b>${esc(d.title)}</b><span class="p-lines"><i></i><i></i><i></i></span><span class="p-prog"><i style="width:${pct(d)}%"></i></span>
      </div>`).join('')}</div>
    <div class="f-front"><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 12 Q0 6 6 6 H48 C58 6 60 0 70 0 H100 V40 H0Z" fill="var(--c)"/></svg></div>
    <div class="f-info"><b>${esc(f.name)}</b><small>${docs.length} ${docs.length === 1 ? 'elemento' : 'elementos'}</small></div>
    <span class="f-emoji">${f.emoji}</span>
  </a>`;
}

function renderLibrary() {
  view.innerHTML = `<section class="library">
    <header class="lib-head">
      <div><h1 class="lib-title rise" style="--i:0">Biblioteca</h1><p class="lib-count rise" style="--i:1">${state.folders.length} ${state.folders.length === 1 ? 'carpeta' : 'carpetas'}</p></div>
      <button class="round-btn beige rise" style="--i:1" data-new aria-label="Nueva carpeta">${IC.plus}</button>
    </header>
    <div class="lib-actions rise" style="--i:2">
      <button class="chip" data-pdf>${IC.upload} Subir archivo</button>
      <button class="chip" data-link>${IC.link} Añadir enlace</button>
    </div>
    <div class="folders">${state.folders.map((f, i) => folderCard(f, i)).join('')}</div>
  </section>`;
  $('[data-new]').onclick = () => folderSheet();
  $('[data-pdf]').onclick = () => pickPdf();
  $('[data-link]').onclick = () => addLinkSheet();
  attachLongPress($('.folders'), '.folder', (el) => { const f = state.folders.find((x) => x.id === el.dataset.fid); f && folderSheet(f); });
}

const EMOJIS = ['📚', '📖', '📝', '🧠', '📰', '⭐', '🧪', '🔬', '🧮', '🌍', '🗺️', '💡', '🎨', '🎭', '🎵', '🎧', '🦉', '🐾', '🌱', '🌸', '☕', '🍳', '⚽', '🏃', '🎬', '🎮', '💼', '💻', '💰', '📈', '🏛️', '⚖️', '🩺', '🚀', '✈️', '🏠', '❤️', '😂', '🔖', '📁'];
function folderSheet(f) {
  const editing = !!f;
  let col = f?.color ?? Math.floor(Math.random() * FOLDER_COLORS.length), emo = f?.emoji ?? '📁';
  openSheet(`<h3 class="sh-title">${editing ? 'Editar carpeta' : 'Nueva carpeta'}</h3>
    <form class="sh-form" data-form>
      <div class="folder-preview" data-prev></div>
      <input class="field" name="name" placeholder="Nombre de la carpeta" value="${esc(f?.name || '')}" required maxlength="24">
      <label class="lbl">Color</label>
      <div class="swatches">${FOLDER_COLORS.map((c, i) => `<button type="button" class="sw ${i === col ? 'on' : ''}" data-c="${i}" style="--c:${c.c}"></button>`).join('')}</div>
      <label class="lbl">Ícono</label>
      <div class="emojis">${EMOJIS.map((e) => `<button type="button" class="em ${e === emo ? 'on' : ''}" data-e="${e}">${e}</button>`).join('')}</div>
      <button class="btn primary block" type="submit">${editing ? 'Guardar' : 'Crear carpeta'}</button>
      ${editing && state.folders.length > 1 ? '<button class="btn danger-ghost block" type="button" data-del>Eliminar carpeta</button>' : ''}
    </form>`, {
    onMount(s, close) {
      const name = s.querySelector('[name=name]');
      const prev = () => (s.querySelector('[data-prev]').innerHTML = `<div class="mini-folder" style="--c:${FOLDER_COLORS[col].c};--cd:${FOLDER_COLORS[col].d}"><i></i><span>${emo}</span><b>${esc(name.value || 'Carpeta')}</b></div>`);
      prev();
      name.oninput = prev;
      $$('.sw', s).forEach((b) => (b.onclick = () => { col = +b.dataset.c; $$('.sw', s).forEach((x) => x.classList.toggle('on', x === b)); prev(); }));
      $$('.em', s).forEach((b) => (b.onclick = () => { emo = b.dataset.e; $$('.em', s).forEach((x) => x.classList.toggle('on', x === b)); prev(); }));
      s.querySelector('[data-form]').onsubmit = (e) => {
        e.preventDefault();
        if (editing) Object.assign(f, { name: name.value.trim(), color: col, emoji: emo });
        else { state.folders.push({ id: 'f-' + uid(), name: name.value.trim(), color: col, emoji: emo, createdAt: Date.now() }); state.counters.foldersCreated++; }
        save(); close(); checkMedals(); route();
      };
      const del = s.querySelector('[data-del]');
      if (del) del.onclick = async () => {
        close();
        const n = state.docs.filter((d) => d.folderId === f.id).length;
        if (await confirmSheet('¿Eliminar carpeta?', n ? `Sus ${n} documentos se moverán a otra carpeta.` : 'La carpeta está vacía.')) {
          state.folders = state.folders.filter((x) => x.id !== f.id);
          state.docs.forEach((d) => d.folderId === f.id && (d.folderId = state.folders[0].id));
          save();
          location.hash = '#/biblioteca';
          route();
        }
      };
    },
  });
}

function renderFolder(fid) {
  const f = state.folders.find((x) => x.id === fid);
  if (!f) { location.hash = '#/biblioteca'; return; }
  const c = color(f);
  const docs = state.docs.filter((d) => d.folderId === fid).sort((a, b) => (b.lastOpened || b.createdAt) - (a.lastOpened || a.createdAt));
  view.innerHTML = `<section class="folder-view" style="--c:${c.c};--cd:${c.d}">
    <header class="fv-head">
      <a class="round-btn" href="#/biblioteca" aria-label="Volver">${IC.back}</a>
      <button class="round-btn" data-edit aria-label="Editar">${IC.more}</button>
    </header>
    <div class="fv-hero rise" style="--i:0"><span class="fv-emoji">${f.emoji}</span><div><h1>${esc(f.name)}</h1><small>${docs.length} ${docs.length === 1 ? 'elemento' : 'elementos'}</small></div></div>
    <div class="lib-actions rise" style="--i:1"><button class="chip" data-pdf>${IC.upload} Subir archivo</button><button class="chip" data-link>${IC.link} Añadir enlace</button></div>
    <div class="doc-list">${docs.length ? docs.map((d, i) => `
      <div class="doc-row rise" style="--i:${i + 2}">
        <a class="doc-main" href="#/leer/${d.id}">
          <span class="doc-ic ${d.type}">${tinfo(d.type).ic}</span>
          <div class="doc-txt"><b>${esc(d.title)}</b><small>${d.done ? '✓ Terminado' : d.lastOpened ? `${pct(d)}% leído` : 'Sin empezar'} · ${fmt(d.wordCount)} palabras</small><span class="doc-bar"><i style="width:${pct(d)}%"></i></span></div>
        </a>
        <button class="icon-btn" data-menu="${d.id}" aria-label="Opciones">${IC.more}</button>
      </div>`).join('') : `<div class="empty-card rise" style="--i:2"><p>Esta carpeta está vacía. Usa «Subir archivo» o añade un enlace.</p></div>`}</div>
  </section>`;
  $('[data-edit]').onclick = () => folderSheet(f);
  $('[data-pdf]').onclick = () => pickPdf(fid);
  $('[data-link]').onclick = () => addLinkSheet(fid);
  $$('[data-menu]').forEach((b) => (b.onclick = () => docMenu(state.docs.find((d) => d.id === b.dataset.menu), () => renderFolder(fid))));
}

// mantener presionado
function attachLongPress(root, sel, fn, ms = 480) {
  let timer, sx, sy, fired = false;
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest(sel);
    if (!el) return;
    fired = false; sx = e.clientX; sy = e.clientY;
    el.classList.add('pressing');
    timer = setTimeout(() => { fired = true; el.classList.remove('pressing'); navigator.vibrate?.(15); fn(el, e); }, ms);
    const clear = () => { clearTimeout(timer); el.classList.remove('pressing'); };
    el.addEventListener('pointerup', clear, { once: true });
    el.addEventListener('pointerleave', clear, { once: true });
    el.addEventListener('pointercancel', clear, { once: true });
  });
  root.addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) clearTimeout(timer); });
  root.addEventListener('click', (e) => { if (fired) { e.preventDefault(); e.stopPropagation(); fired = false; } }, true);
  root.addEventListener('contextmenu', (e) => { const el = e.target.closest(sel); if (el) { e.preventDefault(); if (!fired) { clearTimeout(timer); fn(el, e); } } });
}

// ============================================================ LECTOR
async function renderReader(id) {
  const doc = state.docs.find((d) => d.id === id);
  const content = doc && (await idbGet('doc:' + id));
  if (!doc || !content) { toast('Documento no encontrado'); location.hash = '#/home'; return; }

  const words = [];
  String(doc.title || '').split(/\s+/).forEach((t) => t && words.push({ t, p: -1 }));
  const T = words.length; // el búho empieza leyendo el título
  const paraStart = [];
  content.paras.forEach((p, pi) => { paraStart[pi] = words.length; p.split(' ').forEach((t) => t && words.push({ t, p: pi })); });
  doc.wordCount = words.length;
  if (doc.posV !== 2) { if (doc.pos > 0) doc.pos += T; doc.posV = 2; }
  // imágenes del documento, agrupadas por el párrafo antes del que aparecen
  const imgsBefore = new Map();
  (content.images || []).forEach((im, k) => { const at = Math.max(0, Math.min(content.paras.length, im.at | 0)); if (!imgsBefore.has(at)) imgsBefore.set(at, []); imgsBefore.get(at).push({ ...im, k }); });
  const urls = new Map();
  const srcOf = (im) => { if (!im.blob) return im.src; if (!urls.has(im.k)) urls.set(im.k, URL.createObjectURL(im.blob)); return urls.get(im.k); };
  const figHtml = (p, measure) => {
    const list = imgsBefore.get(p);
    if (!list?.length) return '';
    if (measure) return `<figure class="rd-fig" data-before="${p}"></figure>`;
    const img = (im) => `<img data-fig="${im.k}" src="${esc(srcOf(im) || '')}" alt="${esc(im.alt || '')}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`;
    return list.length === 1
      ? `<figure class="rd-fig">${img(list[0])}</figure>`
      : `<figure class="rd-fig rd-gal"><div class="gal">${list.map(img).join('')}</div><small class="gal-n">${list.length} imágenes · desliza</small></figure>`;
  };
  const isEnd = (t) => /[.!?…]["”»)\]]*$/.test(t);
  let pages = [[0, words.length]];
  let srcPaged = false; // páginas iguales a las del archivo original
  const layout = () => (state.settings.layout === 'scroll' ? 'scroll' : 'book');
  const pageOf = (i) => Math.max(0, pages.findIndex(([a, b]) => i >= a && i < b));

  let cur = doc.done ? 0 : Math.min(doc.pos || 0, words.length - 1);
  let page = pageOf(cur);
  let playing = false, token = 0, estTimer = null, secTimer = null, saveTimer = null, gotBoundary = false, lastCounted = -1;
  const synth = window.speechSynthesis;
  const lang = doc.lang || 'es';
  doc.lastOpened = Date.now();
  save();
  checkMedals();

  const theme = state.settings.theme;
  view.innerHTML = `<section class="reader theme-${theme}">
    <header class="rd-top">
      <button class="round-btn" data-back aria-label="Volver">${IC.back}</button>
      <div class="rd-title">
        <div class="rd-mode" role="radiogroup" aria-label="Modo de lectura">
          <button role="radio" data-layout="book">${IC.book} Libro</button>
          <button role="radio" data-layout="scroll">${IC.scroll} Pergamino</button>
        </div>
        <small class="px" data-meta></small>
      </div>
      <button class="round-btn" data-find aria-label="Buscar en la lectura">${IC.search}</button>
      <button class="round-btn" data-aa aria-label="Texto">Aa</button>
      <div class="rd-find" hidden>
        <span class="rf-ic">${IC.search}</span>
        <input type="search" data-q placeholder="Buscar palabras en esta lectura" enterkeyhint="search" autocomplete="off">
        <small class="px" data-fc></small>
        <button data-fp aria-label="Resultado anterior">${IC.up}</button>
        <button data-fn aria-label="Resultado siguiente">${IC.down}</button>
        <button data-fx aria-label="Cerrar búsqueda">${IC.close}</button>
      </div>
    </header>
    <h1 class="rd-h1 rise" style="--i:0" data-h1>${words.slice(0, T).map((w, i) => `<span class="w" data-i="${i}">${esc(w.t)}</span>`).join(' ')}</h1>
    <div class="bot rise" style="--i:1">
      <div class="bot-owl">${owlFace('#FFE7B8')}</div>
      <div class="bot-bubble" data-bot>Toca ▶ y leo contigo. Mantén presionada una palabra para ver su significado.</div>
    <div class="kbd-help"><b>Atajos</b><span><kbd>Espacio</kbd> leer / pausa</span><span><kbd>←</kbd><kbd>→</kbd> frase</span><span><kbd>+</kbd><kbd>−</kbd> velocidad</span><span><kbd>Re Pág</kbd><kbd>Av Pág</kbd> página</span><span><kbd>⌘</kbd>/<kbd>Ctrl</kbd><kbd>F</kbd> buscar</span><span>Clic derecho en una palabra: diccionario</span></div>
    </div>
    <article class="rd-text" data-text style="--fs:${state.settings.fontSize}px" lang="${lang}"></article>
    <div class="rd-pager">
      <button class="chip" data-pp>${IC.back} Anterior</button>
      <span class="px" data-pg></span>
      <button class="chip" data-np>Siguiente ${IC.chev}</button>
    </div>
    <footer class="player">
      <div class="pl-prog"><input type="range" min="0" max="1000" value="0" data-range aria-label="Progreso"><div class="pl-labels"><span data-pc>0%</span><span data-left></span></div></div>
      <div class="pl-row">
        <div class="rate-wrap"><button class="pl-chip" data-rate aria-haspopup="menu" aria-expanded="false">${state.settings.rate}x</button>
          <div class="rate-menu" role="menu" hidden>${[0.75, 1, 1.25, 1.5, 1.75, 2].map((r) => `<button role="menuitemradio" data-r="${r}">${r}x</button>`).join('')}</div></div>
        <button class="pl-btn" data-rew aria-label="Frase anterior">${IC.rew}</button>
        <button class="pl-play" data-play aria-label="Reproducir">${IC.play}</button>
        <button class="pl-btn" data-fwd aria-label="Frase siguiente">${IC.fwd}</button>
        <button class="pl-chip" data-voice aria-label="Voz">${IC.voice}</button>
      </div>
    </footer>
  </section>`;

  const text = $('[data-text]'), bot = $('[data-bot]'), range = $('[data-range]'), root = $('.reader');
  let spanAt = [];

  function renderPage(p) {
    page = Math.max(0, Math.min(pages.length - 1, p));
    const [a, b] = pages[page];
    let html = '', para = -1;
    for (let i = Math.max(a, T); i < b; i++) {
      if (words[i].p !== para) {
        if (para !== -1) html += '</p>';
        if (paraStart[words[i].p] === i) html += figHtml(words[i].p);
        html += `<p style="--pi:${Math.min(i - a, 30)}">`; para = words[i].p;
      }
      html += `<span class="w${i < cur ? ' read' : ''}${i === cur ? ' cur' : ''}" data-i="${i}">${esc(words[i].t)}</span> `;
    }
    if (para !== -1) html += '</p>';
    if (b >= words.length) html += figHtml(content.paras.length);
    text.innerHTML = html;
    $$('[data-h1] .w').forEach((sp) => { const i = +sp.dataset.i; sp.classList.toggle('read', i < cur); sp.classList.toggle('cur', i === cur); });
    spanAt = [];
    $$('.w', root).forEach((sp) => (spanAt[+sp.dataset.i] = sp));
    markHits();
    text.classList.remove('turn'); void text.offsetWidth; text.classList.add('turn');
    const book = layout() === 'book';
    root.style.setProperty('--plh', ($('.player')?.offsetHeight || 140) + 'px');
    $('.rd-h1').hidden = book && page > 0;
    root.classList.toggle('src-paged', book && srcPaged);
    $('.rd-pager').hidden = !book || pages.length < 2;
    if (book) scrollTo(0, 0);
    $('[data-pg]').textContent = `${page + 1} / ${pages.length}`;
    $('[data-pp]').disabled = page === 0;
    $('[data-np]').disabled = page === pages.length - 1;
    updateMeta();
  }

  function updateMeta() {
    const p = Math.round((cur / Math.max(1, words.length - 1)) * 100);
    const pgName = srcPaged && doc.type === 'sheet' ? 'HOJA' : srcPaged && doc.type === 'slides' ? 'DIAP' : 'PÁG';
    $('[data-meta]').textContent = `${tinfo(doc.type).label.toUpperCase()} · ${layout() === 'book' ? `${pgName} ${page + 1}/${pages.length}` : `${fmt(words.length)} PALABRAS`}`;
    $('[data-pc]').textContent = (doc.done && cur === 0 ? 100 : p) + '%';
    const mins = Math.max(0, Math.round((words.length - cur) / (165 * state.settings.rate)));
    $('[data-left]').textContent = mins ? `≈ ${mins} min restantes` : 'casi terminas';
    if (!range.matches(':active')) { range.value = Math.round((cur / Math.max(1, words.length - 1)) * 1000); range.style.setProperty('--p', range.value / 10 + '%'); }
  }

  // ---- pantalla de bloqueo / segundo plano
  const folderName = () => folderOf(doc.folderId)?.name || 'Lectio';
  const secsAt = (i) => (i / (165 * state.settings.rate)) * 60;
  let lastLock = 0;
  function updateLock(force) {
    const now = performance.now();
    if (!force && now - lastLock < 2500) return;
    lastLock = now;
    const p = Math.round((cur / Math.max(1, words.length - 1)) * 100);
    bgAudio.meta({ title: doc.title || 'Lectura', artist: `${p}% leído${layout() === 'book' && pages.length > 1 ? ` · Página ${page + 1} de ${pages.length}` : ''}`, album: `Lectio · ${folderName()}` });
    bgAudio.position(secsAt(words.length), secsAt(cur));
  }
  let lastProgress = 0;

  let lastScroll = 0;
  function setCur(i, { count = true } = {}) {
    if (i < 0 || i >= words.length) return;
    lastProgress = performance.now();
    if (count && playing && i === lastCounted + 1) { day().words++; }
    if (playing) lastCounted = i;
    const prev = cur;
    cur = i;
    doc.pos = i;
    if (i < pages[page][0] || i >= pages[page][1]) renderPage(pageOf(i));
    else {
      root.querySelector('.w.cur')?.classList.remove('cur');
      if (i === prev + 1) spanAt[prev]?.classList.add('read');
      else spanAt.forEach((sp, k) => sp?.classList.toggle('read', k < i));
    }
    const el = spanAt[i];
    if (el) {
      el.classList.add('cur');
      const r = el.getBoundingClientRect();
      const now = performance.now();
      const scrolls = layout() === 'scroll' || srcPaged;
      if (scrolls && !document.hidden && (r.top < 120 || r.bottom > innerHeight - 220) && now - lastScroll > 400) { lastScroll = now; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }
    updateMeta();
    if (playing) updateLock();
  }

  const clearEst = () => { clearTimeout(estTimer); estTimer = null; };

  function speakFrom(i) {
    clearEst();
    if (i >= words.length) { finish(); return; }
    const t = ++token;
    const starts = [], parts = [];
    let len = 0, j = i;
    while (j < words.length) {
      starts.push(len); parts.push(words[j].t); len += words[j].t.length + 1; j++;
      if (isEnd(words[j - 1].t) || j - i >= 28 || words[j]?.p !== words[j - 1].p) break;
    }
    const end = j;
    const u = new SpeechSynthesisUtterance(parts.join(' '));
    window.__lectioUtter = u; // evita que Chrome lo recolecte
    u.lang = lang === 'en' ? 'en-US' : 'es-MX';
    const v = pickVoice(lang);
    if (v) { u.voice = v; u.lang = v.lang; }
    u.rate = state.settings.rate;
    u.pitch = state.settings.pitch?.[lang] ?? 1;
    gotBoundary = false;
    lastProgress = performance.now();
    let started = 0;
    const expected = words.slice(i, end).reduce((a, w) => a + wordMs(w.t), 0);
    u.onstart = () => {
      if (t !== token) return;
      started = performance.now();
      setCur(i);
      estTimer = setTimeout(() => !gotBoundary && estimate(i + 1, end, t), 650);
    };
    u.onboundary = (e) => {
      if (t !== token || (e.name && e.name !== 'word')) return;
      gotBoundary = true; clearEst();
      let k = 0;
      while (k + 1 < starts.length && starts[k + 1] <= e.charIndex) k++;
      if (i + k > cur || i + k === i) setCur(i + k);
    };
    u.onend = () => {
      if (t !== token || !playing) return;
      clearEst();
      // voz silenciosa o que termina demasiado pronto: seguimos resaltando a ritmo estimado
      if (!gotBoundary && (!started || performance.now() - started < expected * 0.35)) { estimate(cur + 1, end, t, () => speakFrom(end)); return; }
      if (end - 1 > cur) setCur(end - 1);
      speakFrom(end);
    };
    u.onerror = (e) => {
      if (t !== token || e.error === 'interrupted' || e.error === 'canceled') return;
      clearEst(); stop(); bot.textContent = 'Mi voz falló en este navegador. Intenta con otra voz.';
    };
    const go = () => { if (t !== token) return; if (synth.paused) synth.resume(); synth.speak(u); };
    if (synth.speaking || synth.pending) { synth.cancel(); if (document.hidden) go(); else setTimeout(go, 80); } else go();
  }

  const wordMs = (w) => (60000 / (175 * state.settings.rate)) * (0.55 + w.length / 10) * (isEnd(w) ? 1.6 : /[,;:]$/.test(w) ? 1.3 : 1);
  function estimate(k, end, t, onDone) {
    if (t !== token || (gotBoundary && !onDone)) return;
    if (k >= end) { onDone?.(); return; }
    setCur(k);
    estTimer = setTimeout(() => estimate(k + 1, end, t, onDone), wordMs(words[k].t));
  }

  function play() {
    if (!('speechSynthesis' in window)) { toast('Tu navegador no tiene voz sintética.'); return; }
    if (cur >= words.length - 1 && doc.done) cur = 0;
    playing = true;
    lastCounted = cur - 1;
    const h = new Date().getHours();
    if (h >= 22 || h < 4) state.counters.night++;
    if (h >= 4 && h < 8) state.counters.early++;
    if (state.settings.rate >= 1.5) state.counters.fast++;
    if (state.settings.rate >= 2) state.counters.fast2 = (state.counters.fast2 || 0) + 1;
    $('[data-play]').innerHTML = IC.pause;
    $('.reader').classList.add('speaking');
    bot.textContent = 'Leyendo… sigue las palabras resaltadas.';
    clearInterval(secTimer);
    secTimer = setInterval(() => { day().secs++; }, 1000);
    clearInterval(saveTimer);
    saveTimer = setInterval(() => { save(); checkMedals(); }, 4000);
    bgAudio.start();
    updateLock(true);
    clearInterval(watchTimer);
    watchTimer = setInterval(watchdog, 2500);
    speakFrom(cur);
  }

  // si la voz se queda muda (app minimizada, pantalla apagada, llamada…), retoma desde la palabra actual
  let watchTimer = null;
  function watchdog() {
    if (!playing) return;
    const idle = performance.now() - lastProgress;
    const limit = document.hidden ? 15000 : 7000;
    if (synth.paused) synth.resume();
    if (idle > limit && !synth.speaking && !synth.pending) speakFrom(sentenceStart(cur));
    else if (idle > limit * 2) speakFrom(sentenceStart(cur));
  }
  const onVisible = () => {
    if (!playing) return;
    if (document.hidden) { updateLock(true); return; }
    bgAudio.start();
    if (synth.paused) synth.resume();
    // al volver a abrir la app, la voz suele quedar detenida: reanudamos desde la frase actual
    setTimeout(() => { if (playing && (!synth.speaking || performance.now() - lastProgress > 3000)) speakFrom(sentenceStart(cur)); }, 600);
  };
  document.addEventListener('visibilitychange', onVisible);
  addEventListener('pageshow', onVisible);
  // controles de la pantalla de bloqueo, audífonos y reloj
  const rewind = () => $('[data-rew]')?.click(), forward = () => $('[data-fwd]')?.click();
  bgAudio.handlers({
    play: () => { if (!playing) play(); },
    pause: () => { if (playing) stop('En pausa. Toca ▶ para continuar.'); },
    stop: () => { if (playing) stop('En pausa. Toca ▶ para continuar.'); },
    previoustrack: rewind, seekbackward: rewind,
    nexttrack: forward, seekforward: forward,
    seekto: (e) => { if (e.seekTime != null) jump(Math.round((e.seekTime / secsAt(words.length)) * (words.length - 1))); },
  });
  // si el sistema pausa el audio (llamada, otra app, audífonos desconectados), pausamos la lectura
  const onSysPause = () => { if (playing && !stopping) stop('En pausa. Toca ▶ para continuar.'); };
  let stopping = false;

  function stop(msg) {
    playing = false;
    token++;
    clearEst();
    clearInterval(secTimer); clearInterval(saveTimer); clearInterval(watchTimer);
    if (synth) { synth.cancel(); setTimeout(() => !playing && synth.cancel(), 150); }
    stopping = true; bgAudio.pause(); stopping = false;
    updateLock(true);
    $('[data-play]').innerHTML = IC.play;
    $('.reader')?.classList.remove('speaking');
    if (msg) bot.textContent = msg;
    streak();
    save();
    checkMedals();
  }

  function finish() {
    stop('¡Terminamos! Gran trabajo leyendo hasta el final. 🎉');
    doc.done = true;
    doc.pos = words.length;
    save();
    burst($('.bot-owl'), 24);
    checkMedals();
    updateMeta();
  }

  function jump(i) {
    i = Math.max(0, Math.min(words.length - 1, i));
    if (doc.done) doc.done = false;
    lastCounted = i - 1;
    setCur(i, { count: false });
    if (playing) speakFrom(i);
    save();
  }

  const sentenceStart = (i) => { while (i > 0 && !isEnd(words[i - 1].t) && words[i - 1].p === words[i].p) i--; return i; };

  $('[data-play]').onclick = () => (playing ? stop('En pausa. Toca ▶ para continuar.') : play());
  $('[data-rew]').onclick = () => { let s = sentenceStart(cur); if (cur - s < 3 && s > 0) s = sentenceStart(s - 1); jump(s); };
  $('[data-fwd]').onclick = () => { let k = cur + 1; while (k < words.length && !(isEnd(words[k - 1].t) || words[k - 1].p !== words[k].p)) k++; jump(k); };
  $('[data-pp]').onclick = () => jump(pages[page - 1]?.[0] ?? 0);
  $('[data-np]').onclick = () => jump(pages[page + 1]?.[0] ?? cur);
  range.oninput = () => { range.style.setProperty('--p', range.value / 10 + '%'); const i = Math.round((range.value / 1000) * (words.length - 1)); $('[data-pc]').textContent = Math.round((i / Math.max(1, words.length - 1)) * 100) + '%'; };
  range.onchange = () => jump(Math.round((range.value / 1000) * (words.length - 1)));
  const rateBtn = $('[data-rate]'), rateMenu = $('.rate-menu');
  const markRate = () => $$('[data-r]', rateMenu).forEach((b) => { const on = +b.dataset.r === state.settings.rate; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  const toggleRate = (open) => { rateMenu.hidden = !open; rateBtn.setAttribute('aria-expanded', open); if (open) markRate(); };
  rateBtn.onclick = (e) => { e.stopPropagation(); toggleRate(rateMenu.hidden); };
  $$('[data-r]', rateMenu).forEach((b) => (b.onclick = (e) => {
    e.stopPropagation();
    state.settings.rate = +b.dataset.r;
    rateBtn.textContent = state.settings.rate + 'x';
    if (state.settings.rate >= 1.5 && playing) state.counters.fast++;
    if (state.settings.rate >= 2 && playing) state.counters.fast2 = (state.counters.fast2 || 0) + 1;
    save();
    toggleRate(false);
    if (playing) speakFrom(cur);
    updateMeta();
  }));
  const outside = () => toggleRate(false);
  document.addEventListener('click', outside);
  $('[data-voice]').onclick = () => {
    const was = playing;
    // la lectura se detiene por completo mientras el modal de voces está abierto
    if (playing) stop('En pausa mientras eliges una voz.');
    else { token++; clearEst(); synth?.cancel(); }
    voiceSheet(lang, () => { if (was) play(); });
  };
  let fsT;
  $('[data-aa]').onclick = () => textSheet((fs, th) => { text.style.setProperty('--fs', fs + 'px'); $('.reader').className = `reader theme-${th}${playing ? ' speaking' : ''}`; clearTimeout(fsT); fsT = setTimeout(relayout, 200); });
  $('[data-back]').onclick = () => (history.length > 1 ? history.back() : (location.hash = '#/home'));

  // tocar = leer desde aquí · mantener = diccionario
  root.addEventListener('click', (e) => {
    const w = e.target.closest('.w');
    if (w) return jump(+w.dataset.i);
    const f = e.target.closest('img[data-fig]');
    if (f) openSheet(`<div class="fig-full"><img src="${esc(f.src)}" alt="" referrerpolicy="no-referrer"></div>${f.alt ? `<p class="sh-text">${esc(f.alt)}</p>` : ''}`, { cls: 'sheet-img' });
  });
  attachLongPress(root, '.w', (el) => {
    const i = +el.dataset.i;
    const s = sentenceStart(i);
    let k = i; while (k < words.length - 1 && !isEnd(words[k].t) && words[k + 1].p === words[k].p) k++;
    const ctx = words.slice(s, Math.min(k + 1, s + 30)).map((w) => w.t).join(' ');
    el.classList.add('looked');
    if (playing) stop('En pausa mientras consultas el diccionario.');
    wordSheet(words[i].t, { lang, doc, context: ctx, onReadFrom: () => { jump(i); play(); } });
  });

  // ---- buscador de palabras dentro de la lectura
  const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '');
  let normWords = null, hits = [], hitK = -1, qLen = 0;
  const find = $('.rd-find'), q = $('[data-q]'), fc = $('[data-fc]');
  function markHits() {
    root.querySelectorAll('.w.hit').forEach((sp) => sp.classList.remove('hit', 'hit-cur'));
    if (!hits.length || find.hidden) return;
    const [a, b] = pages[page];
    for (let h = 0; h < hits.length; h++) {
      const i = hits[h];
      if (i + qLen <= a || i >= b) continue;
      for (let k = 0; k < qLen; k++) spanAt[i + k]?.classList.add('hit', ...(h === hitK ? ['hit-cur'] : []));
    }
  }
  function showHit(scroll = true) {
    fc.textContent = !q.value.trim() ? '' : hits.length ? `${hitK + 1} de ${hits.length}` : 'Sin resultados';
    find.classList.toggle('none', !!q.value.trim() && !hits.length);
    if (hitK < 0) { markHits(); return; }
    const i = hits[hitK];
    if (i < pages[page][0] || i >= pages[page][1]) renderPage(pageOf(i));
    else markHits();
    if (scroll) spanAt[i]?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function runFind() {
    normWords ??= words.map((w) => norm(w.t));
    const qt = q.value.split(/\s+/).map(norm).filter(Boolean);
    hits = []; qLen = qt.length;
    if (qLen) {
      for (let i = 0; i < words.length && hits.length < 5000; i++) {
        let ok = true;
        for (let k = 0; k < qLen && ok; k++) { const w = normWords[i + k]; ok = !!w && (k < qLen - 1 ? w === qt[k] : w.startsWith(qt[k])); }
        if (ok) hits.push(i);
      }
    }
    const from = pages[page][0];
    hitK = hits.length ? Math.max(0, hits.findIndex((i) => i >= from)) : -1;
    showHit();
  }
  const stepHit = (d) => { if (!hits.length) return; hitK = (hitK + d + hits.length) % hits.length; showHit(); };
  function openFind() { find.hidden = false; root.classList.add('finding'); q.focus(); q.select(); if (q.value) runFind(); }
  function closeFind() { find.hidden = true; root.classList.remove('finding'); markHits(); }
  let qT;
  q.oninput = () => { clearTimeout(qT); qT = setTimeout(runFind, 160); };
  q.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(qT); if (!hits.length || qLen === 0) runFind(); else stepHit(e.shiftKey ? -1 : 1); } else if (e.key === 'Escape') { e.preventDefault(); closeFind(); } };
  $('[data-find]').onclick = () => (find.hidden ? openFind() : closeFind());
  $('[data-fn]').onclick = () => stepHit(1);
  $('[data-fp]').onclick = () => stepHit(-1);
  $('[data-fx]').onclick = closeFind;

  // ---- paginación: cada página es exactamente lo que cabe en la pantalla de lectura
  function paginate() {
    srcPaged = false;
    if (layout() !== 'book') { pages = [[0, words.length]]; return; }
    // archivos con páginas (PDF, Word, Excel, PowerPoint, imágenes): una página de la app = una del original
    if (content.pages?.length) {
      const st = content.pages.map((k) => (k === 0 ? 0 : paraStart[k])).filter((v) => v != null);
      pages = st.map((a, k) => [a, st[k + 1] ?? words.length]).filter(([a, b]) => b > a);
      if (pages.length) {
        srcPaged = true;
        root.style.setProperty('--figh', Math.round(Math.max(150, Math.min(340, innerHeight * 0.38))) + 'px');
        return;
      }
    }
    const h1 = $('.rd-h1'), pager = $('.rd-pager'), player = $('.player');
    h1.hidden = false; pager.hidden = false;
    const meas = document.createElement('article');
    meas.className = 'rd-text rd-measure';
    meas.setAttribute('aria-hidden', 'true');
    meas.style.cssText = `--fs:${state.settings.fontSize}px;position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;width:${text.clientWidth}px`;
    let html = '', para = -1;
    for (let i = T; i < words.length; i++) {
      if (words[i].p !== para) { if (para !== -1) html += '</p>'; html += figHtml(words[i].p, true) + '<p>'; para = words[i].p; }
      html += `<span class="w">${esc(words[i].t)}</span> `;
    }
    meas.innerHTML = html + (para !== -1 ? '</p>' : '');
    text.parentNode.appendChild(meas);
    const figTop = new Map();
    meas.querySelectorAll('[data-before]').forEach((f) => { const k = +f.dataset.before; if (!figTop.has(k)) figTop.set(k, f.offsetTop); });
    const spans = meas.querySelectorAll('.w');
    const fs = state.settings.fontSize, lh = fs * 1.75;
    const prevY = scrollY; scrollTo(0, 0);
    const textTop = text.getBoundingClientRect().top;
    // posición final del reproductor (sin su animación de entrada)
    const playerTop = innerHeight - (parseFloat(getComputedStyle(player).bottom) || 0) - player.offsetHeight;
    const bottomLimit = playerTop - pager.offsetHeight - 36;
    const h1H = h1.offsetHeight + parseFloat(getComputedStyle(h1).marginTop) + parseFloat(getComputedStyle(h1).marginBottom);
    scrollTo(0, prevY);
    const first = Math.max(lh * 3, bottomLimit - textTop - lh * 0.3);
    root.style.setProperty('--figh', Math.round(Math.max(130, Math.min(320, first * 0.6))) + 'px');
    meas.querySelectorAll('[data-before]').forEach((f) => (f.style.height = root.style.getPropertyValue('--figh')));
    figTop.clear();
    meas.querySelectorAll('[data-before]').forEach((f) => { const k = +f.dataset.before; if (!figTop.has(k)) figTop.set(k, f.offsetTop); });
    const rest = Math.max(lh * 3, first + h1H);
    pages = [];
    let start = 0, top0 = 0, limit = first;
    for (let i = 0; i < spans.length; i++) {
      const sp = spans[i], wi = i + T;
      const bottom = sp.offsetTop + Math.max(sp.offsetHeight, lh * 0.8);
      if (i > start && bottom - top0 > limit) {
        pages.push([start ? start + T : 0, wi]);
        start = i; limit = rest;
        top0 = paraStart[words[wi].p] === wi && figTop.has(words[wi].p) ? figTop.get(words[wi].p) : sp.offsetTop;
      }
    }
    pages.push([start ? start + T : 0, words.length]);
    meas.remove();
  }
  function relayout() { paginate(); renderPage(pageOf(cur)); markLayout(); }
  const markLayout = () => $$('[data-layout]').forEach((b) => { const on = b.dataset.layout === layout(); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  $$('[data-layout]').forEach((b) => (b.onclick = () => {
    if (layout() === b.dataset.layout) return;
    state.settings.layout = b.dataset.layout; save();
    relayout();
    requestAnimationFrame(() => spanAt[cur]?.scrollIntoView({ block: 'center' }));
  }));
  let rzT;
  const onResize = () => { clearTimeout(rzT); rzT = setTimeout(() => layout() === 'book' && relayout(), 250); };
  addEventListener('resize', onResize);
  const onFonts = () => layout() === 'book' && document.body.contains(text) && relayout();
  document.fonts?.addEventListener?.('loadingdone', onFonts);

  // atajos de teclado (escritorio)
  const onKeys = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f' && !$('.sheet-root')) { e.preventDefault(); openFind(); return; }
    if (e.target.closest?.('input, select, textarea, [contenteditable]') || $('.sheet-root') || e.metaKey || e.ctrlKey || e.altKey) return;
    const rates = [0.75, 1, 1.25, 1.5, 1.75, 2];
    const setRate = (d) => { const i = Math.max(0, Math.min(rates.length - 1, rates.indexOf(state.settings.rate) + d)); if (rates[i] === state.settings.rate) return; state.settings.rate = rates[i]; rateBtn.textContent = rates[i] + 'x'; save(); if (playing) speakFrom(cur); updateMeta(); toast(`Velocidad ${rates[i]}x`, 1200); };
    if (e.code === 'Space' || e.key === 'k') { e.preventDefault(); $('[data-play]').click(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); $('[data-rew]').click(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); $('[data-fwd]').click(); }
    else if (e.key === 'PageUp') { e.preventDefault(); $('[data-pp]').click(); }
    else if (e.key === 'PageDown') { e.preventDefault(); $('[data-np]').click(); }
    else if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') setRate(1);
    else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') setRate(-1);
    else if (e.key === 'Escape') $('[data-back]').click();
  };
  document.addEventListener('keydown', onKeys);

  // la fuente de lectura debe estar cargada antes de medir las páginas
  try { await Promise.race([Promise.all([document.fonts.load(`${state.settings.fontSize}px Literata`), document.fonts.load(`500 32px Literata`)]).then(() => document.fonts.ready), new Promise((r) => setTimeout(r, 2500))]); } catch {}
  if (!document.body.contains(text)) return;
  paginate();
  markLayout();
  renderPage(pageOf(cur));
  if (layout() === 'scroll' && cur > T) requestAnimationFrame(() => spanAt[cur]?.scrollIntoView({ block: 'center' }));

  bgAudio.el?.addEventListener('pause', onSysPause);
  const offAudio = () => { document.removeEventListener('visibilitychange', onVisible); removeEventListener('pageshow', onVisible); bgAudio.el?.removeEventListener('pause', onSysPause); bgAudio.clear(); };
  cleanup = () => { offAudio(); urls.forEach((u) => URL.revokeObjectURL(u)); document.removeEventListener('click', outside); document.removeEventListener('keydown', onKeys); removeEventListener('resize', onResize); document.fonts?.removeEventListener?.('loadingdone', onFonts); if (playing) stop(); else { token++; synth?.cancel(); } doc.pos = Math.min(cur, words.length); save(true); };
}

const REGIONS = { ES: ['🇪🇸', 'España'], MX: ['🇲🇽', 'México'], US: ['🇺🇸', 'Estados Unidos'], AR: ['🇦🇷', 'Argentina'], CO: ['🇨🇴', 'Colombia'], CL: ['🇨🇱', 'Chile'], PE: ['🇵🇪', 'Perú'], VE: ['🇻🇪', 'Venezuela'], '419': ['🌎', 'Latinoamérica'], CU: ['🇨🇺', 'Cuba'], UY: ['🇺🇾', 'Uruguay'], EC: ['🇪🇨', 'Ecuador'], BO: ['🇧🇴', 'Bolivia'], PY: ['🇵🇾', 'Paraguay'], CR: ['🇨🇷', 'Costa Rica'], DO: ['🇩🇴', 'Rep. Dominicana'], GT: ['🇬🇹', 'Guatemala'], HN: ['🇭🇳', 'Honduras'], NI: ['🇳🇮', 'Nicaragua'], PA: ['🇵🇦', 'Panamá'], PR: ['🇵🇷', 'Puerto Rico'], SV: ['🇸🇻', 'El Salvador'], GB: ['🇬🇧', 'Reino Unido'], AU: ['🇦🇺', 'Australia'], IN: ['🇮🇳', 'India'], IE: ['🇮🇪', 'Irlanda'], ZA: ['🇿🇦', 'Sudáfrica'], CA: ['🇨🇦', 'Canadá'], NZ: ['🇳🇿', 'Nueva Zelanda'] };
const TONES = [[0.8, 'Grave'], [1, 'Natural'], [1.25, 'Aguda']];
function voiceHelp() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua)) return 'Ajustes › Accesibilidad › Contenido leído › Voces › Español. Descarga voces como Mónica, Paulina, Jorge o Marisol (las “Mejoradas” suenan más naturales).';
  if (/Android/.test(ua)) return 'Ajustes › Accesibilidad › Salida de texto a voz › motor de Google › Instalar datos de voz › Español. Elige variantes de España o Estados Unidos.';
  if (/Mac/.test(ua)) return 'Ajustes del Sistema › Accesibilidad › Contenido leído › Voz del sistema › Gestionar voces › Español. Descarga voces de España, México, Argentina, Colombia y Chile.';
  if (/Windows/.test(ua)) return 'Configuración › Hora e idioma › Voz › Agregar voces › Español. En Microsoft Edge además aparecen voces neuronales en línea (Elvira, Dalia, Jorge…).';
  return 'Instala voces en español desde la configuración de voz o accesibilidad de tu sistema. En Chrome y Edge suelen aparecer voces en línea adicionales.';
}
function voiceSheet(lang, after) {
  loadVoices();
  const list = voicesFor(lang);
  const curV = pickVoice(lang);
  const groups = new Map();
  for (const v of list) {
    const multi = /multilingual|multilingüe/i.test(v.name) && !v.lang.toLowerCase().startsWith(lang);
    const reg = multi ? 'MULTI' : (v.lang.split(/[-_]/)[1] || '').toUpperCase();
    if (!groups.has(reg)) groups.set(reg, []);
    groups.get(reg).push(v);
  }
  const order = [...groups.keys()].sort((a, b) => (a === 'MULTI') - (b === 'MULTI') || groups.get(b).length - groups.get(a).length);
  const label = (r) => (r === 'MULTI' ? ['🌐', 'Multilingües · también leen ' + (lang === 'en' ? 'inglés' : 'español')] : REGIONS[r] || ['🗣️', r || 'Otras']);
  const clean = (n) => n.replace(/\s*\((?:español|spanish|inglés|english)[^()]*(?:\([^()]*\))?[^()]*\)/i, '').replace(/^(Microsoft|Google)\s+/i, '').replace(/\s*\((Natural|Enhanced|Premium|Mejorada)\)/i, ' ✦').replace(/\s*-\s*(Spanish|English|Español|Inglés).*$/i, '').replace(/\s+Online/i, '').trim();
  let pitch = state.settings.pitch?.[lang] ?? 1, pick = curV?.name || '';
  openSheet(`<h3 class="sh-title">Voz del búho</h3>
    <p class="sh-text">Toca una voz para escucharla. La lectura sigue en pausa hasta que elijas.</p>
    <label class="lbl">Tono</label>
    <div class="tones">${TONES.map(([v, l]) => `<button class="${v === pitch ? 'on' : ''}" data-tone="${v}">${l}</button>`).join('')}</div>
    <div class="voice-list scroll-y">${list.length ? order.map((r) => `<div class="voice-group"><b class="vg-h">${label(r)[0]} ${label(r)[1]} <em>${groups.get(r).length}</em></b>${groups.get(r).map((v) => `<button class="voice ${curV?.name === v.name ? 'on' : ''}${!navigator.onLine && !v.localService ? ' needs-net' : ''}" data-v="${esc(v.name)}"><span><b>${esc(clean(v.name))}</b><small>${v.lang}${v.localService ? ' · sin conexión' : ' · en línea'}${curV?.name === v.name ? ' · actual' : ''}</small></span><i class="v-play">${IC.speaker}</i></button>`).join('')}</div>`).join('') : '<p class="sh-text">No hay voces para este idioma.</p>'}
      <details class="voice-help"><summary>¿Quieres más voces?</summary><p>${voiceHelp()}</p><p>Después de instalarlas, vuelve a abrir Lectio y aparecerán aquí.</p></details>
    </div>
    <div class="voice-foot"><button class="btn primary block" data-use>Usar esta voz</button></div>`, {
    cls: 'voice-sheet',
    onMount(s, close) {
      const sample = () => speakWord(lang === 'en' ? 'Hello, I am your reading owl.' : 'Hola, soy tu búho lector.', lang, { voice: pick, pitch });
      const useBtn = s.querySelector('[data-use]');
      const sync = () => { useBtn.textContent = pick ? `Usar ${clean(pick)}` : 'Usar esta voz'; useBtn.disabled = !pick; };
      sync();
      $$('[data-tone]', s).forEach((b) => (b.onclick = () => {
        pitch = +b.dataset.tone;
        $$('[data-tone]', s).forEach((x) => x.classList.toggle('on', x === b));
        sample();
      }));
      $$('[data-v]', s).forEach((b) => (b.onclick = () => {
        if (b.classList.contains('needs-net')) { toast('📴 Esta voz necesita conexión. Elige una marcada «sin conexión».', 3200); return; }
        pick = b.dataset.v;
        $$('[data-v]', s).forEach((x) => x.classList.toggle('on', x === b));
        sync(); sample();
      }));
      useBtn.onclick = () => {
        speechSynthesis?.cancel();
        if (pick) state.settings.voices[lang] = pick;
        state.settings.pitch ??= {};
        state.settings.pitch[lang] = pitch;
        save();
        close();
        toast(`🦉 Voz: ${esc(clean(pick))}`, 1800);
        setTimeout(() => after?.(), 350);
      };
    },
  });
}

function textSheet(apply) {
  openSheet(`<h3 class="sh-title">Texto</h3>
    <label class="lbl">Tamaño</label>
    <div class="size-row"><span style="font-size:14px">A</span><input type="range" min="16" max="32" value="${state.settings.fontSize}" data-fs><span style="font-size:24px">A</span></div>
    <label class="lbl">Fondo</label>
    <div class="themes">${['light', 'sepia', 'dark'].map((t) => `<button class="th th-${t} ${state.settings.theme === t ? 'on' : ''}" data-th="${t}">${t === 'light' ? 'Claro' : t === 'sepia' ? 'Sepia' : 'Noche'}</button>`).join('')}</div>`, {
    onMount(s) {
      const fs = s.querySelector('[data-fs]');
      fs.oninput = () => { state.settings.fontSize = +fs.value; apply(+fs.value, state.settings.theme); save(); };
      $$('[data-th]', s).forEach((b) => (b.onclick = () => { state.settings.theme = b.dataset.th; $$('[data-th]', s).forEach((x) => x.classList.toggle('on', x === b)); apply(state.settings.fontSize, b.dataset.th); save(); }));
    },
  });
}

// ============================================================ ESTADÍSTICAS
let statsMonth = null, statsSel = null;
function renderStats() {
  const now = new Date();
  statsMonth ??= `${now.getFullYear()}-${now.getMonth()}`;
  const [yy, mo] = statsMonth.split('-').map(Number);
  const daysIn = new Date(yy, mo + 1, 0).getDate();
  const todayK = dayKey();
  const keys = Array.from({ length: daysIn }, (_, i) => dayKey(new Date(yy, mo, i + 1)));
  if (!statsSel || !keys.includes(statsSel)) statsSel = keys.includes(todayK) ? todayK : keys[daysIn - 1];
  const vals = keys.map((k) => state.daily[k]?.words || 0);
  const max = Math.max(50, ...vals);
  const sel = state.daily[statsSel] || { words: 0, secs: 0 };
  const months = [];
  const first = Object.keys(state.daily).sort()[0];
  const start = first ? new Date(first + 'T00:00') : now;
  for (let d = new Date(now.getFullYear(), now.getMonth(), 1); d >= new Date(start.getFullYear(), start.getMonth() - 0, 1) || months.length < 1; d.setMonth(d.getMonth() - 1)) {
    months.push(`${d.getFullYear()}-${d.getMonth()}`);
    if (months.length > 12) break;
  }
  const tday = day();
  const goal = state.settings.goal;
  const minToday = Math.floor(tday.secs / 60);
  const done = state.docs.filter((d) => d.done).length;
  const st = streak();
  const last7 = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return state.daily[dayKey(d)]?.secs || 0; });
  const m7 = Math.max(60, ...last7);
  // vocabulario acumulado 14 días
  const spark = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); d.setHours(23, 59, 59); return state.words.filter((w) => w.at <= d.getTime()).length; });
  const sMax = Math.max(1, ...spark), sMin = Math.min(...spark);
  const pts = spark.map((v, i) => [i * (100 / 13), 44 - ((v - sMin) / Math.max(1, sMax - sMin)) * 36]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const tt = totals();

  view.innerHTML = `<section class="stats">
    <h1 class="page-title rise" style="--i:0">Progreso</h1>
    <div class="totals rise" style="--i:1">
      <div class="tot t-words"><span class="tot-ic">📖</span><b class="count" data-to="${tt.words}">0</b><small>Palabras totales</small></div>
      <div class="tot t-mins"><span class="tot-ic">⏱️</span><b class="count" data-to="${Math.round(tt.secs / 60)}">0</b><small>Minutos totales</small></div>
      <div class="tot t-medals"><span class="tot-ic">🏅</span><b class="count" data-to="${Object.keys(state.medals).length}">0</b><small>Medallas</small></div>
    </div>
    <div class="card big rise" style="--i:2">
      <div class="card-head"><span class="ci">${'<svg viewBox="0 0 24 24"><path d="M5 4.5C7.5 3.5 10 3.5 12 5c2-1.5 4.5-1.5 7-.5v14c-2.5-1-5-1-7 .5-2-1.5-4.5-1.5-7-.5z" fill="#3BC24A"/><path d="M12 5v14.5" stroke="#fff" stroke-width="1.5"/></svg>'}</span><b>Palabras</b>
        <label class="month"><select data-month>${months.map((m) => { const [y, mm] = m.split('-').map(Number); return `<option value="${m}" ${m === statsMonth ? 'selected' : ''}>${MONTHS[mm]}${y !== now.getFullYear() ? ' ' + y : ''}</option>`; }).join('')}</select><i></i></label>
      </div>
      <div class="kpis"><div><b class="count" data-to="${sel.words}">0</b><small>palabras</small></div><div><b>${(sel.secs / 60).toFixed(1)}</b><small>min</small></div></div>
      <div class="bars" data-bars>${keys.map((k, i) => {
        const v = vals[i], future = k > todayK;
        const h = future ? 30 + ((i * 37) % 40) : Math.max(14, (v / max) * 100);
        return `<button class="bar ${k === statsSel ? 'on' : ''} ${future ? 'future' : ''} ${v ? 'has' : ''}" data-k="${k}" ${future ? 'disabled' : ''} style="--h:${h}%;--d:${i * 25}ms">
          ${k === statsSel ? `<span class="tip">${fmt(v)}</span>` : ''}<i></i><small>${i + 1}</small></button>`;
      }).join('')}</div>
    </div>
    <div class="grid2">
      <div class="card rise" style="--i:2"><div class="card-head"><span class="ci">🔥</span><b>Minutos</b></div>
        <div class="card-split"><div><b class="count" data-to="${minToday}">0</b><small>de ${goal} min hoy</small></div>${ring(Math.min(100, (minToday / goal) * 100), '#F4511E', '#FDE3DA', 74, 9)}</div></div>
      <div class="card rise" style="--i:3"><div class="card-head"><span class="ci">📚</span><b>Lecturas</b></div>
        <div class="card-split"><div><b class="count" data-to="${done}">0</b><small>de ${state.docs.length} terminadas</small></div>${ring(state.docs.length ? (done / state.docs.length) * 100 : 0, '#13B5F5', '#D7F2FD', 74, 9)}</div></div>
      <div class="card rise" style="--i:4"><div class="card-head"><span class="ci">🌙</span><b>Racha</b></div>
        <div class="card-split"><div><b class="count" data-to="${st}">0</b><small>${st === 1 ? 'día' : 'días'}</small></div>
        <div class="mini-bars">${last7.map((s, i) => `<i class="${i === 6 ? 'on' : ''}" style="--h:${Math.max(10, (s / m7) * 100)}%;--d:${i * 50}ms"></i>`).join('')}</div></div></div>
      <div class="card rise" style="--i:5"><div class="card-head"><span class="ci">📖</span><b>Vocabulario</b></div>
        <div class="card-split"><div><b class="count" data-to="${state.words.length}">0</b><small>${state.words.length === 1 ? 'palabra' : 'palabras'}</small></div>
        <svg class="spark" viewBox="0 0 100 48" preserveAspectRatio="none"><defs><linearGradient id="spg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#22B33A" stop-opacity=".35"/><stop offset="1" stop-color="#22B33A" stop-opacity="0"/></linearGradient></defs><path d="${line} L100 48 L0 48Z" fill="url(#spg)"/><path class="spark-l" d="${line}" fill="none" stroke="#22B33A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" pathLength="1"/></svg></div></div>
    </div>
  </section>`;

  $('[data-month]').onchange = (e) => { statsMonth = e.target.value; statsSel = null; renderStats(); };
  $$('.bar:not(.future)').forEach((b) => (b.onclick = () => { statsSel = b.dataset.k; renderStats(); }));
  const sb = $('.bar.on');
  if (sb) $('[data-bars]').scrollLeft = sb.offsetLeft - $('[data-bars]').clientWidth / 2 + sb.clientWidth / 2;
  countUp();
}

function countUp() {
  $$('.count').forEach((el) => {
    const to = +el.dataset.to, t0 = performance.now(), dur = 900;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

// ============================================================ DICCIONARIO
function renderDictionary() {
  const list = state.words;
  view.innerHTML = `<section class="dictionary">
    <h1 class="page-title rise" style="--i:0">Diccionario</h1>
    <p class="page-sub rise" style="--i:1">${state.words.length} ${state.words.length === 1 ? 'palabra guardada' : 'palabras guardadas'} en tu diccionario personal</p>
    <form class="search rise" style="--i:2" data-search>
      ${IC.search}<input name="q" placeholder="Busca cualquier palabra…" autocomplete="off" enterkeyhint="search" aria-label="Palabra">
      <button class="search-btn" type="submit">Buscar</button>
    </form>
    <div class="word-list">${list.length ? list.map((w, i) => `
      <button class="word-card rise" style="--i:${i + 4};--wc:${['#FFC928', '#3E86F5', '#FF9F1A', '#C6B3F6', '#FF6B63', '#3DCB82'][i % 6]}" data-w="${w.id}">
        <div class="wc-top"><b>${esc(w.word)}</b><span class="lang-pill">${w.lang.toUpperCase()}</span></div>
        <p>${esc(w.defs[0]?.d || 'Sin definición guardada')}</p>
        ${w.docTitle ? `<small>${IC.bookmark} ${esc(w.docTitle)}</small>` : ''}
      </button>`).join('') : `<div class="empty-card rise" style="--i:4"><div class="empty-owl">${owlFace('#EFE7FF')}</div><p>Mientras lees, mantén presionada una palabra para ver su significado y guardarla aquí.</p></div>`}</div>
  </section>`;
  $('[data-search]').onsubmit = (e) => { e.preventDefault(); const q = String(new FormData(e.target).get('q')).trim(); if (q) wordSheet(q.split(/\s+/)[0], { lang: 'es' }); };
  $$('[data-w]').forEach((b) => (b.onclick = () => savedWordSheet(state.words.find((w) => w.id === b.dataset.w))));
}

function savedWordSheet(w) {
  openSheet(`<div class="dict-head"><div><span class="lang-pill">${w.lang.toUpperCase()}</span><h2 class="dict-word">${esc(w.word)}</h2><small class="dict-phon">${esc([w.phonetic, w.pos].filter(Boolean).join(' · '))}</small></div><button class="round-btn" data-say>${IC.speaker}</button></div>
    <div class="dict-body">${w.defs.length ? `<ol class="defs">${w.defs.map((d) => `<li>${esc(d.d)}${d.ex ? `<span class="ex">${esc(d.ex)}</span>` : ''}</li>`).join('')}</ol>` : '<p class="sh-text">Sin definición guardada.</p>'}</div>
    ${w.context ? `<blockquote class="dict-ctx">“${esc(w.context)}”</blockquote>` : ''}
    <small class="src">Guardada el ${new Date(w.at).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}${w.docTitle ? ' · ' + esc(w.docTitle) : ''}</small>
    <div class="sh-actions">${w.docId && state.docs.some((d) => d.id === w.docId) ? `<a class="btn ghost" href="#/leer/${w.docId}">Abrir documento</a>` : ''}<button class="btn danger-ghost" data-del>Quitar</button></div>`, {
    onMount(s, close) {
      s.querySelector('[data-say]').onclick = () => speakWord(w.word, w.lang);
      s.querySelector('[data-del]').onclick = () => { state.words = state.words.filter((x) => x !== w); save(); close(); renderDictionary(); };
    },
  });
}

// ============================================================ PERFIL
function renderProfile() {
  const tt = totals();
  const level = 1 + Math.floor(tt.words / 2000);
  const lvlP = ((tt.words % 2000) / 2000) * 100;
  const earned = MEDALS.filter((m) => state.medals[m.id]).sort((a, b) => state.medals[b.id] - state.medals[a.id]);
  const titles = ['Polluelo lector', 'Lector curioso', 'Lector constante', 'Búho sabio', 'Gran lector', 'Leyenda de Lectio'];
  view.innerHTML = `<section class="profile">
    <div class="pf-hero rise" style="--i:0">
      <div class="pf-avatar">${owlFace('#FFC928')}</div>
      <h1>${esc(state.user.name)}</h1>
      <p class="px">NIVEL ${level} · ${titles[Math.min(titles.length - 1, level - 1)].toUpperCase()}</p>
      <div class="lvl"><i style="--p:${lvlP}%"></i></div>
      <small>${fmt(2000 - (tt.words % 2000))} palabras para el nivel ${level + 1}</small>
    </div>
    <div class="pf-stats rise" style="--i:1">
      <div><b>${state.docs.length}</b><small>Documentos</small></div>
      <div><b>${fmt(tt.words)}</b><small>Palabras</small></div>
      <div><b>${state.words.length}</b><small>Guardadas</small></div>
      <div><b>${streak()}</b><small>Racha</small></div>
    </div>
    <a class="card achv rise" style="--i:2" href="#/logros">
      <div class="achv-head"><div><b>Mis logros</b><small>${earned.length} de ${MEDALS.length} medallas</small></div><span class="go">${IC.chev}</span></div>
      <div class="achv-bar"><i style="--p:${(earned.length / MEDALS.length) * 100}%"></i></div>
      <div class="achv-row">${(earned.length ? earned.slice(0, 4) : MEDALS.slice(0, 4)).map((m, i) => `<span class="am ${state.medals[m.id] ? '' : 'locked'}" style="--i:${i}">${medalSVG(m, { sparkle: false })}</span>`).join('')}</div>
      <span class="btn primary block">Ver todas las medallas</span>
    </a>
    <div class="card settings rise" style="--i:3">
      <h3>Ajustes</h3>
      <button class="set" data-dark role="switch" aria-checked="${!!state.settings.dark}"><span>${IC.moon} Modo oscuro</span><i class="switch ${state.settings.dark ? 'on' : ''}"><i></i></i></button>
      <label class="set"><span>Nombre</span><input class="field sm" data-name value="${esc(state.user.name)}" maxlength="20"></label>
      <label class="set"><span>Meta diaria</span><select class="field sm" data-goal>${[10, 15, 20, 30, 45, 60].map((g) => `<option ${g === state.settings.goal ? 'selected' : ''} value="${g}">${g} min</option>`).join('')}</select></label>
      <button class="set" data-voice-es><span>Voz en español</span><small>${esc(pickVoice('es')?.name || 'Predeterminada')}</small></button>
      <button class="set" data-voice-en><span>Voz en inglés</span><small>${esc(pickVoice('en')?.name || 'Predeterminada')}</small></button>
      <button class="set" data-text><span>Texto del lector</span><small>${state.settings.fontSize}px · ${{ light: 'Claro', sepia: 'Sepia', dark: 'Noche' }[state.settings.theme]}</small></button>
    </div>
    <div class="card settings rise" style="--i:4">
      <h3>Respaldo</h3>
      <p class="set-note">Guarda una copia de tus documentos, palabras, estadísticas y medallas, o restáurala en otro dispositivo.</p>
      <button class="set" data-export><span>${IC.download} Exportar backup</span><small>.json</small></button>
      <button class="set" data-import><span>${IC.upload} Cargar backup</span><small>Reemplaza los datos</small></button>
      <button class="set danger" data-reset><span>Borrar todos mis datos</span></button>
    </div>
    <p class="foot px">LECTIO · v1.0</p>
  </section>`;
  $('[data-name]').onchange = (e) => { state.user.name = e.target.value.trim() || 'Lector'; save(); renderProfile(); };
  $('[data-goal]').onchange = (e) => { state.settings.goal = +e.target.value; save(); };
  $('[data-dark]').onclick = (e) => {
    state.settings.dark = !state.settings.dark;
    if (state.settings.dark && state.settings.theme === 'light') state.settings.theme = 'dark';
    if (!state.settings.dark && state.settings.theme === 'dark') state.settings.theme = 'light';
    save(); applyDark();
    e.currentTarget.setAttribute('aria-checked', state.settings.dark);
    e.currentTarget.querySelector('.switch').classList.toggle('on', state.settings.dark);
  };
  $('[data-export]').onclick = exportBackup;
  $('[data-import]').onclick = importBackup;
  $('[data-voice-es]').onclick = () => voiceSheet('es', renderProfile);
  $('[data-voice-en]').onclick = () => voiceSheet('en', renderProfile);
  $('[data-text]').onclick = () => textSheet(() => {});
  $('[data-reset]').onclick = async () => {
    if (await confirmSheet('¿Borrar todo?', 'Se eliminarán tus documentos, palabras, estadísticas y medallas de este dispositivo.', 'Borrar todo')) {
      await resetAll();
      location.replace(location.pathname + '#/');
      setTimeout(() => location.reload(), 50);
    }
  };
}

// ============================================================ modo oscuro y respaldo
function applyDark() {
  document.body.classList.toggle('dark', !!state.settings.dark);
  $('meta[name=theme-color]').content = state.settings.dark ? '#101015' : '#F7F5EE';
}

async function exportBackup() {
  const name = `lectio-backup-${dayKey()}.json`;
  const touch = matchMedia('(pointer:coarse)').matches;
  // escritorio: elegir dónde guardar antes de preparar el archivo (necesita el clic del usuario)
  let handle = null;
  if (window.showSaveFilePicker && !touch) {
    try { handle = await showSaveFilePicker({ suggestedName: name, types: [{ description: 'Backup de Lectio', accept: { 'application/json': ['.json'] } }] }); }
    catch (e) { if (e.name === 'AbortError') return; handle = null; }
  }
  const contents = {};
  const toData = (b) => new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  for (const d of state.docs) {
    const c = await idbGet('doc:' + d.id);
    if (c?.images) c.images = await Promise.all(c.images.map(async (im) => (im.blob ? { at: im.at, alt: im.alt, data: await toData(im.blob) } : im)));
    contents[d.id] = c;
  }
  const data = { app: 'lectio', version: 1, exportedAt: new Date().toISOString(), state, contents };
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const done = () => toast('💾 Backup guardado');
  if (handle) {
    try { const w = await handle.createWritable(); await w.write(blob); await w.close(); done(); }
    catch { toast('No se pudo guardar el backup. Inténtalo de nuevo.'); }
    return;
  }
  // teléfono: menú para compartir («Guardar en Archivos», Drive…); el aviso sale solo si se guardó
  const file = new File([blob], name, { type: 'application/json' });
  if (touch && navigator.canShare?.({ files: [file] })) {
    const share = async () => {
      try { await navigator.share({ files: [file], title: 'Backup de Lectio' }); done(); return true; }
      catch (e) { if (e.name === 'AbortError') return true; if (e.name === 'NotAllowedError') return false; throw e; }
    };
    try {
      if (await share()) return;
      // el navegador pide un toque nuevo después de preparar el archivo
      if (await confirmSheet('Backup listo', 'Tu copia está preparada. Elige dónde guardarla.', 'Guardar')) await share();
      return;
    } catch {}
  }
  // otros navegadores: el archivo se guarda directo en Descargas
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  setTimeout(() => toast('💾 Backup guardado en Descargas'), 700);
}

function importBackup() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json,.json';
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    let data;
    try { data = JSON.parse(await file.text()); } catch { toast('Ese archivo no es un backup válido.'); return; }
    if (data?.app !== 'lectio' || data.state?.v !== 1 || !Array.isArray(data.state.docs)) { toast('Ese archivo no es un backup de Lectio.'); return; }
    const ok = await confirmSheet('¿Cargar backup?', `Se reemplazarán tus datos actuales por ${data.state.docs.length} documentos y ${data.state.words?.length || 0} ${data.state.words?.length === 1 ? 'palabra' : 'palabras'} del ${new Date(data.exportedAt).toLocaleDateString('es-MX')}.`, 'Cargar');
    if (!ok) return;
    for (const d of state.docs) await idbDel('doc:' + d.id);
    for (const [id, c] of Object.entries(data.contents || {})) {
      if (!c?.paras) continue;
      if (c.images) c.images = await Promise.all(c.images.map(async (im) => (im.data ? { at: im.at, alt: im.alt, blob: await dataUrlToBlob(im.data) } : im)));
      await idbSet('doc:' + id, c);
    }
    for (const k of Object.keys(state)) delete state[k];
    Object.assign(state, data.state);
    save(true);
    applyDark();
    toast('✅ Backup cargado');
    renderProfile();
  };
  input.click();
}

// ============================================================ LOGROS
let medalFilter = 'all';
function renderMedals() {
  const won = (m) => !!state.medals[m.id];
  const list = MEDALS.filter((m) => medalFilter === 'all' || (medalFilter === 'won' ? won(m) : !won(m)));
  const n = MEDALS.filter(won).length;
  const idx = { all: 0, won: 1, todo: 2 }[medalFilter];
  view.innerHTML = `<section class="medals">
    <header class="fv-head"><a class="round-btn" href="#/perfil" aria-label="Volver al perfil">${IC.back}</a><span class="px">PERFIL / LOGROS</span></header>
    <h1 class="page-title rise" style="--i:0">Logros</h1>
    <p class="page-sub rise" style="--i:1">Has ganado <b>${n}</b> de ${MEDALS.length} medallas</p>
    <div class="seg slide rise" style="--i:2;--idx:${idx}"><i class="seg-ind"></i>${[['all', 'Todas', MEDALS.length], ['won', 'Ganadas', n], ['todo', 'Por ganar', MEDALS.length - n]].map(([k, l, c]) => `<button class="${medalFilter === k ? 'on' : ''}" data-mf="${k}">${l} <em>${c}</em></button>`).join('')}</div>
    <div class="medal-grid">${list.length ? list.map((m, i) => {
      const [c, t] = m.prog();
      return `<button class="medal ${won(m) ? 'won' : 'locked'}" style="--i:${i}" data-m="${m.id}">
        <div class="medal-art">${medalSVG(m)}${won(m) ? '' : `<span class="lock">${IC.lock}</span>`}</div>
        <b>${esc(m.name)}</b>
        ${won(m) ? `<small>${new Date(state.medals[m.id]).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}</small>` : `<span class="m-prog"><i style="width:${Math.min(100, (c / t) * 100)}%"></i></span><small>${fmt(Math.min(c, t))} / ${fmt(t)}</small>`}
      </button>`;
    }).join('') : `<div class="empty-card"><p>${medalFilter === 'won' ? 'Todavía no ganas medallas. ¡Empieza a leer!' : '¡Increíble! Ganaste todas las medallas.'}</p></div>`}</div>
  </section>`;
  $$('[data-mf]').forEach((b) => (b.onclick = () => { medalFilter = b.dataset.mf; renderMedals(); }));
  $$('[data-m]').forEach((b) => (b.onclick = () => medalDetail(MEDALS.find((m) => m.id === b.dataset.m))));
}

function medalDetail(m) {
  const won = !!state.medals[m.id];
  const [c, t] = m.prog();
  openSheet(`<div class="md-stage ${won ? 'won' : 'locked'}"><div class="md-rays"></div><div class="md-art">${medalSVG(m, { size: 'xl' })}</div></div>
    <h2 class="md-name">${esc(m.name)}</h2>
    <p class="md-desc">${esc(m.desc)}</p>
    ${won ? `<p class="md-date px">GANADA EL ${new Date(state.medals[m.id]).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}</p>` : `<div class="m-prog lg"><i style="width:${Math.min(100, (c / t) * 100)}%"></i></div><p class="md-date px">${fmt(Math.min(c, t))} / ${fmt(t)}</p>`}
    <button class="btn primary block" data-close>${won ? '¡Genial!' : 'A por ella'}</button>`, {
    cls: 'medal-sheet',
    onMount(s) { if (won) setTimeout(() => burst(s.querySelector('.md-art'), 26), 450); },
  });
}

// ============================================================ arranque
addEventListener('hashchange', route);
await seed();
applyDark();
streak();
route();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
  // prepara el modo sin conexión en segundo plano
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
  setTimeout(() => idle(async () => {
    try { await navigator.storage?.persist?.(); } catch {}
    const st = await offlineCheck();
    if (st !== 'ready' && navigator.onLine) prepareOffline();
  }), 4000);
}
if (!navigator.onLine) document.body.classList.add('is-offline');
