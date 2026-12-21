// Medallas de logros, dibujadas en SVG
import { state, totals, streak } from './store.js';

const PAL = {
  blue:    ['#5B97FF', '#2C63D9', '#1E4DB5', '#FFB020'],
  amber:   ['#FFC93D', '#E59A0B', '#F07C1A', '#5B2C6F'],
  green:   ['#45D08E', '#1E9E62', '#14804E', '#FF6B6B'],
  teal:    ['#34CDD2', '#14989D', '#0E7B80', '#FFC23D'],
  purple:  ['#B197FC', '#7C5CE6', '#5B3FC4', '#FF8FB1'],
  pink:    ['#FF9CBC', '#E85D8A', '#C93C6C', '#4F8CFF'],
  orange:  ['#FF9C52', '#E8691C', '#C2500F', '#2B2F5B'],
  gold:    ['#FFDA5C', '#E0A800', '#B07F06', '#E8432E'],
  red:     ['#FF7363', '#E0402E', '#B32B1D', '#FFC23D'],
  crimson: ['#F75F76', '#C9304A', '#99203A', '#FFD54A'],
  indigo:  ['#7886FF', '#3E4BD1', '#2B3399', '#FFD54A'],
  yellow:  ['#FFE36B', '#F2B600', '#E08F0A', '#FF6B5B'],
  cyan:    ['#64D6F7', '#1EA5D1', '#127FA6', '#FF6B6B'],
};

const ICONS = {
  book: '<path d="M2.5 5.2C5 3.8 8.4 3.8 11 5.4V20c-2.6-1.4-6-1.4-8.5 0z M21.5 5.2C19 3.8 15.6 3.8 13 5.4V20c2.6-1.4 6-1.4 8.5 0z"/>',
  star: '<path d="M12 2.2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.3l-6 3.3 1.3-6.7-5-4.7 6.8-.8z"/>',
  moon: '<path d="M20.5 14.6A8.6 8.6 0 019.4 3.5 8.6 8.6 0 1020.5 14.6z"/>',
  sun: '<circle cx="12" cy="12" r="4.6"/><g stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M12 1.8v2.6M12 19.6v2.6M1.8 12h2.6M19.6 12h2.6M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M4.8 19.2l1.8-1.8M17.4 6.6l1.8-1.8"/></g>',
  flame: '<path d="M12.6 1.8c.8 4.2 6.4 6.3 6.4 12.4a7 7 0 01-14 0c0-3.2 1.9-5.4 3.3-6.4-.1 2.2.9 3.6 2.2 3.8-.4-4 .5-7.2 2.1-9.8z"/>',
  bolt: '<path d="M13.5 1.5L3.8 13.6h7l-1.3 8.9 9.7-12.2h-7z"/>',
  globe: '<g fill="none" stroke="#fff" stroke-width="2"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.6 12h18.8M4 7h16M4 17h16"/></g>',
  folder: '<path d="M2.5 6.2A2 2 0 014.5 4.2h4.6l2.2 2.4h8.2a2 2 0 012 2v9.6a2 2 0 01-2 2h-15a2 2 0 01-2-2z"/>',
  search: '<g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><circle cx="10.3" cy="10.3" r="6.6"/><path d="M15.3 15.3l5.6 5.6"/></g>',
  trophy: '<path d="M6.5 2.5h11v2h3.6c0 4-1.6 6.4-4.4 6.9A6 6 0 0113 15.2V18h3.5v3.5h-9V18H11v-2.8a6 6 0 01-3.7-3.8C4.5 10.9 2.9 8.5 2.9 4.5h3.6zm-1.8 4c.3 1.6 1 2.6 2 3.1-.2-1-.2-2-.2-3.1zm14.6 0h-1.8c0 1.1 0 2.1-.2 3.1 1-.5 1.7-1.5 2-3.1z"/>',
  check: '<path d="M4 12.5l5 5L20.5 6" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
  quill: '<path d="M20.8 2.6C13 3.4 7.6 8.6 5.6 16.4l-1.9 4.4 1.6.7 1.6-3.6C15 17.4 19.4 11 20.8 2.6zM8 15.4c1.4-3.6 4-6.8 7.4-8.8-2.4 2.6-4.6 5.6-6 9.2z"/>',
  clock: '<g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9.2"/><path d="M12 6.6V12l3.8 2.4"/></g>',
  gauge: '<g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M3.5 17a9 9 0 1117 0"/><path d="M12 15l5-6"/></g><circle cx="12" cy="15.2" r="2.2"/>',
  owl: '<path d="M5 3l3 3.6h8L19 3v9.5a7 7 0 01-14 0z"/><circle cx="9" cy="10.6" r="2.4" fill="#0003"/><circle cx="15" cy="10.6" r="2.4" fill="#0003"/><path d="M11 13.8h2l-1 1.8z" fill="#0003"/>',
};

const SHAPES = {
  seal: (R = 82) => poly(28, (k) => (k % 2 ? R - 7 : R)),
  burst: (R = 84) => poly(16, (k) => (k % 2 ? R - 14 : R)),
  hex: () => poly(6, () => 84, -90),
  oct: () => poly(8, () => 82, -22.5),
  circle: () => 'M100 14a82 82 0 110 164a82 82 0 110-164z',
  shield: () => 'M100 10 L172 34 C174 104 152 150 100 182 C48 150 26 104 28 34 Z',
};
function poly(n, rf, start = -90) {
  let d = '';
  for (let k = 0; k < n; k++) {
    const a = ((start + (360 / n) * k) * Math.PI) / 180, r = rf(k);
    d += (k ? 'L' : 'M') + (100 + r * Math.cos(a)).toFixed(1) + ' ' + (96 + r * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
}

export const MEDALS = [
  { id: 'first_doc', name: 'Primera página', desc: 'Abre tu primer documento', icon: 'book', shape: 'seal', pal: 'blue', tag: '1º', prog: () => [state.docs.filter((d) => d.lastOpened).length, 1] },
  { id: 'listen_1', name: 'Oído de búho', desc: 'Escucha 100 palabras con el bot', icon: 'owl', shape: 'circle', pal: 'amber', tag: '100', prog: () => [totals().words, 100] },
  { id: 'folder_1', name: 'Organizador', desc: 'Crea tu propia carpeta', icon: 'folder', shape: 'shield', pal: 'green', tag: 'NUEVA', prog: () => [state.counters.foldersCreated, 1] },
  { id: 'link_1', name: 'Explorador web', desc: 'Añade un enlace para leer', icon: 'globe', shape: 'hex', pal: 'teal', tag: 'WEB', prog: () => [state.docs.filter((d) => d.type === 'link').length, 1] },
  { id: 'lookup_1', name: 'Curioso', desc: 'Consulta una palabra en el diccionario', icon: 'search', shape: 'circle', pal: 'purple', tag: '?', prog: () => [state.counters.lookups, 1] },
  { id: 'save_1', name: 'Primera palabra', desc: 'Guarda una palabra en tu diccionario', icon: 'star', shape: 'oct', pal: 'pink', tag: '1', prog: () => [state.words.length, 1] },
  { id: 'save_10', name: 'Lexicógrafo', desc: 'Guarda 10 palabras', icon: 'quill', shape: 'shield', pal: 'crimson', tag: 'x10', prog: () => [state.words.length, 10] },
  { id: 'docs_5', name: 'Bibliotecario', desc: 'Ten 5 documentos en tu biblioteca', icon: 'folder', shape: 'hex', pal: 'orange', tag: 'x5', prog: () => [state.docs.length, 5] },
  { id: 'words_1k', name: 'Maratonista', desc: 'Lee 1,000 palabras', icon: 'bolt', shape: 'burst', pal: 'cyan', tag: '1K', prog: () => [totals().words, 1000] },
  { id: 'words_10k', name: 'Devorador de libros', desc: 'Lee 10,000 palabras', icon: 'trophy', shape: 'seal', pal: 'gold', tag: '10K', prog: () => [totals().words, 10000] },
  { id: 'finish_1', name: 'Punto final', desc: 'Termina un documento completo', icon: 'check', shape: 'seal', pal: 'green', tag: 'FIN', prog: () => [state.docs.filter((d) => d.done).length, 1] },
  { id: 'streak_3', name: 'Constancia', desc: 'Lee 3 días seguidos', icon: 'flame', shape: 'hex', pal: 'red', tag: '3 DÍAS', prog: () => [Math.max(streak(), state.counters.bestStreak), 3] },
  { id: 'streak_7', name: 'Imparable', desc: 'Lee 7 días seguidos', icon: 'flame', shape: 'burst', pal: 'crimson', tag: '7 DÍAS', prog: () => [Math.max(streak(), state.counters.bestStreak), 7] },
  { id: 'night', name: 'Búho nocturno', desc: 'Lee después de las 10 p. m.', icon: 'moon', shape: 'circle', pal: 'indigo', tag: 'NOCHE', prog: () => [Math.min(state.counters.night, 1), 1] },
  { id: 'early', name: 'Madrugador', desc: 'Lee antes de las 8 a. m.', icon: 'sun', shape: 'oct', pal: 'yellow', tag: 'ALBA', prog: () => [Math.min(state.counters.early, 1), 1] },
  { id: 'speed', name: 'Velocista', desc: 'Escucha a 1.5x o más rápido', icon: 'gauge', shape: 'shield', pal: 'blue', tag: '1.5x', prog: () => [Math.min(state.counters.fast, 1), 1] },
  { id: 'time_60', name: 'Una hora', desc: 'Acumula 60 minutos de lectura', icon: 'clock', shape: 'oct', pal: 'purple', tag: '60′', prog: () => [Math.floor(totals().secs / 60), 60] },
];

let seq = 0;
export function medalSVG(m, { size = '', sparkle = true } = {}) {
  const [c1, c2, c3, c4] = PAL[m.pal];
  const id = 'md' + ++seq;
  const shape = SHAPES[m.shape]();
  const inner = `transform="translate(100 96) scale(.84) translate(-100 -96)"`;
  const tagLen = m.tag.length;
  const fs = tagLen > 4 ? 13 : 16;
  return `<svg class="medal-svg ${size}" viewBox="0 0 200 232" aria-hidden="true">
  <defs>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
    <radialGradient id="${id}r" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}c"><path d="${shape}"/></clipPath>
  </defs>
  <g class="m-ribbons">
    <path d="M70 140 L48 222 L68 208 L82 228 L102 150Z" fill="${c3}"/>
    <path d="M130 140 L152 222 L132 208 L118 228 L98 150Z" fill="${c2}"/>
  </g>
  <path d="${shape}" fill="${c3}" transform="translate(0 5)" opacity=".55"/>
  <path d="${shape}" fill="${c2}" stroke="${c2}" stroke-width="6" stroke-linejoin="round"/>
  <path d="${shape}" fill="url(#${id}g)" ${inner}/>
  <circle cx="100" cy="96" r="50" fill="${c3}"/>
  <circle cx="100" cy="96" r="50" fill="url(#${id}r)"/>
  <circle cx="100" cy="96" r="58" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/>
  <g transform="translate(70 66) scale(2.5)" fill="#fff" class="m-icon">${ICONS[m.icon]}</g>
  <g clip-path="url(#${id}c)"><rect class="m-shine" x="-60" y="-20" width="34" height="260" fill="#fff" opacity=".35" transform="rotate(20 100 100)"/></g>
  <g class="m-banner">
    <path d="M34 150 L18 156 L26 168 L18 180 L40 178Z M166 150 L182 156 L174 168 L182 180 L160 178Z" fill="${c3}"/>
    <path d="M36 148 Q100 160 164 148 L164 176 Q100 188 36 176Z" fill="${c4}"/>
    <text x="100" y="${fs > 13 ? 172 : 171}" text-anchor="middle" font-family="Archivo, Inter, sans-serif" font-weight="900" font-style="italic" font-size="${fs}" fill="#fff" letter-spacing=".5">${m.tag}</text>
  </g>
  ${sparkle ? `<g class="m-sparkles" fill="#fff"><path d="M172 30l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="M28 54l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M168 118l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/></g>` : ''}
</svg>`;
}

// Devuelve las medallas recién desbloqueadas
export function evaluateMedals() {
  const fresh = [];
  for (const m of MEDALS) {
    if (state.medals[m.id]) continue;
    const [cur, target] = m.prog();
    if (cur >= target) { state.medals[m.id] = Date.now(); fresh.push(m); }
  }
  return fresh;
}
