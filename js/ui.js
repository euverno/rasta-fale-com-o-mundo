/* =========================================================
   Rasta — UI: ícones, mascote SVG, toasts, confete, sheets
   ========================================================= */

const Icons = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  chat: '<path d="M21 11.8a8.3 8.3 0 0 1-8.3 8.3H4l2.1-3.2A8.4 8.4 0 1 1 21 11.8z"/><path d="M8.2 10h7.6M8.2 13.8h4.6"/>',
  trophy: '<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  flame: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
  speaker: '<path d="M4 9.5v5h3.5L13 19V5L7.5 9.5H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="m14.5 5-7 7 7 7"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  sparkle: '<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z"/><path d="M19 16l.5 2 2 .5-2 .5-.5 2-.5-2-2-.5 2-.5.5-2z"/>',
  send: '<path d="M21 3 3 10.5l7 3 3 7L21 3z"/><path d="m10 13.5 4-4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16v4zM13.5 6.5l4 4"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z"/>',
  play: '<path d="M8 5.2v13.6l10.5-6.8L8 5.2z" fill="currentColor" stroke="none"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.7 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.7-3.8-9S9.4 5.6 12 3z"/>',
  heart: '<path d="M12 20s-7.5-4.6-9.2-9.2A5.2 5.2 0 0 1 12 6.4a5.2 5.2 0 0 1 9.2 4.4C19.5 15.4 12 20 12 20z"/>'
};

function icon(name, size = 22) {
  return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Icons[name] || ''}</svg>`;
}

/* ---------- Mascote Rasta (SVG) ----------
   Chibi original inspirado na referência enviada (boneco/estatueta):
   cabelo prateado espetado com ahoge, faixa preta com emblema dourado
   de touro, olhos verdes grandes, capa curta preta com debrum dourado,
   túnica branca, cinto com bolsa, calça azul-escura, botas pretas e
   espadão apoiado no ombro. */

function loroSvg(head) {
  const viewBox = head ? '34 -6 176 176' : '14 -12 212 312';
  const ink = '#163A34';
  const hair = '#D7D8D3';
  const hairDark = '#8D9597';
  const skin = '#FFD7B2';
  const blush = '#FF9B87';
  const cape = '#252A31';
  const capeHi = '#363D46';
  const gold = '#E3C16B';
  const trim = '#EADCB6';
  const shirt = '#F4EFE3';
  const navy = '#2B405C';
  const brown = '#9A6636';
  const brownDark = '#6E4526';
  const steel = '#3D4650';
  const steelLight = '#C9D3D3';

  /* Emblema dourado do touro (faixa e peito) */
  const bull = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-8.5 -5.5 Q-16 -8.5 -14.5 -16.5 Q-9 -14.5 -5.5 -8.5" fill="${gold}" stroke-width="2.4"/>
      <path d="M8.5 -5.5 Q16 -8.5 14.5 -16.5 Q9 -14.5 5.5 -8.5" fill="${gold}" stroke-width="2.4"/>
      <path d="M-7.5 -6 Q0 -11.5 7.5 -6 L8.5 2.5 Q7 9.5 0 12.5 Q-7 9.5 -8.5 2.5 Z" fill="${gold}" stroke-width="2.7"/>
      <path d="M-4.8 0 L-1.4 1.6 M4.8 0 L1.4 1.6" fill="none" stroke-width="2.1"/>
      <path d="M-2.8 6.2 Q0 8 2.8 6.2 M-2 8.2 v1.6 M2 8.2 v1.6" fill="none" stroke-width="1.9"/>
    </g>`;

  return `<svg class="loro-svg" viewBox="${viewBox}" preserveAspectRatio="xMidYMid ${head ? 'slice' : 'meet'}" role="img" aria-label="Rasta, o guerreiro poliglota">
    ${head ? '' : `<ellipse cx="120" cy="291" rx="58" ry="6.5" fill="rgba(23,63,50,.15)"/>

    <!-- espadão: lâmina atrás da cabeça -->
    <g class="l-sword" transform="rotate(-27 88 178)">
      <path d="M84 162 L170 158 L186 146 L236 178 L190 203 L176 192 L84 192 Z" fill="${steel}" stroke="${ink}" stroke-width="4.6" stroke-linejoin="round"/>
      <path d="M90 187 L176 187 L190 199 L233 178" fill="none" stroke="${steelLight}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M150 163 q11 6 4 15 q-8 4 -12 -3 M168 160 q11 8 2 19" fill="none" stroke="#DCE5E4" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M84 150 L90 150 L90 204 L84 204 Z" fill="#20262D" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
    </g>

    <!-- pernas, meias e sapatos -->
    <g stroke="${ink}" stroke-width="4.2" stroke-linejoin="round">
      <rect x="95" y="268" width="17" height="14" rx="4" fill="${shirt}"/>
      <rect x="128" y="268" width="17" height="14" rx="4" fill="${shirt}"/>
      <path d="M92 240 Q89 256 92 273 L96 278 L101 273 L106 279 L113 272 Q116 256 114 240 Z" fill="${navy}"/>
      <path d="M126 240 Q124 256 128 272 L134 279 L139 273 L144 278 L148 273 Q152 256 148 240 Z" fill="${navy}"/>
      <path d="M86 281 Q86 276 94 276 L110 276 Q116 276 116 282 L117 287 Q117 292 111 292 L91 292 Q86 292 86 287 Z" fill="#20252B"/>
      <path d="M154 281 Q154 276 146 276 L130 276 Q124 276 124 282 L123 287 Q123 292 129 292 L149 292 Q154 292 154 287 Z" fill="#20252B"/>
    </g>
    <path d="M94 244 Q120 250 146 244" fill="none" stroke="#203149" stroke-width="3" stroke-linecap="round" opacity=".7"/>

    <!-- túnica branca -->
    <path d="M96 170 L144 170 L153 212 L159 240 Q120 250 81 240 L87 212 Z" fill="${shirt}" stroke="${ink}" stroke-width="4.6" stroke-linejoin="round"/>
    <path d="M85 236 Q120 246 155 236" fill="none" stroke="#CDBB92" stroke-width="3" stroke-linecap="round"/>

    <!-- pescoço -->
    <rect x="109" y="155" width="22" height="22" rx="6" fill="${skin}" stroke="${ink}" stroke-width="4.2"/>

    <!-- cinto, fivela e bolsa -->
    <path d="M86 216 Q120 223 154 216 L156 228 Q120 235 84 228 Z" fill="${brown}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="94" y="226" width="8" height="17" rx="2.5" fill="${brown}" stroke="${ink}" stroke-width="3.2"/>
    <rect x="111" y="218" width="18" height="14" rx="3.5" fill="${brownDark}" stroke="${ink}" stroke-width="3"/>
    <rect x="114" y="220.5" width="12" height="9" rx="2" fill="none" stroke="${gold}" stroke-width="2.6"/>
    <g transform="rotate(-32 152 224)"><rect x="143" y="218" width="18" height="9" rx="3.5" fill="${gold}" stroke="${ink}" stroke-width="3"/></g>
    <rect x="150" y="226" width="25" height="32" rx="5" fill="${brown}" stroke="${ink}" stroke-width="4"/>
    <path d="M150 234 Q162.5 240 175 234 L175 226 L150 226 Z" fill="#B27C46" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round"/>
    <circle cx="162.5" cy="236" r="2.8" fill="${gold}" stroke="${ink}" stroke-width="1.8"/>

    <!-- braço esquerdo (à direita na imagem) -->
    <g class="l-arm-r" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M160 184 Q176 196 176 222" stroke="${ink}" stroke-width="19"/>
      <path d="M160 184 Q176 196 176 222" stroke="${navy}" stroke-width="10.5"/>
      <path d="M166 216 L187 214 L188 229 L168 231 Z" fill="${shirt}" stroke="${ink}" stroke-width="3.8"/>
      <circle cx="179" cy="237" r="9.5" fill="${skin}" stroke="${ink}" stroke-width="4.4"/>
      <path d="M174 234 q4 4 9 1" stroke="${ink}" stroke-width="2.2"/>
    </g>

    <!-- capa curta preta com debrum dourado -->
    <g stroke-linejoin="round">
      <path d="M108 168 Q88 167 74 178 Q60 188 56 207 Q74 215 96 212 Q108 210 118 203 L112 185 Z" fill="${cape}" stroke="${ink}" stroke-width="4.6"/>
      <path d="M132 168 Q152 167 166 178 Q180 188 184 207 Q166 215 144 212 Q132 210 122 203 L128 185 Z" fill="${cape}" stroke="${ink}" stroke-width="4.6"/>
      <path d="M60 205 Q76 212 96 209 Q107 207 115 201" fill="none" stroke="${trim}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M180 205 Q164 212 144 209 Q133 207 125 201" fill="none" stroke="${trim}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M111 184 L116 201" fill="none" stroke="${trim}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M129 184 L124 201" fill="none" stroke="${trim}" stroke-width="3.2" stroke-linecap="round"/>
    </g>
    <!-- gola -->
    <path d="M100 162 Q120 172 140 162 L142 173 Q120 183 98 173 Z" fill="${cape}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M102 166 Q120 175 138 166" fill="none" stroke="${trim}" stroke-width="2.6" stroke-linecap="round"/>
    ${bull(94, 191, 0.82)}
    <circle cx="115" cy="181" r="5.6" fill="${gold}" stroke="${ink}" stroke-width="3"/>

    <!-- cabo da espada e braço direito (à esquerda na imagem) -->
    <g class="l-sword-grip" transform="rotate(-27 88 178)">
      <rect x="36" y="170" width="48" height="15" rx="6" fill="#2A3037" stroke="${ink}" stroke-width="4"/>
      <path d="M45 172 v11 M53 172 v11 M61 172 v11 M69 172 v11 M77 172 v11" stroke="#151A1F" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="33" cy="177.5" r="9" fill="#20262D" stroke="${ink}" stroke-width="4"/>
    </g>
    <g class="l-arm-l" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M78 194 Q70 195 62 190" stroke="${ink}" stroke-width="19"/>
      <path d="M78 194 Q70 195 62 190" stroke="${navy}" stroke-width="10.5"/>
      <path d="M69 182 L75 198" stroke="${ink}" stroke-width="14"/>
      <path d="M69 182 L75 198" stroke="${shirt}" stroke-width="7.5"/>
      <circle cx="61" cy="188" r="10" fill="${skin}" stroke="${ink}" stroke-width="4.4"/>
      <path d="M56 185 q4 0 7 4 M57 191 q3 1 6 0" stroke="${ink}" stroke-width="2.2"/>
    </g>`}
    <g class="l-head">
      <!-- cabelo prateado espetado (silhueta) -->
      <path d="M78 152 Q60 152 44 144 Q52 139 62 134 Q42 130 30 112 Q44 107 56 102 Q46 94 40 76 Q54 74 68 84 Q74 70 88 64 L152 64 Q166 70 172 84 Q186 74 200 76 Q194 94 184 102 Q196 107 210 112 Q198 130 178 134 Q188 139 196 144 Q180 152 162 152 L162 162 L78 162 Z" fill="${hair}" stroke="${ink}" stroke-width="4.6" stroke-linejoin="round"/>
      <g fill="none" stroke="${hairDark}" stroke-width="2.6" stroke-linecap="round" opacity=".65">
        <path d="M104 72 Q88 84 76 100"/>
        <path d="M136 72 Q152 84 164 100"/>
      </g>
      <!-- rosto -->
      <path d="M120 70 C152 70 172 90 172 118 C172 146 150 168 120 168 C90 168 68 146 68 118 C68 90 88 70 120 70 Z" fill="${skin}" stroke="${ink}" stroke-width="4.8"/>
      <ellipse cx="86" cy="137" rx="6" ry="3.4" fill="${blush}" opacity=".45"/>
      <ellipse cx="154" cy="137" rx="6" ry="3.4" fill="${blush}" opacity=".45"/>
      <!-- mecha central saindo por baixo da faixa -->
      <path d="M104 86 Q110 108 120 121 Q130 108 136 86 Z" fill="${hair}" stroke="${ink}" stroke-width="4.2" stroke-linejoin="round"/>
      <!-- faixa preta com emblema dourado -->
      <path d="M58 96 Q120 64 182 96 L184 122 Q120 90 56 122 Z" fill="${cape}" stroke="${ink}" stroke-width="4.8" stroke-linejoin="round"/>
      <path d="M64 99 Q120 71 178 99" fill="none" stroke="${capeHi}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
      ${bull(157, 99, 0.76)}
      <!-- mechas laterais (têmporas) -->
      <g fill="${hair}" stroke="${ink}" stroke-width="4.2" stroke-linejoin="round">
        <path d="M70 102 Q58 122 66 146 Q76 128 84 108 Z"/>
        <path d="M170 102 Q182 122 174 146 Q164 128 156 108 Z"/>
      </g>
      <!-- roseta de mechas no topo -->
      <g fill="${hair}" stroke="${ink}" stroke-width="4" stroke-linejoin="round">
        <path d="M119 56 Q102 58 90 62 Q102 48 121 48 Z"/>
        <path d="M123 56 Q140 58 150 62 Q140 48 121 48 Z"/>
        <path d="M117 52 Q102 42 98 24 Q112 32 124 48 Z"/>
        <path d="M123 50 Q138 32 144 24 Q142 42 128 52 Z"/>
        <path d="M115 50 Q116 30 120 14 Q126 30 126 50 Z"/>
        <path d="M117 58 Q104 66 96 84 Q112 76 122 64 Z"/>
        <path d="M125 58 Q138 66 146 84 Q130 76 122 64 Z"/>
      </g>
      <ellipse cx="121" cy="54" rx="12" ry="8.5" fill="${hair}"/>
      <!-- ahoge -->
      <path d="M121 36 Q117 17 134 7 Q143 2 151 5 Q138 11 133 23 Q130 30 129 38 Z" fill="${hair}" stroke="${ink}" stroke-width="4.2" stroke-linejoin="round"/>
      <!-- olhos verdes -->
      <g class="l-eyes-open">
        <path d="M80 120 Q90 112 112 127 Q108 139 96 139.5 Q84 139 80 120 Z" fill="#fff" stroke="${ink}" stroke-width="4.6" stroke-linejoin="round"/>
        <path d="M160 120 Q150 112 128 127 Q132 139 144 139.5 Q156 139 160 120 Z" fill="#fff" stroke="${ink}" stroke-width="4.6" stroke-linejoin="round"/>
        <g class="l-pupils">
          <circle cx="97" cy="128" r="9.6" fill="#63A943" stroke="${ink}" stroke-width="2.4"/>
          <circle cx="97" cy="130" r="6.2" fill="#98C45A"/>
          <circle cx="97" cy="127" r="3.9" fill="${ink}"/>
          <circle cx="93.5" cy="124" r="2.7" fill="#fff"/>
          <circle cx="101" cy="131.5" r="1.3" fill="#fff"/>
          <circle cx="143" cy="128" r="9.6" fill="#63A943" stroke="${ink}" stroke-width="2.4"/>
          <circle cx="143" cy="130" r="6.2" fill="#98C45A"/>
          <circle cx="143" cy="127" r="3.9" fill="${ink}"/>
          <circle cx="139.5" cy="124" r="2.7" fill="#fff"/>
          <circle cx="147" cy="131.5" r="1.3" fill="#fff"/>
        </g>
      </g>
      <g class="l-eyes-joy" fill="none" stroke="${ink}" stroke-width="5.2" stroke-linecap="round">
        <path d="M84 130 Q96 116 108 130"/><path d="M132 130 Q144 116 156 130"/>
      </g>
      <!-- sobrancelhas decididas -->
      <g class="l-brows" fill="none" stroke="#626C74" stroke-width="5" stroke-linecap="round">
        <path d="M80 114 Q93 111 108 121"/><path d="M160 114 Q147 111 132 121"/>
      </g>
      <!-- nariz -->
      <path d="M118 142 q3 2 5 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>
      <!-- boca -->
      <path class="l-mouth-idle" d="M103 152 Q118 162 134 151 Q139 147 141 148" fill="none" stroke="${ink}" stroke-width="4.4" stroke-linecap="round"/>
      <path class="l-mouth-open" d="M107 152 Q120 147 133 152 Q131 166 120 167 Q109 166 107 152 Z" fill="#8A3A3A" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
      <path class="l-mouth-sad" d="M108 161 Q120 151 132 161" fill="none" stroke="${ink}" stroke-width="4.4" stroke-linecap="round"/>
      <path class="l-sweat" d="M176 84 q7 10 0 15 q-8 -5 0 -15 z" fill="#8AD8F2" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
    </g>
  </svg>`;
}

/* ---------- Helpers ---------- */

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmt(text) {
  const safe = esc(text || '');
  return safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
}
function timeGreeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}
function levelById(id) { return LEVELS.find(l => l.id === id) || LEVELS[0]; }
function courseProgressLabel(courseId, levelId) {
  const p = levelProgress(courseId, levelId);
  if (p.passed) return 'Concluído';
  if (p.testReady) return 'Prova liberada!';
  if (p.done === 0) return 'Não iniciado';
  return `${p.done}/${p.total} desafios`;
}

const UI = {
  icon,
  loro({ mood = 'happy', wave = false, head = false, cls = '', style = '' } = {}) {
    const classes = ['loro', wave ? 'wave' : '', cls].filter(Boolean).join(' ');
    return `<div class="${classes}" data-loro data-mood="${mood}" style="${style}">${head ? loroSvg(true) : loroSvg(false)}</div>`;
  },
  esc, fmt, timeGreeting,

  toast(message, opts = {}) {
    const root = document.getElementById('toasts');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (opts.type || '');
    el.innerHTML = (opts.icon ? `<span class="toast-ico">${opts.icon}</span>` : '') + `<span>${esc(message)}</span>`;
    root.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, opts.ms || 3200);
  },

  confetti(count = 80) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.getElementById('confetti');
    if (!root) return;
    const colors = ['#FFC83D', '#FF6B4A', '#2DB87A', '#0FA3A3', '#FF8FB1', '#7B61FF', '#FFF1BF'];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      const size = 7 + Math.random() * 9;
      p.style.left = (Math.random() * 100) + 'vw';
      p.style.width = size + 'px';
      p.style.height = (size * (Math.random() > 0.5 ? 1 : 1.6)) + 'px';
      p.style.background = colors[i % colors.length];
      p.style.borderRadius = Math.random() > 0.6 ? '50%' : '2px';
      p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      p.style.setProperty('--rot', (Math.random() * 900 - 450) + 'deg');
      p.style.animationDelay = (Math.random() * 0.45) + 's';
      p.style.animationDuration = (1.9 + Math.random() * 1.4) + 's';
      root.appendChild(p);
    }
    setTimeout(() => { root.innerHTML = ''; }, 3800);
  },

  sheet(html, opts = {}) {
    const root = document.getElementById('sheetRoot');
    root.innerHTML = `<div class="sheet-backdrop" data-act="close-sheet"></div><div class="sheet ${opts.cls || ''}" role="dialog" aria-modal="true">${html}</div>`;
    root.classList.add('open');
    document.body.classList.add('no-scroll');
  },
  closeSheet() {
    const root = document.getElementById('sheetRoot');
    if (!root) return;
    root.classList.remove('open');
    root.innerHTML = '';
    document.body.classList.remove('no-scroll');
  },
  confirm({ title, text, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', danger = false, onConfirm }) {
    UI._confirmCb = onConfirm;
    UI.sheet(`<div class="sheet-handle"></div>
      <h3 class="sheet-title">${esc(title)}</h3>
      <p class="sheet-text">${esc(text)}</p>
      <div class="sheet-actions">
        <button class="btn btn-ghost" data-act="close-sheet">${esc(cancelLabel)}</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-act="confirm-sheet">${esc(confirmLabel)}</button>
      </div>`);
  },

  ring(pct, size, stroke, color, track) {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track || '#EFE6D8'}" stroke-width="${stroke}"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    </svg>`;
  },

  band(lesson) { return lesson.items.map(it => it.emoji).join(' '); }
};

/* ---------- Ações globais (delegação de cliques) ---------- */

const Actions = {};
function registerActions(obj) { Object.assign(Actions, obj); }

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
  const fn = Actions[el.dataset.act];
  if (fn) {
    e.preventDefault();
    fn(el, e);
  }
});

registerActions({
  'close-sheet': () => UI.closeSheet(),
  'confirm-sheet': () => {
    const cb = UI._confirmCb;
    UI._confirmCb = null;
    UI.closeSheet();
    if (cb) cb();
  },
  'speak': (el) => {
    const text = el.dataset.text;
    const lang = el.dataset.lang || S.profile.lang;
    const slow = el.dataset.slow === '1';
    Speech.speak(text, COURSES[lang] ? COURSES[lang].tts : lang, { slow });
  },
  'noop': () => {}
});
