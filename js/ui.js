// Увесь рендер: вкладки, модалки, картки, тости, відкриття паків.
import {
  BANNERS, CURRENCIES, RARITY_ORDER, RARITY_NAMES, CALENDAR, STREAK,
  AUTO_SHINY_COPIES, DEX_MAX, APP_VERSION,
} from './config.js';
import { ALL_IDS } from './data.js';
import { state, save, exportSave, importSave, resetSave, todayKey } from './state.js';
import {
  nameOf, typesOf, rarityOf, artUrl, spriteUrl, padId, hash, TYPES, TYPE_NAMES, GENERATIONS, hasTypes,
} from './data.js';
import * as dex from './dex.js';
import * as daily from './daily.js';
import { pull, featuredIds } from './gacha.js';
import { fire, fireFirst, pullTriggers, setTriggerRenderer } from './triggers.js';
import { party } from './party.js';
import { renderGames, rewardText } from './games.js';
import { awardsHtml } from './awards.js';
import { claimCosmetics, avatarHtml, findCosmetic } from './cosmetics.js';
import { unlock } from './notify.js';
import { NEWS } from './news.js';
import { ARTS, MASCOT_IDS, THEMES, FUN_THEMES, themeEvent, funTheme, mascotOfDay, isOpen, bannerInfo } from './banners.js';
import { claimLevels } from './profile.js';
import { renderChip, renderProfile, renderShop } from './profileui.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const glue = (s) => s.replace(/ (?=[^ ]+$)/, '\u00a0');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let currentTab = 'home';
let currentBanner = 'standard';
let dexTheme = null; // відкрита тематична добірка
const dexFilters = { mode: 'normal', query: '', type: '', gen: 0, rarity: '', owned: '' };

// ---------- тости, бабли, модалки ----------

export function toast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  $('#toasts').append(el);
  setTimeout(() => el.remove(), 2800);
}

function comicBubble({ text, emoji }, reward) {
  const layer = $('#comic-layer');
  layer.innerHTML = '';
  const el = document.createElement('div');
  el.className = 'comic';
  el.style.setProperty('--tilt', `${Math.random() * 14 - 7}deg`);
  el.innerHTML = `<span class="comic-emoji">${emoji}</span>
    <span class="comic-text">${esc(text).replace('{І}', '<b class="accent-i">і</b>')}<small>${rewardText(reward)}</small></span>`;
  layer.append(el);
  setTimeout(() => el.remove(), 2600);
}
setTriggerRenderer(comicBubble);

function openModal(html, { onClose } = {}) {
  const root = $('#modal');
  root.innerHTML = `<div class="modal-backdrop"></div>
    <div class="modal-box" role="dialog" aria-modal="true">
      <button class="modal-x" aria-label="Закрити">✕</button>${html}
    </div>`;
  root.hidden = false;
  const close = () => {
    root.hidden = true;
    root.innerHTML = '';
    onClose?.();
  };
  $('.modal-x', root).onclick = close;
  $('.modal-backdrop', root).onclick = close;
  return { box: $('.modal-box', root), close };
}

// Власний confirm: системні діалоги у WebView можуть не працювати
function ask(question, yesLabel, onYes) {
  const { box, close } = openModal(`<h3>${esc(question)}</h3>
    <div class="row">
      <button class="btn ghost" data-no>Ні, назад</button>
      <button class="btn" data-yes>${esc(yesLabel)}</button>
    </div>`);
  $('[data-no]', box).onclick = close;
  $('[data-yes]', box).onclick = () => { close(); onYes(); };
}

// ---------- знайомство ----------

export function askName() {
  const { box, close } = openModal(`<div class="center">
    <div class="big-emoji">🧡</div>
    <h3>Привіт! Як до тебе звертатися?</h3>
    <form id="name-form">
      <input name="name" placeholder="Напиши своє ім’я" autocomplete="off" maxlength="30" value="${esc(state.name)}">
      <button class="btn wide">Це я!</button>
    </form>
    <p class="hint">Ім’я зберігається тільки на цьому телефоні</p>
  </div>`);
  $('#name-form', box).onsubmit = (e) => {
    e.preventDefault();
    const name = e.target.elements.name.value.trim();
    if (!name) return;
    state.name = name;
    save();
    close();
    render();
  };
}

// ---------- новини ----------

const newsHtml = (list) => list.map((n) => `<section class="news-entry">
  <h3>Версія ${n.version} · ${n.title}</h3><ul>${n.items.map((i) => `<li>${i}</li>`).join('')}</ul></section>`).join('');

export function openNews(all = true) {
  const { box, close } = openModal(`<h2 class="center">${all ? 'Новини 📰' : 'Що нового ✨'}</h2>
    ${newsHtml(all ? NEWS : NEWS.slice(0, 1))}
    <button class="btn wide" data-ok>Супер!</button>`);
  box.classList.add('cloud');
  $('[data-ok]', box).onclick = close;
}

// Один раз після оновлення. Новенькій гравчині ченджлог ні до чого
export function announceNews() {
  if (state.seenVersion === APP_VERSION) return;
  const known = !!state.name;
  state.seenVersion = APP_VERSION;
  save();
  if (known) openNews(false);
}

// ---------- картка покемона ----------

function cardHtml(id, { shiny = false, badge = '', locked = false, art = null } = {}) {
  const rarity = art?.rarity ?? rarityOf(id);
  const types = typesOf(id).map((t) => `<i class="type t-${t}">${TYPE_NAMES[t]}</i>`).join('');
  return `<div class="card r-${rarity}${shiny ? ' shiny' : ''}${locked ? ' locked' : ''}" data-id="${id}">
    <div class="card-inner">
      <div class="card-bg"></div>
      <div class="card-holo"></div>
      <div class="card-num">${padId(id)}</div>
      ${shiny ? `<div class="card-shiny">✦ Shiny ${'★'.repeat(dex.starsOf(id))}</div>` : ''}
      <img class="card-art${art?.pixel ? ' pixel' : ''}" src="${art?.url ?? artUrl(id, shiny)}" alt="${esc(nameOf(id))}" loading="lazy">
      <div class="card-info">
        <div class="card-name">${esc(nameOf(id))}</div>
        ${art ? `<div class="card-art-title">«${art.title}»</div>` : ''}
        <div class="card-types">${types}</div>
        <div class="card-rarity">${RARITY_NAMES[rarity]}</div>
      </div>
      <div class="card-glare"></div>
    </div>
    ${badge ? `<div class="card-badge">${esc(badge)}</div>` : ''}
  </div>`;
}

// ---------- головна ----------

function renderHome() {
  const { id, wish } = daily.todayRecord();
  const cal = daily.calendarStatus();
  const greeting = daily.greetingOfDay();

  $('#view').innerHTML = `
    <p class="note">${esc(glue(greeting))}</p>

    <section class="panel center">
      <h2>Покемон дня</h2>
      <button class="potd r-${rarityOf(id)}" id="potd" aria-label="Погладити">
        <img src="${artUrl(id, false)}" alt="">
      </button>
      <div class="potd-name">${esc(nameOf(id))} <small>${padId(id)}</small></div>
      <div class="reaction" id="reaction">Торкнись, щоб погладити 🤚</div>
      <div class="wish"><small>Побажання на сьогодні</small>${esc(daily.personalize(wish))}</div>
    </section>

    <section class="panel">
      <h2>Подарунок дня</h2>
      <div class="streak">
        ${Array.from({ length: STREAK.length }, (_, i) =>
          `<span class="${i < cal.streak ? 'on' : ''}">${i === STREAK.length - 1 ? '🎁' : '🔥'}</span>`).join('')}
      </div>
      <p class="hint center">7 візитів — великий бонус<br>Пропуски нічого не&nbsp;спалюють&nbsp;🧡</p>
      <div class="calendar">
        ${CALENDAR.map((r, i) => `<div class="day${i < cal.claimed ? ' done' : ''}${cal.canClaim && i === cal.claimed % CALENDAR.length ? ' next' : ''}">
          <small>${i + 1}</small>${i < cal.claimed ? '✓' : r.gems ? '💎' : r.dust ? '🔮' : '✨'}</div>`).join('')}
      </div>
      <button class="btn wide" id="claim" ${cal.canClaim ? '' : 'disabled'}>
        ${cal.canClaim ? 'Забрати подарунок' : 'Наступний — завтра 🌙'}
      </button>
    </section>

    <section class="panel">
      <h2>Промокод</h2>
      <form id="promo" class="row">
        <input name="code" placeholder="Введи секретне слово" autocomplete="off" maxlength="40">
        <button class="btn">ОК</button>
      </form>
    </section>`;

  $('#potd').onclick = onPet;
  $('#claim').onclick = onClaim;
  $('#promo').onsubmit = onPromo;
}

function onPet() {
  const el = $('#potd');
  el.classList.remove('wiggle');
  void el.offsetWidth; // перезапуск анімації
  el.classList.add('wiggle');
  const heart = document.createElement('span');
  heart.className = 'heart';
  heart.textContent = '🧡';
  heart.style.left = `${25 + Math.random() * 50}%`;
  el.append(heart);
  setTimeout(() => heart.remove(), 900);

  const { reaction, reward, gems, stars } = daily.pet();
  let line = reward ? `${reaction}  ${rewardText(reward)}` : reaction;
  if (stars) line = `${line}  ${rewardText({ stars })}`;
  $('#reaction').textContent = line;
  if (gems) {
    flash('shiny');
    openModal(`<div class="center">
      <div class="big-emoji">💎</div>
      <h3>Легендарні самоцвіти!</h3>
      <p class="reward">+${gems} 💎</p>
      <p class="hint">Цього вистачає на ${gems} Shiny-круток</p>
      <button class="btn wide" id="to-shiny">Крутити Shiny 🌟</button>
    </div>`);
    $('#to-shiny').onclick = () => {
      $('#modal .modal-x').click();
      currentBanner = 'shiny';
      render('gacha');
    };
  }
  const bonus = fire('prikol');
  if (bonus) $('#reaction').textContent = `${line}  ${rewardText(bonus)}`;
}

// ---------- альбом покемонів дня ----------

const formatDate = (key) => new Date(`${key}T12:00:00`)
  .toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });

function openDayCard(date) {
  const { id, wish } = state.potd[date];
  openModal(`<div class="center">
    <h3>${formatDate(date)}</h3>
    <div class="single">${cardHtml(id)}</div>
    <div class="wish">${esc(daily.personalize(wish))}</div>
  </div>`);
}

function renderAlbum() {
  daily.todayRecord();
  const history = Object.entries(state.potd).sort(([a], [b]) => b.localeCompare(a));
  // одна картка на покемона: відкриває найсвіжіший день з ним
  const unique = [...new Map([...history].reverse().map(([date, r]) => [r.id, date])).entries()].reverse();

  $('#view').innerHTML = `
    <section class="panel">
      <div class="center">
        <h2>Альбом гостей дня</h2>
        <p class="hint">Тут живуть усі, хто приходив до тебе в гості: ${unique.length} 🧡</p>
      </div>
      <div class="dex-grid">
        ${unique.map(([id, date]) => `<button class="cell r-${rarityOf(id)}" data-day="${date}">
          <img src="${spriteUrl(id)}" alt="" loading="lazy" width="96" height="96">
          <small>${padId(id)}</small><span>${esc(nameOf(id))}</span></button>`).join('')}
      </div>
    </section>
    <section class="panel">
      <h2>Щоденник днів</h2>
      ${history.map(([date, r]) => `<button class="history" data-day="${date}">
        <img src="${spriteUrl(r.id)}" alt="" loading="lazy">
        <span><small>${formatDate(date)} · ${esc(nameOf(r.id))}</small>${esc(daily.personalize(r.wish))}</span>
      </button>`).join('')}
    </section>`;

  $$('[data-day]').forEach((el) => { el.onclick = () => openDayCard(el.dataset.day); });
}

function onClaim() {
  const res = daily.claimCalendar();
  if (!res) return;
  renderHome();
  openModal(`<div class="center">
    <div class="big-emoji">🎁</div>
    <h3>День ${res.day}</h3>
    <p class="reward">${rewardText(res.reward)}</p>
    ${res.streakReward ? `<h3>🔥 Бонус за 7 візитів!</h3><p class="reward">${rewardText(res.streakReward)}</p>` : ''}
  </div>`);
  if (res.streakReward) fire('noSms');
}

function onPromo(e) {
  e.preventDefault();
  const input = e.target.elements.code;
  if (!input.value.trim()) return;
  const res = daily.redeemPromo(input.value);
  if (!res.ok) { toast(res.reason); return; }
  input.value = '';
  input.blur();
  const poke = res.result
    ? cardHtml(res.result.id, { shiny: res.result.shiny, badge: res.result.isNew ? 'Нова!' : 'Дубль' })
    : '';
  openModal(`<div class="center"><h3>${esc(res.message)}</h3>
    <p class="reward">${rewardText(res.reward)}</p><div class="single">${poke}</div></div>`);
  showMilestones(res.milestones);
  if (res.result) party(res.result.rarity);
  fireFirst(res.milestones.length ? ['gestalt', 'noSms'] : ['noSms']);
}

function showMilestones(list) {
  list.forEach((m) => unlock({ art: '🏆', kicker: 'Нова ачівка!', title: m.title, note: rewardText(m.reward) }));
}

// ---------- крутки ----------

// Стрічка тих, хто може випасти: список дублюється, щоб крутитись без шва
function carouselHtml(bannerId) {
  const event = bannerId === 'event' ? themeEvent() : bannerId === 'theme' ? funTheme() : null;
  let items;
  if (bannerId === 'mascot') {
    const { mascot } = mascotOfDay();
    items = ARTS.filter((a) => a.pokemon === mascot)
      .map((a) => ({ id: a.pokemon, url: a.url, rarity: a.rarity }));
  } else {
    let pool = ALL_IDS;
    if (bannerId === 'daily') pool = featuredIds();
    if (event) pool = event.ids;
    const list = [...pool].map((id) => [hash(`${todayKey()}:${bannerId}:${id}`), id])
      .sort((a, b) => a[0] - b[0]).slice(0, 24).map(([, id]) => id);
    items = list.map((id) => ({ id, url: spriteUrl(id, bannerId === 'shiny'), rarity: rarityOf(id) }));
  }
  while (items.length < 8) items = [...items, ...items];
  const row = items.map((it) => `<button class="mini r-${it.rarity}" data-info="${it.id}">
    <img src="${it.url}" alt=""></button>`).join('');
  return `<div class="carousel"><div class="track" style="--time:${items.length * 2}s">${row}${row}</div></div>`;
}

function renderGacha() {
  if (!isOpen(currentBanner)) currentBanner = 'standard'; // подія вже минула
  const b = bannerInfo(currentBanner);
  const icon = CURRENCIES[b.currency].icon;
  const spent = state.pity[b.pityKey ?? currentBanner];
  const left = Math.max(1, b.pity.hard - spent);
  const extra = carouselHtml(currentBanner);

  $('#view').innerHTML = `
    <div class="chips">
      ${Object.keys(BANNERS).filter(isOpen).map((key) => [key, bannerInfo(key)]).map(([key, v]) =>
        `<button class="chip${key === currentBanner ? ' on' : ''}" data-banner="${key}">${v.emoji} ${v.title}</button>`).join('')}
    </div>
    <section class="panel center banner b-${currentBanner}">
      <div class="banner-emoji">${b.emoji}</div>
      <h2>${b.title}</h2>
      <p class="hint">${b.desc}</p>
      ${extra}
      <p class="pity">Легендарка гарантовано не пізніше ніж за <b>${left}</b></p>
      <div class="pity-bar"><i style="width:${(spent / b.pity.hard) * 100}%"></i></div>
      <div class="row">
        <button class="btn ghost" data-pull="1">x1 · ${b.cost1} ${icon}</button>
        <button class="btn" data-pull="10">x10 · ${b.cost10} ${icon}</button>
      </div>
    </section>
    ${currentBanner === 'mascot' ? '<p class="hint center">🎟️ Квитки заробляються в іграх, із подарунка дня та погладжувань</p>' : ''}
    <p class="hint center">${AUTO_SHINY_COPIES} копій одного покемона = Shiny у подарунок 🌟</p>
    <div id="shop"></div>`;

  renderShop($('#shop'), {
    toast,
    ask,
    onBought: ({ lot, milestones }) => {
      party(lot.kind === 'card' ? rarityOf(Number(lot.key)) : 'uncommon');
      toast(lot.kind === 'card' ? 'Картка вже в покедексі 🧡' : 'Приміряй у профілі — тисни на аватарку зверху 🧡');
      showMilestones(milestones);
      fireFirst(milestones.length ? ['gestalt', 'shopping'] : ['shopping']);
    },
  });

  $('.banner-emoji').onclick = () => fire('prikol'); // випадковий тик
  $$('[data-banner]').forEach((el) => { el.onclick = () => { currentBanner = el.dataset.banner; renderGacha(); }; });
  $$('[data-pull]').forEach((el) => { el.onclick = () => onPull(Number(el.dataset.pull)); });
  $$('[data-info]').forEach((el) => { el.onclick = () => openDexCard(Number(el.dataset.info), false); });
}

function onPull(count) {
  const res = pull(currentBanner, count);
  if (res.closed) { render(); return; }
  if (!res.ok) {
    if (res.currency === 'tickets') { toast('Не вистачає 🎟️. Квитки дають ігри, подарунок дня й погладжування 🎮'); return; }
    toast(`Не вистачає ${CURRENCIES[res.currency].icon}. Зазирни по подарунки на головну 🧡`);
    return;
  }
  openPack(res, currentBanner);
}

const badgeFor = (r) => {
  if (r.art) return r.isNew ? 'Новий арт!' : `Дубль · +${r.dust} 🔮`;
  if (r.autoShiny) return '✦ Shiny за 5/5!';
  if (r.isNew) return 'Нова!';
  if (r.shiny) return `★${r.stars} · +${r.dust} 🔮${r.gems ? ` +${r.gems} 💎` : ''}`;
  return r.shiny ? `+${r.dust} 🔮` : `${Math.min(r.copies, AUTO_SHINY_COPIES)}/${AUTO_SHINY_COPIES} · +${r.dust} 🔮`;
};

async function openPack({ results, milestones }, bannerId) {
  const root = $('#pack');
  const many = results.length > 1;
  let skip = false;
  root.hidden = false;
  root.innerHTML = `<div class="pack-box">🎴</div>`;
  await wait(900);

  root.innerHTML = `
    <div class="pack-grid ${many ? 'many' : 'one'}">
      ${results.map((r, i) => `<div class="flip r-${r.rarity}" data-i="${i}">
        <div class="flip-back">🔥</div>
        <div class="flip-front">${cardHtml(r.id, { shiny: r.shiny || r.autoShiny, badge: badgeFor(r), art: r.art })}</div>
      </div>`).join('')}
    </div>
    <div class="row pack-actions">
      <button class="btn ghost" data-skip>Показати все</button>
    </div>`;
  $('[data-skip]', root).onclick = () => { skip = true; };

  const slots = $$('.flip', root);
  let hobaDone = false;
  // одне свято на відкриття: за найрідкіснішою карткою
  const rank = (r) => RARITY_ORDER.indexOf(r.rarity);
  const best = results.reduce((a, b) => (rank(b) > rank(a) ? b : a));
  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (!skip) await wait(many ? 280 : 200);
    if (r === best) {
      // легендарне й епічне свято показуємо навіть після «Показати все»
      if (r.rarity === 'legendary') {
        hobaDone = true;
        if (fire('hoba')) await wait(900);
      }
      if (rank(r) >= RARITY_ORDER.indexOf('epic') || !skip) await party(r.rarity);
    }
    if (!skip && rank(r) >= RARITY_ORDER.indexOf('epic')) {
      slots[i].classList.add('tease');
      await wait(700);
    }
    slots[i].classList.add('open');
    if (r.rarity === 'legendary' || r.shiny || r.autoShiny) {
      flash(r.shiny || r.autoShiny ? 'shiny' : 'legendary');
      if (!skip) await wait(600);
    }
  }

  $('.pack-actions', root).innerHTML = `<button class="btn wide" data-done>Супер!</button>`;
  $('[data-done]', root).onclick = () => {
    root.hidden = true;
    root.innerHTML = '';
    render();
  };
  if (many) {
    slots.forEach((slot, i) => {
      slot.onclick = () => openModal(`<div class="single">${cardHtml(results[i].id,
        { shiny: results[i].shiny || results[i].autoShiny, art: results[i].art })}</div>`);
    });
  }
  showMilestones(milestones);
  const keys = pullTriggers(results, milestones, bannerId);
  setTimeout(() => fireFirst(keys), hobaDone ? 900 : 200);
}

function flash(kind) {
  const el = document.createElement('div');
  el.className = `flash ${kind}`;
  $('#fx').append(el);
  setTimeout(() => el.remove(), 900);
}

// ---------- покедекс ----------

let dexObserver = null;
const PAGE = 60;

function renderDex() {
  const c = dex.counts();
  const opts = (list, selected) => list
    .map(([v, label]) => `<option value="${v}"${String(v) === String(selected) ? ' selected' : ''}>${label}</option>`)
    .join('');

  if (dexFilters.mode === 'awards') showMilestones(dex.claimPending());
  $('#view').innerHTML = `
    <div class="chips">
      <button class="chip${dexFilters.mode === 'normal' ? ' on' : ''}" data-mode="normal">Звичайні ${c.normal}/${DEX_MAX}</button>
      <button class="chip${dexFilters.mode === 'shiny' ? ' on' : ''}" data-mode="shiny">✦ Shiny ${c.shiny}/${DEX_MAX}</button>
      <button class="chip${dexFilters.mode === 'themes' ? ' on' : ''}" data-mode="themes">🎀 Тематичні</button>
      <button class="chip${dexFilters.mode === 'awards' ? ' on' : ''}" data-mode="awards">🏆 Ачівки</button>
      <button class="chip${dexFilters.mode === 'arts' ? ' on' : ''}" data-mode="arts">🎨 Арти ${state.arts.length}/${ARTS.length}</button>
    </div>
    <div class="filters">
      <input type="search" data-f="query" placeholder="Ім’я або номер" value="${esc(dexFilters.query)}">
      <select data-f="owned">${opts([['', 'Усі'], ['yes', 'Мої'], ['no', 'Ще немає']], dexFilters.owned)}</select>
      <select data-f="gen">${opts([[0, 'Покоління'], ...GENERATIONS.map((_, i) => [i + 1, `Покоління ${i + 1}`])], dexFilters.gen)}</select>
      <select data-f="type" ${hasTypes() ? '' : 'disabled'}>${opts([['', 'Тип'], ...TYPES.map((t) => [t, TYPE_NAMES[t]])], dexFilters.type)}</select>
      <select data-f="rarity">${opts([['', 'Рідкісність'], ...RARITY_ORDER.map((r) => [r, RARITY_NAMES[r]])], dexFilters.rarity)}</select>
    </div>
    <div class="dex-grid" id="dex-grid"></div>
    <div id="dex-more"></div>`;

  $$('[data-mode]').forEach((el) => { el.onclick = () => { dexFilters.mode = el.dataset.mode; dexTheme = null; renderDex(); }; });
  if (dexFilters.mode === 'themes') {
    $('.filters').remove();
    $('#dex-grid').outerHTML = themesHtml();
    $$('[data-theme]').forEach((el) => {
      el.onclick = () => { dexTheme = el.dataset.theme || null; renderDex(); $('#view').scrollTop = 0; };
    });
    $$('.dex-grid [data-id]').forEach((el) => { el.onclick = () => openDexCard(Number(el.dataset.id), false); });
    return;
  }
  if (dexFilters.mode === 'arts') {
    $('.filters').remove();
    $('#dex-grid').outerHTML = artsHtml();
    $$('[data-art]').forEach((el) => {
      el.onclick = () => {
        const art = ARTS.find((a) => a.key === el.dataset.art);
        if (!state.arts.includes(art.key)) { toast('Лови його в день цього маскота 🎪'); return; }
        openModal(`<div class="single">${cardHtml(art.pokemon, { art })}</div>`);
      };
    });
    return;
  }
  if (dexFilters.mode === 'awards') {
    $('.filters').remove();
    $('#dex-grid').outerHTML = awardsHtml();
    return;
  }
  $$('[data-f]').forEach((el) => {
    el.oninput = () => {
      const key = el.dataset.f;
      dexFilters[key] = key === 'gen' ? Number(el.value) : el.value;
      fillDex();
    };
  });
  $('#dex-grid').onclick = (e) => {
    const cell = e.target.closest('[data-id]');
    if (cell) openDexCard(Number(cell.dataset.id), dexFilters.mode === 'shiny');
  };
  fillDex();
}

const cellHtml = (id, shiny) => {
  const owned = dex.isOwned(id, shiny);
  return `<button class="cell r-${rarityOf(id)}${owned ? '' : ' missing'}${shiny ? ' shiny' : ''}" data-id="${id}">
    <img src="${spriteUrl(id, shiny)}" alt="" loading="lazy" width="96" height="96">
    <small>${padId(id)}</small><span>${esc(nameOf(id))}</span></button>`;
};

// Добірки з тематичних банерів: список тем, а всередині — їхні покемони
function themesHtml() {
  const all = [...THEMES, ...FUN_THEMES];
  const open = all.find((t) => t.key === dexTheme);
  if (open) {
    const { have, total } = dex.progressOf(open.ids);
    return `<button class="btn ghost wide back" data-theme="">← Усі теми</button>
      <h2>${open.emoji} ${open.title} · ${have}/${total}</h2>
      <div class="dex-grid">${open.ids.map((id) => cellHtml(id, false)).join('')}</div>`;
  }
  return `<div class="theme-list">${all.map((t) => {
    const { have, total } = dex.progressOf(t.ids);
    return `<button class="panel theme-row" data-theme="${t.key}"><span>${t.emoji}</span>
      <div><b>${have === total ? '✅ ' : ''}${t.title}</b><div class="meter"><i style="width:${(have / total) * 100}%"></i></div></div>
      <small>${have}/${total}</small></button>`;
  }).join('')}</div>`;
}

function artsHtml() {
  return MASCOT_IDS.map((mascot) => `<section class="panel"><h2>${esc(nameOf(mascot))}</h2><div class="dex-grid">
    ${ARTS.filter((a) => a.pokemon === mascot).map((a) => {
    const owned = state.arts.includes(a.key);
    return `<button class="cell r-${a.rarity}${owned ? '' : ' missing'}" data-art="${a.key}">
      <img src="${a.url}" alt="" loading="lazy" width="96" height="96"><small>${RARITY_NAMES[a.rarity]}</small><span>${a.title}</span></button>`;
  }).join('')}</div></section>`).join('');
}

// Рендер порціями: 1025 клітинок одразу підвісили б телефон
function fillDex() {
  dexObserver?.disconnect();
  const grid = $('#dex-grid');
  const list = dex.filterIds(dexFilters);
  const shiny = dexFilters.mode === 'shiny';
  grid.innerHTML = list.length ? '' : '<p class="hint">Нікого не знайшлося 🔍</p>';
  let shown = 0;
  const more = () => {
    grid.insertAdjacentHTML('beforeend', list.slice(shown, shown + PAGE).map((id) => cellHtml(id, shiny)).join(''));
    shown += PAGE;
  };
  more();
  dexObserver = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting || shown >= list.length) return;
    more();
    // повторна перевірка, якщо сторожок усе ще на екрані
    dexObserver.unobserve(entries[0].target);
    dexObserver.observe(entries[0].target);
  }, { rootMargin: '300px' });
  dexObserver.observe($('#dex-more'));
}

function openDexCard(id, shiny) {
  const owned = dex.isOwned(id, shiny);
  const price = dex.priceOf(id, shiny);
  const e = dex.entry(id);
  const { box } = openModal(`<div class="center">
    <div class="single">${cardHtml(id, { shiny, locked: !owned })}</div>
    <p class="hint">Копій: ${e.c} · Звичайний ${e.n ? '✅' : '—'} · Shiny ${e.s ? '✅' : '—'}</p>
    <div class="row">
      <button class="btn ghost" data-toggle>${shiny ? 'Звичайний' : '✦ Shiny'}</button>
      ${owned ? '' : `<button class="btn" data-buy ${state.wallet.dust < price ? 'disabled' : ''}>Викупити · ${price} 🔮</button>`}
    </div></div>`);
  $('[data-toggle]', box).onclick = () => openDexCard(id, !shiny);
  const buyBtn = $('[data-buy]', box);
  if (!buyBtn) return;
  buyBtn.onclick = () => ask(`Викупити ${nameOf(id)}${shiny ? ' (Shiny)' : ''} за ${price} 🔮?`, 'Так!', () => {
    const res = dex.buy(id, shiny);
    if (!res.ok) { toast(res.reason); return; }
    render();
    openDexCard(id, shiny);
    showMilestones(res.milestones);
    if (res.milestones.length) fire('gestalt');
  });
}

// ---------- налаштування ----------

function renderSettings() {
  const c = dex.counts();
  $('#view').innerHTML = `
    <section class="panel">
      <h2>Мій прогрес</h2>
      <p>Покемонів: <b>${c.total}</b> · Shiny: <b>${c.shiny}</b> · Круток: <b>${state.stats.pulls}</b></p>
      <button class="btn ghost wide" id="rename">Змінити ім’я: ${esc(state.name || '—')}</button>
    </section>
    <section class="panel">
      <h2>Резервна копія</h2>
      <p class="hint">Збережи копію, щоб прогрес не загубився.</p>
      <textarea id="backup" rows="5" placeholder="Тут з’явиться копія. Або встав свою для відновлення" spellcheck="false"></textarea>
      <div class="row">
        <button class="btn" id="exp">Експорт</button>
        <button class="btn ghost" id="copy">Копіювати</button>
      </div>
      <div class="row">
        <button class="btn ghost" id="imp">Імпорт з поля</button>
        <label class="btn ghost">З файлу<input type="file" id="file" accept=".json,application/json" hidden></label>
      </div>
    </section>
    <section class="panel">
      <h2>Почати спочатку</h2>
      <p class="hint">Зітре всю колекцію. Спершу зроби експорт.</p>
      <button class="btn danger wide" id="reset">Скинути прогрес</button>
    </section>
    <button class="btn wide" id="news">Новини 📰</button>
    <p class="hint center">CharmieGifts · версія ${APP_VERSION}</p>`;

  $('#rename').onclick = askName;
  $('#news').onclick = () => openNews();
  const area = $('#backup');
  $('#exp').onclick = () => {
    area.value = exportSave();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([area.value], { type: 'application/json' }));
    a.download = `charmiegifts-${todayKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Копія готова. Якщо файл не скачався — натисни «Копіювати»');
  };
  $('#copy').onclick = async () => {
    area.value ||= exportSave();
    try {
      await navigator.clipboard.writeText(area.value);
      toast('Скопійовано 📋');
    } catch {
      area.select();
      toast('Виділи текст і скопіюй вручну');
    }
  };
  const restore = (text) => ask('Замінити поточний прогрес копією?', 'Замінити', () => {
    try {
      importSave(text);
      render();
      toast('Прогрес відновлено 🧡');
    } catch (err) {
      toast(err instanceof SyntaxError ? 'Це не JSON 🤔' : err.message);
    }
  });
  $('#imp').onclick = () => (area.value.trim() ? restore(area.value) : toast('Спершу встав копію в поле'));
  $('#file').onchange = async (e) => {
    const file = e.target.files[0];
    if (file) restore(await file.text());
    e.target.value = '';
  };
  $('#reset').onclick = () => ask('Точно стерти весь прогрес?', 'Далі', () =>
    ask('Останнє питання: назад дороги не буде. Стираємо?', 'Стерти', () => {
      resetSave();
      render();
      toast('Почнімо спочатку ✨');
    }));
}

// ---------- загальне ----------

// Нагороди за рівні та образи. Чекаємо, поки закриється пак або гра, щоб не псувати сюрприз
export function checkRewards() {
  if (!$('#pack').hidden || !$('#game').hidden) return;
  const levels = claimLevels();
  const items = claimCosmetics();
  if (!levels.length && !items.length) return;
  save();
  const last = levels.at(-1);
  if (last) {
    unlock({ art: '⬆️', kicker: 'Новий рівень!', title: `Рівень ${last.level}`, note: rewardText(levels.reduce((sum, { reward }) => {
      for (const [k, v] of Object.entries(reward)) sum[k] = (sum[k] ?? 0) + v;
      return sum;
    }, {})) });
  }
  items.slice(0, 3).forEach((c) => unlock({
    art: c.kind === 'avatar' ? avatarHtml({ avatar: c, frame: findCosmetic('frame', 'plain'), size: 72 }) : avatarHtml({ frame: c, size: 72 }),
    kicker: c.kind === 'avatar' ? 'Нова аватарка!' : 'Нова рамка!',
    title: c.title,
    note: 'Приміряй у профілі 🧡',
  }));
  if (items.length > 3) unlock({ art: '🎭', kicker: 'І це ще не все!', title: `Ще образів: ${items.length - 3}`, note: 'Усі чекають у профілі' });
  if (levels.some((l) => l.level % 10 === 0)) setTimeout(() => fire('levelUp'), 1500);
}

export function renderWallet() {
  renderChip();
  $('#wallet').innerHTML = Object.entries(CURRENCIES)
    .map(([k, c]) => `<span title="${c.name}">${c.icon} <b>${state.wallet[k]}</b></span>`)
    .join('');
}

const VIEWS = {
  profile: () => renderProfile($('#view'), { toast }),
  games: () => renderGames($('#view'), { toast, rerender: () => render() }),
  home: renderHome, gacha: renderGacha, dex: renderDex, album: renderAlbum, settings: renderSettings,
};

export function render(tab = currentTab) {
  const changed = tab !== currentTab;
  currentTab = tab;
  dexObserver?.disconnect();
  $$('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  renderWallet();
  VIEWS[tab]();
  if (changed) $('#view').scrollTop = 0;
  checkRewards();
}

// Нахил і відблиск карток під пальцем або мишкою
export function initTilt() {
  let active = null;
  const reset = () => {
    active?.removeAttribute('style');
    active = null;
  };
  const move = (e) => {
    const card = e.target.closest?.('.card');
    if (card !== active) reset();
    if (!card) return;
    active = card;
    const r = card.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    card.style.setProperty('--rx', `${(0.5 - y) * 16}deg`);
    card.style.setProperty('--ry', `${(x - 0.5) * 16}deg`);
    card.style.setProperty('--mx', `${x * 100}%`);
    card.style.setProperty('--my', `${y * 100}%`);
  };
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerdown', move);
  document.addEventListener('pointercancel', reset);
  document.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') reset(); });

  // Битий або недоступний спрайт: показуємо заглушку
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img.tagName === 'IMG' && !img.dataset.fallback) {
      img.dataset.fallback = '1';
      img.src = 'assets/icon.svg';
    }
  }, true);
}
