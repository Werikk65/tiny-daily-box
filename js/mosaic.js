// Мозаїка з ґудзиків: повертаємо кольори на місце, зайві можна відкласти в лоток.
import { MOSAIC } from './config.js';
import { state, save, bump } from './state.js';
import { PICTURES } from './pictures.js';
import { fire } from './triggers.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// зв’язана ділянка клітинок від start, що задовольняють умову
function region(width, size, start, ok) {
  const seen = new Set([start]);
  const queue = [start];
  for (const i of queue) {
    const x = i % width;
    for (const j of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width]) {
      if (j >= 0 && j < size && !seen.has(j) && ok(j)) {
        seen.add(j);
        queue.push(j);
      }
    }
  }
  return queue;
}

// куди стануть ґудзики кольору color: спершу ділянка під пальцем, далі решта
function destinations(width, target, now, start, color) {
  const need = (j) => now[j] !== target[j] && target[j] === color;
  const near = region(width, target.length, start, need);
  return [...near, ...target.map((_, j) => j).filter((j) => need(j) && !near.includes(j))];
}

// За скільки ходів впорається уважна гравчиня: завжди переносимо найбільшу купку
function parMoves(width, target, start) {
  const now = [...start];
  let moves = 0;
  while (moves < 300) {
    let best = null;
    const seen = new Set();
    for (let i = 0; i < now.length; i++) {
      if (now[i] === target[i] || seen.has(i)) continue;
      const group = region(width, now.length, i, (j) => now[j] !== target[j] && now[j] === now[i]);
      group.forEach((j) => seen.add(j));
      const first = target.findIndex((c, j) => c === now[i] && now[j] !== c);
      if (first < 0) continue;
      const dest = destinations(width, target, now, first, now[i]);
      const size = Math.min(group.length, dest.length);
      if (!best || size > best.size) best = { group, dest, size };
    }
    if (!best) break;
    for (let k = 0; k < best.size; k++) {
      const [a, b] = [best.group[k], best.dest[k]];
      [now[a], now[b]] = [now[b], now[a]];
    }
    moves += 1;
  }
  return moves;
}

function deal(picture) {
  const target = picture.rows.join('').split('');
  // міняємо місцями цілі кольорові ділянки: стебло стає жовтим, земля зеленою
  const order = target.map((_, i) => i).sort((a, b) => target[a].localeCompare(target[b]) || a - b);
  const shift = Math.floor(order.length * (0.3 + Math.random() * 0.3));
  const now = Array(target.length);
  order.forEach((cell, k) => { now[cell] = target[order[(k + shift) % order.length]]; });
  return { target, now };
}

export function playMosaic(ui, winReward) {
  const wins = state.stats.mosaicWins ?? 0;
  const picture = PICTURES[wins % PICTURES.length];
  const width = picture.rows[0].length;
  const { target, now } = deal(picture);
  const tray = []; // відкладені ґудзики
  // незавершену картину продовжуємо з того самого місця
  const known = (c) => typeof c === 'string' && Object.hasOwn(picture.palette, c);
  const saved = state.saves.mosaic;
  const old = saved?.wins === wins && saved.name === picture.name && saved.now?.length === target.length
    && saved.now.every((c) => c === null || known(c)) && saved.tray?.every(known) ? saved : null;
  if (old) {
    now.splice(0, now.length, ...old.now);
    tray.push(...old.tray.slice(0, MOSAIC.tray));
  }
  const startWrong = old ? Number(old.startWrong) || 0 : now.filter((c, i) => c !== target[i]).length;
  const par = old ? Number(old.par) || 20 : Math.ceil(parMoves(width, target, now) * 3); // щедрий поріг: грати має бути приємно
  let picked = null; // { cells: [...] } з поля або { color } з лотка
  let moves = old ? Number(old.moves) || 0 : 0;
  const persist = () => {
    state.saves.mosaic = { wins, name: picture.name, now: [...now], tray: [...tray], moves, par, startWrong };
    save();
  };
  let busy = false;

  const root = ui.openGame(`<div class="game-head"><span>${wins + 1}. ${picture.name}</span><span id="k-moves"></span></div>
    <p class="hint center" id="k-left"></p>
    <div class="mosaic" style="--w:${width};--ratio:${width / picture.rows.length}">${target.map((c, i) => `<button class="spot" data-i="${i}" style="--t:${picture.palette[c]}"><i></i></button>`).join('')}</div>
    <div class="tray">${Array.from({ length: MOSAIC.tray }, (_, i) => `<button class="slot" data-s="${i}"><i></i></button>`).join('')}</div>
    <p class="hint center">Тицьни чужі ґудзики, потім місце їхнього кольору або лоток унизу</p>
    <button class="btn ghost" data-new>Почати заново</button>`);
  const spots = $$('.spot', root);
  const slots = $$('.slot', root);
  const wrong = (i) => now[i] !== target[i];

  const draw = () => {
    spots.forEach((el, i) => {
      const dot = el.firstElementChild;
      dot.hidden = !now[i];
      dot.style.background = picture.palette[now[i]] ?? '';
      el.classList.toggle('ok', !wrong(i));
      el.classList.toggle('up', !!picked?.cells?.includes(i));
    });
    slots.forEach((el, i) => {
      const dot = el.firstElementChild;
      dot.hidden = !tray[i];
      dot.style.background = picture.palette[tray[i]] ?? '';
      el.classList.toggle('up', !!tray[i] && picked?.color === tray[i]);
    });
    $('#k-moves', root).textContent = `Ходів: ${moves}`;
    const stars = moves <= par ? 3 : moves <= Math.ceil(par * 1.7) ? 2 : 1;
    $('#k-left', root).textContent = `Лишилось: ${spots.filter((_, i) => wrong(i)).length} · на ⭐⭐⭐ вклади в ${par} ходів · зараз ${'⭐'.repeat(stars)}`;
  };

  // ґудзики перелітають по черзі — оте саме «бжжж». pairs: [звідки, куди]
  const fly = (pairs, boxes) => {
    pairs.forEach(([from, to], k) => {
      const end = to.getBoundingClientRect();
      to.firstElementChild.animate([
        { transform: `translate(${boxes.get(from).left - end.left}px, ${boxes.get(from).top - end.top}px)`, zIndex: 3 },
        { transform: 'translate(0, -8px) scale(1.25)', zIndex: 3, offset: 0.8 },
        { transform: 'none', zIndex: 3 },
      ], { duration: 420, delay: k * 30, easing: 'ease-in-out', fill: 'backwards' });
    });
    return 420 + pairs.length * 30;
  };

  const commit = (pairs, boxes) => {
    picked = null;
    moves += 1;
    draw();
    persist();
    busy = true;
    setTimeout(() => { busy = false; finish(); }, fly(pairs, boxes));
  };
  const snapshot = () => new Map([...spots, ...slots].map((el) => [el, el.getBoundingClientRect()]));

  const tapSpot = (i) => {
    if (busy) return;
    const color = picked && (picked.color ?? now[picked.cells[0]]);
    if (color && wrong(i) && target[i] === color) {
      const dest = destinations(width, target, now, i, color);
      const boxes = snapshot();
      const pairs = [];
      if (picked.cells) {
        picked.cells.slice(0, dest.length).forEach((from, k) => {
          const to = dest[k];
          if (now[to]) pairs.push([spots[to], spots[from]]);
          pairs.push([spots[from], spots[to]]);
          [now[from], now[to]] = [now[to] ?? null, now[from]];
        });
      } else {
        for (const to of dest) {
          const at = tray.indexOf(color);
          if (at < 0) break;
          pairs.push([slots[at], spots[to]]);
          if (now[to]) {
            pairs.push([spots[to], slots[at]]);
            tray[at] = now[to];
          } else tray.splice(at, 1);
          now[to] = color;
        }
      }
      commit(pairs, boxes);
      return;
    }
    picked = now[i] && wrong(i) && !picked?.cells?.includes(i)
      ? { cells: region(width, target.length, i, (j) => wrong(j) && now[j] === now[i]) }
      : null;
    draw();
  };

  const tapTray = (i) => {
    if (busy) return;
    if (picked?.cells) {
      const room = MOSAIC.tray - tray.length;
      if (!room) { ui.toast('Лоток повний 🧺'); return; }
      const boxes = snapshot();
      const pairs = picked.cells.slice(0, room).map((from) => {
        tray.push(now[from]);
        now[from] = null;
        return [spots[from], slots[tray.length - 1]];
      });
      commit(pairs, boxes);
      return;
    }
    picked = tray[i] && picked?.color !== tray[i] ? { color: tray[i] } : null;
    draw();
  };

  const finish = () => {
    if (!root.isConnected || root.hidden || tray.length || spots.some((_, i) => wrong(i))) return;
    busy = true;
    const stars = moves <= par ? 3 : moves <= Math.ceil(par * 1.7) ? 2 : 1;
    const score = startWrong * 10 + Math.max(0, 2000 - Math.max(0, moves - par) * 40);
    state.saves.mosaic = null;
    bump('mosaicWins');
    bump('mosaicScore', score);
    if (stars === 3) bump('mosaicPerfect');
    const reward = winReward('mosaicPlays', stars);
    save();
    $('.mosaic', root).classList.add('done');
    fire('restored');
    const board = $('.mosaic', root);
    setTimeout(() => {
      if (!board.isConnected) return;
      ui.showResult(root, `${'⭐'.repeat(stars)}<br>«${picture.name}» відновлено!`, reward,
        `Очок: ${score} · ходів: ${moves}. ${reward ? `Нагородних спроб: ${ui.playsLeft('mosaicPlays', MOSAIC)}` : 'Це була гра для душі 🧡'}`);
    }, 1600);
  };

  spots.forEach((el) => { el.onclick = () => tapSpot(Number(el.dataset.i)); });
  slots.forEach((el) => { el.onclick = () => tapTray(Number(el.dataset.s)); });
  $('.game-x', root).onclick = ui.closeGame;
  $('[data-new]', root).onclick = () => {
    if (state.stats.mosaicWins > wins) return; // картину вже складено
    state.saves.mosaic = null;
    save();
    playMosaic(ui, winReward);
  };
  draw();
  persist();
  finish(); // якщо гру закрили на останньому ході
}
