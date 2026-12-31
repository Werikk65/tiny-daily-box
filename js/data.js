// Дані про 1025 покемонів. Імена й типи тягнуться з PokeAPI один раз і кешуються.
// Рідкісність задана тут локально, тому гра працює, навіть якщо API недоступний.
import { DEX_MAX, DATA_CACHE_KEY } from './config.js';

const API = 'https://pokeapi.co/api/v2';
const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

export const TYPES = ['normal', 'fighting', 'flying', 'poison', 'ground', 'rock', 'bug', 'ghost', 'steel',
  'fire', 'water', 'grass', 'electric', 'psychic', 'ice', 'dragon', 'dark', 'fairy'];

export const TYPE_NAMES = {
  normal: 'Нормальний', fighting: 'Бойовий', flying: 'Літаючий', poison: 'Отруйний', ground: 'Земляний',
  rock: 'Кам’яний', bug: 'Комашиний', ghost: 'Примарний', steel: 'Сталевий', fire: 'Вогняний',
  water: 'Водяний', grass: 'Трав’яний', electric: 'Електричний', psychic: 'Психічний', ice: 'Крижаний',
  dragon: 'Драконячий', dark: 'Темний', fairy: 'Чарівний',
};

export const GENERATIONS = [[1, 151], [152, 251], [252, 386], [387, 493], [494, 649],
  [650, 721], [722, 809], [810, 905], [906, 1025]];

export const ALL_IDS = Array.from({ length: DEX_MAX }, (_, i) => i + 1);

// '1-3 7' -> Set{1,2,3,7}
function ids(spec) {
  const set = new Set();
  for (const part of spec.trim().split(/\s+/)) {
    const [a, b = a] = part.split('-').map(Number);
    for (let i = a; i <= b; i++) set.add(i);
  }
  return set;
}

const LEGENDARY = ids(`144-146 150-151 243-245 249-251 377-386 480-494 638-649 716-721 772-773
  785-792 800-802 807-809 888-898 905 1001-1004 1007-1008 1014-1017 1024-1025`);

const EPIC = ids(`3 6 9 94 130-131 143 149 154 157 160 196-197 248 254 257 260 282 330 350 373 376 389 392
  395 445 448 475 497 500 503 571 609 635 637 652 655 658 700 706 724 727 730 784 793-799 803-806
  812 815 818 887 908 911 914 984-995 998 1005-1006 1009-1010 1020-1023`);

const RARE = ids(`1-2 4-5 7-8 25-26 39 52 54 58-59 78 113 132-136 147-148 152-153 155-156 158-159
  172 175-176 179 246-247 252-253 255-256 258-259 371-372 374-375 387-388 390-391 393-394 443-444
  447 468 470-471 495-496 498-499 501-502 633-634 650-651 653-654 656-657 704-705 722-723 725-726
  728-729 778 810-811 813-814 816-817 885-886 906-907 909-910 912-913 996-997`);

export function rarityOf(id) {
  if (LEGENDARY.has(id)) return 'legendary';
  if (EPIC.has(id)) return 'epic';
  if (RARE.has(id)) return 'rare';
  return (id * 37) % 100 < 35 ? 'uncommon' : 'common';
}

export const genOf = (id) => GENERATIONS.findIndex(([a, b]) => id >= a && id <= b) + 1;

let cache = { names: {}, types: {} };

export const hasTypes = () => Object.keys(cache.types).length >= DEX_MAX;
export const typesOf = (id) => cache.types[id] ?? [];
export const idsOfType = (type) => ALL_IDS.filter((id) => typesOf(id).includes(type));
export const padId = (id) => `#${String(id).padStart(4, '0')}`;

export function nameOf(id) {
  const slug = cache.names[id];
  if (!slug) return `Покемон ${padId(id)}`;
  return slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

export const artUrl = (id, shiny) => `${SPRITES}/other/official-artwork/${shiny ? 'shiny/' : ''}${id}.png`;
export const spriteUrl = (id, shiny) => `${SPRITES}/${shiny ? 'shiny/' : ''}${id}.png`;

const idFromUrl = (url) => Number(url.split('/').filter(Boolean).pop());

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function download() {
  const [species, ...typeData] = await Promise.all([
    getJson(`${API}/pokemon-species?limit=${DEX_MAX}`),
    ...TYPES.map((t) => getJson(`${API}/type/${t}`)),
  ]);
  const names = {};
  for (const s of species.results) names[idFromUrl(s.url)] = s.name;
  const types = {};
  typeData.forEach((data, i) => {
    for (const { slot, pokemon } of data.pokemon) {
      const id = idFromUrl(pokemon.url);
      if (id > DEX_MAX) continue; // альтернативні форми
      (types[id] ??= [])[slot - 1] = TYPES[i];
    }
  });
  for (const id of Object.keys(types)) types[id] = types[id].filter(Boolean);
  return { names, types };
}

// Повертає true, якщо імена й типи доступні.
export async function initData() {
  try {
    const stored = JSON.parse(localStorage.getItem(DATA_CACHE_KEY));
    if (stored?.names && stored?.types) cache = stored;
  } catch { /* зіпсований кеш просто перезавантажимо */ }
  if (hasTypes()) return true;
  try {
    cache = await download();
    try {
      localStorage.setItem(DATA_CACHE_KEY, JSON.stringify(cache));
    } catch { /* без кешу теж працюємо */ }
    return true;
  } catch (err) {
    console.warn('PokeAPI недоступний', err);
    return false;
  }
}

// Стабільне псевдовипадкове число з рядка (для "щодня нового")
export function hash(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}
