// Подієвий банер (щодня інший) і колекційні арти Чармандера та Піплапа.
import { BANNERS } from './config.js';
import { hash } from './data.js';
import { todayKey } from './state.js';

const ids = (spec) => spec.trim().split(/\s+/).flatMap((part) => {
  const [a, b = a] = part.split('-').map(Number);
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
});

const THEMES = [
  { key: 'cute', emoji: '🥰', title: 'Милашки', desc: 'Самі обіймашки й щічки',
    ids: ids('25 35 39 52 133 151 172-175 183 216 298 311-312 385 417 427 440 446 492 570 572 587 700 702 778 872') },
  { key: 'dragons', emoji: '🐲', title: 'Круті дракони', desc: 'Серйозні пащі, великі крила',
    ids: ids('147-149 230 334 371-373 380-381 384 443-445 483-484 487 610-612 621 633-635 643-644 646 704-706 714-715 782-784 885-887 895 996-998 1007-1008') },
  { key: 'grass', emoji: '🌿', title: 'Трав’яні приколісти', desc: 'Листочки, квіточки й дивні кущі',
    ids: ids('1-3 43-45 69-71 102-103 114 152-154 187-189 191-192 251-254 270-275 285 315 331 387-389 455 465 492 495-497 546-549 556 590-591 640 650-652 672-673 722-724 761-763 810-812 906-908 928-930') },
  { key: 'ghosts', emoji: '👻', title: 'Примарна вечірка', desc: 'Бу! Але мило',
    ids: ids('92-94 200 353-356 425-426 429 442 477-478 487 562-563 607-609 708-711 778 802 854 885-887 972') },
  { key: 'water', emoji: '🌊', title: 'Водні пустуни', desc: 'Бризки, ласти й пінгвіни',
    ids: ids('7-9 54-55 60-62 79-80 116-117 129-131 134 158-160 183-184 194 245 249 258-260 320-321 382 393-395 418 489-490 501-503 656-658 728-730 816-818') },
];

const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';
const art = (pokemon, key, rarity, title, path, pixel = false) => ({
  key: `${pokemon}:${key}`, pokemon, rarity, title, pixel, url: `${SPRITES}/${path}`,
});

export const ARTS = [
  art(4, 'rb', 'common', 'Ретро 1996', 'versions/generation-i/red-blue/transparent/4.png', true),
  art(4, 'crystal', 'common', 'Кришталевий', 'versions/generation-ii/crystal/transparent/4.png', true),
  art(4, 'emerald', 'uncommon', 'Смарагдовий', 'versions/generation-iii/emerald/4.png', true),
  art(4, 'xy', 'uncommon', 'Об’ємний', 'versions/generation-vi/x-y/4.png', true),
  art(4, 'bw', 'rare', 'Живий піксель', 'versions/generation-v/black-white/animated/4.gif', true),
  art(4, 'dream', 'rare', 'Зі світу мрій', 'other/dream-world/4.svg'),
  art(4, 'show', 'epic', 'Танцюрист', 'other/showdown/shiny/4.gif', true),
  art(4, 'home', 'legendary', 'Золотий портрет', 'other/home/shiny/4.png'),

  art(393, 'plat', 'common', 'Платиновий', 'versions/generation-iv/platinum/393.png', true),
  art(393, 'hgss', 'common', 'Піксельний малюк', 'versions/generation-iv/heartgold-soulsilver/393.png', true),
  art(393, 'xy', 'uncommon', 'Об’ємний', 'versions/generation-vi/x-y/393.png', true),
  art(393, 'plush', 'uncommon', 'Плюшевий', 'other/home/393.png'),
  art(393, 'bw', 'rare', 'Живий піксель', 'versions/generation-v/black-white/animated/393.gif', true),
  art(393, 'dream', 'rare', 'Зі світу мрій', 'other/dream-world/393.svg'),
  art(393, 'show', 'epic', 'Танцюрист', 'other/showdown/shiny/393.gif', true),
  art(393, 'home', 'legendary', 'Золотий портрет', 'other/home/shiny/393.png'),
];

const MASCOTS = [
  { key: 'char', emoji: '🔥', title: 'День Чармандера', desc: 'Кожна крутка — колекційний арт Чармандера', mascot: 4, ids: [4] },
  { key: 'pip', emoji: '🐧', title: 'День Піплапа', desc: 'Кожна крутка — колекційний арт Піплапа', mascot: 393, ids: [393] },
];

// Разові винятки з розкладу: 'YYYY-MM-DD': ключ теми ('char', 'pip', 'cute'…)
const SPECIAL = { '2027-01-02': 'char' };

// Щотижня всі теми й обидва маскоти випадають по разу, у випадковому порядку
export function eventOfDay(date = todayKey()) {
  const day = Math.floor(new Date(`${date}T12:00:00Z`).getTime() / 86400000);
  const week = Math.floor(day / 7);
  const all = [...THEMES, ...MASCOTS];
  if (SPECIAL[date]) return all.find((e) => e.key === SPECIAL[date]);
  const order = [...all].sort((a, b) => hash(`${week}:${a.key}`) - hash(`${week}:${b.key}`));
  return order[day % all.length];
}

export function bannerInfo(id) {
  if (id !== 'event') return BANNERS[id];
  const { emoji, title, desc } = eventOfDay();
  return { ...BANNERS.event, emoji, title, desc };
}
