// Вкладка «Ачівки» в покедексі.
import {
  REGIONS, REGION_STEPS, DEX_MILESTONES, MILESTONE_REWARD, TYPE_COMPLETE_REWARD, TRIGGERS, CURRENCIES, SHOP, LEVEL,
} from './config.js';
import { state, todayKey } from './state.js';
import { TYPES, TYPE_NAMES, idsOfType, hasTypes } from './data.js';
import { counts, progressOf, regionIds } from './dex.js';
import { ALL_COSMETICS, isUnlocked, needProgress, needText } from './cosmetics.js';

const reward = (r) => Object.entries(r)
  .map(([k, v]) => {
    const amount = Array.isArray(v) ? (v[0] === v[1] ? v[0] : `${v[0]}–${v[1]}`) : v;
    return `+${amount} ${CURRENCIES[k].icon}`;
  })
  .join(' ');

const bar = (have, total) => `<div class="meter"><i style="width:${Math.min(100, (have / total) * 100)}%"></i></div>`;

const row = (title, have, total, note) => `<div class="award">
  <div class="award-head"><b>${title}</b><span>${have}/${total}</span></div>
  ${bar(have, total)}<small>${note}</small></div>`;

function regions() {
  return REGIONS.map((name, i) => {
    const { have, total } = progressOf(regionIds(i));
    const steps = REGION_STEPS.map((s) => {
      const need = Math.ceil((total * s.percent) / 100);
      return `${have >= need ? '✅' : '▫️'} ${need} шт.: ${reward(s.reward)}`;
    }).join('<br>');
    return row(name, have, total, steps);
  }).join('');
}

function milestones() {
  const { total } = counts();
  return DEX_MILESTONES.map((m) => row(`${total >= m ? '✅ ' : ''}${m} покемонів`, Math.min(total, m), m, reward(MILESTONE_REWARD))).join('');
}

function types() {
  if (!hasTypes()) return '<p class="hint">Типи ще завантажуються 📡</p>';
  return TYPES.map((t) => {
    const { have, total } = progressOf(idsOfType(t));
    return row(`${have === total ? '✅ ' : ''}${TYPE_NAMES[t]}`, have, total, reward(TYPE_COMPLETE_REWARD));
  }).join('');
}

function comics() {
  const today = state.triggers.date === todayKey() ? state.triggers.counts : {};
  return Object.entries(TRIGGERS.list).map(([key, t]) => `<div class="award">
    <div class="award-head"><b>${t.emoji} ${t.text.replace('{І}', 'і')}</b><span>${reward(t.reward)}</span></div>
    <small>${t.when}<br>${t.once
      ? (state.comics[key] ? '✅ Отримано' : '▫️ Ще попереду')
      : `Сьогодні: ${today[key] ?? 0}/${t.perDay} · усього: ${state.comics[key] ?? 0}`}</small></div>`).join('');
}

function levels() {
  return Array.from({ length: LEVEL.cap / 10 }, (_, i) => {
    const n = (i + 1) * 10;
    return row(`${state.level >= n ? '✅ ' : ''}Рівень ${n}`, Math.min(state.level, n), n, `${reward(LEVEL.tenth)} + рамка`);
  }).join('');
}

function shopping() {
  const { bought } = state.stats;
  return SHOP.goals.map((g) => row(`${bought >= g.count ? '✅ ' : ''}${g.count} покупок`,
    Math.min(bought, g.count), g.count, reward(g.reward))).join('');
}

function looks() {
  return ALL_COSMETICS.filter((c) => c.need && c.need.type !== 'level').map((c) => {
    const { have, total } = needProgress(c.need);
    return row(`${isUnlocked(c) ? '✅ ' : ''}${c.kind === 'avatar' ? 'Аватарка' : 'Рамка'} «${c.title}»`,
      isUnlocked(c) ? total : have, total, needText(c.need));
  }).join('');
}

export function awardsHtml() {
  return `
    <section class="panel"><h2>Регіони 🗺️</h2>${regions()}</section>
    <section class="panel"><h2>Комікс-приколи 💬</h2>${comics()}</section>
    <section class="panel"><h2>Рівні 🚀</h2>${levels()}</section>
    <section class="panel"><h2>Шопінг 🛍️</h2>${shopping()}</section>
    <section class="panel"><h2>Образи за досягнення 🎭</h2>${looks()}</section>
    <section class="panel"><h2>Розмір колекції 📚</h2>${milestones()}</section>
    <section class="panel"><h2>Типи 🔬</h2><p class="hint">Нагорода за повністю зібраний тип</p>${types()}</section>`;
}
