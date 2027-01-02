// Крутки: банери, шанси, pity.
import {
  BANNERS, RARITY_ORDER, RARITY_RATES, NATURAL_SHINY_CHANCE, GUARANTEE_RARE_IN_X10, XP, ART_RARITY, DUPLICATE_DUST,
} from './config.js';
import { state, save, spend, addXp, todayKey } from './state.js';
import {
  ALL_IDS, TYPES, TYPE_NAMES, GENERATIONS, rarityOf, idsOfType, hasTypes, hash,
} from './data.js';
import { grant, claimMilestones, entry } from './dex.js';
import { ARTS, themeEvent, mascotOfDay, isOpen } from './banners.js';

const byRarity = (ids, rarity) => ids.filter((id) => rarityOf(id) === rarity);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Гості дня: однакові протягом доби
export function featuredIds(date = todayKey()) {
  const plan = ['legendary', 'epic', 'rare', 'rare', 'uncommon', 'uncommon'];
  const chosen = [];
  plan.forEach((rarity, i) => {
    const pool = byRarity(ALL_IDS, rarity).filter((id) => !chosen.includes(id));
    chosen.push(pool[hash(`${date}:${i}`) % pool.length]);
  });
  return chosen;
}

// Тема дня: непарні дні — тип, парні — покоління (без типів з API — завжди покоління)
export function themeOfDay(date = todayKey()) {
  const h = hash(`theme:${date}`);
  if (hasTypes() && Number(date.slice(-2)) % 2 === 1) {
    const type = TYPES[h % TYPES.length];
    return { label: `Тип: ${TYPE_NAMES[type]}`, ids: idsOfType(type) };
  }
  const i = h % GENERATIONS.length;
  const [a, b] = GENERATIONS[i];
  return { label: `Покоління ${i + 1}`, ids: ALL_IDS.slice(a - 1, b) };
}

function poolFor(bannerId) {
  if (bannerId === 'event') return themeEvent().ids;
  return bannerId === 'theme' ? themeOfDay().ids : ALL_IDS;
}

function rollRarity(bannerId) {
  const { softStart, softStep, hard } = BANNERS[bannerId].pity;
  const n = state.pity[bannerId] + 1;
  if (n >= hard) return { rarity: 'legendary', pity: true };

  const boost = Math.max(0, n - softStart) * softStep;
  const legendary = Math.min(100, RARITY_RATES.legendary + boost);
  if (Math.random() * 100 < legendary) return { rarity: 'legendary', pity: boost > 0 };

  const others = RARITY_ORDER.slice(0, -1);
  let r = Math.random() * others.reduce((sum, k) => sum + RARITY_RATES[k], 0);
  for (const k of others) {
    r -= RARITY_RATES[k];
    if (r < 0) return { rarity: k, pity: false };
  }
  return { rarity: others[0], pity: false };
}

function pickId(bannerId, pool, rarity) {
  if (bannerId === 'daily') {
    const featured = byRarity(featuredIds(), rarity);
    if (featured.length && Math.random() < BANNERS.daily.featuredChance) return pick(featured);
  }
  const i = RARITY_ORDER.indexOf(rarity);
  const nearest = [...RARITY_ORDER.slice(0, i + 1).reverse(), ...RARITY_ORDER.slice(i + 1)];
  for (const r of nearest) {
    const candidates = byRarity(pool, r);
    if (candidates.length) return pick(candidates);
  }
  return pick(pool);
}

function pullOne(bannerId, pool, forceRare) {
  let { rarity, pity } = rollRarity(bannerId);
  if (forceRare && RARITY_ORDER.indexOf(rarity) < RARITY_ORDER.indexOf('rare')) rarity = 'rare';
  const id = pickId(bannerId, pool, rarity);
  const shiny = BANNERS[bannerId].shinyOnly || Math.random() < NATURAL_SHINY_CHANCE;
  state.pity[bannerId] = rarityOf(id) === 'legendary' ? 0 : state.pity[bannerId] + 1;
  state.stats.pulls += 1;
  return { ...grant(id, shiny), pity: pity && rarityOf(id) === 'legendary' };
}

// День маскота: замість покемона випадає його арт. Копії не рахуються, щоб не фармити ачівки
function pullArt(mascot, forceRare) {
  const { softStart, softStep, hard } = BANNERS.mascot.pity;
  const n = state.pity.mascot + 1;
  let r = Math.random() * 100;
  let rarity = RARITY_ORDER.find((k) => (r -= ART_RARITY[k]) < 0) ?? 'common';
  if (forceRare && RARITY_ORDER.indexOf(rarity) < 2) rarity = 'rare';
  const pity = n >= hard || Math.random() * 100 < Math.max(0, n - softStart) * softStep;
  if (pity) rarity = 'legendary';
  const art = pick(ARTS.filter((a) => a.pokemon === mascot && a.rarity === rarity));
  state.pity.mascot = rarity === 'legendary' ? 0 : n;
  state.stats.pulls += 1;

  const res = { id: mascot, art, rarity, shiny: false, autoShiny: false, isNew: !state.arts.includes(art.key), dust: 0, gems: 0, pity };
  if (res.isNew) state.arts.push(art.key);
  else res.dust = DUPLICATE_DUST[rarity];
  state.wallet.dust += res.dust;
  if (!entry(mascot).n) state.dex[mascot] = { ...entry(mascot), n: true, c: Math.max(1, entry(mascot).c) };
  return res;
}

export function pull(bannerId, count) {
  const banner = BANNERS[bannerId];
  if (!isOpen(bannerId)) return { ok: false, closed: true };
  const cost = count === 10 ? banner.cost10 : banner.cost1;
  if (!spend(banner.currency, cost)) return { ok: false, currency: banner.currency };

  const pool = bannerId === 'mascot' ? [] : poolFor(bannerId);
  const mascot = bannerId === 'mascot' ? mascotOfDay().mascot : null;
  const results = [];
  for (let i = 0; i < count; i++) {
    const needRare = GUARANTEE_RARE_IN_X10 && count === 10 && i === 9
      && !results.some((r) => RARITY_ORDER.indexOf(r.rarity) >= 2);
    results.push(mascot ? pullArt(mascot, needRare) : pullOne(bannerId, pool, needRare));
  }
  addXp(results.reduce((sum, r) => sum + XP.pull + (r.isNew ? XP.newPokemon : 0), 0));
  const milestones = claimMilestones();
  save(); // результат зафіксований ще до анімації
  return { ok: true, results, milestones };
}
