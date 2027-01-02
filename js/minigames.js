// Залипальні ігри: 2048 з покемонами, клубочки та мозаїка.
import { MERGE, YARN, MOSAIC, XP, TICKETS } from './config.js';
import { state, save, addReward, addXp, todayKey } from './state.js';
import { nameOf, spriteUrl, artUrl } from './data.js';
import { fire } from './triggers.js';
import { playYarn } from './yarn.js';
import { playMosaic } from './mosaic.js';

const $ = (sel, root = document) => root.querySelector(sel);
const randomInt = (n) => Math.floor(Math.random() * n);

let ui; // помічники з games.js

// Нагорода за пройдений рівень: перші кілька на день, більше зірок — щедріше
function winReward(playsKey, stars) {
  const config = playsKey === 'threadPlays' ? YARN : MOSAIC;
  if (ui.playsLeft(playsKey, config) <= 0) return null;
  ui.gameStatus()[playsKey] += 1;
  const reward = { ...config.rewards[stars - 1], tickets: playsKey === 'threadPlays' ? TICKETS.yarn : TICKETS.mosaic };
  addReward(reward);
  addXp(XP.puzzle);
  return reward;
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

// За кожні MERGE.lootStep очок за день падає лут: грай довше — отримуй більше
function claimLoot() {
  const d = ui.gameStatus();
  let steps = 0;
  while (d.mergeLoot < MERGE.lootPerDay && d.mergeScore >= (d.mergeLoot + 1) * MERGE.lootStep) {
    d.mergeLoot += 1;
    steps += 1;
  }
  if (!steps) return;
  const reward = Object.fromEntries(Object.entries(MERGE.loot).map(([k, v]) => [k, v * steps]));
  reward.tickets = TICKETS.mergeLoot * steps;
  addReward(reward);
  ui.toast(`Лут за очки: ${ui.rewardText(reward)}`);
}

function playMerge() {
  const root = ui.openGame(`<div class="game-head"><span>Злиття 2048</span></div>
    <div class="merge-score">
      <div><small>Рахунок</small><b id="g-score"></b></div>
      <div><small>Рекорд</small><b id="g-high"></b></div>
    </div>
    <div class="merge-loot"><div class="meter"><i id="g-loot"></i></div><small id="g-loot-text"></small></div>
    <div class="merge-stage">
      <i class="spark s1">✦</i><i class="spark s2">✧</i><i class="spark s3">✦</i><i class="spark s4">✧</i>
      <img id="g-hero" alt=""><span id="g-pop"></span><b id="g-top"></b>
    </div>
    <div class="merge-board"></div>
    <button class="btn ghost wide" data-new>Почати заново</button>`);
  const board = $('.merge-board', root);
  const hero = $('#g-hero', root);
  let cells = state.merge.length === SIZE * SIZE ? [...state.merge] : newBoard();
  let score = state.merge.length === SIZE * SIZE ? state.mergeScore : 0;
  let merged = [];
  let heroLevel = 0;

  const draw = () => {
    board.innerHTML = cells.map((v, i) => `<div class="tile v${v}${merged.some((m) => m.index === i) ? ' pop' : ''}">
      ${v ? `<img src="${spriteUrl(LADDER[v - 1])}" alt="${nameOf(LADDER[v - 1])}" draggable="false"><small>${v}</small>` : ''}</div>`).join('');
    const top = Math.max(...cells);
    if (top !== heroLevel) {
      // на сцені танцює найстарший покемон на полі
      heroLevel = top;
      hero.src = artUrl(LADDER[top - 1]);
      $('#g-top', root).textContent = nameOf(LADDER[top - 1]);
      hero.animate([{ transform: 'scale(0.2) rotate(-40deg)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1, offset: 0.7 }, { transform: 'none' }], 500);
    }
    const d = ui.gameStatus();
    $('#g-score', root).textContent = score;
    $('#g-high', root).textContent = state.stats.mergeHigh ?? 0;
    const maxed = d.mergeLoot >= MERGE.lootPerDay;
    $('#g-loot', root).style.width = `${maxed ? 100 : ((d.mergeScore % MERGE.lootStep) / MERGE.lootStep) * 100}%`;
    $('#g-loot-text', root).textContent = maxed ? 'Увесь лут за сьогодні зібрано 🧡'
      : `До луту ${ui.rewardText(MERGE.loot)}: ${(d.mergeLoot + 1) * MERGE.lootStep - d.mergeScore} очок`;
  };

  const cheer = (gain, level) => {
    const pop = $('#g-pop', root);
    pop.textContent = `+${gain}`;
    pop.animate([{ transform: 'translateY(20px)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'translateY(-50px)', opacity: 0 }], 800);
    const moves = [
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-26px) rotate(-8deg)' }, { transform: 'translateY(0)' }],
      [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }],
      [{ transform: 'scale(1)' }, { transform: 'scale(1.2, 0.8)' }, { transform: 'scale(0.9, 1.15)' }, { transform: 'scale(1)' }],
    ];
    hero.animate(moves[level >= 7 ? 1 : randomInt(moves.length)], 450);
  };

  const move = (dir) => {
    if ($('.game-result', root)) return;
    const res = slide(cells, dir);
    if (!res.moved) return;
    cells = res.next;
    merged = res.merged;
    addTile(cells);
    const d = ui.gameStatus();
    let gain = 0;
    for (const { level } of res.merged) {
      gain += 2 ** level;
      if (level > (state.stats.mergeBest ?? 0)) state.stats.mergeBest = level;
      // бонус за велику еволюцію — раз на день
      if (MERGE.rewards[level] && level > d.mergeTop) {
        d.mergeTop = level;
        addReward(MERGE.rewards[level]);
        addXp(XP.puzzle);
        ui.toast(`${nameOf(LADDER[level - 1])}! ${ui.rewardText(MERGE.rewards[level])}`);
        fire('evolve');
      }
    }
    if (gain) {
      score += gain;
      d.mergeScore += gain;
      const record = state.stats.mergeHigh ?? 0;
      if (score > record) {
        state.stats.mergeHigh = score;
        if (record >= 1000 && score - gain <= record) fire('record');
      }
      claimLoot();
      cheer(gain, Math.max(...res.merged.map((m) => m.level)));
    }
    state.merge = [...cells];
    state.mergeScore = score;
    draw();
    if (stuck(cells)) {
      state.merge = [];
      state.mergeScore = 0;
      ui.showResult(root, `Очок: ${score}`, null, `Ходів більше немає. Рекорд: ${state.stats.mergeHigh ?? 0} 🧡`);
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
    score = 0;
    merged = [];
    state.merge = [...cells];
    state.mergeScore = 0;
    save();
    $('.game-result', root)?.remove();
    draw();
  };
  $('.game-x', root).onclick = ui.closeGame;
  draw();
}

export function renderMinigames(view, helpers) {
  ui = helpers;
  const panel = (title, text, id) => `<section class="panel center">
    <h2>${title}</h2><p class="hint">${text}</p><button class="btn wide" id="${id}">Грати</button></section>`;
  view.insertAdjacentHTML('afterbegin', [
    panel('Злиття 2048 🧬', `Зливай однакових покемонів. Чим більше очок, тим більше луту. Рекорд: ${state.stats.mergeHigh ?? 0}`, 'merge'),
    panel('Клубочки 🧶', `Розмотай покемона на котушки. Рівень ${(state.stats.yarnWins ?? 0) + 1}${state.saves.yarn ? ' (почато)' : ''}. Нагородних спроб: ${ui.playsLeft('threadPlays', YARN)}`, 'threads'),
    panel('Мозаїка з ґудзиків 🌻', `Поверни кольори на місце. Картина ${(state.stats.mosaicWins ?? 0) + 1}${state.saves.mosaic ? ' (почато)' : ''}. Нагородних спроб: ${ui.playsLeft('mosaicPlays', MOSAIC)}`, 'mosaic'),
  ].join(''));
  $('#merge', view).onclick = playMerge;
  $('#threads', view).onclick = () => playYarn(ui, winReward);
  $('#mosaic', view).onclick = () => playMosaic(ui, winReward);
}
