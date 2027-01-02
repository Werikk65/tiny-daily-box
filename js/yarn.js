// Клубочки: 3D-покемон зв’язаний з ниток, їх треба змотати на котушки того ж кольору.
import { YARN } from './config.js';
import { state, save, bump } from './state.js';
import { nameOf, artUrl } from './data.js';
import { fire } from './triggers.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const homeUrl = (id) => artUrl(id).replace('official-artwork', 'home');

// 20 рівнів: чим далі, тим більше кольорів, дрібніша в’язка й довша черга котушок
const MODELS = [4, 393, 25, 1, 7, 39, 133, 54, 143, 175, 700, 94, 778, 6, 149, 448, 282, 384, 249, 493];

const loadImage = (url) => new Promise((resolve, reject) => {
  const img = new Image();
  img.crossOrigin = 'anonymous'; // інакше не прочитати пікселі
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = url;
});

// Зменшуємо картинку до сітки size×size (обрізавши порожні поля)
function toGrid(img, size) {
  const full = document.createElement('canvas');
  full.width = img.width;
  full.height = img.height;
  const fctx = full.getContext('2d', { willReadFrequently: true });
  fctx.drawImage(img, 0, 0);
  const data = fctx.getImageData(0, 0, full.width, full.height).data;
  let [x0, y0, x1, y1] = [full.width, full.height, 0, 0];
  for (let y = 0; y < full.height; y++) {
    for (let x = 0; x < full.width; x++) {
      if (data[(y * full.width + x) * 4 + 3] > 80) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
    }
  }
  const scale = size / Math.max(x1 - x0 + 1, y1 - y0 + 1);
  const w = Math.max(1, Math.round((x1 - x0 + 1) * scale));
  const h = Math.max(1, Math.round((y1 - y0 + 1) * scale));
  const small = document.createElement('canvas');
  small.width = w;
  small.height = h;
  const sctx = small.getContext('2d', { willReadFrequently: true });
  sctx.drawImage(full, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, w, h);
  const px = sctx.getImageData(0, 0, w, h).data;
  const cells = [];
  for (let i = 0; i < w * h; i++) {
    cells.push(px[i * 4 + 3] > 130 ? [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]] : null);
  }
  return { w, h, cells };
}

const dist = (a, b) => 2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2;
const nearest = (rgb, list) => list.reduce((best, c, i) => (dist(rgb, c) < dist(rgb, list[best]) ? i : best), 0);

const lum = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;
const tint = (rgb, k) => `rgb(${rgb.map((v) => Math.round(Math.min(255, v * k))).join(',')})`;

// k-середніх: зводимо тисячі відтінків до кількох кольорів ниток
function quantize(cells, k) {
  const pixels = cells.filter(Boolean);
  const centers = [pixels[0]];
  while (centers.length < k) {
    let far = pixels[0];
    let best = -1;
    for (const p of pixels) {
      const d = Math.min(...centers.map((c) => dist(p, c)));
      if (d > best) { best = d; far = p; }
    }
    centers.push(far);
  }
  for (let step = 0; step < 8; step++) {
    const sums = centers.map(() => [0, 0, 0, 0]);
    for (const p of pixels) {
      const s = sums[nearest(p, centers)];
      s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3] += 1;
    }
    sums.forEach((s, i) => { if (s[3]) centers[i] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
  }
  const color = cells.map((p) => (p ? nearest(p, centers) : -1));
  // схожі й надто рідкісні відтінки віддаємо найближчому помітному: кольори мають читатись з першого погляду
  const count = centers.map((_, i) => color.filter((c) => c === i).length);
  const kept = [];
  [...centers.keys()].sort((a, b) => count[b] - count[a]).forEach((i) => {
    if (count[i] >= 10 && kept.every((j) => dist(centers[i], centers[j]) > YARN.minContrast)) kept.push(i);
  });
  color.forEach((c, i) => {
    if (c >= 0 && !kept.includes(c)) color[i] = kept[nearest(centers[c], kept.map((j) => centers[j]))];
  });
  const vivid = centers.map(([r, g, b]) => {
    const gray = lum([r, g, b]);
    return [r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, gray + (v - gray) * 1.25))));
  });
  // ледь помітна фактура; об’єм тепер дають самі відтінки, тож тут розкид маленький, щоб їх не сплутати
  const shade = cells.map((p, i) => (p ? Math.min(1.06, Math.max(0.94, (lum(p) + 20) / (lum(centers[color[i]]) + 20))) : 1));
  return { color, shade, rgb: vivid, kept };
}

const mix = (rgb, to, k) => rgb.map((v) => Math.round(v + (to - v) * k));

// Найбільші кольори ділимо на світлий і темний відтінок: саме тут і починається виклик
function addShades({ w, h, cells }, paint, splits) {
  const { color, rgb, kept } = paint;
  const bySize = kept.map((c) => ({ c, list: color.flatMap((v, i) => (v === c ? [i] : [])) }))
    .sort((a, b) => b.list.length - a.list.length);
  let done = 0;
  for (const { c, list } of bySize) {
    if (done >= splits || list.length < YARN.perSpool * 6) continue;
    const base = rgb[c];
    const L = lum(base);
    const dark = mix(base, 0, L > 190 ? 0.22 : L < 75 ? 0.2 : 0.24);
    const light = mix(base, 255, L > 190 ? 0.15 : L < 75 ? 0.36 : 0.32);
    if ([dark, light].some((shadeRgb) => kept.some((j) => j !== c && dist(shadeRgb, rgb[j]) < YARN.minShade))) continue;
    // згори трохи світліше: навіть на однотонній плямі межа відтінків виглядає як світло
    const key = (i) => lum(cells[i]) - (Math.floor(i / w) / h) * 30;
    const sorted = [...list].sort((a, b) => key(a) - key(b));
    const added = rgb.push(light) - 1;
    rgb[c] = dark;
    sorted.slice(Math.floor(sorted.length / 2)).forEach((i) => { color[i] = added; });
    kept.push(added);
    done += 1;
  }
  paint.palette = rgb.map((v) => `rgb(${v.join(',')})`);
  return paint;
}

// Ділимо кожен колір на нитки: по per ниток на котушку, сусідні клітинки разом
function spin({ w, cells }, { color, kept }, spoolsWanted) {
  const total = cells.filter(Boolean).length;
  const size = total / (spoolsWanted * YARN.perSpool);
  const threads = [];
  const owner = Array(color.length).fill(-1);
  const queue = [];
  for (const c of kept) {
    const seen = new Set();
    const order = [];
    color.forEach((v, start) => {
      if (v !== c || seen.has(start)) return;
      const part = [start];
      seen.add(start);
      for (const i of part) {
        const x = i % w;
        for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
          if (j >= 0 && j < color.length && color[j] === c && !seen.has(j)) {
            seen.add(j);
            part.push(j);
          }
        }
      }
      order.push(...part);
    });
    const spools = Math.max(1, Math.min(Math.floor(order.length / YARN.perSpool), Math.round(order.length / (size * YARN.perSpool))));
    const n = spools * YARN.perSpool;
    for (let t = 0; t < n; t++) {
      const part = order.slice(Math.floor((t * order.length) / n), Math.floor(((t + 1) * order.length) / n));
      part.forEach((i) => { owner[i] = threads.length; });
      threads.push({ color: c, cells: part, gone: false });
    }
    for (let s = 0; s < spools; s++) queue.push(c);
  }
  return { threads, owner, queue: shuffle(queue) };
}

export async function playYarn(ui, winReward) {
  const level = (state.stats.yarnWins ?? 0) + 1;
  const step = (level - 1) % MODELS.length;
  const id = MODELS[step];
  const root = ui.openGame(`<div class="game-head"><span>Рівень ${level}</span><span id="y-score">0</span></div>
    <div class="yarn-shelf"></div>
    <div class="yarn-spools"><div></div><div></div><div></div><div></div></div>
    <div class="yarn-buffer"></div>
    <span class="yarn-count"></span>
    <div class="yarn-stage"><p class="hint">Чармі в’яже ${nameOf(id)}… 🧶</p></div>
    <p class="hint center">Тицяй по кольору котушки. Тицьк по котушці підсвітить, де він. Відтінки різні!</p>
    <button class="btn ghost" data-new>Почати заново</button>`);
  root.classList.add('yarn');
  $('.game-x', root).onclick = ui.closeGame;
  const stage = $('.yarn-stage', root);

  let grid;
  let yarn;
  let paint;
  try {
    const img = await loadImage(homeUrl(id));
    grid = toGrid(img, Math.round(34 + step * 0.7));
    paint = addShades(grid, quantize(grid.cells, Math.min(10, 6 + Math.floor(step / 3))), Math.min(5, 3 + Math.floor(step / 4)));
    yarn = spin(grid, paint, 9 + Math.round(step * 0.6));
  } catch (err) {
    console.warn('Клубочки: картинка не завантажилась', err);
    if (stage.isConnected) stage.innerHTML = '<p class="hint">Не вдалося завантажити картинку. Потрібен інтернет 📡</p>';
    return;
  }
  if (!stage.isConnected) return;

  const { threads, owner, queue } = yarn;
  const spoolsTotal = queue.length;
  // незавершений рівень продовжуємо з того самого місця
  const sig = `${level}:${grid.w}x${grid.h}:${threads.length}:${paint.rgb.length}`;
  const old = state.saves.yarn?.sig === sig ? state.saves.yarn : null;
  const ints = (v) => (Array.isArray(v) ? v.filter((n) => Number.isInteger(n) && n >= 0) : []);
  const colorOk = (c) => paint.kept.includes(c);
  const spools = Array.from({ length: 4 }, (_, k) => {
    const s = old?.spools?.[k];
    return s && colorOk(s.color) && s.count >= 0 && s.count < YARN.perSpool
      ? { color: s.color, count: Math.floor(s.count), shown: Math.floor(s.count), closing: false } : null;
  });
  const buffer = ints(old?.buffer).filter(colorOk).slice(0, YARN.buffer);
  const shelf = ints(old?.shelf).filter(colorOk);
  if (old) {
    ints(old.gone).forEach((t) => { if (threads[t]) threads[t].gone = true; });
    queue.splice(0, queue.length, ...ints(old.queue).filter(colorOk));
  }
  let score = ints([old?.score])[0] ?? 0;
  let slips = ints([old?.slips])[0] ?? 0;
  let onShelf = shelf.length; // скільки моточків уже долетіло до полиці
  let combo = 0;
  let lastAt = 0;
  let done = false;

  stage.innerHTML = '<canvas class="yarn-canvas"></canvas>';
  const canvas = $('canvas', stage);
  const px = 16;
  canvas.width = grid.w * px;
  canvas.height = grid.h * px;
  const ctx = canvas.getContext('2d');

  const alive = (i) => owner[i] >= 0 && !threads[owner[i]].gone;

  // одна петля «косичкою» та темний контур там, де колір закінчується
  const stitch = (i, glow = false) => {
    const x = (i % grid.w) * px;
    const y = Math.floor(i / grid.w) * px;
    ctx.clearRect(x, y, px, px);
    if (!alive(i)) { // під нитками лишається блідий контур
      if (owner[i] >= 0) {
        ctx.fillStyle = 'rgba(90, 70, 140, 0.14)';
        ctx.fillRect(x + 6, y + 6, 4, 4);
      }
      return;
    }
    const { color } = threads[owner[i]];
    const rgb = paint.rgb[color];
    const k = paint.shade[i];
    ctx.fillStyle = tint(rgb, k * 0.72);
    ctx.fillRect(x, y, px, px);
    for (const side of [-1, 1]) {
      const cx = x + px / 2 + side * 3.6;
      ctx.fillStyle = tint(rgb, k);
      ctx.beginPath();
      ctx.ellipse(cx, y + px / 2, 3.9, 9, -side * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx - 0.6, y + px / 2 - 1.5, 1.3, 4.5, -side * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    const edge = (j, inside, ex, ey, w, h) => {
      if (inside && alive(j) && threads[owner[j]].color === color) return;
      ctx.fillStyle = inside && alive(j) ? 'rgba(50, 20, 40, 0.5)' : 'rgba(50, 20, 40, 0.75)';
      ctx.fillRect(ex, ey, w, h);
    };
    const col = i % grid.w;
    edge(i - 1, col > 0, x, y, 2, px);
    edge(i + 1, col < grid.w - 1, x + px - 2, y, 2, px);
    edge(i - grid.w, i >= grid.w, x, y, px, 2);
    edge(i + grid.w, i + grid.w < owner.length, x, y + px - 2, px, 2);
    if (glow) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(x + px / 2, y + px / 2, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  const repaint = (i) => [i, i - 1, i + 1, i - grid.w, i + grid.w]
    .forEach((j) => { if (j >= 0 && j < owner.length && owner[j] >= 0) stitch(j); });
  owner.forEach((t, i) => { if (t >= 0) stitch(i); });

  // тицьк по котушці показує, де на покемоні її колір
  const highlight = (color) => {
    const cells = owner.map((_, i) => i).filter((i) => alive(i) && threads[owner[i]].color === color);
    cells.forEach((i) => stitch(i, true));
    setTimeout(() => { if (canvas.isConnected) cells.forEach((i) => stitch(i)); }, 900);
  };

  const persist = () => {
    if (done) return;
    state.saves.yarn = {
      sig,
      gone: threads.flatMap((t, i) => (t.gone ? [i] : [])),
      queue: [...queue],
      spools: spools.map((s) => (s && s.count < YARN.perSpool ? { color: s.color, count: s.count } : null)),
      buffer: [...buffer], shelf: [...shelf], score, slips,
    };
    save();
  };

  const spoolEl = (k) => $('.yarn-spools', root).children[k];
  const drawn = [];
  const drawSpool = (k) => {
    const s = spools[k];
    const key = s ? `${s.color}:${s.shown}:${s.closing}` : '-';
    if (drawn[k] === key) return;
    drawn[k] = key;
    spoolEl(k).innerHTML = s
      ? `<button class="bobbin${s.closing ? ' full' : ''}" style="--c:${paint.palette[s.color]}">
          ${Array.from({ length: YARN.perSpool }, (_, i) => `<i class="peg${i < s.shown ? ' on' : ''}${i === s.shown - 1 ? ' new' : ''}" style="--n:${i}"></i>`).join('')}
          ${s.closing ? '<b class="bobbin-check">✓</b>' + Array.from({ length: 8 }, (_, i) => `<em style="--a:${i * 45}deg"></em>`).join('') : ''}</button>`
      : '<div class="bobbin empty"></div>';
    if (s) spoolEl(k).firstElementChild.onclick = () => highlight(s.color);
  };

  let shelfDrawn = -1;
  const draw = () => {
    $('#y-score', root).textContent = `⭐ ${score}`;
    if (shelfDrawn !== onShelf) {
      const popLast = shelfDrawn >= 0;
      shelfDrawn = onShelf;
      $('.yarn-shelf', root).innerHTML = `<span>Полиця ${onShelf}/${spoolsTotal}</span>
        ${shelf.slice(0, onShelf).map((c, i) => `<i class="${popLast && i === onShelf - 1 ? 'new' : ''}" style="--c:${paint.palette[c]}">✓</i>`).join('')}`;
    }
    $('.yarn-count', root).textContent = `🧶 ${threads.filter((t) => t.gone).length}/${threads.length}`;
    $('.yarn-buffer', root).innerHTML = Array.from({ length: YARN.buffer }, (_, i) =>
      `<i class="peg${i < buffer.length ? ' on' : ''}"${i < buffer.length ? ` style="--c:${paint.palette[buffer[i]]}"` : ''}></i>`).join('');
    spools.forEach((_, k) => drawSpool(k));
  };

  // моточок повний: ще одна нитка в логіці — очки й полиця; анімація йде окремо
  const count = (s) => {
    s.count += 1;
    if (s.count === YARN.perSpool) {
      score += 250;
      shelf.push(s.color);
    }
  };

  // нитка долетіла: намотуємо, і лише потім повний моточок святкує та їде на полицю
  const land = (k, s) => {
    if (!stage.isConnected || spools[k] !== s) return;
    s.shown += 1;
    if (s.shown >= YARN.perSpool) s.closing = true;
    draw();
    if (!s.closing) return;
    setTimeout(() => {
      if (!stage.isConnected) return;
      const el = spoolEl(k).firstElementChild;
      const from = el.getBoundingClientRect();
      const to = $('.yarn-shelf', root).getBoundingClientRect();
      el.animate([
        { transform: 'none' },
        { transform: `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top - from.top - from.height / 4}px) scale(0.25)`, opacity: 0.4 },
      ], { duration: 420, easing: 'ease-in', fill: 'forwards' });
      setTimeout(() => {
        if (!stage.isConnected) return;
        spools[k] = null;
        onShelf += 1;
        refill();
        draw();
        persist();
        finish();
      }, 430);
    }, 750);
  };

  // нова котушка одразу забирає свій колір із кишеньки
  const refill = () => {
    spools.forEach((slot, k) => {
      if (slot || !queue.length) return;
      const s = { color: queue.shift(), count: 0, shown: 0, closing: false };
      spools[k] = s;
      const pegs = [...$('.yarn-buffer', root).children].map((el) => el.getBoundingClientRect());
      for (let b = buffer.length - 1; b >= 0 && s.count < YARN.perSpool; b--) {
        if (buffer[b] !== s.color) continue;
        buffer.splice(b, 1);
        count(s);
        const wait = s.count * 130;
        const at = pegs[b];
        setTimeout(() => {
          if (!stage.isConnected) return;
          if (at) fly({ x: at.left + at.width / 2, y: at.top + at.height / 2 }, spoolEl(k), paint.palette[s.color]);
          setTimeout(() => land(k, s), 340);
        }, wait);
      }
    });
  };

  const finish = () => {
    if (done || threads.some((t) => !t.gone) || buffer.length || queue.length
      || spools.some((s) => s && s.count < YARN.perSpool)) return;
    done = true;
    const stars = slips <= 2 ? 3 : slips <= 8 ? 2 : 1;
    state.saves.yarn = null;
    bump('yarnWins');
    bump('threadWins');
    bump('yarnScore', score);
    if (stars === 3) bump('yarnPerfect');
    const reward = winReward('threadPlays', stars);
    save();
    setTimeout(() => {
      if (!stage.isConnected) return;
      fire('tidy');
      ui.showResult(root, `${'⭐'.repeat(stars)}<br>${nameOf(id)} розмотано!`, reward,
        `Очок: ${score} · промахів: ${slips}. ${reward ? `Нагородних спроб: ${ui.playsLeft('threadPlays', YARN)}` : 'Це була гра для душі 🧡'}`);
    }, 1800);
  };

  // нитка летить від місця тицьку до котушки
  const fly = (from, target, color) => {
    if (!target) return;
    const to = target.getBoundingClientRect();
    const el = document.createElement('i');
    el.className = 'yarn-fly';
    el.style.setProperty('--c', color);
    const dx = to.left + to.width / 2 - from.x;
    const dy = to.top + to.height / 2 - from.y;
    el.style.left = `${from.x}px`;
    el.style.top = `${from.y}px`;
    el.style.width = `${Math.hypot(dx, dy)}px`;
    el.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    root.append(el);
    setTimeout(() => el.remove(), 380);
  };

  canvas.onpointerdown = (e) => {
    if (done) return;
    const r = canvas.getBoundingClientRect();
    const gx = Math.floor(((e.clientX - r.left) / r.width) * grid.w);
    const gy = Math.floor(((e.clientY - r.top) / r.height) * grid.h);
    // пальцем легко трохи промахнутись: беремо найближчу нитку поруч
    let thread = null;
    for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const x = gx + ox;
      const t = owner[(gy + oy) * grid.w + x];
      if (x >= 0 && x < grid.w && t >= 0 && !threads[t].gone) { thread = threads[t]; break; }
    }
    if (!thread) return;
    const slot = spools.findIndex((s) => s && s.color === thread.color && s.count < YARN.perSpool);
    // поки моточок їде на полицю, нова котушка ще не стала: це не промах
    const changing = spools.some((s) => s && s.count >= YARN.perSpool);
    const now = Date.now();
    if (slot >= 0) {
      combo = now - lastAt < 3000 ? combo + 1 : 1;
      lastAt = now;
      score += 100 + Math.min(combo - 1, 8) * 20;
      count(spools[slot]);
    } else if (buffer.length < YARN.buffer) {
      combo = 0;
      if (!changing) slips += 1;
      buffer.push(thread.color);
    } else {
      combo = 0;
      if (!changing) {
        slips += 1;
        ui.toast('Кишенька повна! Шукай кольори з котушок 🧶');
      }
      canvas.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 200 });
      return;
    }
    thread.gone = true;
    draw();
    fly({ x: e.clientX, y: e.clientY },
      slot >= 0 ? spoolEl(slot) : $('.yarn-buffer', root).children[buffer.length - 1],
      paint.palette[thread.color]);
    if (slot >= 0) {
      const s = spools[slot];
      setTimeout(() => land(slot, s), 340);
    }
    thread.cells.forEach((i, k) => setTimeout(() => repaint(i), (k * 260) / thread.cells.length));
    persist();
    finish();
  };

  $('[data-new]', root).onclick = () => {
    state.saves.yarn = null;
    save();
    playYarn(ui, winReward);
  };

  refill();
  draw();
  persist();
  finish();
}
