// Búho lector vectorial (personaje de Lectio)
let n = 0;

export function owl(cls = '') {
  const i = ++n;
  return `<svg class="owl ${cls}" viewBox="0 0 320 320" role="img" aria-label="Búho leyendo">
  <defs>
    <linearGradient id="ob${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB84D"/><stop offset="1" stop-color="#F7892B"/></linearGradient>
    <linearGradient id="bk${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6E4F"/><stop offset="1" stop-color="#E5402C"/></linearGradient>
  </defs>
  <ellipse class="owl-shadow" cx="160" cy="294" rx="112" ry="15" fill="#EDECF4"/>
  <g class="owl-body">
    <path d="M86 96 L64 30 Q70 26 76 30 L124 72 Z" fill="#5B2C6F"/>
    <path d="M234 96 L256 30 Q250 26 244 30 L196 72 Z" fill="#5B2C6F"/>
    <path d="M160 50 C242 50 264 120 264 182 C264 252 220 286 160 286 C100 286 56 252 56 182 C56 120 78 50 160 50Z" fill="url(#ob${i})"/>
    <path d="M60 200 q-22 4 -26 26 q16 2 30 -6z M260 200 q22 4 26 26 q-16 2 -30 -6z" fill="#5B2C6F"/>
    <path d="M142 58 q8 -18 18 -4 q10 -14 18 4" fill="none" stroke="#5B2C6F" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="122" cy="130" rx="46" ry="44" fill="#FFE3B6"/>
    <ellipse cx="198" cy="130" rx="46" ry="44" fill="#FFE3B6"/>
    <g class="owl-eyes">
      <circle cx="122" cy="130" r="29" fill="#fff"/>
      <circle cx="198" cy="130" r="29" fill="#fff"/>
      <g class="owl-pupils">
        <circle cx="127" cy="141" r="10.5" fill="#1F2347"/>
        <circle cx="203" cy="141" r="10.5" fill="#1F2347"/>
        <circle cx="131" cy="137" r="3.4" fill="#fff"/>
        <circle cx="207" cy="137" r="3.4" fill="#fff"/>
      </g>
    </g>
    <g fill="none" stroke="#2B2F5B" stroke-width="7" stroke-linecap="round">
      <circle cx="122" cy="130" r="35"/>
      <circle cx="198" cy="130" r="35"/>
      <path d="M157 127 q3 -7 6 0"/>
      <path d="M87 124 L66 114"/><path d="M233 124 L254 114"/>
    </g>
    <ellipse cx="88" cy="174" rx="13" ry="8" fill="#F2614A" opacity=".35"/>
    <ellipse cx="232" cy="174" rx="13" ry="8" fill="#F2614A" opacity=".35"/>
    <path class="owl-beak" d="M149 160 Q160 153 171 160 L160 178 Z" fill="#E5402C"/>
  </g>
  <ellipse cx="116" cy="288" rx="28" ry="11" fill="#FFC857"/>
  <ellipse cx="204" cy="288" rx="28" ry="11" fill="#FFC857"/>
  <g class="owl-book">
    <path d="M104 196 L96 170 L122 186Z" fill="#6D3FD6"/>
    <path d="M86 196 Q124 180 160 200 Q196 180 234 196 L234 206 Q196 192 160 210 Q124 192 86 206Z" fill="#FFF3DC"/>
    <path d="M82 204 Q122 188 160 210 Q198 188 238 204 L248 270 Q202 256 160 282 Q118 256 72 270 Z" fill="url(#bk${i})"/>
    <path d="M152 208 L168 208 L168 280 Q160 284 152 280Z" fill="#FF8D6E"/>
    <path d="M152 222 H168 M152 230 H168" stroke="#FFC4B0" stroke-width="3"/>
  </g>
  <g fill="#F7892B">
    <path d="M78 214 q-22 20 -6 46 q14 10 26 -2 q-2 -8 -6 -12 q8 -4 4 -14 q-8 -2 -10 -6 q4 -10 -8 -12z"/>
    <path d="M242 214 q22 20 6 46 q-14 10 -26 -2 q2 -8 6 -12 q-8 -4 -4 -14 q8 -2 10 -6 q-4 -10 8 -12z"/>
  </g>
</svg>`;
}

// Cara del búho para avatar
export function owlFace(bg = '#FFC928') {
  return `<svg viewBox="0 0 100 100" class="owl-face"><circle cx="50" cy="50" r="50" fill="${bg}"/>
  <path d="M24 34 L18 14 L36 26Z M76 34 L82 14 L64 26Z" fill="#5B2C6F"/>
  <ellipse cx="50" cy="62" rx="34" ry="34" fill="#F7962F"/>
  <circle cx="37" cy="54" r="13" fill="#fff"/><circle cx="63" cy="54" r="13" fill="#fff"/>
  <circle cx="39" cy="57" r="5" fill="#1F2347"/><circle cx="65" cy="57" r="5" fill="#1F2347"/>
  <g fill="none" stroke="#2B2F5B" stroke-width="3"><circle cx="37" cy="54" r="15"/><circle cx="63" cy="54" r="15"/></g>
  <path d="M45 70 Q50 66 55 70 L50 78Z" fill="#E5402C"/></svg>`;
}
