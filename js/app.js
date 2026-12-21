import { state, save, uid, dayKey, day, totals, streak, idbGet, idbSet, idbDel, resetAll, FOLDER_COLORS } from './store.js?v=5';
import { owl, owlFace } from './owl.js?v=5';
import { MEDALS, medalSVG, evaluateMedals } from './medals.js?v=5';
import { SAMPLES } from './samples.js?v=5';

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
  dict: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20"/></svg>',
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

async function createDoc({ title, paras, type, source, folderId, lang }) {
  paras = paras.map((p) => p.replace(/\s+/g, ' ').trim()).filter((p) => p.length > 0);
  if (!paras.length) throw new Error('No se encontró texto legible.');
  const id = uid();
  const wordCount = paras.reduce((n, p) => n + p.split(' ').length, 0);
  const doc = { id, title: title || 'Sin título', type, source: source || '', folderId: folderId || state.folders[0].id, lang: lang || detectLang(paras.join(' ')), wordCount, pos: 0, createdAt: Date.now(), lastOpened: 0, done: false };
  await idbSet('doc:' + id, { paras });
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

// ---------- PDF
let pdfjs;
async function loadPdfjs() {
  if (!pdfjs) {
    pdfjs = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
  }
  return pdfjs;
}

// ---------- OCR (texto dentro de imágenes)
let ocrWorker = null;
async function getOcr(onProgress) {
  if (!window.Tesseract) {
    await new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'; sc.onload = ok; sc.onerror = () => ko(new Error('No se pudo cargar el lector de imágenes. Revisa tu conexión.')); document.head.append(sc); });
  }
  if (!ocrWorker) {
    onProgress?.('Preparando el lector de imágenes…');
    ocrWorker = await Tesseract.createWorker(['spa', 'eng'], 1, { logger: (m) => { if (m.status === 'recognizing text') ocrWorker?._onp?.(m.progress); } });
  }
  return ocrWorker;
}
async function ocrLines(img, onPct) {
  const w = await getOcr();
  w._onp = onPct;
  const { data } = await w.recognize(img);
  w._onp = null;
  state.counters.ocr = (state.counters.ocr || 0) + 1;
  return (data.text || '').split('\n');
}
async function fileToCanvas(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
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
    end() { push(); return paras; },
  };
}

async function extractPdf(file, onProgress) {
  const lib = await loadPdfjs();
  const pdf = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
  const out = lineFeeder();
  let ocrPages = 0;
  for (let p = 1; p <= pdf.numPages; p++) {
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
    let hasImage = false;
    if (chars < 200) {
      try {
        const ops = await page.getOperatorList();
        const IMG = [lib.OPS.paintImageXObject, lib.OPS.paintInlineImageXObject, lib.OPS.paintImageXObjectRepeat, lib.OPS.paintJpegXObject].filter(Boolean);
        hasImage = ops.fnArray.some((f) => IMG.includes(f));
      } catch {}
    }
    if (chars < 25 || (hasImage && chars < 200)) {
      onProgress?.(p, pdf.numPages, 'ocr', 0);
      const vp1 = page.getViewport({ scale: 1 });
      const scale = Math.min(3, 2200 / Math.max(vp1.width, vp1.height));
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
  return { title, paras, ocrPages };
}

async function extractImages(files, onProgress) {
  const out = lineFeeder();
  for (let i = 0; i < files.length; i++) {
    onProgress?.(i + 1, files.length, 0);
    const c = await fileToCanvas(files[i]);
    out.feed(await ocrLines(c, (k) => onProgress?.(i + 1, files.length, k)));
  }
  const title = files[0].name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ');
  return { title: files.length > 1 ? `${title} (+${files.length - 1})` : title, paras: out.end() };
}

function pickPdf(folderId) {
  const input = $('#file-pdf');
  input.value = '';
  input.onchange = async () => {
    const files = [...input.files];
    if (!files.length) return;
    const pdfFile = files.find((f) => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name));
    const images = files.filter((f) => /^image\//.test(f.type));
    const t = toast(`<span class="spin"></span> ${pdfFile ? 'Leyendo PDF…' : 'Leyendo imagen…'}`, 600000);
    const pc = (k) => (k ? ` · ${Math.round(k * 100)}%` : '');
    try {
      let res, type;
      if (pdfFile) {
        res = await extractPdf(pdfFile, (p, n, mode, k) => (t.innerHTML = `<span class="spin"></span> ${mode === 'ocr' ? `Leyendo la imagen de la página ${p} de ${n}${pc(k)}` : `Procesando página ${p} de ${n}`}`));
        type = 'pdf';
      } else if (images.length) {
        res = await extractImages(images, (i, n, k) => (t.innerHTML = `<span class="spin"></span> Leyendo texto de la imagen${n > 1 ? ` ${i} de ${n}` : ''}${pc(k)}`));
        type = 'image';
      } else throw new Error('Elige un PDF o una imagen.');
      const doc = await createDoc({ title: res.title, paras: res.paras, type, source: (pdfFile || images[0]).name, folderId: folderId || 'f-leer' });
      t.remove();
      toast(type === 'image' ? '🖼️ Texto de la imagen añadido a tu biblioteca' : res.ocrPages ? `📄 PDF añadido · ${res.ocrPages} ${res.ocrPages === 1 ? 'página leída' : 'páginas leídas'} desde imagen` : '📄 PDF añadido a tu biblioteca', 3500);
      location.hash = '#/leer/' + doc.id;
    } catch (e) {
      t.remove();
      console.error(e);
      toast('No se pudo leer el archivo. ' + esc(e.message || ''), 4500);
    }
  };
  input.click();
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
      const paras = mdToParas(body);
      if (paras.length) return { title: title || new URL(url).hostname, paras };
    }
  } catch {}
  const r = await fetch(url);
  const html = await r.text();
  const d = new DOMParser().parseFromString(html, 'text/html');
  const root = d.querySelector('article, main') || d.body;
  const paras = $$('h1, h2, h3, p, li', root).map((e) => e.textContent.replace(/\s+/g, ' ').trim()).filter((t) => t.split(' ').length >= 4);
  return { title: d.title || new URL(url).hostname, paras };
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
        const f = new FormData(e.target);
        let url = String(f.get('url')).trim();
        if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
        const btn = e.target.querySelector('button');
        btn.disabled = true;
        btn.innerHTML = '<span class="spin"></span> Extrayendo texto…';
        try {
          const { title, paras } = await fetchLink(url);
          const doc = await createDoc({ title, paras, type: 'link', source: url, folderId: f.get('folder') });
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
  cache.set(key, res);
  return res;
}

const cleanWord = (t) => t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

function speakWord(word, lang) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(word);
  u.lang = lang === 'en' ? 'en-US' : 'es-MX';
  const v = pickVoice(lang);
  if (v) u.voice = v;
  u.pitch = state.settings.pitch?.[lang] ?? 1;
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
function voicesFor(lang) {
  const seen = new Set();
  return voices.filter((v) => (v.lang.toLowerCase().replace('_', '-').startsWith(lang) || /multilingual|multilingüe/i.test(v.name)) && !seen.has(v.name) && seen.add(v.name));
}
function pickVoice(lang) {
  if (!voices.length) loadVoices();
  const pref = state.settings.voices[lang];
  const list = voicesFor(lang);
  return list.find((v) => v.name === pref) || list.find((v) => /natural|premium|enhanced|google/i.test(v.name) && v.localService) || list.find((v) => v.localService) || list[0] || null;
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
        <div class="mini-list">${cont.slice(1, 4).map((doc, i) => `
          <a class="mini-doc rise" style="--i:${9 + i}" href="#/leer/${doc.id}">
            ${ring(pct(doc), color(folderOf(doc.folderId)).c, '#0000000d', 42, 5)}
            <div class="mini-txt"><b>${esc(doc.title)}</b><small>${pct(doc)}% · ${doc.type === 'pdf' ? 'PDF' : doc.type === 'link' ? 'Enlace' : doc.type === 'image' ? 'Imagen' : 'Texto'}</small></div>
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
      <button class="new-opt pdf" data-o="pdf"><span>${IC.pdf}</span><b>Subir PDF o imagen</b><small>Leo también el texto dentro de fotos y escaneos</small></button>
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
    <div class="resume-top"><span class="type-chip">${doc.type === 'pdf' ? IC.pdf + ' PDF' : doc.type === 'link' ? IC.link + ' ENLACE' : doc.type === 'image' ? IC.image + ' IMAGEN' : IC.text + ' TEXTO'}</span><span class="px small">${f.emoji} ${esc(f.name)}</span></div>
    <h4>${esc(doc.title)}</h4>
    <div class="resume-bar"><i style="--p:${p}%"></i></div>
    <div class="resume-foot"><span class="dot-num sm">${p}%</span><small>palabra ${fmt(doc.pos || 0)} de ${fmt(doc.wordCount)}</small><span class="resume-play">${IC.play}</span></div>
  </a>`;
}

// ============================================================ BIBLIOTECA
function folderCard(f, i) {
  const docs = state.docs.filter((d) => d.folderId === f.id).sort((a, b) => (b.lastOpened || b.createdAt) - (a.lastOpened || a.createdAt));
  const c = color(f);
  const papers = docs.slice(0, 3);
  const rot = [-9, 3, 11], xs = ['4%', '26%', '48%'];
  return `<a class="folder pop-up" style="--i:${i};--c:${c.c};--cd:${c.d}" href="#/biblioteca/${f.id}" data-fid="${f.id}">
    <div class="f-back"></div>
    <div class="f-papers">${(papers.length ? papers : [null, null]).map((d, k) => `
      <div class="paper ${d ? '' : 'ghost'}" style="--r:${rot[k]}deg;left:${xs[k]};--k:${k}">
        ${d ? `<i class="p-type ${d.type}">${d.type === 'pdf' ? 'PDF' : d.type === 'link' ? 'WEB' : d.type === 'image' ? 'IMG' : 'TXT'}</i><b>${esc(d.title)}</b><span class="p-lines"><i></i><i></i><i></i></span><span class="p-prog"><i style="width:${pct(d)}%"></i></span>` : '<span class="p-lines"><i></i><i></i><i></i></span>'}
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
      <button class="chip" data-pdf>${IC.pdf} Subir PDF o imagen</button>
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
    <div class="lib-actions rise" style="--i:1"><button class="chip" data-pdf>${IC.pdf} Subir PDF o imagen</button><button class="chip" data-link>${IC.link} Añadir enlace</button></div>
    <div class="doc-list">${docs.length ? docs.map((d, i) => `
      <div class="doc-row rise" style="--i:${i + 2}">
        <a class="doc-main" href="#/leer/${d.id}">
          <span class="doc-ic ${d.type}">${d.type === 'pdf' ? IC.pdf : d.type === 'link' ? IC.link : d.type === 'image' ? IC.image : IC.text}</span>
          <div class="doc-txt"><b>${esc(d.title)}</b><small>${d.done ? '✓ Terminado' : d.lastOpened ? `${pct(d)}% leído` : 'Sin empezar'} · ${fmt(d.wordCount)} palabras</small><span class="doc-bar"><i style="width:${pct(d)}%"></i></span></div>
        </a>
        <button class="icon-btn" data-menu="${d.id}" aria-label="Opciones">${IC.more}</button>
      </div>`).join('') : `<div class="empty-card rise" style="--i:2"><p>Esta carpeta está vacía. Sube un PDF o añade un enlace.</p></div>`}</div>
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
  content.paras.forEach((p, pi) => p.split(' ').forEach((t) => t && words.push({ t, p: pi })));
  doc.wordCount = words.length;
  const isEnd = (t) => /[.!?…]["”»)\]]*$/.test(t);
  let pages = [[0, words.length]];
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
      <button class="round-btn" data-aa aria-label="Texto">Aa</button>
    </header>
    <h1 class="rd-h1 rise" style="--i:0">${esc(doc.title)}</h1>
    <div class="bot rise" style="--i:1">
      <div class="bot-owl">${owlFace('#FFE7B8')}</div>
      <div class="bot-bubble" data-bot>Toca ▶ y leo contigo. Mantén presionada una palabra para ver su significado.</div>
    <div class="kbd-help"><b>Atajos</b><span><kbd>Espacio</kbd> leer / pausa</span><span><kbd>←</kbd><kbd>→</kbd> frase</span><span><kbd>+</kbd><kbd>−</kbd> velocidad</span><span><kbd>Re Pág</kbd><kbd>Av Pág</kbd> página</span><span>Clic derecho en una palabra: diccionario</span></div>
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

  const text = $('[data-text]'), bot = $('[data-bot]'), range = $('[data-range]');

  function renderPage(p) {
    page = Math.max(0, Math.min(pages.length - 1, p));
    const [a, b] = pages[page];
    let html = '', para = -1;
    for (let i = a; i < b; i++) {
      if (words[i].p !== para) { if (para !== -1) html += '</p>'; html += `<p style="--pi:${Math.min(i - a, 30)}">`; para = words[i].p; }
      html += `<span class="w${i < cur ? ' read' : ''}${i === cur ? ' cur' : ''}" data-i="${i}">${esc(words[i].t)}</span> `;
    }
    text.innerHTML = html + '</p>';
    text.classList.remove('turn'); void text.offsetWidth; text.classList.add('turn');
    const book = layout() === 'book';
    $('.rd-h1').hidden = book && page > 0;
    $('.rd-pager').hidden = !book || pages.length < 2;
    if (book) scrollTo(0, 0);
    $('[data-pg]').textContent = `${page + 1} / ${pages.length}`;
    $('[data-pp]').disabled = page === 0;
    $('[data-np]').disabled = page === pages.length - 1;
    updateMeta();
  }

  function updateMeta() {
    const p = Math.round((cur / Math.max(1, words.length - 1)) * 100);
    $('[data-meta]').textContent = `${doc.type === 'pdf' ? 'PDF' : doc.type === 'link' ? 'ENLACE' : doc.type === 'image' ? 'IMAGEN' : 'TEXTO'} · ${layout() === 'book' ? `PÁG ${page + 1}/${pages.length}` : `${fmt(words.length)} PALABRAS`}`;
    $('[data-pc]').textContent = (doc.done && cur === 0 ? 100 : p) + '%';
    const mins = Math.max(0, Math.round((words.length - cur) / (165 * state.settings.rate)));
    $('[data-left]').textContent = mins ? `≈ ${mins} min restantes` : 'casi terminas';
    if (!range.matches(':active')) { range.value = Math.round((cur / Math.max(1, words.length - 1)) * 1000); range.style.setProperty('--p', range.value / 10 + '%'); }
  }

  let lastScroll = 0;
  function setCur(i, { count = true } = {}) {
    if (i < 0 || i >= words.length) return;
    if (count && playing && i === lastCounted + 1) { day().words++; }
    if (playing) lastCounted = i;
    const prev = cur;
    cur = i;
    doc.pos = i;
    if (i < pages[page][0] || i >= pages[page][1]) renderPage(pageOf(i));
    else {
      text.querySelector('.cur')?.classList.remove('cur');
      if (i === prev + 1) text.querySelector(`[data-i="${prev}"]`)?.classList.add('read');
      else $$('.w', text).forEach((s) => s.classList.toggle('read', +s.dataset.i < i));
    }
    const el = text.querySelector(`[data-i="${i}"]`);
    if (el) {
      el.classList.add('cur');
      const r = el.getBoundingClientRect();
      const now = performance.now();
      if (layout() === 'scroll' && (r.top < 120 || r.bottom > innerHeight - 220) && now - lastScroll > 400) { lastScroll = now; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }
    updateMeta();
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
    const go = () => t === token && synth.speak(u);
    if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(go, 80); } else go();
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
    speakFrom(cur);
  }

  function stop(msg) {
    playing = false;
    token++;
    clearEst();
    clearInterval(secTimer); clearInterval(saveTimer);
    if (synth) synth.cancel();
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
  $('[data-voice]').onclick = () => voiceSheet(lang, () => playing && speakFrom(cur));
  let fsT;
  $('[data-aa]').onclick = () => textSheet((fs, th) => { text.style.setProperty('--fs', fs + 'px'); $('.reader').className = `reader theme-${th}${playing ? ' speaking' : ''}`; clearTimeout(fsT); fsT = setTimeout(relayout, 200); });
  $('[data-back]').onclick = () => (history.length > 1 ? history.back() : (location.hash = '#/home'));

  // tocar = leer desde aquí · mantener = diccionario
  text.addEventListener('click', (e) => { const w = e.target.closest('.w'); if (w) jump(+w.dataset.i); });
  attachLongPress(text, '.w', (el) => {
    const i = +el.dataset.i;
    const s = sentenceStart(i);
    let k = i; while (k < words.length - 1 && !isEnd(words[k].t) && words[k + 1].p === words[k].p) k++;
    const ctx = words.slice(s, Math.min(k + 1, s + 30)).map((w) => w.t).join(' ');
    el.classList.add('looked');
    if (playing) stop('En pausa mientras consultas el diccionario.');
    wordSheet(words[i].t, { lang, doc, context: ctx, onReadFrom: () => { jump(i); play(); } });
  });

  // ---- paginación: cada página es exactamente lo que cabe en la pantalla de lectura
  function paginate() {
    if (layout() !== 'book') { pages = [[0, words.length]]; return; }
    const h1 = $('.rd-h1'), pager = $('.rd-pager'), player = $('.player');
    h1.hidden = false; pager.hidden = false;
    const meas = document.createElement('article');
    meas.className = 'rd-text rd-measure';
    meas.setAttribute('aria-hidden', 'true');
    meas.style.cssText = `--fs:${state.settings.fontSize}px;position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;width:${text.clientWidth}px`;
    let html = '', para = -1;
    for (let i = 0; i < words.length; i++) {
      if (words[i].p !== para) { if (para !== -1) html += '</p>'; html += '<p>'; para = words[i].p; }
      html += `<span class="w">${esc(words[i].t)}</span> `;
    }
    meas.innerHTML = html + '</p>';
    text.parentNode.appendChild(meas);
    const spans = meas.querySelectorAll('.w');
    const fs = state.settings.fontSize, lh = fs * 1.75;
    const prevY = scrollY; scrollTo(0, 0);
    const textTop = text.getBoundingClientRect().top;
    const bottomLimit = player.getBoundingClientRect().top - pager.offsetHeight - 36;
    const h1H = h1.offsetHeight + parseFloat(getComputedStyle(h1).marginTop) + parseFloat(getComputedStyle(h1).marginBottom);
    scrollTo(0, prevY);
    const first = Math.max(lh * 3, bottomLimit - textTop - lh * 0.3);
    const rest = Math.max(lh * 3, first + h1H);
    pages = [];
    let start = 0, top0 = spans[0]?.offsetTop || 0, limit = first;
    for (let i = 0; i < spans.length; i++) {
      const sp = spans[i];
      const bottom = sp.offsetTop + Math.max(sp.offsetHeight, lh * 0.8);
      if (i > start && bottom - top0 > limit) { pages.push([start, i]); start = i; top0 = sp.offsetTop; limit = rest; }
    }
    pages.push([start, words.length]);
    meas.remove();
  }
  function relayout() { paginate(); renderPage(pageOf(cur)); markLayout(); }
  const markLayout = () => $$('[data-layout]').forEach((b) => { const on = b.dataset.layout === layout(); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  $$('[data-layout]').forEach((b) => (b.onclick = () => {
    if (layout() === b.dataset.layout) return;
    state.settings.layout = b.dataset.layout; save();
    relayout();
    requestAnimationFrame(() => text.querySelector('.cur')?.scrollIntoView({ block: 'center' }));
  }));
  let rzT;
  const onResize = () => { clearTimeout(rzT); rzT = setTimeout(() => layout() === 'book' && relayout(), 250); };
  addEventListener('resize', onResize);

  // atajos de teclado (escritorio)
  const onKeys = (e) => {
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

  try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]); } catch {}
  if (!document.body.contains(text)) return;
  paginate();
  markLayout();
  renderPage(pageOf(cur));
  if (layout() === 'scroll') requestAnimationFrame(() => text.querySelector('.cur')?.scrollIntoView({ block: 'center' }));

  cleanup = () => { document.removeEventListener('click', outside); document.removeEventListener('keydown', onKeys); removeEventListener('resize', onResize); if (playing) stop(); else { token++; synth?.cancel(); } doc.pos = Math.min(cur, words.length); save(true); };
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
  const pitch = state.settings.pitch?.[lang] ?? 1;
  openSheet(`<h3 class="sh-title">Voz del búho</h3>
    <p class="sh-text">${list.length} ${list.length === 1 ? 'voz disponible' : 'voces disponibles'} en ${lang === 'en' ? 'inglés' : 'español'} en este dispositivo.</p>
    <label class="lbl">Tono</label>
    <div class="tones">${TONES.map(([v, l]) => `<button class="${v === pitch ? 'on' : ''}" data-tone="${v}">${l}</button>`).join('')}</div>
    <div class="voice-list scroll-y">${list.length ? order.map((r) => `<div class="voice-group"><b class="vg-h">${label(r)[0]} ${label(r)[1]} <em>${groups.get(r).length}</em></b>${groups.get(r).map((v) => `<button class="voice ${curV?.name === v.name ? 'on' : ''}" data-v="${esc(v.name)}"><b>${esc(clean(v.name))}</b><small>${v.lang}${v.localService ? ' · sin conexión' : ' · en línea'}</small></button>`).join('')}</div>`).join('') : '<p class="sh-text">No hay voces para este idioma.</p>'}
      <details class="voice-help"><summary>¿Quieres más voces?</summary><p>${voiceHelp()}</p><p>Después de instalarlas, vuelve a abrir Lectio y aparecerán aquí.</p></details>
    </div>`, {
    onMount(s, close) {
      const sample = () => speakWord(lang === 'en' ? 'Hello, I am your reading owl.' : 'Hola, soy tu búho lector.', lang);
      $$('[data-tone]', s).forEach((b) => (b.onclick = () => {
        state.settings.pitch ??= {};
        state.settings.pitch[lang] = +b.dataset.tone; save();
        $$('[data-tone]', s).forEach((x) => x.classList.toggle('on', x === b));
        sample(); after?.();
      }));
      $$('[data-v]', s).forEach((b) => (b.onclick = () => {
        state.settings.voices[lang] = b.dataset.v; save();
        $$('[data-v]', s).forEach((x) => x.classList.toggle('on', x === b));
        sample(); after?.();
      }));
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
      ${IC.dict}<input name="q" placeholder="Busca cualquier palabra…" autocomplete="off" enterkeyhint="search" aria-label="Palabra">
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
      location.hash = '#/';
      location.reload();
    }
  };
}

// ============================================================ modo oscuro y respaldo
function applyDark() {
  document.body.classList.toggle('dark', !!state.settings.dark);
  $('meta[name=theme-color]').content = state.settings.dark ? '#101015' : '#F7F5EE';
}

async function exportBackup() {
  const contents = {};
  for (const d of state.docs) contents[d.id] = await idbGet('doc:' + d.id);
  const data = { app: 'lectio', version: 1, exportedAt: new Date().toISOString(), state, contents };
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `lectio-backup-${dayKey()}.json`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('💾 Backup exportado');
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
    for (const [id, c] of Object.entries(data.contents || {})) if (c?.paras) await idbSet('doc:' + id, c);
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
}
