// Original SVG portraits, drawn in code: the Lantern Keeper and the things in the tower.
// Flat shapes, ember gradients, big silhouettes that stay readable at screenshot size.

export function heroArt() {
  return `<svg viewBox="0 0 200 240" class="portrait" role="img" aria-label="The Lantern Keeper">
    <defs><radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffe9a8"/><stop offset="55%" stop-color="#ffb347"/>
      <stop offset="100%" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="100" cy="226" rx="62" ry="10" fill="#000" opacity=".45"/>
    <path d="M100 34 L138 96 L150 222 L50 222 L62 96 Z" fill="#2e4a5a"/>
    <path d="M100 34 L138 96 L144 222 L100 222 Z" fill="#24404e"/>
    <path d="M62 96 L100 78 L138 96 L132 118 L100 104 L68 118 Z" fill="#c8552e"/>
    <circle cx="100" cy="62" r="26" fill="#e8b98a"/>
    <path d="M70 58 Q100 18 130 58 L122 40 Q100 26 78 40 Z" fill="#1d323e"/>
    <circle cx="91" cy="62" r="3.4" fill="#223"/><circle cx="109" cy="62" r="3.4" fill="#223"/>
    <path d="M92 76 Q100 80 108 76" stroke="#8a5a34" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M138 110 L168 142" stroke="#e8b98a" stroke-width="11" stroke-linecap="round"/>
    <circle cx="172" cy="166" r="46" fill="url(#lampGlow)"/>
    <rect x="156" y="140" width="32" height="44" rx="7" fill="#3a2c1c" stroke="#d9a441" stroke-width="3"/>
    <path d="M172 148 Q184 164 172 178 Q160 164 172 148" fill="#ffd76a"/>
    <path d="M164 140 Q172 128 180 140" stroke="#d9a441" stroke-width="4" fill="none"/>
    <path d="M64 112 L46 168" stroke="#e8b98a" stroke-width="11" stroke-linecap="round"/>
    <rect x="30" y="162" width="30" height="40" rx="4" fill="#7a3b2e" stroke="#d9a441" stroke-width="2.5" transform="rotate(-9 45 182)"/>
    <text x="45" y="190" font-size="19" fill="#ffd76a" text-anchor="middle" transform="rotate(-9 45 182)">✦</text>
  </svg>`;
}

const ENEMY_ART = {
  imp: (h) => `<path d="M100 208 Q52 170 62 108 Q70 58 100 40 Q130 58 138 108 Q148 170 100 208Z" fill="hsl(${h} 78% 46%)"/>
    <path d="M100 196 Q70 166 78 120 Q84 86 100 70 Q116 86 122 120 Q130 166 100 196Z" fill="hsl(${h} 92% 60%)"/>
    <path d="M64 66 Q40 40 34 14 Q62 22 76 48Z" fill="#5a2c1a"/><path d="M136 66 Q160 40 166 14 Q138 22 124 48Z" fill="#5a2c1a"/>
    <circle cx="84" cy="112" r="8" fill="#fff3c4"/><circle cx="116" cy="112" r="8" fill="#fff3c4"/>
    <circle cx="84" cy="114" r="3.6" fill="#33160a"/><circle cx="116" cy="114" r="3.6" fill="#33160a"/>
    <path d="M78 146 Q100 162 122 146 L114 158 L106 148 L98 160 L90 148 L82 158Z" fill="#fff3c4"/>
    <path d="M58 150 Q30 158 24 186" stroke="hsl(${h} 78% 40%)" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M142 150 Q170 158 176 186" stroke="hsl(${h} 78% 40%)" stroke-width="13" fill="none" stroke-linecap="round"/>`,
  moth: (h) => `<ellipse cx="52" cy="96" rx="52" ry="72" fill="hsl(${h} 45% 34%)" transform="rotate(-24 52 96)"/>
    <ellipse cx="148" cy="96" rx="52" ry="72" fill="hsl(${h} 45% 40%)" transform="rotate(24 148 96)"/>
    <circle cx="46" cy="84" r="17" fill="hsl(${h} 70% 62%)" opacity=".8"/><circle cx="154" cy="84" r="17" fill="hsl(${h} 70% 68%)" opacity=".8"/>
    <ellipse cx="100" cy="128" rx="30" ry="74" fill="hsl(${h} 32% 22%)"/>
    <path d="M84 66 Q60 30 38 24 M116 66 Q140 30 162 24" stroke="hsl(${h} 60% 66%)" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="88" cy="92" r="9" fill="#e9d5ff"/><circle cx="112" cy="92" r="9" fill="#e9d5ff"/>
    <circle cx="88" cy="94" r="4" fill="#2a1240"/><circle cx="112" cy="94" r="4" fill="#2a1240"/>
    <path d="M88 150 Q100 140 112 150" stroke="#c9a7eb" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  warden: (h) => `<path d="M52 222 L58 96 Q100 66 142 96 L148 222Z" fill="hsl(${h} 30% 30%)"/>
    <path d="M58 96 Q100 66 142 96 L146 150 L54 150Z" fill="hsl(${h} 38% 38%)"/>
    <rect x="74" y="34" width="52" height="58" rx="16" fill="hsl(${h} 34% 34%)"/>
    <rect x="84" y="56" width="32" height="8" rx="4" fill="#ffd76a"/>
    <path d="M74 44 L100 16 L126 44" stroke="#8a5a34" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M30 108 Q14 168 44 214 L84 196 L80 116Z" fill="hsl(${h} 42% 26%)" stroke="#d9a441" stroke-width="3"/>
    <text x="52" y="168" font-size="30" fill="#d9a441" text-anchor="middle">⛨</text>
    <path d="M146 110 L178 76" stroke="hsl(${h} 34% 34%)" stroke-width="14" stroke-linecap="round"/>
    <path d="M178 76 L192 30 L182 74Z" fill="#c8ccd4"/>`,
  brute: (h) => `<path d="M38 222 Q30 110 74 74 Q100 56 126 74 Q170 110 162 222Z" fill="hsl(${h} 26% 24%)"/>
    <path d="M56 222 Q54 140 84 108 L116 108 Q146 140 144 222Z" fill="hsl(${h} 40% 32%)"/>
    <circle cx="100" cy="74" r="34" fill="hsl(${h} 34% 30%)"/>
    <path d="M66 58 Q44 34 30 40 Q46 66 62 76Z" fill="#d8cfc0"/><path d="M134 58 Q156 34 170 40 Q154 66 138 76Z" fill="#d8cfc0"/>
    <circle cx="87" cy="72" r="6" fill="#ffb347"/><circle cx="113" cy="72" r="6" fill="#ffb347"/>
    <path d="M80 96 Q100 86 120 96 L112 108 L104 98 L96 108 L88 98Z" fill="#e8e0d0"/>
    <path d="M42 130 Q14 176 26 216" stroke="hsl(${h} 30% 28%)" stroke-width="24" fill="none" stroke-linecap="round"/>
    <path d="M158 130 Q186 176 174 216" stroke="hsl(${h} 30% 28%)" stroke-width="24" fill="none" stroke-linecap="round"/>
    <path d="M74 140 Q100 128 126 140" stroke="#ff7a1a" stroke-width="5" fill="none" opacity=".85"/>`,
  wraith: (h) => `<path d="M100 26 Q150 60 146 140 L132 214 L116 182 L100 218 L84 182 L68 214 L54 140 Q50 60 100 26Z" fill="hsl(${h} 42% 30%)" opacity=".96"/>
    <path d="M100 44 Q134 72 132 134 L122 188 L108 160 L96 192 L84 160 L72 188 L66 134 Q64 72 100 44Z" fill="hsl(${h} 48% 40%)"/>
    <ellipse cx="100" cy="88" rx="27" ry="33" fill="#dcecf5"/>
    <circle cx="90" cy="84" r="5.5" fill="#17303e"/><circle cx="110" cy="84" r="5.5" fill="#17303e"/>
    <ellipse cx="100" cy="106" rx="7" ry="11" fill="#17303e"/>
    <path d="M56 128 Q26 142 20 172 M144 128 Q174 142 180 172" stroke="hsl(${h} 48% 36%)" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="150" r="13" fill="#d9a441"/><path d="M100 137 v-10" stroke="#d9a441" stroke-width="5"/>`,
  bell: (h) => `<path d="M100 18 L100 44" stroke="#8a6a34" stroke-width="9"/>
    <path d="M100 40 Q146 52 152 128 L162 186 L38 186 L48 128 Q54 52 100 40Z" fill="hsl(${h} 52% 38%)"/>
    <path d="M100 40 Q146 52 152 128 L158 170 L100 170Z" fill="hsl(${h} 58% 30%)"/>
    <rect x="30" y="182" width="140" height="17" rx="8" fill="hsl(${h} 60% 46%)"/>
    <circle cx="100" cy="216" r="15" fill="#5a4632"/>
    <path d="M64 74 L84 108 L72 140" stroke="#2e2114" stroke-width="5" fill="none"/>
    <circle cx="82" cy="112" r="8" fill="#ffe9a8"/><circle cx="120" cy="112" r="8" fill="#ffe9a8"/>
    <circle cx="82" cy="114" r="3.6" fill="#2e2114"/><circle cx="120" cy="114" r="3.6" fill="#2e2114"/>
    <path d="M76 152 Q100 140 126 152" stroke="#2e2114" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M48 128 Q20 150 18 190 M152 128 Q180 150 182 190" stroke="hsl(${h} 52% 34%)" stroke-width="15" fill="none" stroke-linecap="round"/>`,
};

export function enemyArt(def) {
  const draw = ENEMY_ART[def.art] || ENEMY_ART.imp;
  return `<svg viewBox="0 0 200 240" class="portrait" role="img" aria-label="${def.name}">
    <ellipse cx="100" cy="226" rx="60" ry="10" fill="#000" opacity=".45"/>${draw(def.hue)}</svg>`;
}
