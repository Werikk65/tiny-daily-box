// Усі числа балансу живуть тут. Крути сміливо — логіку чіпати не потрібно.

export const SAVE_VERSION = 2;
export const STORAGE_KEY = 'charmiegifts.save';
export const DATA_CACHE_KEY = 'charmiegifts.pokedata.v1';

export const DEX_MAX = 1025;
// Номер патча: видно у вкладці «Ще»
export const APP_VERSION = '1.4.06';

export const CURRENCIES = {
  stars: { icon: '✨', name: 'Зірочки' },
  dust: { icon: '🔮', name: 'Пил' },
  gems: { icon: '💎', name: 'Самоцвіти' },
  tickets: { icon: '🎟️', name: 'Квитки' }, // тільки для днів маскотів, заробляються в іграх
};

export const STARTING_WALLET = { stars: 2000, dust: 150, gems: 10, tickets: 30 };

// Скільки квитків дає кожне заняття (тільки за нагородні спроби)
export const TICKETS = {
  calendar: 5, firstPet: 2, trick: 1, guess: 3, catch: 2, memory: 2, quiz: 2, egg: 3, yarn: 4, mosaic: 4,
  mergeLoot: 1, // за кожен лут у 2048
};

export const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
export const RARITY_NAMES = {
  common: 'Звичайний',
  uncommon: 'Незвичайний',
  rare: 'Рідкісний',
  epic: 'Епічний',
  legendary: 'Легендарний',
};

// Базові шанси, у відсотках (сума = 100)
export const RARITY_RATES = {
  common: 54,
  uncommon: 28,
  rare: 13,
  epic: 4,
  legendary: 1,
};

// Pity: лічимо крутки без легендарки. З softStart шанс росте на softStep% за крутку,
// на hard легендарка гарантована.
export const BANNERS = {
  standard: {
    title: 'Усі покемони',
    emoji: '🌍',
    desc: 'Увесь покедекс від #0001 до #1025',
    currency: 'stars', cost1: 100, cost10: 900,
    pity: { softStart: 55, softStep: 3, hard: 80 },
  },
  daily: {
    title: 'Банер дня',
    emoji: '💝',
    desc: 'Підвищений шанс на гостей дня',
    currency: 'stars', cost1: 100, cost10: 900,
    pity: { softStart: 50, softStep: 4, hard: 70 },
    featuredChance: 0.5, // шанс взяти гостя дня, якщо випала його рідкісність
  },
  theme: {
    title: 'Тематичний',
    emoji: '🎯',
    desc: 'Весела тема, двічі на тиждень',
    currency: 'stars', cost1: 100, cost10: 900,
    pity: { softStart: 52, softStep: 3, hard: 75 },
  },
  event: {
    title: 'Подія дня',
    emoji: '🎪',
    desc: 'Щодня нова тема',
    currency: 'stars', cost1: 100, cost10: 900,
    pity: { softStart: 40, softStep: 3, hard: 60 },
  },
  mascot: {
    title: 'День маскота',
    emoji: '🎨',
    desc: 'Колекційні арти за квитки',
    currency: 'tickets', cost1: 15, cost10: 135,
    pity: { softStart: 40, softStep: 3, hard: 60 },
  },
  shiny: {
    title: 'Shiny-only',
    emoji: '🌟',
    desc: '100% Shiny. За легендарні самоцвіти',
    currency: 'gems', cost1: 1, cost10: 10,
    pity: { softStart: 30, softStep: 5, hard: 45 },
    shinyOnly: true,
  },
};

// Теми, де легендарок лише дві: вони рідші, гарант далі й лічиться окремо
export const SCARCE = { pityKey: 'scarce', legendary: 0.4, pity: { softStart: 95, softStep: 3, hard: 120 } };

export const NATURAL_SHINY_CHANCE = 0.015; // випадковий Shiny у звичайних банерах
export const GUARANTEE_RARE_IN_X10 = true; // у кожній x10 щонайменше одна Rare+

export const AUTO_SHINY_COPIES = 5;
export const AUTO_SHINY_DUST = 130;

export const DUPLICATE_DUST = { common: 5, uncommon: 10, rare: 23, epic: 65, legendary: 195 };
export const SHINY_DUPLICATE_MULT = 3;
// Кожен дубль Shiny додає зірку (до 5): +1 💎 за зірку, а на п’ятій великий бонус
export const SHINY_STARS = { max: 5, gemsPerStar: 1, gemsAtMax: 7 };

export const DUST_PRICE = { common: 60, uncommon: 120, rare: 300, epic: 900, legendary: 2500 };
export const SHINY_PRICE_MULT = 4;

// Нагороди за кількість різних покемонів у дексі
export const DEX_MILESTONES = [10, 25, 50, 100, 150, 250, 400, 600, 800, 1025];
export const MILESTONE_REWARD = { stars: 195, dust: 65, gems: 1 };
export const TYPE_COMPLETE_REWARD = { stars: 650, dust: 325, gems: 3 };

export const PET = {
  firstReward: { stars: 52, dust: 7 }, // перше погладжування за день
  // Дрібні зірочки за наполегливість: раз на 15-25 тицьків
  starsEveryPets: [15, 25],
  starsAmount: [15, 25],
  // Самоцвіти падають раз на 50-70 тицьків
  gemEveryPets: [50, 70],
  gemAmount: 5,
  maxGemDropsPerDay: 2,
};

// Рівні: перші летять швидко, далі все неспішніше. До 60-го — близько 10 місяців активної гри
export const LEVEL = {
  cap: 60,
  base: 60, linear: 14, square: 0.9, // досвіду на наступний рівень
  every: { stars: 100, dust: 20 },
  fifth: { stars: 200, dust: 60, gems: 2 },
  tenth: { stars: 500, dust: 300, gems: 8 },
};

export const XP = {
  pull: 5, newPokemon: 10, firstPet: 20, petStars: 3, calendar: 50, streak: 50, trick: 5, promo: 40,
  guess: 40, puzzle: 15, catch: 15, memory: 15, quiz: 20, egg: 25, purchase: 10,
};

export const SHOP = {
  size: 10,
  freeRerolls: 3,
  paidRerolls: [40, 80, 150, 300], // ціна в Пилу, кожен наступний дорожчий
  kinds: { card: 50, avatar: 25, frame: 25 },
  cardRarity: { common: 38, uncommon: 30, rare: 22, epic: 8, legendary: 2 },
  cosmeticRarity: { common: 52, rare: 31, epic: 13, legendary: 4 },
  cosmeticPrice: { common: 150, rare: 400, epic: 1200, legendary: 3500 },
  cardDiscount: 0.85, // від ціни викупу в покедексі
  shinyChance: 0.04,
  goals: [
    { count: 5, reward: { dust: 100 } },
    { count: 25, reward: { dust: 400, gems: 3 } },
    { count: 75, reward: { dust: 1200, gems: 10 } },
  ],
};

// Колекційні арти на днях Чармандера та Піплапа
export const ART_RARITY = { common: 50, uncommon: 27, rare: 15, epic: 6, legendary: 2 };

// 2048: лут за очки (за день) і маленький бонус за велику еволюцію (номер сходинки)
export const MERGE = {
  lootStep: 600, lootPerDay: 25, loot: { stars: 30, dust: 6 },
  rewards: {
    6: { stars: 30 }, 7: { stars: 50, dust: 10 }, 8: { stars: 80, dust: 20 },
    9: { stars: 120, dust: 40, gems: 1 }, 10: { dust: 80, gems: 1 }, 11: { dust: 200, gems: 3 },
  },
};
// rewards — за 1, 2 і 3 зірки
const PUZZLE_REWARDS = [{ stars: 100, dust: 20 }, { stars: 140, dust: 35 }, { stars: 200, dust: 55 }];
export const YARN = { playsPerDay: 3, rewards: PUZZLE_REWARDS, perSpool: 5, buffer: 5, minContrast: 6500, minShade: 2200 };
export const MOSAIC = { playsPerDay: 3, rewards: PUZZLE_REWARDS, tray: 22 };

export const TRICK_PLAYS = 5; // скільки разів на день можна відкрити картку

// «Хто це?» — вгадай покемона за силуетом, раз на день
export const GUESS = {
  maxId: DEX_MAX, // усі покоління
  typeHintAfter: 2,
  letterHintAfter: 4,
  rewards: [
    { currency: 'stars', weight: 50, range: [163, 1300] },
    { currency: 'dust', weight: 35, range: [20, 1625] },
    { currency: 'gems', weight: 15, range: [1, 6] },
  ],
};

// «Покемонопад»: stars за кожного спійманого, golden — за Чармандера чи Піплапа
export const CATCH = { playsPerDay: 3, seconds: 20, stars: 4, goldenStars: 26, goldenDust: 13, goldenChance: 0.08, goldenIds: [4, 393] };
export const QUIZ = { playsPerDay: 2, rounds: 8, perRight: { stars: 26, dust: 7 }, perfectBonus: { gems: 1 } };
export const EGG = { taps: 30, shinyChance: 0.1 }; // одне яйце на день
export const MEMORY = { playsPerDay: 3, pairs: 6, reward: { stars: 130, dust: 33 }, sharpMoves: 10, sharpBonus: { gems: 1 } };
// 30 днів подарунків. Пропуски нічого не спалюють: наступний подарунок просто чекає.
export const CALENDAR = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  if (day === 30) return { stars: 2000, dust: 500, gems: 10 };
  if (day % 7 === 0) return { stars: 500, gems: 3 };
  if (day % 3 === 0) return { dust: 120, stars: 150 };
  return { stars: 250 + (day % 5) * 30 };
});

export const STREAK = { length: 7, reward: { stars: 700, dust: 200, gems: 5 } };

// «Картка з підвохом». weight — як часто випадає; [від, до] — випадкова кількість
export const TRICK_CARD = [
  { weight: 30, stars: [520, 780] },
  { weight: 24, dust: [260, 390] },
  { weight: 20, stars: [156, 260], dust: [78, 130] },
  { weight: 21, gems: [1, 2] },
  { weight: 5, gems: [7, 7] }, // джекпот
];
// Підвохи, усі безпечні: картка тікає або прикидається дрібницею, а виграш подвоюється
export const TRICK_TWIST = { runawayChance: 0.15, fakeChance: 0.25, multiplier: 2 };
export const TRIGGERS = {
  baseChance: 0.12,
  cooldownMs: 4000,
  // chance: null = baseChance; force: true = ігнорує паузу між баблами
  // perDay — скільки разів на день; reward: [від, до] — нагорода за кожну появу
  // {І} — фіолетова акцентна літера
  list: {
    prikol:     { text: 'Пр{І}кол!', emoji: '😜', chance: null, perDay: 40, reward: { stars: [33, 52] }, when: 'Гладь покемона дня або тицяй в емодзі банера' },
    hoba:       { text: 'Хоба!', emoji: '⚡', chance: 0.9, force: true, perDay: 10, reward: { dust: [20, 39] }, when: 'Перед легендаркою з паку' },
    boss:       { text: 'Ну чисто бос!', emoji: '😎', chance: 1, force: true, perDay: 10, reward: { stars: [98, 163] }, when: 'Перший Shiny після запуску' },
    unexpected: { text: 'А ти не чекала!', emoji: '🎉', chance: 0.5, perDay: 10, reward: { stars: [52, 78] }, when: 'Епік або легендарка зі звичайного паку' },
    whoIsThis:  { text: 'Ой, а хто це тут?', emoji: '👀', chance: 1, force: true, perDay: 10, reward: { dust: [52, 78] }, when: 'П’ята копія дарує Shiny' },
    gestalt:    { text: 'Закрито гештальт!', emoji: '🧩', chance: 0.65, force: true, perDay: 10, reward: { gems: [1, 1] }, when: 'Нова ачівка в покедексі' },
    patience:   { text: 'Терпіння винагороджено!', emoji: '🏆', chance: 1, force: true, perDay: 10, reward: { stars: [130, 195] }, when: 'Спрацював pity' },
    noSms:      { text: 'Без смс і реєстрації', emoji: '🎁', chance: 1, perDay: 10, reward: { stars: [65, 98] }, when: 'Промокод або бонус за 7 візитів' },
    casino:     { text: 'Казино на мінімалках', emoji: '🎰', chance: 0.6, perDay: 5, reward: { dust: [26, 52] }, when: 'Картка з підвохом' },
    shopping:   { text: 'Шопінг-терапія!', emoji: '🛍️', chance: 0.5, perDay: 5, reward: { stars: [40, 80] }, when: 'Покупка в крамниці' },
    levelUp:    { text: 'Росте не по днях!', emoji: '🚀', chance: 1, force: true, perDay: 10, reward: { gems: [2, 3] }, when: 'Кожен 10-й рівень' },
    evolve:     { text: 'Еволюція!', emoji: '🧬', chance: 0.7, force: true, perDay: 5, reward: { stars: [40, 70] }, when: 'Велика плитка в 2048' },
    tidy:       { text: 'Все по поличках!', emoji: '🧶', chance: 0.7, force: true, perDay: 5, reward: { dust: [20, 40] }, when: 'Зібрані клубочки' },
    restored:   { text: 'Краса відновлена!', emoji: '🖼️', chance: 0.7, force: true, perDay: 5, reward: { dust: [20, 40] }, when: 'Складена мозаїка' },
    record:     { text: 'Новий рекорд!', emoji: '🥇', chance: 1, force: true, perDay: 3, reward: { stars: [50, 90] }, when: 'Побитий рекорд у 2048' },
    newArt:     { text: 'У рамочку!', emoji: '🎨', chance: 0.8, force: true, perDay: 8, reward: { stars: [40, 70] }, when: 'Новий арт Чармандера чи Піплапа' },
    shinyEgg:   { text: 'Яйце з сюрпризом!', emoji: '🌟', chance: 1, force: true, perDay: 1, once: true, reward: { gems: [2, 3] }, when: 'Shiny з яйця' },
    lastBeauty: { text: 'Наостанок красиво', emoji: '💅', chance: 0.65, force: true, perDay: 10, reward: { gems: [1, 1] }, when: 'Топова карта десятою в x10' },
  },
};

// Бідуф-благодетель: не частіше разу на день. Шанс на кожен тицьк: за ~300 тицьків прийде приблизно через день.
// Валюта — рівно на одну крутку x10
export const BIDOOF = {
  chance: 0.002,
  sectors: [
    { kind: 'stars', icon: '✨', weight: 22, amount: 900 },
    { kind: 'legend', icon: '👑', weight: 8 },
    { kind: 'gems', icon: '💎', weight: 12, amount: 10 },
    { kind: 'frame', icon: '🖼️', weight: 8 },
    { kind: 'tickets', icon: '🎟️', weight: 20, amount: 135 },
    { kind: 'shiny', icon: '🌟', weight: 5 },
    { kind: 'dust', icon: '🔮', weight: 18, amount: 900 },
    { kind: 'avatar', icon: '🎭', weight: 7 },
  ],
};

// Ачівки за регіони: частка зібраних покемонів і нагорода
export const REGIONS = ['Канто', 'Джото', 'Хоенн', 'Сінно', 'Юнова', 'Калос', 'Алола', 'Галар', 'Палдея'];
export const REGION_STEPS = [
  { percent: 25, reward: { stars: 325, dust: 130 } },
  { percent: 50, reward: { stars: 650, dust: 325, gems: 2 } },
  { percent: 100, reward: { stars: 1950, dust: 1300, gems: 10 } },
];
