// Аватарки та рамки профілю. shop: true — може трапитись у крамниці, need — видається за досягнення.
// Щоб додати нову, достатньо дописати один рядок.
import { state } from './state.js';
import { artUrl, nameOf } from './data.js';
import { counts } from './dex.js';
import { ARTS } from './banners.js';

const ava = (key, pokemon, rarity, title, extra = {}) => ({ key, kind: 'avatar', pokemon, rarity, title, ...extra });

export const AVATARS = [
  ava('pikachu', 25, 'common', 'Пікачу', { start: true }),

  // Чармандер: п’ять ступенів крутості
  ava('char-1', 4, 'common', 'Чармандер', { shop: true }),
  ava('char-2', 5, 'rare', 'Чармілеон', { need: { type: 'copies', id: 4, n: 3 } }),
  ava('char-3', 6, 'epic', 'Чарізард', { need: { type: 'copies', id: 4, n: 5 } }),
  ava('char-4', 6, 'epic', 'Чорний Чарізард', { shiny: true, need: { type: 'stat', key: 'mergeBest', n: 9 } }),
  ava('char-5', 10034, 'legendary', 'Мега Чарізард X', { shop: true }),

  // Піплап: те саме
  ava('pip-1', 393, 'common', 'Піплап', { shop: true }),
  ava('pip-2', 394, 'rare', 'Прінплап', { need: { type: 'copies', id: 393, n: 3 } }),
  ava('pip-3', 395, 'epic', 'Емполеон', { need: { type: 'copies', id: 393, n: 5 } }),
  ava('pip-4', 393, 'epic', 'Shiny Піплап', { shiny: true, need: { type: 'stat', key: 'catchGames', n: 20 } }),
  ava('pip-5', 395, 'legendary', 'Імператор Shiny', { shiny: true, shop: true }),

  ava('bulba', 1, 'common', 'Бульбазавр', { need: { type: 'stat', key: 'petTaps', n: 300 } }),
  ava('squirtle', 7, 'common', 'Сквіртл', { need: { type: 'stat', key: 'catchGames', n: 5 } }),
  ava('jiggly', 39, 'common', 'Джиґліпаф', { shop: true }),
  ava('psyduck', 54, 'common', 'Псайдак', { shop: true }),
  ava('togepi', 175, 'common', 'Тоґепі', { need: { type: 'stat', key: 'eggs', n: 3 } }),
  ava('ditto', 132, 'common', 'Дітто', { shop: true }),
  ava('eevee', 133, 'rare', 'Іві', { need: { type: 'stat', key: 'eggShiny', n: 1 } }),
  ava('snorlax', 143, 'rare', 'Снорлакс', { need: { type: 'stat', key: 'petTaps', n: 1500 } }),
  ava('mimikyu', 778, 'rare', 'Мімік’ю', { shop: true }),
  ava('umbreon', 197, 'rare', 'Амбреон', { need: { type: 'stat', key: 'trickPlays', n: 30 } }),
  ava('goomy', 704, 'rare', 'Ґумі', { need: { type: 'stat', key: 'petTaps', n: 500 } }),
  ava('sylveon', 700, 'epic', 'Сільвеон', { shop: true }),
  ava('gardevoir', 282, 'epic', 'Ґардевуар', { need: { type: 'stat', key: 'quizPerfect', n: 3 } }),
  ava('mewtwo', 150, 'legendary', 'М’юту', { need: { type: 'stat', key: 'guessWins', n: 20 } }),
  ava('lugia', 249, 'legendary', 'Луґія', { shop: true }),

  ava('lucario', 448, 'rare', 'Лукаріо', { need: { type: 'days', n: 14 } }),
  ava('gengar', 94, 'rare', 'Ґенґар', { need: { type: 'pulls', n: 200 } }),
  ava('mew', 151, 'epic', 'М’ю', { need: { type: 'dex', n: 100 } }),
  ava('dragonite', 149, 'epic', 'Драґонайт', { need: { type: 'shiny', n: 10 } }),
  ava('rayquaza', 384, 'legendary', 'Рейкваза', { need: { type: 'dex', n: 400 } }),
  ava('wooloo', 831, 'rare', 'Вулу-клубочок', { need: { type: 'stat', key: 'threadWins', n: 3 } }),
  ava('leavanny', 542, 'epic', 'Леванні-швачка', { need: { type: 'stat', key: 'threadWins', n: 20 } }),
  ava('sunflora', 192, 'common', 'Санфлора', { need: { type: 'stat', key: 'mosaicWins', n: 1 } }),
  ava('smeargle', 235, 'epic', 'Смірґл-художник', { need: { type: 'stat', key: 'mosaicWins', n: 12 } }),
  ava('ampharos', 181, 'common', 'Амфарос', { need: { type: 'stat', key: 'mergeHigh', n: 2000 } }),
  ava('tyranitar', 248, 'epic', 'Тиранітар', { need: { type: 'stat', key: 'mergeHigh', n: 7000 } }),
  ava('whimsicott', 547, 'rare', 'Вімзікот', { need: { type: 'stat', key: 'yarnPerfect', n: 5 } }),
  ava('vivillon', 666, 'epic', 'Вівільйон', { need: { type: 'stat', key: 'mosaicPerfect', n: 5 } }),
  ava('arceus', 493, 'legendary', 'Арсеус', { need: { type: 'bought', n: 75 } }),
];

// bg — колір обідка, deco — прикраса зверху, anim: spin | pulse
const frame = (key, rarity, title, bg, extra = {}) => ({ key, kind: 'frame', rarity, title, bg, ...extra });
const conic = (...colors) => `conic-gradient(${[...colors, colors[0]].join(', ')})`;

export const FRAMES = [
  frame('plain', 'common', 'Простенька', '#ffd9b8', { start: true }),
  frame('peach', 'common', 'Персик', '#ff9a6b', { shop: true }),
  frame('mint', 'common', 'М’ята', '#6fd6a8', { shop: true }),
  frame('sky', 'common', 'Небо', '#6db8ff', { need: { type: 'stat', key: 'memoryWins', n: 5 } }),
  frame('lilac', 'common', 'Бузок', '#b79bff', { need: { type: 'stat', key: 'guessWins', n: 3 } }),
  frame('candy', 'rare', 'Льодяник', 'repeating-conic-gradient(#ff5f8f 0 20deg, #fff 20deg 40deg)', { shop: true }),
  frame('sunset', 'rare', 'Захід сонця', 'linear-gradient(160deg, #ffd166, #ff5f8f, #7b4dd6)', { shop: true }),
  frame('ocean', 'rare', 'Океан', 'linear-gradient(200deg, #b8f0ff, #3b82f6, #123a8c)', { need: { type: 'stat', key: 'catchBest', n: 25 }, deco: '🌊' }),
  frame('sakura', 'epic', 'Сакура', conic('#ffd1e3', '#ff8fb3', '#fff0f5', '#ff6fa5'), { need: { type: 'stat', key: 'mosaicWins', n: 5 }, deco: '🌸', anim: 'spin' }),
  frame('aurora', 'epic', 'Аврора', conic('#3dffc0', '#3b82f6', '#a24be8'), { shop: true, anim: 'spin' }),
  frame('love', 'epic', 'Закоханість', conic('#ff2f6d', '#ffb3cd', '#ff5f8f'), { need: { type: 'stat', key: 'petTaps', n: 1000 }, deco: '💞', anim: 'pulse' }),
  frame('galaxy', 'legendary', 'Галактика', conic('#14052e', '#6d3bbf', '#ff7ad9', '#14052e', '#7ae7ff'), { shop: true, deco: '🪐', anim: 'spin' }),
  frame('rainbow', 'legendary', 'Веселковий вибух', conic('#ff3b3b', '#ffb02e', '#ffee32', '#3ddc6a', '#3bb8ff', '#a24be8'), { need: { type: 'memoryFast', n: 8 }, deco: '🌈', anim: 'spin' }),

  // за рівні: чим далі, тим нахабніше
  frame('lv10', 'rare', 'Бронза тренерки', conic('#8a4b1f', '#e7a15c', '#b86b2e'), { need: { type: 'level', n: 10 } }),
  frame('lv20', 'rare', 'Срібло тренерки', conic('#8d99a8', '#f4f8ff', '#aab6c4'), { need: { type: 'level', n: 20 } }),
  frame('lv30', 'epic', 'Золото тренерки', conic('#b8860b', '#fff3a0', '#f0a61c'), { need: { type: 'level', n: 30 }, deco: '⭐', anim: 'spin' }),
  frame('lv40', 'epic', 'Кристал', conic('#e0fbff', '#7ae7ff', '#c48bff', '#ffffff'), { need: { type: 'level', n: 40 }, deco: '💎', anim: 'spin' }),
  frame('lv50', 'legendary', 'Корона чемпіонки', conic('#f0a61c', '#fff6c9', '#ff4f81', '#fff6c9'), { need: { type: 'level', n: 50 }, deco: '👑', anim: 'spin' }),
  frame('lv60', 'legendary', 'Богиня покемонів', conic('#fff', '#ffe066', '#ff7ad9', '#7ae7ff', '#a8ff78'), { need: { type: 'level', n: 60 }, deco: '🦄', anim: 'spin' }),

  // за ігри
  frame('yarn', 'epic', 'Клубочок', conic('#ff5f6d', '#ffe14d', '#52c66b', '#35b8e8', '#c465e0'), { need: { type: 'stat', key: 'threadWins', n: 10 }, deco: '🧶', anim: 'spin' }),
  frame('evolution', 'legendary', 'Повна еволюція', conic('#3dffc0', '#fff', '#a24be8', '#ffe066'), { need: { type: 'stat', key: 'mergeBest', n: 10 }, deco: '🧬', anim: 'spin' }),
  frame('gallery-char', 'legendary', 'Галерея Чармандера', conic('#ff3d00', '#fff1a8', '#ff7a1a', '#fff'), { need: { type: 'arts', id: 4, n: 12 }, deco: '🎨', anim: 'spin' }),
  frame('gallery-pip', 'legendary', 'Галерея Піплапа', conic('#1d4fa8', '#fff', '#3b8ef0', '#e8fbff'), { need: { type: 'arts', id: 393, n: 12 }, deco: '🐧', anim: 'spin' }),

  frame('champion', 'legendary', 'Рекордсменка', conic('#ffe066', '#ff4f81', '#ffe066', '#3bb8ff'), { need: { type: 'stat', key: 'mergeHigh', n: 15000 }, deco: '🥇', anim: 'spin' }),
  frame('weaver', 'legendary', 'Золоті рученьки', conic('#ff9ac1', '#ffe14d', '#9be8c9', '#c465e0'), { need: { type: 'stat', key: 'yarnWins', n: 20 }, deco: '🪡', anim: 'spin' }),
  frame('buttons', 'legendary', 'Королева ґудзиків', conic('#35c7a5', '#fff', '#ff8fc0', '#ffd22e'), { need: { type: 'stat', key: 'mosaicWins', n: 20 }, deco: '👑', anim: 'spin' }),
  frame('needle', 'epic', 'Сто тисяч стібків', conic('#c465e0', '#fff', '#35b8e8'), { need: { type: 'stat', key: 'yarnScore', n: 100000 }, deco: '🧵', anim: 'spin' }),
  frame('palette', 'epic', 'Художниця', conic('#ff5a5a', '#ffe14d', '#55c26a', '#4a8ff0'), { need: { type: 'stat', key: 'mosaicScore', n: 30000 }, deco: '🎨', anim: 'pulse' }),

  frame('gallery-minc', 'legendary', 'Галерея Мінчіно', conic('#b9bfc9', '#fff', '#8f97a6', '#ffd1e3'), { need: { type: 'arts', id: 572, n: 8 }, deco: '🎀', anim: 'spin' }),
  frame('gallery-cuti', 'legendary', 'Галерея К’ютіфлай', conic('#ffe14d', '#fff7c2', '#c9a227', '#b8f0ff'), { need: { type: 'arts', id: 742, n: 8 }, deco: '🌼', anim: 'spin' }),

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
  if (need.type === 'memoryFast') {
    return { have: state.stats.memoryBest && state.stats.memoryBest <= need.n ? 1 : 0, total: 1 };
  }
  const have = {
    stat: () => state.stats[need.key] ?? 0,
    arts: () => state.arts.filter((key) => ARTS.some((a) => a.key === key && a.pokemon === need.id)).length,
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
  const stat = {
    petTaps: `Погладь покемона дня ${need.n} разів`,
    mergeBest: `2048: збери плитку ${need.n} рівня`,
    mergeHigh: `2048: набери ${need.n} очок за партію`,
    yarnWins: `Пройди рівнів у Клубочках: ${need.n}`,
    yarnPerfect: `Клубочки на ⭐⭐⭐: ${need.n} разів`,
    yarnScore: `Набери ${need.n} очок у Клубочках`,
    mosaicPerfect: `Мозаїка на ⭐⭐⭐: ${need.n} разів`,
    mosaicScore: `Набери ${need.n} очок у Мозаїці`,
    catchGames: `Зіграй у Покемонопад ${need.n} разів`,
    catchBest: `Спіймай ${need.n} покемонів за один Покемонопад`,
    eggs: `Висиди ${need.n} яйця`,
    eggShiny: 'Нехай з яйця вилупиться Shiny',
    trickPlays: `Відкрий картку з підвохом ${need.n} разів`,
    quizPerfect: `«Який тип?» без помилок: ${need.n} рази`,
    guessWins: `Вгадай силует ${need.n} разів`,
    memoryWins: `Виграй «Знайди пару» ${need.n} разів`,
    threadWins: `Пройди рівнів у Клубочках: ${need.n}`,
    mosaicWins: `Віднови мозаїк: ${need.n}`,
  };
  return {
    stat: () => stat[need.key],
    memoryFast: () => `«Знайди пару» за ${need.n} ходів`,
    arts: () => `Збери всі арти: ${nameOf(need.id)}`,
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
