// Вкладка «Ігри»: силует дня, картка з підвохом, ягідний дощ, пари.
import { GUESS, CATCH, MEMORY, TRICK_TWIST, TRICK_PLAYS, CURRENCIES, DEX_MAX, XP, TICKETS } from './config.js';
import { renderExtras } from './extras.js';
import { state, save, addReward, addXp, bump, todayKey } from './state.js';
import { nameOf, typesOf, artUrl, spriteUrl, hash, hasTypes, TYPE_NAMES } from './data.js';
import * as daily from './daily.js';
import { fire } from './triggers.js';
import { renderMinigames } from './minigames.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function rewardText(reward = {}) {
  return Object.keys(CURRENCIES)
    .filter((k) => reward[k])
    .map((k) => `+${reward[k]} ${CURRENCIES[k].icon}`)
    .join('  ');
}

let toast = () => {};
let rerender = () => {};

// ---------- силует дня ----------

const guessId = () => (hash(`guess:${todayKey()}`) % GUESS.maxId) + 1;
const plain = (s) => s.toLowerCase().replace(/♀|♂/g, '').replace(/[^a-z0-9]/g, '');

export function isRightName(input, id) {
  const answer = plain(nameOf(id));
  const guess = plain(input);
  return guess === answer || (id === 29 || id === 32 ? guess === 'nidoran' : false);
}

function guessStatus() {
  const d = state.daily;
  const today = d.guessDate === todayKey();
  return { tries: today ? d.guessTries : 0, reward: today ? d.guessReward : null };
}

function rollGuessReward() {
  let r = Math.random() * GUESS.rewards.reduce((sum, x) => sum + x.weight, 0);
  const hit = GUESS.rewards.find((x) => (r -= x.weight) < 0) ?? GUESS.rewards[0];
  return { [hit.currency]: daily.randomInt(hit.range) };
}

// Повертає нагороду, false (не вгадала) або null (вже зіграно)
export function guess(input) {
  const status = guessStatus();
  if (status.reward) return null;
  const d = state.daily;
  d.guessDate = todayKey();
  d.guessReward = null;
  d.guessTries = status.tries + 1;
  if (!isRightName(input, guessId())) {
    save();
    return false;
  }
  d.guessReward = rollGuessReward();
  addReward({ tickets: TICKETS.guess });
  addReward(d.guessReward);
  addXp(XP.guess);
  bump('guessWins');
  save();
  return d.guessReward;
}

function guessHtml() {
  const id = guessId();
  const { tries, reward } = guessStatus();
  if (!hasTypes()) return '<p class="hint">Чармі ще завантажує імена. Потрібен інтернет 📡</p>';
  const hints = [];
  if (tries >= GUESS.typeHintAfter) hints.push(`Тип: ${typesOf(id).map((t) => TYPE_NAMES[t]).join(', ')}`);
  if (tries >= GUESS.letterHintAfter) {
    const name = nameOf(id);
    hints.push(`Перша літера «${name[0]}», усього символів: ${name.length}`);
  }
  return `<div class="silhouette${reward ? ' solved' : ''}"><img src="${artUrl(id)}" alt="" draggable="false"></div>
    ${reward
      ? `<p class="potd-name">Це ${nameOf(id)}! 🎉</p><p class="reward">${rewardText(reward)}</p><p class="hint">Новий силует — завтра</p>`
      : `<form id="guess" class="row"><input name="name" placeholder="Ім’я англійською" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="30"><button class="btn">Це він!</button></form>
         <p class="hint">${hints.join(' · ') || 'Спроби не обмежені, підказки з’являться'}</p>`}`;
}

// ---------- ігри з обмеженням на день ----------

function gameStatus() {
  const d = state.daily;
  if (d.gameDate !== todayKey()) Object.assign(d, { gameDate: todayKey(), berryPlays: 0, memoryPlays: 0, quizPlays: 0, threadPlays: 0, mosaicPlays: 0, mergeTop: 0, mergeScore: 0, mergeLoot: 0 });
  return d;
}

const playsLeft = (key, config) => Math.max(0, config.playsPerDay - gameStatus()[key]);

function openGame(html) {
  const root = $('#game');
  root.className = '';
  root.innerHTML = `<button class="game-x" aria-label="Закрити">✕</button>${html}`;
  root.hidden = false;
  return root;
}

function closeGame() {
  $('#game').hidden = true;
  $('#game').innerHTML = '';
  rerender();
}

function showResult(root, title, reward, note) {
  root.insertAdjacentHTML('beforeend', `<div class="game-result">
    <h3>${title}</h3><p class="reward">${reward ? rewardText(reward) || '🧡' : ''}</p>
    <p class="hint">${note}</p><button class="btn wide" data-close>Добре</button></div>`);
  $('[data-close]', root).onclick = closeGame;
}

function playCatch() {
  const paid = playsLeft('berryPlays', CATCH) > 0;
  if (paid) { gameStatus().berryPlays += 1; save(); }
  const root = openGame(`<div class="game-head"><span id="b-time"></span><span id="b-score">⚪ 0</span></div>
    <div class="berry-field"></div>`);
  const field = $('.berry-field', root);
  const earned = { stars: 0, dust: 0, tickets: 0 };
  let caught = 0;
  let left = CATCH.seconds;
  let over = false;

  const spawn = () => {
    const golden = Math.random() < CATCH.goldenChance;
    let id = golden ? CATCH.goldenIds[Math.floor(Math.random() * CATCH.goldenIds.length)] : 0;
    while (!id || (!golden && CATCH.goldenIds.includes(id))) id = 1 + Math.floor(Math.random() * DEX_MAX);
    const el = document.createElement('button');
    el.className = `berry${golden ? ' golden' : ''}`;
    el.innerHTML = `<img src="${spriteUrl(id)}" alt="" draggable="false">`;
    el.style.left = `${3 + Math.random() * 74}%`;
    el.style.animationDuration = `${2.2 + Math.random() * 1.6}s`;
    el.onpointerdown = () => {
      if (over || el.disabled) return;
      el.disabled = true;
      el.classList.add('caught');
      caught += 1;
      earned.stars += golden ? CATCH.goldenStars : CATCH.stars;
      if (golden) earned.dust += CATCH.goldenDust;
      $('#b-score', root).textContent = `⚪ ${caught}`;
      setTimeout(() => el.remove(), 250);
    };
    el.onanimationend = () => el.remove();
    field.append(el);
  };
  const finish = (closed) => {
    if (over) return;
    over = true;
    clearInterval(spawner);
    clearInterval(clock);
    field.innerHTML = '';
    if (paid && caught) earned.tickets = TICKETS.catch;
    if (paid) { addReward(earned); if (caught) addXp(XP.catch); }
    if (caught) bump('catchGames');
    state.stats.catchBest = Math.max(state.stats.catchBest ?? 0, caught);
    save();
    if (closed) closeGame();
    else {
      showResult(root, `Спіймано: ${caught}`, paid ? earned : null,
        paid ? `Нагородних спроб сьогодні: ${playsLeft('berryPlays', CATCH)}` : 'Це була гра для душі 🧡');
    }
  };

  $('#b-time', root).textContent = `⏱ ${left}`;
  const spawner = setInterval(spawn, 450);
  const clock = setInterval(() => {
    left -= 1;
    $('#b-time', root).textContent = `⏱ ${left}`;
    if (left <= 0) finish(false);
  }, 1000);
  $('.game-x', root).onclick = () => finish(true);
}

function playMemory() {
  const ids = new Set();
  while (ids.size < MEMORY.pairs) ids.add(1 + Math.floor(Math.random() * 151));
  const deck = [...ids, ...ids].map((id) => ({ id, order: Math.random() })).sort((a, b) => a.order - b.order);
  const root = openGame(`<div class="game-head"><span>Знайди пари</span><span id="m-moves">Ходів: 0</span></div>
    <div class="memory">${deck.map(({ id }) => `<button class="m-card" data-id="${id}">
      <span>?</span><img src="${spriteUrl(id)}" alt=""></button>`).join('')}</div>`);
  let first = null;
  let locked = false;
  let moves = 0;
  let found = 0;

  $$('.m-card', root).forEach((card) => {
    card.onclick = () => {
      if (locked || card.classList.contains('open')) return;
      card.classList.add('open');
      if (!first) { first = card; return; }
      moves += 1;
      $('#m-moves', root).textContent = `Ходів: ${moves}`;
      const other = first;
      first = null;
      if (other.dataset.id !== card.dataset.id) {
        locked = true;
        setTimeout(() => {
          other.classList.remove('open');
          card.classList.remove('open');
          locked = false;
        }, 750);
        return;
      }
      found += 1;
      if (found < MEMORY.pairs) return;
      bump('memoryWins');
      state.stats.memoryBest = Math.min(state.stats.memoryBest || moves, moves);
      save();
      let reward = null;
      if (playsLeft('memoryPlays', MEMORY) > 0) {
        gameStatus().memoryPlays += 1;
        reward = { ...MEMORY.reward, ...(moves <= MEMORY.sharpMoves ? MEMORY.sharpBonus : {}), tickets: TICKETS.memory };
        addReward(reward);
        addXp(XP.memory);
        save();
      }
      setTimeout(() => showResult(root, `Усі пари за ${moves} ходів!`, reward,
        reward ? `Нагородних спроб сьогодні: ${playsLeft('memoryPlays', MEMORY)}` : 'Це була гра для душі 🧡'), 400);
    };
  });
  $('.game-x', root).onclick = closeGame;
}

// ---------- картка з підвохом ----------

let faking = false; // картка прикидається дрібницею

function trickCardHtml(i, result) {
  if (!result) return `<button class="trick" data-trick="${i}"><span>?</span></button>`;
  const picked = result.picked === i;
  let reward = picked ? daily.trickPrize(result) : result.cards[i];
  if (picked && faking) reward = { stars: 1 };
  return `<div class="trick open${picked ? ' picked' : ''}">
    <span>${rewardText(reward).split('  ').join('<br>')}</span></div>`;
}

function onTrick(i, button) {
  if (!button.dataset.ran && Math.random() < TRICK_TWIST.runawayChance) {
    button.dataset.ran = '1';
    button.classList.add('runaway');
    toast('Підвох! Картка втекла 🏃‍♀️ Лови ще раз');
    return;
  }
  const result = daily.playTrick(i);
  if (!result) return;
  faking = result.twist;
  rerender();
  const reveal = () => {
    toast(`${result.twist ? 'Жартую! Підвох у тому, що виграш ×2 😏' : 'Твоє:'} ${rewardText(daily.trickPrize(result))}`);
    fire('casino');
  };
  if (!faking) { reveal(); return; }
  toast('Ой… лише одна зірочка? 🥺');
  setTimeout(() => {
    faking = false;
    rerender();
    reveal();
  }, 1700);
}
// ---------- вкладка ----------

export function renderGames(view, helpers) {
  ({ toast, rerender } = helpers);
  const trick = daily.trickStatus();

  view.innerHTML = `
    <section class="panel center">
      <h2>Хто це? 🕵️‍♀️</h2>
      ${guessHtml()}
    </section>

    <section class="panel center">
      <h2>Картка з підвохом</h2>
      <p class="hint">${trick.played ? 'Виграш уже в гаманці' : 'Обери одну з трьох. Без виграшу не підеш'}</p>
      <p class="hint"><b>Спроб сьогодні: ${trick.left} з ${TRICK_PLAYS}</b></p>
      <div class="tricks">${[0, 1, 2].map((i) => trickCardHtml(i, trick.result)).join('')}</div>
      ${trick.played && trick.left && !faking ? `<button class="btn wide" id="reroll">Ще раз 🔁</button>` : ''}
    </section>

    <section class="panel center">
      <h2>Покемонопад 🌧️</h2>
      <p class="hint">${CATCH.seconds} секунд тицяй по покемонах, що падають: кожен дає ${CATCH.stars} ✨.
        Чармандер і Піплап — джекпот: ${CATCH.goldenStars} ✨ і ${CATCH.goldenDust} 🔮. Нагородних спроб: ${playsLeft('berryPlays', CATCH)}</p>
      <button class="btn wide" id="berry">Грати</button>
    </section>
    <section class="panel center">
      <h2>Знайди пару 🧠</h2>
      <p class="hint">Впораєшся за ${MEMORY.sharpMoves} ходів — отримаєш 💎. Нагородних спроб: ${playsLeft('memoryPlays', MEMORY)}</p>
      <button class="btn wide" id="memory">Грати</button>
    </section>`;

  $$('[data-trick]', view).forEach((b) => { b.onclick = () => onTrick(Number(b.dataset.trick), b); });
  const reroll = $('#reroll', view);
  if (reroll) reroll.onclick = () => { if (daily.rerollTrick()) rerender(); };
  $('#berry', view).onclick = playCatch;
  renderExtras(view, { toast, rerender, openGame, showResult, closeGame, gameStatus, playsLeft });
  $('#memory', view).onclick = playMemory;
  renderMinigames(view, { toast, rerender, openGame, showResult, closeGame, gameStatus, playsLeft, rewardText });
  const form = $('#guess', view);
  if (!form) return;
  form.onsubmit = (e) => {
    e.preventDefault();
    const input = form.elements.name.value.trim();
    if (!input) return;
    const result = guess(input);
    rerender();
    if (result === false) toast('Ні, це хтось інший 🤔 Спробуй ще');
  };
}
