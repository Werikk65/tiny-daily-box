// Точка входу: ініціалізація, підписки, перемикання вкладок.
import { state, subscribe, todayKey, reload, setSaveErrorHandler } from './state.js';
import { STORAGE_KEY } from './config.js';
import { initData } from './data.js';
import { render, renderWallet, initTilt, toast, askName } from './ui.js';

subscribe(renderWallet);
setSaveErrorHandler(() => toast('⚠️ Не вдалося зберегти прогрес. Зроби експорт у вкладці «Ще»'));

// Дві відкриті вкладки не повинні затирати прогрес одна одної
window.addEventListener('storage', (e) => {
  if (e.key !== STORAGE_KEY) return;
  reload();
  render();
});

// Просимо браузер не чистити сховище самовільно
navigator.storage?.persist?.().catch(() => {});
initTilt();

document.querySelectorAll('#tabs button').forEach((btn) => {
  btn.addEventListener('click', () => render(btn.dataset.tab));
});

render('home');
if (!state.name) askName();

// Імена й типи підтягуються у фоні; гра доступна одразу
initData().then((ok) => {
  if (ok) render();
  else toast('Немає зв’язку з PokeAPI — імена з’являться пізніше');
});

// Якщо настав новий день, поки застосунок був згорнутий
let day = todayKey();
function checkNewDay() {
  if (document.hidden || todayKey() === day) return;
  day = todayKey();
  render();
}
document.addEventListener('visibilitychange', checkNewDay);
setInterval(checkNewDay, 30000);
