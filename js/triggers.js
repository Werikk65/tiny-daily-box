// Комікс-тригери: рідкісні несподівані баблики.
import { TRIGGERS } from './config.js';
import { state, save, addReward, todayKey } from './state.js';

let lastShownAt = 0;
let shinySeenThisSession = false;
let show = () => {};

export const setTriggerRenderer = (fn) => { show = fn; };

const roll = ([min, max]) => min + Math.floor(Math.random() * (max - min + 1));

// Пробує запустити тригер. Повертає отриману нагороду або false, якщо бабл не з’явився.
export function fire(key) {
  const t = TRIGGERS.list[key];
  if (!t) return false;
  const today = todayKey();
  if (state.triggers.date !== today) state.triggers = { date: today, counts: {} };
  const used = state.triggers.counts[key] ?? 0;
  if (used >= t.perDay) return false;
  if (!t.force && Date.now() - lastShownAt < TRIGGERS.cooldownMs) return false;
  if (Math.random() >= (t.chance ?? TRIGGERS.baseChance)) return false;

  const reward = Object.fromEntries(Object.entries(t.reward).map(([k, range]) => [k, roll(range)]));
  state.triggers.counts[key] = used + 1;
  state.comics[key] = (state.comics[key] ?? 0) + 1;
  lastShownAt = Date.now();
  addReward(reward);
  save();
  show(t, reward);
  return reward;
}

// Пробує по черзі, показує максимум один.
export const fireFirst = (keys) => keys.some((k) => fire(k));

const isTop = (r) => r.shiny || r.autoShiny || r.rarity === 'legendary';

// Події після відкриття паку, за пріоритетом
export function pullTriggers(results, milestones, bannerId) {
  const keys = [];
  if (milestones.length) keys.push('gestalt');
  if (results.some((r) => r.art && r.isNew)) keys.push('newArt');
  if (results.some((r) => r.autoShiny)) keys.push('whoIsThis');
  if (results.some((r) => r.pity)) keys.push('patience');
  if (results.length === 10 && isTop(results[9])) keys.push('lastBeauty');
  if (!shinySeenThisSession && results.some((r) => r.shiny || r.autoShiny)) {
    shinySeenThisSession = true;
    keys.push('boss');
  }
  if (bannerId !== 'shiny' && results.some((r) => ['epic', 'legendary'].includes(r.rarity))) {
    keys.push('unexpected');
  }
  return keys;
}
