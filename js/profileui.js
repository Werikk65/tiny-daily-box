// Екрани профілю та крамниці.
import { RARITY_NAMES, LEVEL } from './config.js';
import { state, save } from './state.js';
import { nameOf, spriteUrl, padId, rarityOf } from './data.js';
import { counts } from './dex.js';
import {
  AVATARS, FRAMES, findCosmetic, isUnlocked, needProgress, needText, avatarHtml,
} from './cosmetics.js';
import { levelProgress, levelReward } from './profile.js';
import * as shop from './shop.js';
import { rewardText } from './games.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ORDER = ['common', 'rare', 'epic', 'legendary'];

const xpBar = ({ have, need }) => `<div class="meter xp"><i style="width:${need ? (have / need) * 100 : 100}%"></i></div>`;

// Плашка гравця у верхній панелі
let chipShown = '';
export function renderChip() {
  const p = levelProgress();
  if (!$('#me')) return; // стара сторінка з кешу: оновиться за кілька хвилин
  const html = `${avatarHtml({ size: 40 })}
    <span class="me-text"><b>${esc(state.name || 'Тренерка')}</b><small>Рівень ${p.level}</small>${xpBar(p)}</span>`;
  // не перемальовуємо без потреби, щоб анімація рамки не смикалась
  if (html !== chipShown) $('#me').innerHTML = chipShown = html;
}

// ---------- профіль ----------

function wardrobe(list, current) {
  const sorted = [...list].sort((a, b) => isUnlocked(b) - isUnlocked(a) || ORDER.indexOf(a.rarity) - ORDER.indexOf(b.rarity));
  return `<div class="wardrobe">${sorted.map((c) => {
    const open = isUnlocked(c);
    const view = c.kind === 'avatar' ? { avatar: c, frame: FRAMES[0], size: 68 } : { frame: c, size: 68 };
    return `<button class="item r-${c.rarity}${open ? '' : ' locked'}${c.key === current ? ' on' : ''}" data-kind="${c.kind}" data-key="${c.key}">
      ${avatarHtml(view)}<span>${c.title}</span><small>${open ? RARITY_NAMES[c.rarity] : '🔒'}</small></button>`;
  }).join('')}</div>`;
}

export function renderProfile(view, { toast }) {
  const p = levelProgress();
  const c = counts();
  const opened = (list) => `${list.filter(isUnlocked).length}/${list.length}`;
  view.innerHTML = `
    <section class="panel center">
      ${avatarHtml({ size: 140 })}
      <h2 class="profile-name">${esc(state.name || 'Тренерка')}</h2>
      <b>Рівень ${p.level}${p.level === LEVEL.cap ? ' · максимум!' : ''}</b>
      ${xpBar(p)}
      <p class="hint">${p.need ? `${p.have} / ${p.need} досвіду · за ${p.level + 1} рівень: ${rewardText(levelReward(p.level + 1))}` : 'Вище вже тільки зірки 🌟'}</p>
      <p class="hint">Покемонів: <b>${c.total}</b> · Shiny: <b>${c.shiny}</b> · Круток: <b>${state.stats.pulls}</b> · Покупок: <b>${state.stats.bought}</b></p>
      <p class="hint">Досвід дають крутки, ігри, подарунки, погладжування й покупки</p>
    </section>
    <section class="panel"><h2>Аватарки ${opened(AVATARS)}</h2>${wardrobe(AVATARS, state.avatar)}</section>
    <section class="panel"><h2>Рамки ${opened(FRAMES)}</h2>${wardrobe(FRAMES, state.frame)}</section>`;

  $$('[data-key]', view).forEach((el) => {
    el.onclick = () => {
      const item = findCosmetic(el.dataset.kind, el.dataset.key);
      if (!isUnlocked(item)) {
        if (!item.need) { toast('Ця штука ховається в крамниці 🛍️'); return; }
        const { have, total } = needProgress(item.need);
        toast(`🔒 ${needText(item.need)} (${have}/${total})`);
        return;
      }
      state[item.kind] = item.key;
      save();
      const top = view.scrollTop;
      renderProfile(view, { toast });
      view.scrollTop = top;
    };
  });
}

// ---------- крамниця ----------

function lotHtml(lot, i) {
  let art;
  let title;
  let rarity;
  let type;
  if (lot.kind === 'card') {
    const id = Number(lot.key);
    rarity = rarityOf(id);
    title = nameOf(id);
    type = `${lot.shiny ? '✦ Shiny ' : ''}картка ${padId(id)}`;
    art = `<img class="lot-card" src="${spriteUrl(id, lot.shiny)}" alt="" loading="lazy">`;
  } else {
    const item = findCosmetic(lot.kind, lot.key);
    ({ rarity, title } = item);
    type = lot.kind === 'avatar' ? 'аватарка' : 'рамка';
    art = avatarHtml({ frame: FRAMES[0], [lot.kind]: item, size: 76 });
  }
  const gone = lot.sold || shop.lotOwned(lot);
  return `<div class="lot r-${rarity}${gone ? ' sold' : ''}">
    <small>${type}</small>${art}<span>${esc(title)}</span><small class="lot-rarity">${RARITY_NAMES[rarity]}</small>
    <button class="btn" data-lot="${i}" ${gone ? 'disabled' : ''}>${gone ? 'Уже твоє' : `${lot.price} 🔮`}</button>
  </div>`;
}

export function renderShop(root, { toast, ask, onBought }) {
  const { lots } = shop.shopToday();
  const info = shop.rerollInfo();
  let label = 'Нові прокрути — завтра 🌙';
  if (info.free) label = `Оновити безкоштовно (${info.free}) 🔄`;
  else if (info.price !== null) label = `Оновити за ${info.price} 🔮 (ще ${info.paidLeft})`;

  root.innerHTML = `
    <section class="panel">
      <div class="center">
        <h2>Крамничка 🛍️</h2>
        <p class="hint">Щодня нова вітрина. Усе за Пил: його дають дублі та ігри</p>
        <button class="btn ghost wide" data-reroll ${info.price === null ? 'disabled' : ''}>${label}</button>
      </div>
      <div class="shop-grid">${lots.map(lotHtml).join('')}</div>
    </section>`;

  const again = () => renderShop(root, { toast, ask, onBought });
  $('[data-reroll]', root).onclick = () => {
    const res = shop.reroll();
    if (!res.ok) toast(res.reason);
    again();
  };
  $$('[data-lot]', root).forEach((el) => {
    el.onclick = () => {
      const index = Number(el.dataset.lot);
      const lot = lots[index];
      const what = lot.kind === 'card' ? nameOf(Number(lot.key)) : findCosmetic(lot.kind, lot.key).title;
      ask(`Купити «${what}» за ${lot.price} 🔮?`, 'Беру!', () => {
        const res = shop.buyLot(index);
        if (!res.ok) { toast(res.reason); return; }
        again();
        onBought(res);
      });
    };
  });
}
