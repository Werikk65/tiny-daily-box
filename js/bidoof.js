// Бідуф-благодетель: з’являється на весь екран і дає крутнути колесо.
import { BIDOOF } from './config.js';
import { state, save, addReward, todayKey } from './state.js';
import { ALL_IDS, nameOf, artUrl, rarityOf } from './data.js';
import { grant, claimMilestones, entry } from './dex.js';
import { ALL_COSMETICS, isUnlocked, cosmeticId } from './cosmetics.js';
import { rewardText } from './games.js';

const $ = (sel, root = document) => root.querySelector(sel);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

let busy = false;

// Не перебиваємо те, що йде на швидкість, і знайомство
const blocked = () => busy || state.bidoofDate === todayKey() || !state.name || !$('#pack').hidden || !!$('.berry-field') || !!$('.show');

// Що реально можна виграти зараз: уже зібране з колеса випадає
const options = {
  legend: () => ALL_IDS.filter((id) => rarityOf(id) === 'legendary' && !entry(id).n),
  shiny: () => ALL_IDS.filter((id) => ['rare', 'epic', 'legendary'].includes(rarityOf(id)) && !entry(id).s),
  frame: () => ALL_COSMETICS.filter((c) => c.kind === 'frame' && !isUnlocked(c) && c.need?.type !== 'level'),
  avatar: () => ALL_COSMETICS.filter((c) => c.kind === 'avatar' && !isUnlocked(c)),
};

// Видає приз і повертає, що показати
function award({ kind, amount }) {
  if (amount) {
    addReward({ [kind]: amount });
    return { text: rewardText({ [kind]: amount }) };
  }
  const list = options[kind]();
  if (!list.length) return award(BIDOOF.sectors[0]);
  const won = pick(list);
  if (kind === 'frame' || kind === 'avatar') {
    state.owned.push(cosmeticId(won));
    return { text: `${kind === 'frame' ? 'Нова рамка' : 'Нова аватарка'} «${won.title}»` };
  }
  grant(won, kind === 'shiny');
  claimMilestones();
  return { text: `${kind === 'shiny' ? '✦ Shiny ' : 'Легенда: '}${nameOf(won)}!`, img: artUrl(won, kind === 'shiny') };
}

function roll() {
  let r = Math.random() * BIDOOF.sectors.reduce((sum, s) => sum + s.weight, 0);
  const i = BIDOOF.sectors.findIndex((s) => (r -= s.weight) < 0);
  return Math.max(0, i);
}

export function showBidoof(onClose) {
  busy = true;
  state.bidoofDate = todayKey(); // сьогоднішній візит використано
  save();
  const step = 360 / BIDOOF.sectors.length;
  const colors = ['#ff8fb3', '#ffd166', '#9be8c9', '#a9dcff', '#c9a6ff', '#ffb37a', '#b8f08a', '#ff9ee0'];
  const root = document.createElement('div');
  root.id = 'bidoof';
  root.innerHTML = `<div class="bidoof-say">God Bless Pokemon Queen</div>
    <img class="bidoof-hero" src="${artUrl(399)}" alt="Bidoof">
    <div class="wheel-box" hidden><b class="wheel-pin">▼</b>
      <div class="wheel" style="background:conic-gradient(${BIDOOF.sectors.map((_, i) => `${colors[i % colors.length]} ${i * step}deg ${(i + 1) * step}deg`).join(',')})">
        ${BIDOOF.sectors.map((s, i) => `<span style="--a:${(i + 0.5) * step}deg">${s.icon}${s.amount ? `<small>${s.amount}</small>` : ''}</span>`).join('')}
      </div></div>
    <div class="bidoof-prize"></div>
    <button class="btn wide">Крутити рулетку 🎡</button>`;
  document.body.append(root);

  const button = $('button', root);
  button.onclick = () => {
    const i = roll();
    const prize = award(BIDOOF.sectors[i]); // приз зберігаємо одразу, колесо лише показує
    save();
    button.disabled = true;
    root.classList.add('spinning');
    $('.wheel-box', root).hidden = false;
    const turn = 360 * 6 - (i + 0.5) * step + (Math.random() - 0.5) * step * 0.7;
    $('.wheel', root).animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${turn}deg)` }],
      { duration: 4200, easing: 'cubic-bezier(0.15, 0.7, 0.1, 1)', fill: 'forwards' });
    setTimeout(() => {
      $('.bidoof-prize', root).innerHTML = `${prize.img ? `<img src="${prize.img}" alt="">` : ''}<p>${prize.text}</p>`;
      const flash = document.createElement('div');
      flash.className = 'flash legendary';
      $('#fx').append(flash);
      setTimeout(() => flash.remove(), 900);
      button.disabled = false;
      button.textContent = 'Дякую, Бідуфе! 🧡';
      button.onclick = () => {
        root.remove();
        busy = false;
        onClose?.();
      };
    }, 4400);
  };
}

export function initBidoof(onClose) {
  document.addEventListener('pointerup', () => {
    if (blocked() || Math.random() >= BIDOOF.chance) return;
    busy = true;
    // даємо дії, що викликала Бідуфа, спокійно завершитись
    setTimeout(() => showBidoof(onClose), 450);
  }, true);
}
