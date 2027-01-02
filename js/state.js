// Єдиний стан гри: збереження, міграції, експорт/імпорт.
import { SAVE_VERSION, STORAGE_KEY, STARTING_WALLET, DEX_MAX, BANNERS, LEVEL, XP } from './config.js';

export function createDefaultState() {
  return {
    version: SAVE_VERSION,
    wallet: { ...STARTING_WALLET },
    // dex[id] = { n: є звичайний, s: є shiny, c: скільки копій випало }
    dex: {},
    pity: Object.fromEntries([...Object.keys(BANNERS), 'scarce'].map((k) => [k, 0])),
    daily: {
      petDate: '', petGems: 0, gemCounter: 0, gemTarget: 0, starCounter: 0, starTarget: 0,
      calendarDate: '', calendarCount: 0,
      streakCount: 0,
      trickDate: '', trickResult: null, trickRounds: 0,
      guessDate: '', guessTries: 0, guessReward: null,
      gameDate: '', berryPlays: 0, memoryPlays: 0, quizPlays: 0, threadPlays: 0, mosaicPlays: 0, mergeTop: 0, mergeScore: 0, mergeLoot: 0,
      eggDate: '', eggTaps: 0, eggId: 0, eggShiny: false,
    },
    promo: [],
    milestones: [],
    triggers: { date: '', counts: {} },
    comics: {}, // скільки разів бачила кожен бабл
    name: '',
    stats: { pulls: 0, bought: 0 },
    xp: 0,
    level: 1, // за який рівень нагороду вже отримано
    owned: [], // відкриті образи: 'avatar:key', 'frame:key'
    avatar: 'pikachu',
    frame: 'plain',
    shop: { date: '', rolls: 0, lots: [] },
    arts: [], // зібрані арти: '4:rb'
    merge: [], // поле 2048, щоб партія не губилась
    saves: {}, // незавершені рівні: yarn, mosaic
    bidoofDate: '', // коли востаннє приходив Бідуф
    seenVersion: '', // для якої версії вже показали «Що нового»
    mergeScore: 0,
    // історія покемонів дня: potd['YYYY-MM-DD'] = { id, wish }
    potd: {},
    seed: Math.floor(Math.random() * 2 ** 31), // порядок реакцій і побажань
    reactPos: 0,
  };
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const num = (v, fallback) => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : fallback);
const str = (v) => (typeof v === 'string' ? v.slice(0, 40) : '');

// Міграції: migrations[n] переводить збереження з версії n на n+1.
const migrations = {
  // v2: історія покемонів дня та черги фраз; старий прогрес не чіпаємо
  1: (s) => ({ ...s, potd: {}, version: 2 }),};

function migrate(raw) {
  let s = raw;
  let v = num(s.version, 1);
  while (v < SAVE_VERSION && migrations[v]) {
    s = migrations[v](s);
    v += 1;
  }
  return s;
}

// Приймає будь-що і повертає гарантовано коректний стан.
function sanitize(raw) {
  if (!isObj(raw) || !isObj(raw.wallet) || !isObj(raw.dex)) {
    throw new Error('Це не схоже на збереження CharmieGifts');
  }
  if (num(raw.version, 1) > SAVE_VERSION) {
    throw new Error('Збереження з новішої версії застосунку');
  }
  const src = migrate(raw);
  const out = createDefaultState();
  for (const k of Object.keys(out.wallet)) out.wallet[k] = num(src.wallet[k], out.wallet[k]);
  for (const [key, e] of Object.entries(src.dex)) {
    const id = Number(key);
    if (!Number.isInteger(id) || id < 1 || id > DEX_MAX || !isObj(e)) continue;
    out.dex[id] = { n: !!e.n, s: !!e.s, c: num(e.c, 0), sc: num(e.sc, e.s ? 1 : 0) };
  }
  for (const k of Object.keys(out.pity)) out.pity[k] = num(src.pity?.[k], 0);
  const d = src.daily ?? {};
  out.daily = {
    petDate: str(d.petDate), petGems: num(d.petGems, 0),
    gemCounter: num(d.gemCounter, 0), gemTarget: num(d.gemTarget, 0),
    starCounter: num(d.starCounter, 0), starTarget: num(d.starTarget, 0),
    trickRounds: num(d.trickRounds, 0),
    guessDate: str(d.guessDate), guessTries: num(d.guessTries, 0),
    guessReward: isObj(d.guessReward)
      ? Object.fromEntries(['stars', 'dust', 'gems'].map((k) => [k, num(d.guessReward[k], 0)])) : null,
    gameDate: str(d.gameDate), berryPlays: num(d.berryPlays, 0), memoryPlays: num(d.memoryPlays, 0),
    quizPlays: num(d.quizPlays, 0), threadPlays: num(d.threadPlays, 0), mosaicPlays: num(d.mosaicPlays, 0),
    mergeTop: num(d.mergeTop, 0), mergeScore: num(d.mergeScore, 0), mergeLoot: num(d.mergeLoot, 0),
    eggDate: str(d.eggDate), eggTaps: num(d.eggTaps, 0), eggShiny: !!d.eggShiny,
    eggId: num(d.eggId, 0) <= DEX_MAX ? num(d.eggId, 0) : 0,
    calendarDate: str(d.calendarDate), calendarCount: num(d.calendarCount, 0),
    streakCount: num(d.streakCount, 0),
    trickDate: str(d.trickDate),
    trickResult: isObj(d.trickResult) && Array.isArray(d.trickResult.cards) && d.trickResult.cards.length === 3
      ? {
        cards: d.trickResult.cards.map((c) => Object.fromEntries(
          ['stars', 'dust', 'gems'].filter((k) => num(c?.[k], 0)).map((k) => [k, num(c[k], 0)]))),
        picked: Math.min(2, num(d.trickResult.picked, 0)),
        twist: !!d.trickResult.twist,
      }
      : null,
  };  out.promo = Array.isArray(src.promo) ? src.promo.map(str) : [];
  out.milestones = Array.isArray(src.milestones) ? src.milestones.map(str) : [];
  const counters = (o) => Object.fromEntries(Object.entries(isObj(o) ? o : {}).map(([k, v]) => [str(k), num(v, 0)]));
  out.triggers = { date: str(src.triggers?.date), counts: counters(src.triggers?.counts) };
  out.comics = counters(src.comics);
  out.name = str(src.name).trim();
  out.stats = { ...out.stats, ...counters(src.stats) };
  // хто грав ще до появи рівнів, отримує досвід за вже зроблене
  out.arts = Array.isArray(src.arts) ? src.arts.map(str) : [];
  out.merge = Array.isArray(src.merge) && src.merge.length === 16 ? src.merge.map((v) => Math.min(11, num(v, 0))) : [];
  out.mergeScore = num(src.mergeScore, 0);
  out.bidoofDate = str(src.bidoofDate);
  out.seenVersion = str(src.seenVersion);
  // вміст перевіряє сама гра, коли відновлює рівень
  out.saves = Object.fromEntries(['yarn', 'mosaic'].filter((k) => isObj(src.saves?.[k])).map((k) => [k, src.saves[k]]));
  const found = Object.keys(out.dex).length;
  out.xp = num(src.xp, out.stats.pulls * XP.pull + found * XP.newPokemon + out.daily.calendarCount * XP.calendar);
  out.level = Math.min(LEVEL.cap, Math.max(1, num(src.level, 1)));
  out.owned = Array.isArray(src.owned) ? src.owned.map(str) : [];
  out.avatar = str(src.avatar) || out.avatar;
  out.frame = str(src.frame) || out.frame;
  const lots = Array.isArray(src.shop?.lots) ? src.shop.lots : [];
  out.shop = {
    date: str(src.shop?.date),
    rolls: num(src.shop?.rolls, 0),
    lots: lots.filter((l) => isObj(l) && ['card', 'avatar', 'frame'].includes(l.kind))
      .map((l) => ({ kind: l.kind, key: str(l.key), shiny: !!l.shiny, price: num(l.price, 0), sold: !!l.sold })),
  };
  for (const [date, e] of Object.entries(isObj(src.potd) ? src.potd : {})) {
    const id = Number(e?.id);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isInteger(id) || id < 1 || id > DEX_MAX) continue;
    out.potd[date] = { id, wish: typeof e.wish === 'string' ? e.wish.slice(0, 300) : '' };
  }
  out.seed = num(src.seed, out.seed);
  out.reactPos = num(src.reactPos, 0);
  return out;
}

function load() {
  let text = null;
  try {
    text = localStorage.getItem(STORAGE_KEY);
    if (text) return sanitize(JSON.parse(text));
  } catch (err) {
    console.warn('Збереження пошкоджене, відкладаю копію', err);
    try {
      if (text) localStorage.setItem(`${STORAGE_KEY}.broken`, text);
    } catch { /* сховище недоступне */ }
  }
  return createDefaultState();
}

export let state = load();

const listeners = new Set();
export const subscribe = (fn) => listeners.add(fn);

let onSaveError = () => {};
export const setSaveErrorHandler = (fn) => { onSaveError = fn; };

// Перечитати збереження, якщо його змінила інша вкладка
export function reload() {
  state = load();
  listeners.forEach((fn) => fn(state));
}

export function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Не вдалося зберегти прогрес', err);
    onSaveError();
  }
  listeners.forEach((fn) => fn(state));
}

export function addReward(reward = {}) {
  for (const k of ['stars', 'dust', 'gems', 'tickets']) {
    if (reward[k]) state.wallet[k] += reward[k];
  }
}

// лічильники для ачівок
export const bump = (key, by = 1) => { state.stats[key] = (state.stats[key] ?? 0) + by; };

export const addXp = (amount) => { state.xp += amount; };

export function spend(currency, amount) {
  if (state.wallet[currency] < amount) return false;
  state.wallet[currency] -= amount;
  return true;
}

export const exportSave = () => JSON.stringify(state);

export function importSave(text) {
  state = sanitize(JSON.parse(text)); // кине помилку, якщо файл поганий
  save();
}

export function resetSave() {
  const { name } = state;
  state = { ...createDefaultState(), name };
  save();
}

// Локальна дата 'YYYY-MM-DD'
export function todayKey(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}
