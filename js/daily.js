// Щоденні активності: покемон дня, календар, стрик, картка з підвохом, промокоди.
import { PET, CALENDAR, STREAK, TRICK_CARD, TRICK_TWIST, TRICK_PLAYS, DEX_MAX, XP, TICKETS } from './config.js';
import { PROMO_CODES, SPECIAL_DAYS, MY_REACTIONS, MY_WISHES, GREETINGS, DEFAULT_NAME, HOME_NOTE } from './overrides.js';
import { PET_REACTIONS } from './phrases.js';
import { WISHES } from './wishes.js';
import { state, save, addReward, addXp, bump, todayKey } from './state.js';
import { hash } from './data.js';
import { grant, claimMilestones } from './dex.js';

// Лічильник Shiny з яйця з’явився 2 січня, а яйце Дани вилупилось раніше: зараховуємо один раз.
// Повертає true, якщо щойно зарахував
export function creditEarlyShinyEgg() {
  if (state.stats.eggCredit) return false;
  const playedBefore = Object.keys(state.potd).some((date) => date < '2027-01-02');
  if (!playedBefore || state.stats.eggShiny || !Object.values(state.dex).some((e) => e.s)) return false;
  state.stats.eggCredit = 1;
  state.stats.eggShiny = 1;
  state.stats.eggs = Math.max(1, state.stats.eggs ?? 0);
  state.comics.shinyEgg = Math.max(1, state.comics.shinyEgg ?? 0);
  addReward({ gems: 3 });
  save();
  return true;
}

export const specialDay = () => SPECIAL_DAYS[todayKey().slice(5)] ?? null;

export function pokemonOfDay() {
  return specialDay()?.pokemonId ?? (hash(`potd:${todayKey()}`) % DEX_MAX) + 1;
}

// Перемішування, стабільне для даного seed: фрази не повторюються, поки не скінчаться
function shuffled(list, seed) {
  let a = seed >>> 0;
  const random = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function nextReaction() {
  const all = [...PET_REACTIONS, ...MY_REACTIONS];
  const round = Math.floor(state.reactPos / all.length);
  const text = shuffled(all, state.seed + round)[state.reactPos % all.length];
  state.reactPos += 1;
  return text;
}

// Запис про сьогоднішній день: створюється при першому візиті й лишається в історії
export function todayRecord() {
  const today = todayKey();
  const id = pokemonOfDay();
  let record = state.potd[today];
  if (!record) {
    const day = Object.keys(state.potd).length;
    const pool = [...WISHES, ...MY_WISHES];
    const wish = specialDay()?.note
      ?? shuffled(pool, state.seed + Math.floor(day / pool.length))[day % pool.length];
    record = state.potd[today] = { id, wish };
    save();
  } else if (record.id !== id) {
    record.id = id;
    save();
  }
  return record;
}

export const randomInt = ([min, max]) => min + Math.floor(Math.random() * (max - min + 1));

export const personalize = (text) => text.replaceAll('{name}', () => state.name || DEFAULT_NAME);

// Привітання йдуть по колу в перемішаному порядку, без повторів
export function greetingOfDay() {
  let day = Math.max(0, Object.keys(state.potd).length - 1);
  // найперший візит зустрічає посвята, далі привітання змінюються щодня
  if (HOME_NOTE && day === 0) return HOME_NOTE;
  if (HOME_NOTE) day -= 1;
  const round = Math.floor(day / GREETINGS.length);
  return personalize(shuffled(GREETINGS, state.seed + 7 + round)[day % GREETINGS.length]);
}

export function pet() {
  const today = todayKey();
  const d = state.daily;
  const reaction = nextReaction();
  bump('petTaps');
  let reward = null;
  let gems = 0;
  if (d.petDate !== today) {
    d.petDate = today;
    d.petGems = 0;
    reward = { ...PET.firstReward, tickets: TICKETS.firstPet };
    addReward(reward);
    addXp(XP.firstPet);
  }
  // прихований лічильник тицьків; не згорає між днями
  let stars = 0;
  d.starTarget ||= randomInt(PET.starsEveryPets);
  d.starCounter += 1;
  if (d.starCounter >= d.starTarget) {
    d.starCounter = 0;
    d.starTarget = 0;
    stars = randomInt(PET.starsAmount);
    addReward({ stars });
    addXp(XP.petStars);
  }
  if (d.petGems < PET.maxGemDropsPerDay) {
    d.gemTarget ||= randomInt(PET.gemEveryPets);
    d.gemCounter += 1;
    if (d.gemCounter >= d.gemTarget) {
      d.gemCounter = 0;
      d.gemTarget = 0;
      d.petGems += 1;
      gems = PET.gemAmount;
      addReward({ gems });
    }
  }
  save();
  return { reaction, reward, gems, stars };
}

export function calendarStatus() {
  const { calendarDate, calendarCount, streakCount } = state.daily;
  const canClaim = calendarDate !== todayKey();
  const len = CALENDAR.length;
  // скільки клітинок поточного циклу вже забрано
  let claimed = calendarCount % len;
  if (!canClaim && claimed === 0 && calendarCount > 0) claimed = len;
  let streak = streakCount % STREAK.length;
  if (!canClaim && streak === 0 && streakCount > 0) streak = STREAK.length;
  return { canClaim, claimed, streak };
}

export function claimCalendar() {
  if (!calendarStatus().canClaim) return null;
  const d = state.daily;
  const day = d.calendarCount % CALENDAR.length;
  const reward = { ...CALENDAR[day], tickets: TICKETS.calendar };
  addReward(reward);
  d.calendarCount += 1;
  d.streakCount += 1;
  d.calendarDate = todayKey();
  const streakReward = d.streakCount % STREAK.length === 0 ? STREAK.reward : null;
  if (streakReward) addReward(streakReward);
  addXp(XP.calendar + (streakReward ? XP.streak : 0));
  save();
  return { day: day + 1, reward, streakReward };
}

export function trickStatus() {
  const d = state.daily;
  const today = d.trickDate === todayKey();
  const rounds = today ? Math.max(d.trickRounds, d.trickResult ? 1 : 0) : 0;
  const result = today ? d.trickResult : null;
  return { played: !!result, result, left: Math.max(0, TRICK_PLAYS - rounds) };
}

function rollCard() {
  let r = Math.random() * TRICK_CARD.reduce((sum, c) => sum + c.weight, 0);
  const { weight, ...ranges } = TRICK_CARD.find((c) => (r -= c.weight) < 0) ?? TRICK_CARD[0];
  return Object.fromEntries(Object.entries(ranges).map(([k, range]) => [k, randomInt(range)]));
}

// Виграш обраної картки з урахуванням підвоху
export function trickPrize({ cards, picked, twist }) {
  const times = twist ? TRICK_TWIST.multiplier : 1;
  return Object.fromEntries(Object.entries(cards[picked]).map(([k, v]) => [k, v * times]));
}

export function playTrick(index) {
  const status = trickStatus();
  if (status.played || !status.left) return null;
  const d = state.daily;
  if (d.trickDate !== todayKey()) d.trickRounds = 0;
  d.trickDate = todayKey();
  d.trickRounds += 1;
  d.trickResult = {
    cards: [rollCard(), rollCard(), rollCard()],
    picked: index,
    twist: Math.random() < TRICK_TWIST.fakeChance,
  };
  addReward(trickPrize(d.trickResult));
  addReward({ tickets: TICKETS.trick });
  addXp(XP.trick);
  bump('trickPlays');
  save();
  return d.trickResult;
}
// Нові три картки. Попередній виграш залишається
export function rerollTrick() {
  const status = trickStatus();
  if (!status.played || !status.left) return false;
  state.daily.trickRounds = Math.max(1, state.daily.trickRounds);
  state.daily.trickResult = null;
  save();
  return true;
}
export function redeemPromo(input) {
  const code = input.trim().toUpperCase();
  const key = Object.keys(PROMO_CODES).find((k) => k.toUpperCase() === code);
  if (!key) return { ok: false, reason: 'Такого коду немає 🤔' };
  if (state.promo.includes(code)) return { ok: false, reason: 'Цей код уже активований' };

  const { reward = {}, message = '' } = PROMO_CODES[key];
  state.promo.push(code);
  addXp(XP.promo);
  addReward(reward);
  let result = null;
  if (reward.pokemon) result = grant(reward.pokemon.id, !!reward.pokemon.shiny);
  const milestones = claimMilestones();
  save();
  return { ok: true, message, reward, result, milestones };
}
