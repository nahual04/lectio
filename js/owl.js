// Búho lector vectorial (personaje de Lectio): estilo caricatura café con contorno, ojos grandes naranjas
let n = 0;
const O = '#3A1E3A'; // contorno

function eye(cx, cy) {
  return `<circle cx="${cx}" cy="${cy}" r="34" fill="#FBF3EA" stroke="${O}" stroke-width="4"/>
    <circle cx="${cx}" cy="${cy}" r="27" fill="url(#ir${n})" stroke="${O}" stroke-width="3"/>`;
}
function pupil(cx, cy) {
  return `<circle cx="${cx + 2}" cy="${cy + 6}" r="17" fill="#3B2A4A"/>
    <circle cx="${cx - 4}" cy="${cy}" r="7" fill="#fff"/>
    <circle cx="${cx + 8}" cy="${cy + 13}" r="3.6" fill="#8D7BAE"/>`;
}

export function owl(cls = '') {
  const i = ++n;
  return `<svg class="owl ${cls}" viewBox="0 0 320 320" role="img" aria-label="Búho leyendo">
  <defs>
    <radialGradient id="ir${i}" cx=".5" cy=".45" r=".6"><stop offset=".45" stop-color="#FFC94A"/><stop offset="1" stop-color="#EF8A12"/></radialGradient>
    <linearGradient id="bk${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6E4F"/><stop offset="1" stop-color="#E5402C"/></linearGradient>
  </defs>
  <ellipse class="owl-shadow" cx="160" cy="300" rx="104" ry="12" fill="#3A1E3A" opacity=".12"/>
  <g class="owl-body" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="160" cy="228" rx="86" ry="68" fill="#7B4B3A" stroke="${O}" stroke-width="5"/>
    <ellipse cx="160" cy="240" rx="56" ry="48" fill="#D9B89C"/>
    <path d="M56 58 Q92 74 112 88 Q160 74 208 88 Q228 74 264 58 Q262 98 248 126 Q264 170 232 196 Q160 224 88 196 Q56 170 72 126 Q58 98 56 58Z" fill="#7B4B3A" stroke="${O}" stroke-width="5"/>
    <path d="M66 70 Q90 84 104 96 L86 118 Q74 98 66 70Z M254 70 Q230 84 216 96 L234 118 Q246 98 254 70Z" fill="#A87561"/>
    <path d="M78 142 Q76 102 120 100 Q146 100 160 120 Q174 100 200 100 Q244 102 242 142 Q240 178 204 190 Q160 202 116 190 Q80 178 78 142Z" fill="#F2DFCB" stroke="${O}" stroke-width="4"/>
    <path d="M114 100 Q146 92 160 128 Q174 92 206 100 Q186 82 160 86 Q134 82 114 100Z" fill="#5E3828"/>
    <g class="owl-eyes">
      ${eye(124, 142)}${eye(196, 142)}
      <g class="owl-pupils">${pupil(124, 142)}${pupil(196, 142)}</g>
    </g>
    <path class="owl-beak" d="M149 166 L171 166 L160 186Z" fill="#F7A21B" stroke="${O}" stroke-width="4"/>
  </g>
  <g fill="#F7A21B" stroke="${O}" stroke-width="4" stroke-linejoin="round">
    <path d="M92 292 q4 -14 22 -12 q18 -2 22 12 q-6 4 -12 0 q-4 5 -10 0 q-6 5 -12 0 q-6 4 -10 0z"/>
    <path d="M184 292 q4 -14 22 -12 q18 -2 22 12 q-6 4 -12 0 q-4 5 -10 0 q-6 5 -12 0 q-6 4 -10 0z"/>
  </g>
  <g class="owl-book" stroke="${O}" stroke-width="4" stroke-linejoin="round">
    <path d="M104 202 L96 178 L120 194Z" fill="#6D3FD6"/>
    <path d="M86 204 Q124 188 160 208 Q196 188 234 204 L234 214 Q196 200 160 218 Q124 200 86 214Z" fill="#FFF3DC"/>
    <path d="M82 212 Q122 196 160 218 Q198 196 238 212 L248 276 Q202 262 160 288 Q118 262 72 276 Z" fill="url(#bk${i})"/>
    <path d="M152 216 L168 216 L168 286 Q160 290 152 286Z" fill="#FF8D6E" stroke="none"/>
    <path d="M152 230 H168 M152 238 H168" stroke="#FFC4B0" stroke-width="3"/>
  </g>
  <g fill="#7B4B3A" stroke="${O}" stroke-width="4" stroke-linejoin="round">
    <path d="M80 200 Q48 232 66 272 Q80 284 96 270 Q90 252 98 236 Q90 222 92 210Z"/>
    <path d="M240 200 Q272 232 254 272 Q240 284 224 270 Q230 252 222 236 Q230 222 228 210Z"/>
  </g>
  <g fill="none" stroke="#4E2D24" stroke-width="3" stroke-linecap="round">
    <path d="M72 238 q6 4 12 0 M74 254 q6 4 12 0 M236 238 q6 4 12 0 M234 254 q6 4 12 0"/>
  </g>
</svg>`;
}

// Cara del búho para avatares (perfil, lector y barra de navegación)
export function owlFace(bg = '#FFE7B8') {
  const i = ++n;
  return `<svg viewBox="0 0 100 100" class="owl-face"><defs><radialGradient id="fi${i}" cx=".5" cy=".45" r=".6"><stop offset=".45" stop-color="#FFC94A"/><stop offset="1" stop-color="#EF8A12"/></radialGradient></defs>
  <circle cx="50" cy="50" r="50" fill="${bg}"/>
  <g stroke="${O}" stroke-width="2.4" stroke-linejoin="round">
    <path d="M14 24 Q30 30 38 34 Q50 30 62 34 Q70 30 86 24 Q86 38 80 48 Q88 64 76 76 Q50 88 24 76 Q12 64 20 48 Q14 38 14 24Z" fill="#7B4B3A"/>
    <path d="M22 52 Q20 38 34 37 Q44 37 50 44 Q56 37 66 37 Q80 38 78 52 Q78 66 64 70 Q50 75 36 70 Q22 66 22 52Z" fill="#F2DFCB" stroke-width="2"/>
    <circle cx="36" cy="53" r="11" fill="#FBF3EA" stroke-width="2"/><circle cx="64" cy="53" r="11" fill="#FBF3EA" stroke-width="2"/>
    <circle cx="36" cy="53" r="8.5" fill="url(#fi${i})" stroke-width="1.6"/><circle cx="64" cy="53" r="8.5" fill="url(#fi${i})" stroke-width="1.6"/>
    <path d="M46 61 L54 61 L50 68Z" fill="#F7A21B" stroke-width="1.8"/>
  </g>
  <path d="M33 37 Q44 34 50 47 Q56 34 67 37 Q60 31 50 32 Q40 31 33 37Z" fill="#5E3828"/>
  <circle cx="37" cy="55" r="5.4" fill="#3B2A4A"/><circle cx="65" cy="55" r="5.4" fill="#3B2A4A"/>
  <circle cx="35" cy="52" r="2.2" fill="#fff"/><circle cx="63" cy="52" r="2.2" fill="#fff"/>
</svg>`;
}
