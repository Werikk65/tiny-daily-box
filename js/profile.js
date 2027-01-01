// Рівні та досвід. Досвід нараховується там, де щось зроблено (state.addXp), а нагороди забираються тут.
import { LEVEL } from './config.js';
import { state, addReward } from './state.js';

export const xpToNext = (level) => Math.round(LEVEL.base + LEVEL.linear * (level - 1) + LEVEL.square * (level - 1) ** 2);

export function levelProgress() {
  let level = 1;
  let rest = state.xp;
  while (level < LEVEL.cap && rest >= xpToNext(level)) {
    rest -= xpToNext(level);
    level += 1;
  }
  const need = level < LEVEL.cap ? xpToNext(level) : 0;
  return { level, have: need ? rest : 0, need };
}

export function levelReward(level) {
  if (level % 10 === 0) return LEVEL.tenth;
  return level % 5 === 0 ? LEVEL.fifth : LEVEL.every;
}

// Видає нагороди за всі ще не отримані рівні. Зберігає викликач.
export function claimLevels() {
  const { level } = levelProgress();
  const fresh = [];
  while (state.level < level) {
    state.level += 1;
    const reward = levelReward(state.level);
    addReward(reward);
    fresh.push({ level: state.level, reward });
  }
  return fresh;
}
