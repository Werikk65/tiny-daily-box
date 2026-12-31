// Усі числа балансу живуть тут. Крути сміливо — логіку чіпати не потрібно.

export const SAVE_VERSION = 2;
export const STORAGE_KEY = 'charmiegifts.save';
export const DATA_CACHE_KEY = 'charmiegifts.pokedata.v1';

export const DEX_MAX = 1025;

export const CURRENCIES = {
  stars: { icon: '✨', name: 'Зірочки' },
  dust: { icon: '🔮', name: 'Пил' },
  gems: { icon: '💎', name: 'Самоцвіти' },
};

export const STARTING_WALLET = { stars: 2000, dust: 150, gems: 10 };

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
  common: 52,
  uncommon: 28,
  rare: 13,
  epic: 5,
  legendary: 2,
};

// Pity: лічимо крутки без легендарки. З softStart шанс росте на softStep% за крутку,
// на hard легендарка гарантована.
export const BANNERS = {
  standard: {
    title: 'Усі покемони',
    emoji: '🌍',
    desc: 'Увесь покедекс від #0001 до #1025',
    currency: 'stars', cost1: 100, cost10: 900,
    pity: { softStart: 40, softStep: 4, hard: 60 },
  },
  daily: {
    title: 'Банер дня',
    emoji: '💝',
    desc: 'Підвищений шанс на гостей дня',
    currency: 'stars', cost1: 100, cost10: 900,
    pity: { softStart: 35, softStep: 5, hard: 50 },
    featuredChance: 0.5, // шанс взяти гостя дня, якщо випала його рідкісність
  },
  theme: {
    title: 'Тематичний',
    emoji: '🎯',
    desc: 'Тип або покоління, щодня новий',
    currency: 'stars', cost1: 100, cost10: 900,
    pity: { softStart: 38, softStep: 4, hard: 55 },
  },
  shiny: {
    title: 'Shiny-only',
    emoji: '🌟',
    desc: '100% Shiny. За легендарні самоцвіти',
    currency: 'gems', cost1: 1, cost10: 10,
    pity: { softStart: 20, softStep: 5, hard: 30 },
    shinyOnly: true,
  },
};

export const NATURAL_SHINY_CHANCE = 0.015; // випадковий Shiny у звичайних банерах
export const GUARANTEE_RARE_IN_X10 = true; // у кожній x10 щонайменше одна Rare+

export const AUTO_SHINY_COPIES = 5;
export const AUTO_SHINY_DUST = 200;

export const DUPLICATE_DUST = { common: 8, uncommon: 15, rare: 35, epic: 100, legendary: 300 };
export const SHINY_DUPLICATE_MULT = 3;
// Кожен дубль Shiny додає зірку (до 5): +1 💎 за зірку, а на п’ятій великий бонус
export const SHINY_STARS = { max: 5, gemsPerStar: 1, gemsAtMax: 10 };

export const DUST_PRICE = { common: 60, uncommon: 120, rare: 300, epic: 900, legendary: 2500 };
export const SHINY_PRICE_MULT = 4;

// Нагороди за кількість різних покемонів у дексі
export const DEX_MILESTONES = [10, 25, 50, 100, 150, 250, 400, 600, 800, 1025];
export const MILESTONE_REWARD = { stars: 300, dust: 100, gems: 1 };
export const TYPE_COMPLETE_REWARD = { stars: 1000, dust: 500, gems: 5 };

export const PET = {
  firstReward: { stars: 80, dust: 10 }, // перше погладжування за день
  // Самоцвіти: 10 💎 = одна x10 Shiny. Падають раз на 50-70 тицьків
  gemEveryPets: [50, 70],
  gemAmount: 10,
  maxGemDropsPerDay: 2,
};

export const TRICK_PLAYS = 5; // скільки разів на день можна відкрити картку

// «Хто це?» — вгадай покемона за силуетом, раз на день
export const GUESS = {
  maxId: 493, // покоління 1-4; постав 1025 для хардкору
  typeHintAfter: 2,
  letterHintAfter: 4,
  rewards: [
    { currency: 'stars', weight: 50, range: [250, 2000] },
    { currency: 'dust', weight: 35, range: [30, 2500] },
    { currency: 'gems', weight: 15, range: [1, 10] },
  ],
};

// «Покемонопад»: stars за кожного спійманого, golden — за Чармандера чи Піплапа
export const CATCH = { playsPerDay: 3, seconds: 20, stars: 6, goldenStars: 40, goldenDust: 20, goldenChance: 0.08, goldenIds: [4, 393] };
export const QUIZ = { playsPerDay: 2, rounds: 8, perRight: { stars: 40, dust: 10 }, perfectBonus: { gems: 2 } };
export const EGG = { taps: 30, shinyChance: 0.1 }; // одне яйце на день
export const MEMORY = { playsPerDay: 3, pairs: 6, reward: { stars: 200, dust: 50 }, sharpMoves: 10, sharpBonus: { gems: 1 } };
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
  { weight: 30, stars: [800, 1200] },
  { weight: 24, dust: [400, 600] },
  { weight: 20, stars: [240, 400], dust: [120, 200] },
  { weight: 21, gems: [1, 3] },
  { weight: 5, gems: [10, 10] }, // джекпот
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
    prikol:     { text: 'Пр{І}кол!', emoji: '😜', chance: null, perDay: 40, reward: { stars: [50, 80] }, when: 'Гладь покемона дня або тицяй в емодзі банера' },
    hoba:       { text: 'Хоба!', emoji: '⚡', chance: 0.9, force: true, perDay: 10, reward: { dust: [30, 60] }, when: 'Перед легендаркою з паку' },
    boss:       { text: 'Ну чисто бос!', emoji: '😎', chance: 1, force: true, perDay: 10, reward: { stars: [150, 250] }, when: 'Перший Shiny після запуску' },
    unexpected: { text: 'А ти не чекала!', emoji: '🎉', chance: 0.5, perDay: 10, reward: { stars: [80, 120] }, when: 'Епік або легендарка зі звичайного паку' },
    whoIsThis:  { text: 'Ой, а хто це тут?', emoji: '👀', chance: 1, force: true, perDay: 10, reward: { dust: [80, 120] }, when: 'П’ята копія дарує Shiny' },
    gestalt:    { text: 'Закрито гештальт!', emoji: '🧩', chance: 1, force: true, perDay: 10, reward: { gems: [1, 1] }, when: 'Нова ачівка в покедексі' },
    patience:   { text: 'Терпіння винагороджено!', emoji: '🏆', chance: 1, force: true, perDay: 10, reward: { stars: [200, 300] }, when: 'Спрацював pity' },
    noSms:      { text: 'Без смс і реєстрації', emoji: '🎁', chance: 1, perDay: 10, reward: { stars: [100, 150] }, when: 'Промокод або бонус за 7 візитів' },
    casino:     { text: 'Казино на мінімалках', emoji: '🎰', chance: 0.6, perDay: 5, reward: { dust: [40, 80] }, when: 'Картка з підвохом' },
    lastBeauty: { text: 'Наостанок красиво', emoji: '💅', chance: 1, force: true, perDay: 10, reward: { gems: [1, 1] }, when: 'Топова карта десятою в x10' },
  },
};

// Ачівки за регіони: частка зібраних покемонів і нагорода
export const REGIONS = ['Канто', 'Джото', 'Хоенн', 'Сінно', 'Юнова', 'Калос', 'Алола', 'Галар', 'Палдея'];
export const REGION_STEPS = [
  { percent: 25, reward: { stars: 500, dust: 200 } },
  { percent: 50, reward: { stars: 1000, dust: 500, gems: 3 } },
  { percent: 100, reward: { stars: 3000, dust: 2000, gems: 15 } },
];
