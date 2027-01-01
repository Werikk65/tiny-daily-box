// Аватарки та рамки профілю. shop: true — може трапитись у крамниці, need — видається за досягнення.
// Щоб додати нову, достатньо дописати один рядок.
import { state } from './state.js';
import { artUrl, nameOf } from './data.js';
import { counts } from './dex.js';

const ava = (key, pokemon, rarity, title, extra = {}) => ({ key, kind: 'avatar', pokemon, rarity, title, ...extra });

export const AVATARS = [
  ava('pikachu', 25, 'common', 'Пікачу', { start: true }),

  // Чармандер: п’ять ступенів крутості
  ava('char-1', 4, 'common', 'Чармандер', { shop: true }),
  ava('char-2', 5, 'rare', 'Чармілеон', { need: { type: 'copies', id: 4, n: 3 } }),
  ava('char-3', 6, 'epic', 'Чарізард', { need: { type: 'copies', id: 4, n: 5 } }),
  ava('char-4', 6, 'epic', 'Чорний Чарізард', { shiny: true, shop: true }),
  ava('char-5', 10034, 'legendary', 'Мега Чарізард X', { shop: true }),

  // Піплап: те саме
  ava('pip-1', 393, 'common', 'Піплап', { shop: true }),
  ava('pip-2', 394, 'rare', 'Прінплап', { need: { type: 'copies', id: 393, n: 3 } }),
  ava('pip-3', 395, 'epic', 'Емполеон', { need: { type: 'copies', id: 393, n: 5 } }),
  ava('pip-4', 393, 'epic', 'Shiny Піплап', { shiny: true, shop: true }),
  ava('pip-5', 395, 'legendary', 'Імператор Shiny', { shiny: true, shop: true }),

  ava('bulba', 1, 'common', 'Бульбазавр', { shop: true }),
  ava('squirtle', 7, 'common', 'Сквіртл', { shop: true }),
  ava('jiggly', 39, 'common', 'Джиґліпаф', { shop: true }),
  ava('psyduck', 54, 'common', 'Псайдак', { shop: true }),
  ava('togepi', 175, 'common', 'Тоґепі', { shop: true }),
  ava('ditto', 132, 'common', 'Дітто', { shop: true }),
  ava('eevee', 133, 'rare', 'Іві', { shop: true }),
  ava('snorlax', 143, 'rare', 'Снорлакс', { shop: true }),
  ava('mimikyu', 778, 'rare', 'Мімік’ю', { shop: true }),
  ava('umbreon', 197, 'rare', 'Амбреон', { shop: true }),
  ava('sylveon', 700, 'epic', 'Сільвеон', { shop: true }),
  ava('gardevoir', 282, 'epic', 'Ґардевуар', { shop: true }),
  ava('mewtwo', 150, 'legendary', 'М’юту', { shop: true }),
  ava('lugia', 249, 'legendary', 'Луґія', { shop: true }),

  ava('lucario', 448, 'rare', 'Лукаріо', { need: { type: 'days', n: 14 } }),
  ava('gengar', 94, 'rare', 'Ґенґар', { need: { type: 'pulls', n: 200 } }),
  ava('mew', 151, 'epic', 'М’ю', { need: { type: 'dex', n: 100 } }),
  ava('dragonite', 149, 'epic', 'Драґонайт', { need: { type: 'shiny', n: 10 } }),
  ava('rayquaza', 384, 'legendary', 'Рейкваза', { need: { type: 'dex', n: 400 } }),
  ava('arceus', 493, 'legendary', 'Арсеус', { need: { type: 'bought', n: 75 } }),
];

// bg — колір обідка, deco — прикраса зверху, anim: spin | pulse
const frame = (key, rarity, title, bg, extra = {}) => ({ key, kind: 'frame', rarity, title, bg, ...extra });
const conic = (...colors) => `conic-gradient(${[...colors, colors[0]].join(', ')})`;

export const FRAMES = [
  frame('plain', 'common', 'Простенька', '#ffd9b8', { start: true }),
  frame('peach', 'common', 'Персик', '#ff9a6b', { shop: true }),
  frame('mint', 'common', 'М’ята', '#6fd6a8', { shop: true }),
  frame('sky', 'common', 'Небо', '#6db8ff', { shop: true }),
  frame('lilac', 'common', 'Бузок', '#b79bff', { shop: true }),
  frame('candy', 'rare', 'Льодяник', 'repeating-conic-gradient(#ff5f8f 0 20deg, #fff 20deg 40deg)', { shop: true }),
  frame('sunset', 'rare', 'Захід сонця', 'linear-gradient(160deg, #ffd166, #ff5f8f, #7b4dd6)', { shop: true }),
  frame('ocean', 'rare', 'Океан', 'linear-gradient(200deg, #b8f0ff, #3b82f6, #123a8c)', { shop: true, deco: '🌊' }),
  frame('sakura', 'epic', 'Сакура', conic('#ffd1e3', '#ff8fb3', '#fff0f5', '#ff6fa5'), { shop: true, deco: '🌸', anim: 'spin' }),
  frame('aurora', 'epic', 'Аврора', conic('#3dffc0', '#3b82f6', '#a24be8'), { shop: true, anim: 'spin' }),
  frame('love', 'epic', 'Закоханість', conic('#ff2f6d', '#ffb3cd', '#ff5f8f'), { shop: true, deco: '💞', anim: 'pulse' }),
  frame('galaxy', 'legendary', 'Галактика', conic('#14052e', '#6d3bbf', '#ff7ad9', '#14052e', '#7ae7ff'), { shop: true, deco: '🪐', anim: 'spin' }),
  frame('rainbow', 'legendary', 'Веселковий вибух', conic('#ff3b3b', '#ffb02e', '#ffee32', '#3ddc6a', '#3bb8ff', '#a24be8'), { shop: true, deco: '🌈', anim: 'spin' }),

  // за рівні: чим далі, тим нахабніше
  frame('lv10', 'rare', 'Бронза тренерки', conic('#8a4b1f', '#e7a15c', '#b86b2e'), { need: { type: 'level', n: 10 } }),
  frame('lv20', 'rare', 'Срібло тренерки', conic('#8d99a8', '#f4f8ff', '#aab6c4'), { need: { type: 'level', n: 20 } }),
  frame('lv30', 'epic', 'Золото тренерки', conic('#b8860b', '#fff3a0', '#f0a61c'), { need: { type: 'level', n: 30 }, deco: '⭐', anim: 'spin' }),
  frame('lv40', 'epic', 'Кристал', conic('#e0fbff', '#7ae7ff', '#c48bff', '#ffffff'), { need: { type: 'level', n: 40 }, deco: '💎', anim: 'spin' }),
  frame('lv50', 'legendary', 'Корона чемпіонки', conic('#f0a61c', '#fff6c9', '#ff4f81', '#fff6c9'), { need: { type: 'level', n: 50 }, deco: '👑', anim: 'spin' }),
  frame('lv60', 'legendary', 'Богиня покемонів', conic('#fff', '#ffe066', '#ff7ad9', '#7ae7ff', '#a8ff78'), { need: { type: 'level', n: 60 }, deco: '🦄', anim: 'spin' }),

  // за колекцію
  frame('flame', 'epic', 'Вогник Чармандера', conic('#ff3d00', '#ffd23f', '#ff7a1a', '#ffab24'), { need: { type: 'copies', id: 4, n: 5 }, deco: '🔥', anim: 'spin' }),
  frame('ice', 'epic', 'Крижинка Піплапа', conic('#e8fbff', '#3b8ef0', '#9be4ff', '#1d4fa8'), { need: { type: 'copies', id: 393, n: 5 }, deco: '❄️', anim: 'spin' }),
  frame('market', 'epic', 'Постійна клієнтка', conic('#35c7a5', '#ffe066', '#ff7a3d'), { need: { type: 'bought', n: 25 }, deco: '🛍️', anim: 'pulse' }),
  frame('month', 'epic', 'Місяць разом', conic('#ff9a56', '#ff5f8f', '#a55bff'), { need: { type: 'days', n: 30 }, deco: '🧡', anim: 'pulse' }),
  frame('scholar', 'legendary', 'Професорка', conic('#1f7a4d', '#c9ff8a', '#f0a61c'), { need: { type: 'dex', n: 250 }, deco: '🎓', anim: 'spin' }),
  frame('shine', 'legendary', 'Сяйво Shiny', conic('#ffe27a', '#ff8bd4', '#9ad8ff', '#fff'), { need: { type: 'shiny', n: 25 }, deco: '✨', anim: 'spin' }),
];

export const ALL_COSMETICS = [...AVATARS, ...FRAMES];
export const findCosmetic = (kind, key) => ALL_COSMETICS.find((c) => c.kind === kind && c.key === key);
export const cosmeticId = (c) => `${c.kind}:${c.key}`;
export const isUnlocked = (c) => !!c.start || state.owned.includes(cosmeticId(c));

export function needProgress(need) {
  const have = {
    level: () => state.level,
    copies: () => state.dex[need.id]?.c ?? 0,
    dex: () => counts().total,
    shiny: () => counts().shiny,
    bought: () => state.stats.bought,
    pulls: () => state.stats.pulls,
    days: () => state.daily.calendarCount,
  }[need.type]();
  return { have: Math.min(have, need.n), total: need.n };
}

export function needText(need) {
  return {
    level: () => `Досягни ${need.n} рівня`,
    copies: () => `Збери ${need.n} ${need.n < 5 ? 'копії' : 'копій'}: ${nameOf(need.id)}`,
    dex: () => `${need.n} різних покемонів`,
    shiny: () => `${need.n} Shiny у колекції`,
    bought: () => `${need.n} покупок у крамниці`,
    pulls: () => `${need.n} круток`,
    days: () => `${need.n} подарунків з календаря`,
  }[need.type]();
}

// Відкриває все, що вже заслужено. Повертає нові; зберігає викликач.
export function claimCosmetics() {
  const fresh = ALL_COSMETICS.filter((c) => {
    if (!c.need || isUnlocked(c)) return false;
    const { have, total } = needProgress(c.need);
    return have >= total;
  });
  fresh.forEach((c) => state.owned.push(cosmeticId(c)));
  return fresh;
}

const equipped = (kind, key) => findCosmetic(kind, key) ?? (kind === 'avatar' ? AVATARS : FRAMES)[0];

// Кружечок з аватаркою в рамці. Без аргументів — те, що вдягнуто зараз.
export function avatarHtml({
  avatar = equipped('avatar', state.avatar), frame: f = equipped('frame', state.frame), size = 64,
} = {}) {
  return `<span class="ava ${f.anim ?? ''}" style="--s:${size}px;--fr:${f.bg}">
    <span class="ava-in r-${avatar.rarity}"><img src="${artUrl(avatar.pokemon, avatar.shiny)}" alt="" loading="lazy"></span>
    ${f.deco ? `<i class="ava-deco">${f.deco}</i>` : ''}
  </span>`;
}
