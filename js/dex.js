// Покедекс: отримання покемонів, фільтри, купівля за Пил, нагороди за прогрес.
import {
  AUTO_SHINY_COPIES, AUTO_SHINY_DUST, DUPLICATE_DUST, SHINY_DUPLICATE_MULT, DUST_PRICE,
  SHINY_PRICE_MULT, SHINY_STARS, DEX_MILESTONES, MILESTONE_REWARD, TYPE_COMPLETE_REWARD,
  REGIONS, REGION_STEPS,
} from './config.js';
import { state, save, spend, addReward } from './state.js';
import {
  ALL_IDS, GENERATIONS, TYPES, TYPE_NAMES, rarityOf, genOf, typesOf, idsOfType, hasTypes, nameOf,
} from './data.js';

export const entry = (id) => state.dex[id] ?? { n: false, s: false, c: 0, sc: 0 };
// Зірки = кількість Shiny-дублів (не більше максимуму)
export const starsOf = (id) => Math.min(SHINY_STARS.max, Math.max(0, (entry(id).sc ?? 0) - 1));
export const isOwned = (id, shiny) => (shiny ? entry(id).s : entry(id).n);
const hasAny = (id) => entry(id).n || entry(id).s;

export function counts() {
  const all = Object.values(state.dex);
  return {
    total: all.filter((e) => e.n || e.s).length,
    normal: all.filter((e) => e.n).length,
    shiny: all.filter((e) => e.s).length,
  };
}

// Видає покемона і повертає опис того, що сталося. Зберігає викликач.
export function grant(id, shiny) {
  const rarity = rarityOf(id);
  const e = { ...entry(id) };
  const res = { id, shiny, rarity, isNew: false, dust: 0, gems: 0, stars: 0, autoShiny: false };
  e.sc ??= e.s ? 1 : 0;

  if (shiny) {
    if (e.s) {
      res.dust = DUPLICATE_DUST[rarity] * SHINY_DUPLICATE_MULT;
      e.sc = Math.max(1, e.sc) + 1;
      res.stars = Math.min(SHINY_STARS.max, e.sc - 1);
      if (e.sc - 1 <= SHINY_STARS.max) {
        res.gems = res.stars === SHINY_STARS.max ? SHINY_STARS.gemsAtMax : SHINY_STARS.gemsPerStar;
      }
    } else { e.s = true; e.sc = 1; res.isNew = true; }
  } else {
    e.c += 1;
    if (e.n) res.dust = DUPLICATE_DUST[rarity];
    else { e.n = true; res.isNew = true; }
    if (e.c >= AUTO_SHINY_COPIES && !e.s) {
      e.s = true;
      e.sc = 1;
      res.autoShiny = true;
      res.dust += AUTO_SHINY_DUST;
    }
  }
  res.copies = e.c;
  state.dex[id] = e;
  state.wallet.dust += res.dust;
  state.wallet.gems += res.gems;
  return res;
}

export const priceOf = (id, shiny) => DUST_PRICE[rarityOf(id)] * (shiny ? SHINY_PRICE_MULT : 1);

export function buy(id, shiny) {
  if (isOwned(id, shiny)) return { ok: false, reason: 'Вже є в колекції' };
  if (!spend('dust', priceOf(id, shiny))) return { ok: false, reason: 'Не вистачає Пилу' };
  const e = { ...entry(id) };
  if (shiny) { e.s = true; e.sc = Math.max(1, e.sc ?? 0); }
  else { e.n = true; e.c = Math.max(e.c, 1); }
  state.dex[id] = e;
  const milestones = claimMilestones();
  save();
  return { ok: true, milestones };
}

// Прогрес по списку id: скільки зібрано і скільки всього
export const progressOf = (ids) => ({ have: ids.filter(hasAny).length, total: ids.length });
export const regionIds = (i) => ALL_IDS.slice(GENERATIONS[i][0] - 1, GENERATIONS[i][1]);

// Забрати нагороди, зароблені ще до появи ачівки
export function claimPending() {
  const fresh = claimMilestones();
  if (fresh.length) save();
  return fresh;
}

// Видає нагороди за нові пороги та повністю зібрані типи.
export function claimMilestones() {
  const fresh = [];
  const claim = (key, title, reward) => {
    if (state.milestones.includes(key)) return;
    state.milestones.push(key);
    addReward(reward);
    fresh.push({ title, reward });
  };
  const { total } = counts();
  for (const m of DEX_MILESTONES) {
    if (total >= m) claim(`dex:${m}`, `${m} покемонів у колекції`, MILESTONE_REWARD);
  }
  REGIONS.forEach((name, i) => {
    const { have, total: size } = progressOf(regionIds(i));
    for (const { percent, reward } of REGION_STEPS) {
      if (have >= Math.ceil((size * percent) / 100)) claim(`region:${i}:${percent}`, `${name}: ${percent}%`, reward);
    }
  });
  if (hasTypes()) {
    for (const type of TYPES) {
      if (idsOfType(type).every(hasAny)) {
        claim(`type:${type}`, `Зібрано весь тип «${TYPE_NAMES[type]}»`, TYPE_COMPLETE_REWARD);
      }
    }
  }
  return fresh;
}

// mode: 'normal' | 'shiny' — яку колекцію дивимось
export function filterIds({ mode = 'normal', query = '', type = '', gen = 0, rarity = '', owned = '' }) {
  const q = query.trim().toLowerCase().replace(/^#/, '');
  const shiny = mode === 'shiny';
  return ALL_IDS.filter((id) => {
    if (gen && genOf(id) !== gen) return false;
    if (rarity && rarityOf(id) !== rarity) return false;
    if (type && !typesOf(id).includes(type)) return false;
    if (owned === 'yes' && !isOwned(id, shiny)) return false;
    if (owned === 'no' && isOwned(id, shiny)) return false;
    if (!q) return true;
    return /^\d+$/.test(q) ? id === Number(q) : nameOf(id).toLowerCase().includes(q);
  });
}
