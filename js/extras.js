// Ще дві гри: «Який тип?» та яйце-сюрприз.
import { QUIZ, EGG, RARITY_ORDER, RARITY_RATES, RARITY_NAMES, DEX_MAX, XP, TICKETS } from './config.js';
import { state, save, addReward, addXp, bump, todayKey } from './state.js';
import { ALL_IDS, TYPES, TYPE_NAMES, nameOf, typesOf, rarityOf, spriteUrl, artUrl, hasTypes } from './data.js';
import { grant, claimMilestones } from './dex.js';
import { party } from './party.js';
import { fire } from './triggers.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

let ui; // помічники з games.js

// ---------- який тип? ----------

function playQuiz() {
  const root = ui.openGame(`<div class="game-head"><span>Який тип?</span><span id="q-count"></span></div>
    <div class="quiz" style="margin:auto 0;text-align:center"></div>`);
  const box = $('.quiz', root);
  let round = 0;
  let right = 0;

  const finish = () => {
    let reward = null;
    if (right === QUIZ.rounds) { bump('quizPerfect'); save(); }
    if (ui.playsLeft('quizPlays', QUIZ) > 0) {
      ui.gameStatus().quizPlays += 1;
      reward = { stars: right * QUIZ.perRight.stars, dust: right * QUIZ.perRight.dust, tickets: TICKETS.quiz };
      if (right === QUIZ.rounds) Object.assign(reward, QUIZ.perfectBonus);
      addReward(reward);
      addXp(XP.quiz);
      save();
    }
    box.innerHTML = '';
    ui.showResult(root, `Правильних: ${right} з ${QUIZ.rounds}`, reward,
      reward ? `Нагородних спроб сьогодні: ${ui.playsLeft('quizPlays', QUIZ)}` : 'Це була гра для душі 🧡');
  };

  const ask = () => {
    if (round === QUIZ.rounds) { finish(); return; }
    round += 1;
    $('#q-count', root).textContent = `${round}/${QUIZ.rounds}`;
    const id = 1 + Math.floor(Math.random() * DEX_MAX);
    const correct = typesOf(id);
    const answer = pick(correct);
    const options = shuffle([answer, ...shuffle(TYPES.filter((t) => !correct.includes(t))).slice(0, 3)]);
    box.innerHTML = `<img class="quiz-art" src="${artUrl(id)}" alt="">
      <h3>${nameOf(id)}</h3>
      <div class="quiz-options">${options.map((t) => `<button class="btn ghost" data-type="${t}">${TYPE_NAMES[t]}</button>`).join('')}</div>`;
    $$('[data-type]', box).forEach((button) => {
      button.onclick = () => {
        $$('[data-type]', box).forEach((b) => { b.onclick = null; });
        const ok = button.dataset.type === answer;
        if (ok) right += 1;
        else button.classList.add('wrong');
        $(`[data-type="${answer}"]`, box).classList.add('right');
        setTimeout(() => { if (box.isConnected) ask(); }, 900);
      };
    });
  };

  $('.game-x', root).onclick = ui.closeGame;
  ask();
}

// ---------- яйце-сюрприз ----------

function eggStatus() {
  const d = state.daily;
  if (d.eggDate !== todayKey()) Object.assign(d, { eggDate: todayKey(), eggTaps: 0, eggId: 0, eggShiny: false });
  return d;
}

function hatchId() {
  let r = Math.random() * 100;
  const rarity = RARITY_ORDER.find((k) => (r -= RARITY_RATES[k]) < 0) ?? 'common';
  return pick(ALL_IDS.filter((id) => rarityOf(id) === rarity)) ?? 1 + Math.floor(Math.random() * DEX_MAX);
}

// Повертає результат, якщо яйце щойно вилупилось
export function tapEgg() {
  const d = eggStatus();
  if (d.eggId) return null;
  d.eggTaps += 1;
  if (d.eggTaps < EGG.taps) {
    save();
    return null;
  }
  const id = hatchId();
  const shiny = Math.random() < EGG.shinyChance;
  d.eggId = id;
  d.eggShiny = shiny;
  const result = grant(id, shiny);
  addXp(XP.egg);
  addReward({ tickets: TICKETS.egg });
  bump('eggs');
  if (shiny) bump('eggShiny');
  claimMilestones();
  save();
  return result;
}

function eggHtml() {
  const d = eggStatus();
  if (d.eggId) {
    return `<img class="quiz-art" src="${artUrl(d.eggId, d.eggShiny)}" alt="">
      <p class="potd-name">${d.eggShiny ? '✦ ' : ''}${nameOf(d.eggId)}</p>
      <p class="hint">${RARITY_NAMES[rarityOf(d.eggId)]}, уже в покедексі. Нове яйце — завтра</p>`;
  }
  return `<button class="egg" id="egg" aria-label="Постукати по яйцю"></button>
    <div class="meter"><i id="egg-bar" style="width:${(d.eggTaps / EGG.taps) * 100}%"></i></div>
    <p class="hint">Постукай ${EGG.taps} разів. Усередині хтось є, іноді Shiny ✨</p>`;
}

export function renderExtras(view, helpers) {
  ui = helpers;
  view.insertAdjacentHTML('beforeend', `
    <section class="panel center">
      <h2>Яйце-сюрприз 🥚</h2>
      ${eggHtml()}
    </section>
    <section class="panel center">
      <h2>Який тип? 🔬</h2>
      <p class="hint">${QUIZ.rounds} покемонів. За всі правильні — 💎. Нагородних спроб: ${ui.playsLeft('quizPlays', QUIZ)}</p>
      <button class="btn wide" id="quiz" ${hasTypes() ? '' : 'disabled'}>Грати</button>
    </section>`);

  $('#quiz', view).onclick = playQuiz;
  const egg = $('#egg', view);
  if (!egg) return;
  egg.onclick = async () => {
    egg.classList.remove('shake');
    void egg.offsetWidth;
    egg.classList.add('shake');
    const result = tapEgg();
    $('#egg-bar', view).style.width = `${(state.daily.eggTaps / EGG.taps) * 100}%`;
    if (!result) return;
    egg.onclick = null;
    await party(result.rarity);
    if (result.shiny) fire('shinyEgg');
    ui.rerender();
    ui.toast(`Вилупився ${nameOf(result.id)}${result.shiny ? ' ✦ Shiny' : ''}! 🐣`);
  };
}
