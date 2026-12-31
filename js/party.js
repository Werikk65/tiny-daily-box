// Свята за рідкісністю. Усі звірятка — власні персонажі гри.

// Іскрик — дракончик (легендарні)
const DRAGON = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <path class="wing" d="M38 62 C8 30 6 58 14 74 C22 68 28 76 34 80Z" fill="#7b4dd6"/>
  <ellipse cx="50" cy="84" rx="26" ry="28" fill="#2fbfa4"/>
  <ellipse cx="55" cy="89" rx="15" ry="19" fill="#d9fbef"/>
  <path d="M44 24 L38 4 L57 20Z M68 19 L80 2 L81 27Z" fill="#ffd166"/>
  <ellipse cx="66" cy="44" rx="30" ry="27" fill="#35d0b2"/>
  <ellipse cx="88" cy="55" rx="17" ry="13" fill="#35d0b2"/>
  <circle cx="68" cy="38" r="8" fill="#24123a"/><circle cx="71" cy="35" r="3" fill="#fff"/>
  <circle cx="92" cy="50" r="2.4" fill="#17685b"/>
  <ellipse cx="93" cy="61" rx="7" ry="5" fill="#5a1836"/>
  <circle cx="60" cy="54" r="5" fill="#ff8fb3" opacity="0.8"/>
  <ellipse cx="34" cy="108" rx="13" ry="8" fill="#24a38c"/><ellipse cx="66" cy="108" rx="13" ry="8" fill="#24a38c"/>
</svg>`;

// Пломбір — пінгвін у шарфику (епічні)
const PENGUIN = `<svg viewBox="0 0 120 130" aria-hidden="true">
  <path class="wing" d="M24 62 C2 70 4 96 14 98 C20 90 26 86 30 82Z" fill="#4b3470"/>
  <path class="wing right" d="M96 62 C118 70 116 96 106 98 C100 90 94 86 90 82Z" fill="#4b3470"/>
  <ellipse cx="60" cy="72" rx="40" ry="50" fill="#5d4288"/>
  <ellipse cx="60" cy="84" rx="28" ry="35" fill="#fff3e2"/>
  <path d="M54 24 Q50 4 66 8 Q58 12 66 24Z" fill="#5d4288"/>
  <circle cx="46" cy="48" r="11" fill="#fff"/><circle cx="74" cy="48" r="11" fill="#fff"/>
  <circle cx="48" cy="49" r="6" fill="#20142e"/><circle cx="72" cy="49" r="6" fill="#20142e"/>
  <circle cx="50" cy="46" r="2.2" fill="#fff"/><circle cx="74" cy="46" r="2.2" fill="#fff"/>
  <path d="M51 59 Q60 54 69 59 Q60 70 51 59Z" fill="#ffb02e"/>
  <circle cx="34" cy="60" r="6" fill="#ff8fb3" opacity="0.75"/><circle cx="86" cy="60" r="6" fill="#ff8fb3" opacity="0.75"/>
  <path d="M28 72 Q60 90 92 72 L94 82 Q60 102 26 82Z" fill="#ff5f8f"/>
  <path d="M74 86 L90 84 L94 110 L80 112Z" fill="#ff5f8f"/>
  <ellipse cx="44" cy="122" rx="14" ry="6" fill="#ffb02e"/><ellipse cx="76" cy="122" rx="14" ry="6" fill="#ffb02e"/>
</svg>`;

// Мятка — вухате листяне зайченя (рідкісні)
const BUNNY = `<svg viewBox="0 0 120 130" aria-hidden="true">
  <path class="wing" d="M46 46 C18 30 14 6 26 4 C44 8 54 26 56 44Z" fill="#7fd36b"/>
  <path class="wing right" d="M74 46 C102 30 106 6 94 4 C76 8 66 26 64 44Z" fill="#7fd36b"/>
  <ellipse cx="60" cy="100" rx="28" ry="25" fill="#fff1cf"/>
  <ellipse cx="60" cy="66" rx="36" ry="30" fill="#fff6dc"/>
  <circle cx="46" cy="64" r="6.5" fill="#2b1d30"/><circle cx="74" cy="64" r="6.5" fill="#2b1d30"/>
  <circle cx="48" cy="62" r="2.2" fill="#fff"/><circle cx="76" cy="62" r="2.2" fill="#fff"/>
  <path d="M54 76 Q60 82 66 76" fill="none" stroke="#2b1d30" stroke-width="3" stroke-linecap="round"/>
  <circle cx="34" cy="75" r="6" fill="#ff9d8a" opacity="0.8"/><circle cx="86" cy="75" r="6" fill="#ff9d8a" opacity="0.8"/>
  <ellipse cx="44" cy="122" rx="13" ry="7" fill="#f2d99b"/><ellipse cx="76" cy="122" rx="13" ry="7" fill="#f2d99b"/>
</svg>`;

// Пушинка — пухнастий колобок (звичайні)
const PUFF = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <path d="M60 14 C68 14 70 24 78 25 C90 22 98 32 96 42 C108 48 110 60 102 68 C110 80 102 94 90 92 C88 106 74 112 62 104 C50 114 34 108 32 94 C18 96 8 82 18 70 C8 60 12 46 26 44 C22 30 34 20 46 26 C50 20 52 14 60 14Z" fill="#ffd9ea"/>
  <circle cx="46" cy="62" r="6" fill="#3a2440"/><circle cx="74" cy="62" r="6" fill="#3a2440"/>
  <circle cx="48" cy="60" r="2" fill="#fff"/><circle cx="76" cy="60" r="2" fill="#fff"/>
  <path d="M53 73 Q60 81 67 73" fill="none" stroke="#3a2440" stroke-width="3" stroke-linecap="round"/>
  <circle cx="34" cy="73" r="6" fill="#ff8fb3"/><circle cx="86" cy="73" r="6" fill="#ff8fb3"/>
</svg>`;

const FLAME = `<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 50 C40 30 70 0 120 14 C112 24 150 14 196 30 C170 40 188 48 200 54 C170 56 186 72 192 80 C150 70 130 100 92 88 C104 80 40 76 0 50Z" fill="#ff5a1f"/>
  <path d="M0 50 C38 38 66 20 112 30 C106 38 140 36 168 46 C142 52 156 62 164 68 C128 62 112 82 80 70 C88 64 36 62 0 50Z" fill="#ffab24"/>
  <path d="M0 50 C30 44 50 34 86 42 C80 48 104 46 120 54 C98 56 94 68 66 62 C58 60 24 56 0 50Z" fill="#fff1a8"/>
</svg>`;

// x/y — позиція у % екрана, a — нахил, flip — дивиться вліво
const DRAGON_SPOTS = [
  { x: 0, y: 80, a: -38, flip: false, d: 0 },
  { x: 100, y: 80, a: 38, flip: true, d: 0.12 },
  { x: 0, y: 44, a: -4, flip: false, d: 0.3 },
  { x: 100, y: 30, a: -8, flip: true, d: 0.42 },
  { x: 8, y: 12, a: 28, flip: false, d: 0.55 },
  { x: 92, y: 62, a: 14, flip: true, d: 0.65 },
];

// blocking: чекаємо закінчення (тицьк пропускає); інакше звірята просто визирають
const PARTIES = {
  legendary: { ms: 3000, blocking: true, title: 'ЛЕГЕНДАРКА!' },
  epic: { ms: 2400, blocking: true, title: 'ЕПІК!', art: PENGUIN, count: 5, bits: '❄' },
  rare: { ms: 2200, blocking: false, art: BUNNY, count: 3, bits: '🍃' },
  uncommon: { ms: 1900, blocking: false, art: PUFF, count: 2, bits: '✿' },
  common: { ms: 1900, blocking: false, art: PUFF, count: 1, bits: '✿' },
};

const random = (min, max) => min + Math.random() * (max - min);

const particles = (n, className, content = '') => Array.from({ length: n }, () => `<i class="${className}"
  style="left:${random(0, 100).toFixed(0)}%;--d:${random(0, 1).toFixed(2)}s;--s:${random(6, 18).toFixed(0)}px;
  --dx:${random(-40, 40).toFixed(0)}px">${content}</i>`).join('');

function dragons() {
  return particles(36, 'ember') + DRAGON_SPOTS.map((s) => `
    <div class="dragon${s.flip ? ' flip-x' : ''}" style="left:${s.x}%;top:${s.y}%;--a:${s.a}deg;--d:${s.d}s">
      <div class="dragon-body">${DRAGON}<div class="breath">${FLAME}</div></div>
    </div>`).join('');
}

function critters({ art, count, bits, blocking }) {
  return (blocking ? particles(30, 'flake', bits) : '') + `<div class="critters">${Array.from({ length: count },
    (_, i) => `<div class="critter" style="--d:${i * 0.12}s">${art}</div>`).join('')}</div>`;
}

export function party(rarity) {
  const p = PARTIES[rarity] ?? PARTIES.common;
  return new Promise((resolve) => {
    const show = document.createElement('div');
    show.className = `show show-${rarity}${p.blocking ? ' blocking' : ''}`;
    show.style.animationDuration = `${p.ms}ms`;
    show.innerHTML = (rarity === 'legendary' ? dragons() : critters(p))
      + (p.title ? `<div class="show-title">${p.title}</div>` : '');

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      show.remove();
      resolve();
    };
    if (p.blocking) show.addEventListener('click', finish);
    else resolve();
    document.getElementById('fx').append(show);
    setTimeout(finish, p.ms);
  });
}
