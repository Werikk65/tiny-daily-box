// Подієвий банер (щодня інший) і колекційні арти Чармандера та Піплапа.
import { BANNERS, SCARCE } from './config.js';
import { hash } from './data.js';
import { todayKey } from './state.js';

const ids = (spec) => spec.trim().split(/\s+/).flatMap((part) => {
  const [a, b = a] = part.split('-').map(Number);
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
});

export const THEMES = [
  { key: 'cute', emoji: '🥰', title: 'Мілашки', desc: 'Самі обіймашки й щічки',
    ids: ids('25 35 39 52 133 151 172-175 183 216 298 311-312 385 417 427 440 446 492 570 572 587 700 702 778 872') },
  { key: 'dragons', emoji: '🐲', title: 'Драконяшки', desc: 'Серйозні пащі, великі крила',
    ids: ids('147-149 230 334 371-373 380-381 384 443-445 483-484 487 610-612 621 633-635 643-644 646 704-706 714-715 782-784 885-887 895 996-998 1007-1008') },
  { key: 'grass', emoji: '🌿', title: 'Трав’яні приколісти', desc: 'Листочки, квіточки й дивні кущі',
    ids: ids('1-3 43-45 69-71 102-103 114 152-154 187-189 191-192 251-254 270-275 285 315 331 387-389 455 465 492 495-497 546-549 556 590-591 640 650-652 672-673 722-724 761-763 810-812 906-908 928-930') },
  { key: 'ghosts', emoji: '👻', title: 'Примарна вечірка', desc: 'Бу! Але мило',
    ids: ids('92-94 200 353-356 425-426 429 442 477-478 487 562-563 607-609 708-711 778 802 854 885-887 972') },
  { key: 'water', emoji: '🌊', title: 'Водні пустуни', desc: 'Бризки, ласти й пінгвіни',
    ids: ids('7-9 54-55 60-62 79-80 116-117 129-131 134 158-160 183-184 194 245 249 258-260 320-321 382 393-395 418 489-490 501-503 656-658 728-730 816-818') },
];

// Веселі теми банера «Тематичний»: два дні на тиждень, по колу в перемішаному порядку
export const FUN_THEMES = [
  { key: 'sweets', emoji: '🍰', title: 'Солодка крамничка', desc: 'Морозиво, яблучка в карамелі й чайочок', scarce: true,
    ids: ids('420-421 582-584 682-685 761-763 840-842 854-855 868-869 1011-1013 1019 1017 1025') },
  { key: 'sleepy', emoji: '😴', title: 'Соні-засоні', desc: 'Позіхають, мружаться й досипають',
    ids: ids('39-40 63-65 79-80 96-97 143 163-164 174 199 287-289 446 488 491 517-518 775') },
  { key: 'space', emoji: '🌙', title: 'Зоряна ніч', desc: 'Місяць, зірочки й гості з космосу',
    ids: ids('35-36 120-121 173 337-338 374-376 385-386 605-606 774 789-792 800') },
  { key: 'witches', emoji: '🔮', title: 'Чарівний ковен', desc: 'Відьмочки, чари й капелюшки', scarce: true,
    ids: ids('38 196 200 280-282 429 475 574-576 654-655 856-861 488 720') },
  { key: 'royal', emoji: '👑', title: 'Королівський бал', desc: 'Корони, мантії та царські манери', scarce: true,
    ids: ids('31 34 186 199 230 350 395 407 416 503 549 625 673 763 983 719 898') },
  { key: 'gym', emoji: '🥊', title: 'Качалка', desc: 'Біцепси, присідання й протеїн',
    ids: ids('56-57 62 66-68 106-107 236-237 296-297 307-308 447-448 532-534 538-539 619-620 674-675 701 759-760 794-795 891-892 979') },
  { key: 'cats', emoji: '🐱', title: 'Котокафе', desc: 'Муркотять і скидають усе зі столу',
    ids: ids('52-53 300-301 431-432 509-510 677-678 725-727 807 863 906-908') },
  { key: 'dogs', emoji: '🐶', title: 'Хороші песики', desc: 'Хто хороший хлопчик? Усі хороші', scarce: true,
    ids: ids('58-59 209-210 228-229 261-262 309-310 506-508 744-745 835-836 926-927 942-943 971-972 244 888') },
  { key: 'babies', emoji: '🍼', title: 'Ясельна група', desc: 'Найменші та найкрихітніші', scarce: true,
    ids: ids('172-175 236 238-240 298 360 406 433 438-440 446-447 458 848 489 789') },
  { key: 'wings', emoji: '🦋', title: 'Крильця й пилок', desc: 'Метелики, бджілки та інші дзижчики', scarce: true,
    ids: ids('10-12 48-49 123 165-168 265-269 283-284 313-314 412-416 540-542 636-637 664-666 742-743 872-873 250 649') },
  { key: 'robots', emoji: '🤖', title: 'Залізні друзі', desc: 'Біп-буп, гайки й магнітики',
    ids: ids('81-82 137 233 374-376 436-437 462 474 599-601 622-623 808-809 878-879 990-993') },
  { key: 'beach', emoji: '🏖️', title: 'Пляжний відпочинок', desc: 'Пісочок, мушлі та крабики', scarce: true,
    ids: ids('90-91 98-99 120-121 222 341-342 422-423 551-553 564-565 692-693 769-771 960-961 490 788') },
];

const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';
const art = (pokemon, key, rarity, title, path, pixel = false) => ({
  key: `${pokemon}:${key}`, pokemon, rarity, title, pixel, url: `${SPRITES}/${path}`,
});

export const ARTS = [
  art(4, 'gold', 'common', 'Золоте покоління', 'versions/generation-ii/gold/transparent/4.png', true),
  art(4, 'frlg', 'uncommon', 'Вогняно-червоний', 'versions/generation-iii/firered-leafgreen/4.png', true),
  art(4, 'bws', 'epic', 'Shiny піксель', 'versions/generation-v/black-white/animated/shiny/4.gif', true),
  art(4, 'paint', 'legendary', 'Shiny акварель', 'other/official-artwork/shiny/4.png'),
  art(393, 'dp', 'common', 'Діамантовий', 'versions/generation-iv/diamond-pearl/393.png', true),
  art(393, 'five', 'uncommon', 'П’яте покоління', 'versions/generation-v/black-white/393.png', true),
  art(393, 'bws', 'epic', 'Shiny піксель', 'versions/generation-v/black-white/animated/shiny/393.gif', true),
  art(393, 'paint', 'legendary', 'Shiny акварель', 'other/official-artwork/shiny/393.png'),

  ...[[572, [['base', 'common', 'Піксельний', '', true], ['xy', 'common', 'Об’ємний', 'versions/generation-vi/x-y/', true],
    ['bw', 'uncommon', 'Живий піксель', 'versions/generation-v/black-white/animated/', true, 'gif'], ['plush', 'uncommon', 'Плюшевий', 'other/home/'],
    ['dream', 'rare', 'Зі світу мрій', 'other/dream-world/', false, 'svg'], ['show', 'rare', 'Танцюрист', 'other/showdown/', true, 'gif'],
    ['bws', 'epic', 'Shiny піксель', 'versions/generation-v/black-white/animated/shiny/', true, 'gif'], ['home', 'legendary', 'Золотий портрет', 'other/home/shiny/']]],
  [742, [['base', 'common', 'Піксельний', '', true], ['shin', 'common', 'Shiny крихітка', 'shiny/', true],
    ['bw', 'uncommon', 'Живий піксель', 'versions/generation-v/black-white/animated/', true, 'gif'], ['plush', 'uncommon', 'Плюшевий', 'other/home/'],
    ['dream', 'rare', 'Зі світу мрій', 'other/dream-world/', false, 'svg'], ['show', 'rare', 'Танцюрист', 'other/showdown/', true, 'gif'],
    ['paint', 'epic', 'Shiny акварель', 'other/official-artwork/shiny/'], ['home', 'legendary', 'Золотий портрет', 'other/home/shiny/']]]]
    .flatMap(([id, list]) => list.map(([key, rarity, title, dir, pixel, ext = 'png']) => art(id, key, rarity, title, `${dir}${id}.${ext}`, pixel))),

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
  { key: 'minccino', emoji: '🐭', title: 'День Мінчіно', desc: 'Пухнастий хвіст і колекційні арти', mascot: 572, ids: [572] },
  { key: 'cutiefly', emoji: '🐝', title: 'День К’ютіфлай', desc: 'Крихітні крильця й колекційні арти', mascot: 742, ids: [742] },
];

export const MASCOT_IDS = MASCOTS.map((m) => m.mascot);

// Разові винятки з розкладу: 'YYYY-MM-DD': { theme: ключ теми, mascot: ключ маскота }
const SPECIAL = { '2027-01-02': { theme: 'cute', mascot: 'char' } };

// Тиждень: 4 дні маскотів (кожен по разу) і 3 дні тематичних банерів, у випадковому порядку.
// Два з днів маскотів додатково відкривають веселу тему
function plan(date) {
  const day = Math.floor(new Date(`${date}T12:00:00Z`).getTime() / 86400000);
  const week = Math.floor(day / 7);
  const themes = [0, 1, 2].map((i) => THEMES[(week * 3 + i) % THEMES.length]);
  const order = (list, salt) => [...list].sort((a, b) => hash(`${salt}:${a.key}`) - hash(`${salt}:${b.key}`));
  const slots = order([...MASCOTS, ...themes], week);
  const today = slots[day % slots.length];

  const funDays = slots.map((s, i) => [hash(`fun:${week}:${s.key}`), i, s]).filter(([, , s]) => s.mascot)
    .sort((a, b) => a[0] - b[0]).slice(0, 2).map(([, i]) => i).sort((a, b) => a - b);
  const nth = funDays.indexOf(day % slots.length);
  let fun = null;
  if (nth >= 0) {
    const turn = week * 2 + nth;
    fun = order(FUN_THEMES, `cycle:${Math.floor(turn / FUN_THEMES.length)}`)[turn % FUN_THEMES.length];
  }

  const special = SPECIAL[date];
  if (special) {
    return {
      theme: THEMES.find((t) => t.key === special.theme) ?? null,
      mascot: MASCOTS.find((m) => m.key === special.mascot) ?? null,
      fun,
    };
  }
  return { theme: today.mascot ? null : today, mascot: today.mascot ? today : null, fun };
}

export const themeEvent = (date = todayKey()) => plan(date).theme;
export const mascotOfDay = (date = todayKey()) => plan(date).mascot;
export const funTheme = (date = todayKey()) => plan(date).fun;

const todays = { event: themeEvent, mascot: mascotOfDay, theme: funTheme };

// Чи відкритий банер сьогодні
export const isOpen = (id) => !todays[id] || !!todays[id]();

export function bannerInfo(id) {
  const today = todays[id]?.();
  if (!today) return BANNERS[id];
  const { emoji, title, desc, scarce } = today;
  return { ...BANNERS[id], emoji, title, desc, ...(scarce ? SCARCE : {}) };
}
