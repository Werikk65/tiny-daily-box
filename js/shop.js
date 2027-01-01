// Крамниця: лоти на день, прокрути, покупки. Усе за Пил.
import { SHOP, DUST_PRICE, SHINY_PRICE_MULT, XP } from './config.js';
import { state, save, spend, addReward, addXp, todayKey } from './state.js';
import { ALL_IDS, rarityOf } from './data.js';
import { isOwned, claimMilestones } from './dex.js';
import { findCosmetic, isUnlocked, cosmeticId, ALL_COSMETICS } from './cosmetics.js';

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function weighted(weights) {
  let r = Math.random() * Object.values(weights).reduce((a, b) => a + b, 0);
  return Object.keys(weights).find((k) => (r -= weights[k]) < 0) ?? Object.keys(weights)[0];
}

function cardLot(taken) {
  const shiny = Math.random() < SHOP.shinyChance;
  const rarity = weighted(SHOP.cardRarity);
  const free = ALL_IDS.filter((id) => !isOwned(id, shiny) && !taken.has(`card:${id}`));
  const pool = free.filter((id) => rarityOf(id) === rarity);
  const id = pick(pool.length ? pool : free);
  if (!id) return null;
  taken.add(`card:${id}`);
  const full = DUST_PRICE[rarityOf(id)] * (shiny ? SHINY_PRICE_MULT : 1);
  return { kind: 'card', key: String(id), shiny, price: Math.round((full * SHOP.cardDiscount) / 5) * 5, sold: false };
}

function cosmeticLot(kind, taken) {
  const rarity = weighted(SHOP.cosmeticRarity);
  const item = pick(ALL_COSMETICS.filter((c) => c.kind === kind && c.shop && c.rarity === rarity
    && !isUnlocked(c) && !taken.has(cosmeticId(c))));
  if (!item) return null;
  taken.add(cosmeticId(item));
  return { kind, key: item.key, shiny: false, price: SHOP.cosmeticPrice[item.rarity], sold: false };
}

function rollLots() {
  const taken = new Set();
  const lots = [];
  for (let i = 0; i < SHOP.size; i++) {
    const kind = weighted(SHOP.kinds);
    // скінчились образи цієї рідкісності — на їхньому місці буде картка
    const lot = (kind === 'card' ? null : cosmeticLot(kind, taken)) ?? cardLot(taken);
    if (lot) lots.push(lot);
  }
  return lots;
}

// Вітрина на сьогодні: нова щодня, між заходами не змінюється
export function shopToday() {
  if (state.shop.date !== todayKey() || !state.shop.lots.length) {
    const rolls = state.shop.date === todayKey() ? state.shop.rolls : 0;
    state.shop = { date: todayKey(), rolls, lots: rollLots() };
    save();
  }
  return state.shop;
}

export function rerollInfo() {
  const { rolls } = shopToday();
  const free = Math.max(0, SHOP.freeRerolls - rolls);
  const paidUsed = Math.max(0, rolls - SHOP.freeRerolls);
  return { free, paidLeft: SHOP.paidRerolls.length - paidUsed, price: free ? 0 : SHOP.paidRerolls[paidUsed] ?? null };
}

export function reroll() {
  const { price } = rerollInfo();
  if (price === null) return { ok: false, reason: 'Прокрути на сьогодні скінчились 🌙' };
  if (price && !spend('dust', price)) return { ok: false, reason: 'Не вистачає Пилу 🔮' };
  state.shop = { date: todayKey(), rolls: state.shop.rolls + 1, lots: rollLots() };
  save();
  return { ok: true };
}

export function lotOwned(lot) {
  return lot.kind === 'card' ? isOwned(Number(lot.key), lot.shiny) : isUnlocked(findCosmetic(lot.kind, lot.key));
}

export function buyLot(index) {
  const lot = shopToday().lots[index];
  if (!lot || lot.sold || lotOwned(lot)) return { ok: false, reason: 'Вже є в колекції' };
  if (!spend('dust', lot.price)) return { ok: false, reason: 'Не вистачає Пилу 🔮' };

  if (lot.kind === 'card') {
    const id = Number(lot.key);
    const e = { ...(state.dex[id] ?? { n: false, s: false, c: 0, sc: 0 }) };
    if (lot.shiny) { e.s = true; e.sc = Math.max(1, e.sc ?? 0); }
    else { e.n = true; e.c = Math.max(e.c, 1); }
    state.dex[id] = e;
  } else {
    state.owned.push(`${lot.kind}:${lot.key}`);
  }
  lot.sold = true;
  state.stats.bought += 1;
  addXp(XP.purchase);
  const milestones = claimMilestones();
  for (const { count, reward } of SHOP.goals) {
    const key = `shop:${count}`;
    if (state.stats.bought < count || state.milestones.includes(key)) continue;
    state.milestones.push(key);
    addReward(reward);
    milestones.push({ title: `${count} покупок у крамниці`, reward });
  }
  save();
  return { ok: true, lot, milestones };
}
