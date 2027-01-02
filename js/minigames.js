// Три залипальні гри: 2048 з покемонами, клубочки ниток і мозаїка з ґудзиків.
import { MERGE, SORT, MOSAIC, XP } from './config.js';
import { state, save, addReward, addXp, bump, todayKey } from './state.js';
import { nameOf, spriteUrl } from './data.js';
import { fire } from './triggers.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const randomInt = (n) => Math.floor(Math.random() * n);
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

let ui; // помічники з games.js

// Нагорода за пройдений рівень: перші кілька на день, далі граємо для душі
function winReward(playsKey, config) {
  if (ui.playsLeft(playsKey, config) <= 0) return null;
  ui.gameStatus()[playsKey] += 1;
  addReward(config.reward);
  addXp(XP.puzzle);
  return config.reward;
}

// ---------- 2048 з покемонами ----------

// кожна наступна плитка — дві попередні разом
const LADDER = [172, 25, 133, 1, 7, 393, 4, 5, 6, 150, 493];
const SIZE = 4;

function addTile(cells) {
  const free = cells.map((v, i) => (v ? null : i)).filter((i) => i !== null);
  if (free.length) cells[free[randomInt(free.length)]] = Math.random() < 0.9 ? 1 : 2;
}

// dir: 0 вліво, 1 вгору, 2 вправо, 3 вниз
function slide(cells, dir) {
  const next = Array(SIZE * SIZE).fill(0);
  const merged = [];
  const at = (line, i) => [line * SIZE + i, i * SIZE + line, line * SIZE + SIZE - 1 - i, (SIZE - 1 - i) * SIZE + line][dir];
  for (let line = 0; line < SIZE; line++) {
    const tiles = [];
    for (let i = 0; i < SIZE; i++) if (cells[at(line, i)]) tiles.push(cells[at(line, i)]);
    let pos = 0;
    for (let i = 0; i < tiles.length; i++, pos++) {
      let v = tiles[i];
      if (v === tiles[i + 1] && v < LADDER.length) {
        v += 1;
        i += 1;
        merged.push({ index: at(line, pos), level: v });
      }
      next[at(line, pos)] = v;
    }
  }
  return { next, merged, moved: next.some((v, i) => v !== cells[i]) };
}

const stuck = (cells) => [0, 1].every((dir) => !slide(cells, dir).moved && !slide(cells, dir + 2).moved);

function newBoard() {
  const cells = Array(SIZE * SIZE).fill(0);
  addTile(cells);
  addTile(cells);
  return cells;
}

function playMerge() {
  const root = ui.openGame(`<div class="game-head"><span>Злиття 2048</span><span id="g-top"></span></div>
    <div class="merge-ladder">${LADDER.map((id, i) => `<span><img src="${spriteUrl(id)}" alt="">${i + 1}</span>`).join('')}</div>
    <div class="merge-board"></div>
    <p class="hint center">Свайпай: два однакові зливаються в наступного</p>
    <button class="btn ghost wide" data-new>Почати заново</button>`);
  const board = $('.merge-board', root);
  let cells = state.merge.length === SIZE * SIZE ? [...state.merge] : newBoard();
  let merged = [];

  const draw = () => {
    board.innerHTML = cells.map((v, i) => `<div class="tile v${v}${merged.some((m) => m.index === i) ? ' pop' : ''}">
      ${v ? `<img src="${spriteUrl(LADDER[v - 1])}" alt="${nameOf(LADDER[v - 1])}" draggable="false"><small>${v}</small>` : ''}</div>`).join('');
    const top = Math.max(...cells);
    $('#g-top', root).textContent = top ? nameOf(LADDER[top - 1]) : '';
  };

  const move = (dir) => {
    if ($('.game-result', root)) return;
    const res = slide(cells, dir);
    if (!res.moved) return;
    cells = res.next;
    merged = res.merged;
    addTile(cells);
    const d = ui.gameStatus();
    for (const { level } of res.merged) {
      if (level > (state.stats.mergeBest ?? 0)) state.stats.mergeBest = level;
      // нагорода за кожну велику плитку — раз на день
      if (MERGE.rewards[level] && level > d.mergeTop) {
        d.mergeTop = level;
        addReward(MERGE.rewards[level]);
        addXp(XP.puzzle);
        ui.toast(`${nameOf(LADDER[level - 1])}! ${ui.rewardText(MERGE.rewards[level])}`);
        fire('evolve');
      }
    }
    state.merge = [...cells];
    draw();
    if (stuck(cells)) {
      state.merge = [];
      ui.showResult(root, 'Ходів більше немає', null, `Найбільший: ${nameOf(LADDER[Math.max(...cells) - 1])}. Спробуй ще 🧡`);
    }
    save();
  };

  let start = null;
  board.onpointerdown = (e) => { start = [e.clientX, e.clientY]; board.setPointerCapture(e.pointerId); };
  board.onpointerup = (e) => {
    if (!start) return;
    const dx = e.clientX - start[0];
    const dy = e.clientY - start[1];
    start = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 0 : 2);
    else move(dy < 0 ? 1 : 3);
  };
  const keys = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2, ArrowDown: 3 };
  const onKey = (e) => {
    if (!board.isConnected) { document.removeEventListener('keydown', onKey); return; }
    if (e.key in keys) { e.preventDefault(); move(keys[e.key]); }
  };
  document.addEventListener('keydown', onKey);

  $('[data-new]', root).onclick = () => {
    cells = newBoard();
    merged = [];
    state.merge = [...cells];
    save();
    $('.game-result', root)?.remove();
    draw();
  };
  $('.game-x', root).onclick = ui.closeGame;
  draw();
}

// ---------- клубочки: сортування ниток ----------

const THREADS = ['#ff5f6d', '#ffb02e', '#ffe14d', '#52c66b', '#35b8e8', '#6a6cf0', '#c465e0', '#ff9ac1'];
const HEIGHT = 4;

const topRun = (tube) => {
  let n = 0;
  while (n < tube.length && tube[tube.length - 1 - n] === tube[tube.length - 1]) n += 1;
  return n;
};
const canPour = (from, to) => from !== to && from.length > 0 && to.length < HEIGHT
  && (!to.length || to[to.length - 1] === from[from.length - 1]);
const pour = (from, to) => {
  let n = Math.min(topRun(from), HEIGHT - to.length);
  while (n--) to.push(from.pop());
};
const sorted = (tubes) => tubes.every((t) => !t.length || (t.length === HEIGHT && topRun(t) === HEIGHT));

// Перевіряємо, що розклад узагалі можна розв’язати
function solvable(start) {
  const seen = new Set();
  let budget = 15000;
  const search = (tubes) => {
    if (sorted(tubes)) return true;
    const key = tubes.map((t) => t.join('')).sort().join('|');
    if (seen.has(key) || budget-- <= 0) return false;
    seen.add(key);
    for (const [i, from] of tubes.entries()) {
      for (const [j, to] of tubes.entries()) {
        if (!canPour(from, to) || (!to.length && topRun(from) === from.length)) continue;
        const copy = tubes.map((t) => [...t]);
        pour(copy[i], copy[j]);
        if (search(copy)) return true;
      }
    }
    return false;
  };
  return search(start);
}

function dealThreads(colors) {
  for (;;) {
    const pile = shuffle(Array.from({ length: colors * HEIGHT }, (_, i) => i % colors));
    const tubes = Array.from({ length: colors }, (_, i) => pile.slice(i * HEIGHT, (i + 1) * HEIGHT));
    tubes.push([], []);
    if (solvable(tubes)) return tubes;
  }
}

function playThreads() {
  const level = (state.stats.threadWins ?? 0) + 1;
  const colors = Math.min(SORT.maxColors, SORT.startColors + Math.floor((level - 1) / SORT.levelsPerColor));
  const root = ui.openGame(`<div class="game-head"><span>Клубочки</span><span>Рівень ${level}</span></div>
    <div class="spools"></div>
    <p class="hint center">Тицьни клубочок, потім куди перемотати. Збери кожен колір окремо</p>
    <div class="row"><button class="btn ghost" data-undo>↩️ Назад</button><button class="btn ghost" data-again>Спочатку</button></div>`);
  const first = dealThreads(colors);
  let tubes = first.map((t) => [...t]);
  let history = [];
  let picked = null;
  let done = false;

  const draw = (fresh) => {
    $('.spools', root).innerHTML = tubes.map((t, i) => `<button class="spool${picked === i ? ' up' : ''}" data-i="${i}">
      ${t.map((c, k) => `<i style="--c:${THREADS[c]}" class="${fresh === i && k >= t.length - topRun(t) ? 'wind' : ''}"></i>`).join('')}
    </button>`).join('');
    $$('.spool', root).forEach((el) => { el.onclick = () => tap(Number(el.dataset.i)); });
  };

  const tap = (i) => {
    if (done) return;
    if (picked === null) {
      if (tubes[i].length) picked = i;
      draw();
      return;
    }
    const from = picked;
    picked = null;
    if (!canPour(tubes[from], tubes[i])) {
      if (i !== from && tubes[i].length) picked = i;
      draw();
      return;
    }
    history.push(tubes.map((t) => [...t]));
    pour(tubes[from], tubes[i]);
    draw(i);
    if (!sorted(tubes)) return;
    done = true;
    bump('threadWins');
    const reward = winReward('threadPlays', SORT);
    save();
    fire('tidy');
    setTimeout(() => {
      if (!root.isConnected || root.hidden) return;
      ui.showResult(root, `Рівень ${level} зібрано!`, reward,
        reward ? `Нагородних спроб сьогодні: ${ui.playsLeft('threadPlays', SORT)}` : 'Це була гра для душі 🧡');
    }, 500);
  };

  $('[data-undo]', root).onclick = () => {
    if (done || !history.length) return;
    tubes = history.pop();
    picked = null;
    draw();
  };
  $('[data-again]', root).onclick = () => {
    if (done) return;
    tubes = first.map((t) => [...t]);
    history = [];
    picked = null;
    draw();
  };
  $('.game-x', root).onclick = ui.closeGame;
  draw();
}

// ---------- мозаїка з ґудзиків ----------

// Кожна літера — колір із palette
const PICTURES = [
  { name: 'Соняшник', palette: { s: '#8fd3ff', y: '#ffd22e', b: '#7a4a21', g: '#3f9e4a', e: '#a8743f' },
    rows: ['sssssssssss', 'sssyyyyysss', 'ssyybbbyyss', 'syybbbbbyys', 'syybbbbbyys', 'ssyybbbyyss', 'sssyyyyysss',
      'sssssgsssss', 'sggssgssggs', 'ssgggggggss', 'sssssgsssss', 'eeeeeeeeeee', 'eeeeeeeeeee'] },
  { name: 'Серденько', palette: { w: '#ffe9f1', r: '#ff4f6d', p: '#ff9ac1', v: '#a564e8' },
    rows: ['wwwwwwwwwww', 'wrrrwwwrrrw', 'rrpprwrrrrr', 'rppprrrrrrr', 'rprrrrrrrrr', 'rrrrrrrrrrr', 'wrrrrrrrrrw',
      'wwrrrrrrrww', 'wwwrrrrrwww', 'wwwwrrrwwww', 'wwwwwrwwwww', 'vvvvvvvvvvv'] },
  { name: 'Покебол', palette: { s: '#b9e6ff', r: '#ef4444', k: '#2d2433', w: '#fdfdfd' },
    rows: ['sssssssssss', 'sssrrrrrsss', 'ssrrrrrrrss', 'srrrrrrrrrs', 'srrrkkkrrrs', 'kkkkwwwkkkk', 'swwwkkkwwws',
      'swwwwwwwwws', 'sswwwwwwwss', 'ssswwwwwsss', 'sssssssssss'] },
  { name: 'Полуничка', palette: { w: '#fff3da', g: '#3faa55', r: '#f0435a', y: '#ffe066' },
    rows: ['wwwwwgwwwww', 'wwggwgwggww', 'wwwgggggwww', 'wrrrgggrrrw', 'rrryrrrrrrr', 'rrrrrrryrrr', 'rryrrrrrrrr',
      'wrrrryrrrrw', 'wwrrrrrryww', 'wwwrryrrwww', 'wwwwrrrwwww', 'wwwwwwwwwww'] },
  { name: 'Піплап', palette: { s: '#d8f3ff', b: '#3b82f6', d: '#1d4fa8', w: '#ffffff', y: '#ffb02e', k: '#231a33' },
    rows: ['sssssssssss', 'sssdddddsss', 'ssdddddddss', 'sddwwdwwdds', 'sddwkdkwdds', 'sddwwywwdds', 'sssdyyydsss',
      'ssbbbwbbbss', 'sbbbwwwbbbs', 'sbsbwwwbsbs', 'sssbbbbbsss', 'sssyysyysss'] },
];

function dealMosaic(picture) {
  const target = picture.rows.join('').split('');
  // міняємо місцями цілі кольорові ділянки: стебло стає жовтим, земля зеленою
  const order = target.map((c, i) => i).sort((a, b) => target[a].localeCompare(target[b]) || a - b);
  const shift = Math.floor(order.length * (0.3 + Math.random() * 0.3));
  const now = Array(target.length);
  order.forEach((cell, k) => { now[cell] = target[order[(k + shift) % order.length]]; });
  return { target, now };
}

function playMosaic() {
  const wins = state.stats.mosaicWins ?? 0;
  const picture = PICTURES[wins % PICTURES.length];
  const width = picture.rows[0].length;
  const { target, now } = dealMosaic(picture);
  const root = ui.openGame(`<div class="game-head"><span>${picture.name}</span><span id="k-left"></span></div>
    <div class="mosaic" style="--w:${width}">${target.map((c, i) => `<button class="spot" data-i="${i}" style="--t:${picture.palette[c]}"><i></i></button>`).join('')}</div>
    <p class="hint center">Тицьни чужі ґудзики, а потім місце їхнього кольору</p>`);
  const spots = $$('.spot', root);
  let picked = [];
  let busy = false;

  const wrong = (i) => now[i] !== target[i];
  // зв’язана ділянка клітинок від start, що задовольняють умову
  const region = (start, ok) => {
    const seen = new Set([start]);
    const queue = [start];
    for (const i of queue) {
      const x = i % width;
      for (const j of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width]) {
        if (j >= 0 && j < target.length && !seen.has(j) && ok(j)) {
          seen.add(j);
          queue.push(j);
        }
      }
    }
    return queue;
  };

  const draw = () => {
    spots.forEach((el, i) => {
      el.firstElementChild.style.background = picture.palette[now[i]];
      el.classList.toggle('ok', !wrong(i));
      el.classList.toggle('up', picked.includes(i));
    });
    $('#k-left', root).textContent = `Лишилось: ${now.filter((c, i) => c !== target[i]).length}`;
  };

  // ґудзики перелітають по черзі — оте саме «бжжж»
  const fly = (moves) => {
    const boxes = spots.map((s) => s.getBoundingClientRect());
    moves.forEach(([from, to], k) => {
      spots[to].firstElementChild.animate([
        { transform: `translate(${boxes[from].left - boxes[to].left}px, ${boxes[from].top - boxes[to].top}px)`, zIndex: 3 },
        { transform: 'translate(0, -8px) scale(1.25)', zIndex: 3, offset: 0.8 },
        { transform: 'none', zIndex: 3 },
      ], { duration: 420, delay: k * 35, easing: 'ease-in-out', fill: 'backwards' });
    });
    return 420 + moves.length * 35;
  };

  const tap = (i) => {
    if (busy) return;
    const color = picked.length ? now[picked[0]] : null;
    // тицьнули в місце, де обраний колір має бути
    if (color && wrong(i) && target[i] === color) {
      const need = (j) => wrong(j) && target[j] === color;
      const near = region(i, need);
      const rest = target.map((c, j) => j).filter((j) => need(j) && !near.includes(j));
      const dest = [...near, ...rest].slice(0, picked.length);
      const from = picked.slice(0, dest.length);
      const moves = [];
      dest.forEach((to, k) => {
        [now[from[k]], now[to]] = [now[to], now[from[k]]];
        moves.push([from[k], to], [to, from[k]]);
      });
      picked = [];
      draw();
      busy = true;
      setTimeout(() => { busy = false; finish(); }, fly(moves));
      return;
    }
    picked = wrong(i) && !picked.includes(i) ? region(i, (j) => wrong(j) && now[j] === now[i]) : [];
    draw();
  };

  const finish = () => {
    if (!root.isConnected || root.hidden || now.some((c, i) => c !== target[i])) return;
    busy = true;
    bump('mosaicWins');
    const reward = winReward('mosaicPlays', MOSAIC);
    save();
    $('.mosaic', root).classList.add('done');
    fire('restored');
    setTimeout(() => {
      if (!root.isConnected || root.hidden) return;
      ui.showResult(root, `«${picture.name}» відновлено!`, reward,
        reward ? `Нагородних спроб сьогодні: ${ui.playsLeft('mosaicPlays', MOSAIC)}` : 'Це була гра для душі 🧡');
    }, 1600);
  };

  spots.forEach((el) => { el.onclick = () => tap(Number(el.dataset.i)); });
  $('.game-x', root).onclick = ui.closeGame;
  draw();
}

export function renderMinigames(view, helpers) {
  ui = helpers;
  const left = (key, config) => ui.playsLeft(key, config);
  const panel = (title, text, id) => `<section class="panel center">
    <h2>${title}</h2><p class="hint">${text}</p><button class="btn wide" id="${id}">Грати</button></section>`;
  view.insertAdjacentHTML('afterbegin', [
    panel('Злиття 2048 🧬', 'Зливай однакових покемонів: від Пічу до Чарізарда і далі. Великі еволюції дають нагороду раз на день', 'merge'),
    panel('Клубочки 🧶', `Розсортуй нитки за кольорами. Рівень ${(state.stats.threadWins ?? 0) + 1}. Нагородних спроб: ${left('threadPlays', SORT)}`, 'threads'),
    panel('Мозаїка з ґудзиків 🌻', `Поверни кольори на місце. Нагородних спроб: ${left('mosaicPlays', MOSAIC)}`, 'mosaic'),
  ].join(''));
  $('#merge', view).onclick = playMerge;
  $('#threads', view).onclick = playThreads;
  $('#mosaic', view).onclick = playMosaic;
}
